import { mount, VueWrapper } from '@vue/test-utils'
import VolumeForm from './VolumeForm.vue'
import { useNumeralSystem } from '../composables/useNumeralSystem'
import { mockApi } from '../api/mock'

vi.mock('../api/mock', () => ({
  mockApi: { checkName: vi.fn().mockResolvedValue({ unique: true }) },
}))

describe('VolumeForm', () => {
  let wrapper: VueWrapper<InstanceType<typeof VolumeForm>>
  beforeEach(() => {
    wrapper = mount(VolumeForm)
    useNumeralSystem().numeralSystem.value = 'decimal'
    vi.mocked(mockApi.checkName).mockResolvedValue({ unique: true })
  })
  afterEach(() => {
    wrapper.unmount()
  })

  test('VolumeForm рендерится', () => {
    expect(wrapper.find('form').exists()).toBe(true)
  })

  test('VolumeForm отображает ошибки валидации', async () => {
    await wrapper.find('form').trigger('submit.prevent')
    const nameError = wrapper.find('#name-error')
    const sizeError = wrapper.find('#size-error')
    await vi.waitFor(
      () => {
        expect(nameError.text()).toContain('Name is required')
        expect(sizeError.text()).toContain('Size is required')
        expect(wrapper.find('.result').exists()).toBe(false)
      },
      { interval: 1 },
    )
  })

  test('VolumeForm отправляет данные формы', async () => {
    const { getMultiplier } = useNumeralSystem()
    const name = 'test-volume'
    const size = 100
    const type = 'block'
    const sizeUnit = 'K'
    await wrapper.find('input[id="volume-name"]').setValue(name)
    await wrapper.find('select[id="volume-type"]').setValue(type)
    await wrapper.find('input[id="volume-size"]').setValue(size)
    await wrapper.find('select[id="volume-size-unit"]').setValue(sizeUnit)
    await wrapper.find('form').trigger('submit.prevent')
    await vi.waitFor(
      () => {
        const result = wrapper.find('.result').text()
        expect(result).toContain(`"name": "${name}"`)
        expect(result).toContain(`"type": "${type}"`)
        expect(result).toContain(`"sizeBytes": ${size * getMultiplier(sizeUnit)}`)
      },
      { interval: 1 },
    )
  })

  test('VolumeForm валидация name', async () => {
    const testName = async (name: string, errorMessage: string) => {
      await wrapper.find('input[id="volume-name"]').setValue(name)
      await wrapper.find('form').trigger('submit.prevent')
      await vi.waitFor(
        () => {
          expect(wrapper.find('#name-error').text()).toContain(errorMessage)
        },
        { interval: 1 },
      )
    }
    await testName('', 'Name is required')
    await testName('#####', 'Name must contain only letters, numbers and dashes')
    await testName('good-name', '')
    vi.mocked(mockApi.checkName).mockResolvedValue({ unique: false })
    await testName('fast-storage', 'Name is not unique')
    vi.mocked(mockApi.checkName).mockRejectedValue(new Error('Internal Server Error'))
    await testName('test-volume', 'Internal Server Error')
    vi.mocked(mockApi.checkName).mockRejectedValue(undefined)
    await testName('test-volume', 'An unknown error occurred')
  })

  test('VolumeForm валидация size', async () => {
    const testSize = async (size: unknown, errorMessage: string) => {
      await wrapper.find('input[id="volume-size"]').setValue(size)
      await wrapper.find('form').trigger('submit.prevent')
      await vi.waitFor(
        () => {
          expect(wrapper.find('#size-error').text()).toContain(errorMessage)
        },
        { interval: 1 },
      )
    }
    await testSize(undefined, 'Size is required')
    await testSize(null, 'Size is required')
    await testSize('', 'Size is required')
    await testSize(0, 'Size must be greater than 0')
    await testSize(-1, 'Size must be greater than 0')
    await testSize(NaN, 'Size must be greater than 0')
    await testSize(100, '')
  })

  test('VolumeForm sizeBytes корректно преобразуется в зависимости от numeralSystem', async () => {
    const { numeralSystem } = useNumeralSystem()
    const name = 'test-volume'
    const type = 'block'
    await wrapper.find('input[id="volume-name"]').setValue(name)
    await wrapper.find('select[id="volume-type"]').setValue(type)

    const testSize = async (
      size: number,
      sizeUnit: string,
      expectedSizeBytes: number,
      numeralSystemValue: 'decimal' | 'binary',
    ) => {
      numeralSystem.value = numeralSystemValue
      await wrapper.find('input[id="volume-size"]').setValue(size)
      await wrapper.find('select[id="volume-size-unit"]').setValue(sizeUnit)
      await wrapper.find('form').trigger('submit.prevent')
      await vi.waitFor(
        () => {
          const result = wrapper.find('.result').text()
          expect(result).toContain(`"sizeBytes": ${expectedSizeBytes}`)
        },
        { interval: 1 },
      )
    }

    await testSize(1, 'K', 1000, 'decimal')
    await testSize(1, 'M', 1000 * 1000, 'decimal')
    await testSize(1, 'G', 1000 * 1000 * 1000, 'decimal')
    await testSize(1, 'K', 1024, 'binary')
    await testSize(1, 'M', 1024 * 1024, 'binary')
    await testSize(1, 'G', 1024 * 1024 * 1024, 'binary')
  })
})
