import { computed, ref } from 'vue'

const numeralSystem = ref<'decimal' | 'binary'>('decimal')

type sizeUnit = {
  multiplier: number
  symbol: string
  shortSymbol: string
}

export const useNumeralSystem = () => {
  const sizeUnits = computed<sizeUnit[]>(() => {
    return numeralSystem.value === 'decimal'
      ? [
          { multiplier: 1000, symbol: 'KB', shortSymbol: 'K' },
          { multiplier: 1000 * 1000, symbol: 'MB', shortSymbol: 'M' },
          { multiplier: 1000 * 1000 * 1000, symbol: 'GB', shortSymbol: 'G' },
        ]
      : [
          { multiplier: 1024, symbol: 'KiB', shortSymbol: 'K' },
          { multiplier: 1024 * 1024, symbol: 'MiB', shortSymbol: 'M' },
          { multiplier: 1024 * 1024 * 1024, symbol: 'GiB', shortSymbol: 'G' },
        ]
  })
  const getMultiplier = (shortSymbol: string) => {
    return sizeUnits.value.find((unit) => unit.shortSymbol === shortSymbol)?.multiplier ?? 1
  }

  return {
    numeralSystem,
    sizeUnits,
    getMultiplier,
  }
}
