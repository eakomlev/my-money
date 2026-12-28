import { db } from './database'
import { createId } from '../lib/ids'
import { currentMonthKey, todayISO } from '../lib/dates'
import { computeGoalPlanSnapshot } from '../lib/savingsPlan'
import type {
  Category,
  Income,
  OneTimeExpense,
  RecurringExpense,
  SavingsGoal,
} from '../types/models'

export async function saveIncome(input: Omit<Income, 'id'> & { id?: string }): Promise<void> {
  await db.incomes.put({
    id: input.id ?? createId(),
    name: input.name.trim(),
    amount: input.amount,
    dayOfMonth: input.dayOfMonth,
  })
}

export async function deleteIncome(id: string): Promise<void> {
  await db.incomes.delete(id)
}

export async function saveCategory(
  input: Omit<Category, 'id' | 'isBuiltIn'> & { id?: string; isBuiltIn?: boolean },
): Promise<void> {
  const category: Category = {
    id: input.id ?? createId(),
    name: input.name.trim(),
    color: input.color,
    icon: input.icon,
    isBuiltIn: input.isBuiltIn ?? false,
  }
  await db.categories.put(category)
}

export async function deleteCategory(id: string): Promise<void> {
  const [recurringCount, oneTimeCount] = await Promise.all([
    db.recurringExpenses.where('categoryId').equals(id).count(),
    db.oneTimeExpenses.where('categoryId').equals(id).count(),
  ])

  if (recurringCount + oneTimeCount > 0) {
    throw new Error('Нельзя удалить категорию, пока к ней привязаны расходы.')
  }

  const remaining = await db.categories.count()
  if (remaining <= 1) {
    throw new Error('Нужна хотя бы одна категория.')
  }

  await db.categories.delete(id)
}

export async function saveRecurringExpense(
  input: Omit<RecurringExpense, 'id'> & { id?: string },
): Promise<void> {
  await db.recurringExpenses.put({
    id: input.id ?? createId(),
    name: input.name.trim(),
    amount: input.amount,
    categoryId: input.categoryId,
    dayOfMonth: input.dayOfMonth,
  })
}

export async function deleteRecurringExpense(id: string): Promise<void> {
  await db.recurringExpenses.delete(id)
}

export async function saveOneTimeExpense(
  input: Omit<OneTimeExpense, 'id'> & { id?: string },
): Promise<void> {
  await db.oneTimeExpenses.put({
    id: input.id ?? createId(),
    name: input.name.trim(),
    amount: input.amount,
    categoryId: input.categoryId,
    date: input.date,
  })
}

export async function deleteOneTimeExpense(id: string): Promise<void> {
  await db.oneTimeExpenses.delete(id)
}

export async function saveGoal(
  input: Omit<SavingsGoal, 'id' | 'createdAt'> & { id?: string; createdAt?: string },
): Promise<void> {
  const annualRate =
    input.annualRate && input.annualRate > 0 ? input.annualRate : undefined

  const existing = input.id ? await db.goals.get(input.id) : undefined
  const draft: SavingsGoal = {
    id: input.id ?? createId(),
    name: input.name.trim(),
    targetAmount: input.targetAmount,
    targetDate: input.targetDate,
    annualRate,
    savedAmount: input.savedAmount,
    contributedByMonth: existing?.contributedByMonth ?? input.contributedByMonth ?? {},
    createdAt: input.createdAt ?? existing?.createdAt ?? todayISO(),
  }

  // После изменения суммы, срока или ставки платёж считаем заново.
  const snapshot = computeGoalPlanSnapshot({
    ...draft,
    planMonth: undefined,
    plannedMonthlyContribution: undefined,
    missedPreviousPayment: undefined,
  })

  await db.goals.put({
    ...draft,
    ...snapshot,
  })
}

/**
 * Периодический пересчёт платежей.
 * Если начался новый месяц, план обновляется по фактическим накоплениям
 * и оставшемуся сроку — в том числе после пропущенного взноса.
 */
export async function syncGoalPlans(today = new Date()): Promise<void> {
  const goals = await db.goals.toArray()

  await db.transaction('rw', db.goals, async () => {
    for (const goal of goals) {
      const snapshot = computeGoalPlanSnapshot(goal, today)
      if (
        goal.planMonth !== snapshot.planMonth ||
        goal.plannedMonthlyContribution !== snapshot.plannedMonthlyContribution ||
        goal.missedPreviousPayment !== snapshot.missedPreviousPayment
      ) {
        await db.goals.update(goal.id, {
          planMonth: snapshot.planMonth,
          plannedMonthlyContribution: snapshot.plannedMonthlyContribution,
          missedPreviousPayment: snapshot.missedPreviousPayment,
        })
      }
    }
  })
}

export async function addGoalContribution(id: string, amount: number): Promise<void> {
  const goal = await db.goals.get(id)
  if (!goal) return

  const monthKey = currentMonthKey()
  const contributedByMonth = { ...(goal.contributedByMonth ?? {}) }
  contributedByMonth[monthKey] = (contributedByMonth[monthKey] ?? 0) + amount

  await db.goals.update(id, {
    savedAmount: goal.savedAmount + amount,
    contributedByMonth,
  })
}

export async function deleteGoal(id: string): Promise<void> {
  await db.goals.delete(id)
}
