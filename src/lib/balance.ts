import type { Income, MonthBalance, OneTimeExpense, RecurringExpense } from '../types/models'
import { isDateInMonth } from './dates'
import { roundMoney } from './money'

export function sumAmounts(items: Array<{ amount: number }>): number {
  return roundMoney(items.reduce((total, item) => total + item.amount, 0))
}

export function filterOneTimeByMonth(
  expenses: OneTimeExpense[],
  monthKey: string,
): OneTimeExpense[] {
  return expenses.filter((expense) => isDateInMonth(expense.date, monthKey))
}

export function filterByCategory<T extends { categoryId: string }>(
  items: T[],
  categoryId: string | 'all',
): T[] {
  if (categoryId === 'all') return items
  return items.filter((item) => item.categoryId === categoryId)
}

/**
 * Остаток месяца.
 *
 * Доход месяца — сумма всех источников: зарплата, подработка и т.д.
 * Постоянные расходы учитываются целиком за каждый месяц:
 * они повторяются независимо от того, наступил ли уже день списания.
 * Разовые расходы берутся только за выбранный месяц.
 *
 * Остаток = сумма доходов − сумма постоянных − сумма разовых за месяц.
 */
export function calculateMonthBalance(
  incomes: Income[],
  recurringExpenses: RecurringExpense[],
  oneTimeExpenses: OneTimeExpense[],
  monthKey: string,
): MonthBalance {
  const income = sumAmounts(incomes)
  const recurringTotal = sumAmounts(recurringExpenses)
  const oneTimeTotal = sumAmounts(filterOneTimeByMonth(oneTimeExpenses, monthKey))
  const remainder = roundMoney(income - recurringTotal - oneTimeTotal)

  return {
    income,
    recurringTotal,
    oneTimeTotal,
    remainder,
  }
}
