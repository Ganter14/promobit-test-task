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
        expect(nameError.text()).toContain('Наименование обязательно')
        expect(sizeError.text()).toContain('Размер обязателен')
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
    await testName('', 'Наименование обязательно')
    await testName('#####', 'Наименование должно содержать только латинские буквы, цифры и тире')
    await testName('good-name', '')
    vi.mocked(mockApi.checkName).mockResolvedValue({ unique: false })
    await testName('fast-storage', 'Наименование не уникально')
    vi.mocked(mockApi.checkName).mockRejectedValue(new Error('Internal Server Error'))
    await testName('test-volume', 'Internal Server Error')
    vi.mocked(mockApi.checkName).mockRejectedValue(undefined)
    await testName('test-volume', 'Неизвестная ошибка')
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
    await testSize(undefined, 'Размер обязателен')
    await testSize(null, 'Размер обязателен')
    await testSize('', 'Размер обязателен')
    await testSize(0, 'Размер должен быть больше 0')
    await testSize(-1, 'Размер должен быть больше 0')
    await testSize(NaN, 'Размер должен быть больше 0')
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
