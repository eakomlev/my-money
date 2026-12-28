const MONTHS_RU = [
  'январь',
  'февраль',
  'март',
  'апрель',
  'май',
  'июнь',
  'июль',
  'август',
  'сентябрь',
  'октябрь',
  'ноябрь',
  'декабрь',
] as const

export function toISODate(date: Date): string {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

export function parseISODate(value: string): Date {
  const [year, month, day] = value.split('-').map(Number)
  return new Date(year, month - 1, day)
}

export function startOfDay(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate())
}

export function toMonthKey(date: Date): string {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  return `${year}-${month}`
}

export function parseMonthKey(monthKey: string): Date {
  const [year, month] = monthKey.split('-').map(Number)
  return new Date(year, month - 1, 1)
}

export function shiftMonth(monthKey: string, delta: number): string {
  const date = parseMonthKey(monthKey)
  date.setMonth(date.getMonth() + delta)
  return toMonthKey(date)
}

export function formatMonthName(monthKey: string): string {
  const date = parseMonthKey(monthKey)
  const name = MONTHS_RU[date.getMonth()]
  return name.charAt(0).toUpperCase() + name.slice(1)
}

export function formatDateRu(isoDate: string): string {
  return parseISODate(isoDate).toLocaleDateString('ru-RU', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  })
}

export function formatShortDateRu(isoDate: string): string {
  return parseISODate(isoDate).toLocaleDateString('ru-RU', {
    day: 'numeric',
    month: 'short',
  })
}

export function isDateInMonth(isoDate: string, monthKey: string): boolean {
  return isoDate.startsWith(monthKey)
}

export function todayISO(): string {
  return toISODate(new Date())
}

export function currentMonthKey(today = new Date()): string {
  return toMonthKey(today)
}

export function monthKeyFromISODate(isoDate: string): string {
  return isoDate.slice(0, 7)
}

/**
 * Сколько ежемесячных взносов ещё можно сделать до даты цели.
 * Текущий месяц учитывается, если дата цели ещё не прошла.
 */
export function remainingContributionMonths(targetDate: string, today = new Date()): number {
  const target = startOfDay(parseISODate(targetDate))
  const now = startOfDay(today)

  if (now > target) return 0

  const months =
    (target.getFullYear() - now.getFullYear()) * 12 + (target.getMonth() - now.getMonth())

  return Math.max(1, months)
}
