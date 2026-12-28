const moneyFormatter = new Intl.NumberFormat('ru-RU', {
  style: 'currency',
  currency: 'RUB',
  maximumFractionDigits: 2,
})

const compactMoneyFormatter = new Intl.NumberFormat('ru-RU', {
  style: 'currency',
  currency: 'RUB',
  maximumFractionDigits: 0,
})

export function formatMoney(value: number, compact = false): string {
  const formatter = compact && Number.isInteger(value) ? compactMoneyFormatter : moneyFormatter
  return formatter.format(value)
}

export function parseMoneyInput(value: string): number | null {
  const normalized = value.replace(/\s/g, '').replace(',', '.')
  if (!normalized) return null
  const amount = Number(normalized)
  if (!Number.isFinite(amount) || amount < 0) return null
  return Math.round(amount * 100) / 100
}

export function roundMoney(value: number): number {
  return Math.round(value * 100) / 100
}

/** Округляет взнос вверх до рубля, чтобы к дате цель была достигнута. */
export function ceilRubles(value: number): number {
  if (value <= 0) return 0
  return Math.ceil(value)
}
