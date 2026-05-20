import { useNumeralSystem } from './useNumeralSystem'

describe('useNumeralSystem', () => {
  test('getMultiplier должен возвращать правильный множитель для shortSymbol в зависимости от numeralSystem', () => {
    const { getMultiplier, numeralSystem } = useNumeralSystem()
    numeralSystem.value = 'decimal'
    expect(getMultiplier('K')).toBe(1000)
    expect(getMultiplier('M')).toBe(1000 * 1000)
    expect(getMultiplier('G')).toBe(1000 * 1000 * 1000)
    numeralSystem.value = 'binary'
    expect(getMultiplier('K')).toBe(1024)
    expect(getMultiplier('M')).toBe(1024 * 1024)
    expect(getMultiplier('G')).toBe(1024 * 1024 * 1024)
  })
})
