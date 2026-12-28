import { useLiveQuery } from 'dexie-react-hooks'
import { db } from '../db/database'
import { sumAmounts } from '../lib/balance'

export function useMoneyData() {
  const incomes = useLiveQuery(() => db.incomes.orderBy('dayOfMonth').toArray(), [])
  const categories = useLiveQuery(() => db.categories.orderBy('name').toArray(), [])
  const recurringExpenses = useLiveQuery(
    () => db.recurringExpenses.orderBy('dayOfMonth').toArray(),
    [],
  )
  const oneTimeExpenses = useLiveQuery(() => db.oneTimeExpenses.orderBy('date').reverse().toArray(), [])
  const goals = useLiveQuery(() => db.goals.orderBy('targetDate').toArray(), [])

  const isLoading =
    incomes === undefined ||
    categories === undefined ||
    recurringExpenses === undefined ||
    oneTimeExpenses === undefined ||
    goals === undefined

  const incomeList = incomes ?? []

  return {
    isLoading,
    incomes: incomeList,
    categories: categories ?? [],
    recurringExpenses: recurringExpenses ?? [],
    oneTimeExpenses: oneTimeExpenses ?? [],
    goals: goals ?? [],
    monthlyIncome: sumAmounts(incomeList),
  }
}

export function useCategoryMap() {
  const { categories } = useMoneyData()
  return new Map(categories.map((category) => [category.id, category]))
}
