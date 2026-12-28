import type { GoalPlan, SavingsGoal } from '../types/models'
import {
  currentMonthKey,
  monthKeyFromISODate,
  remainingContributionMonths,
  shiftMonth,
  startOfDay,
  parseISODate,
} from './dates'
import { ceilRubles, roundMoney } from './money'

/**
 * Месячная ставка при ежемесячной капитализации.
 * Банковская годовая ставка r% даёт i = r / 100 / 12.
 */
export function monthlyInterestRate(annualRatePercent: number): number {
  return annualRatePercent / 100 / 12
}

/**
 * Будущая стоимость уже накопленной суммы через n месяцев.
 * FV = saved * (1 + i)^n
 */
export function futureValueOfSavings(savedAmount: number, monthlyRate: number, months: number): number {
  if (months <= 0) return savedAmount
  if (monthlyRate === 0) return savedAmount
  return savedAmount * (1 + monthlyRate) ** months
}

/**
 * Будущая стоимость ежемесячных взносов (аннуитет, взнос в конце месяца).
 * FV = PMT * ((1 + i)^n − 1) / i
 */
export function futureValueOfAnnuity(
  monthlyContribution: number,
  monthlyRate: number,
  months: number,
): number {
  if (months <= 0 || monthlyContribution === 0) return 0
  if (monthlyRate === 0) return monthlyContribution * months
  return monthlyContribution * (((1 + monthlyRate) ** months - 1) / monthlyRate)
}

/**
 * Ежемесячный взнос, чтобы к сроку набрать целевую сумму.
 *
 * Без процентов:
 *   PMT = (target − saved) / n
 *
 * С процентами текущие накопления тоже растут:
 *   target = saved·(1+i)^n + PMT·((1+i)^n − 1) / i
 *   PMT = (target − saved·(1+i)^n) · i / ((1+i)^n − 1)
 *
 * Если проценты сами доведут сумму до цели, взнос равен нулю.
 */
export function requiredMonthlyContribution(
  targetAmount: number,
  savedAmount: number,
  months: number,
  annualRatePercent = 0,
): number {
  const remaining = targetAmount - savedAmount
  if (remaining <= 0) return 0
  if (months <= 0) return ceilRubles(remaining)

  const monthlyRate = monthlyInterestRate(annualRatePercent)

  if (monthlyRate === 0) {
    return ceilRubles(remaining / months)
  }

  const grownSavings = futureValueOfSavings(savedAmount, monthlyRate, months)
  const gap = targetAmount - grownSavings

  if (gap <= 0) return 0

  const annuityFactor = ((1 + monthlyRate) ** months - 1) / monthlyRate
  return ceilRubles(gap / annuityFactor)
}

export function projectGoalAmount(
  savedAmount: number,
  monthlyContribution: number,
  months: number,
  annualRatePercent = 0,
): number {
  const monthlyRate = monthlyInterestRate(annualRatePercent)
  const total =
    futureValueOfSavings(savedAmount, monthlyRate, months) +
    futureValueOfAnnuity(monthlyContribution, monthlyRate, months)
  return roundMoney(total)
}

export interface GoalPlanSnapshot {
  planMonth: string
  plannedMonthlyContribution: number
  missedPreviousPayment: boolean
}

function savedAmountAtMonthStart(goal: SavingsGoal, monthKey: string): number {
  const contributedThisMonth = goal.contributedByMonth?.[monthKey] ?? 0
  return Math.max(0, goal.savedAmount - contributedThisMonth)
}

function hadMissedPaymentSinceLastPlan(goal: SavingsGoal, monthKey: string): boolean {
  if (!goal.planMonth || goal.planMonth >= monthKey) return false
  if (goal.savedAmount >= goal.targetAmount) return false

  const createdMonth = monthKeyFromISODate(goal.createdAt)
  let cursor = goal.planMonth

  while (cursor < monthKey) {
    if (cursor >= createdMonth) {
      const paid = goal.contributedByMonth?.[cursor] ?? 0
      if (cursor === goal.planMonth) {
        const expected = goal.plannedMonthlyContribution ?? 0
        if (expected > 0 && paid < expected) return true
      } else if (paid <= 0) {
        return true
      }
    }
    cursor = shiftMonth(cursor, 1)
  }

  return false
}

/**
 * Пересчёт платежа на новый период.
 *
 * Каждый месяц план считается заново от фактической суммы на цели
 * и оставшегося числа месяцев. Если прошлый взнос пропущен или меньше плана,
 * недобор распределяется на оставшийся срок, и платёж становится больше.
 *
 * Внутри одного месяца платёж не уменьшаем после частичного взноса:
 * иначе рекомендация менялась бы после каждой частичной оплаты.
 */
export function computeGoalPlanSnapshot(goal: SavingsGoal, today = new Date()): GoalPlanSnapshot {
  const monthKey = currentMonthKey(today)

  if (
    goal.planMonth === monthKey &&
    goal.plannedMonthlyContribution !== undefined &&
    goal.missedPreviousPayment !== undefined
  ) {
    return {
      planMonth: monthKey,
      plannedMonthlyContribution: goal.plannedMonthlyContribution,
      missedPreviousPayment: goal.missedPreviousPayment,
    }
  }

  const monthsRemaining = remainingContributionMonths(goal.targetDate, today)
  const isCompleted = goal.savedAmount >= goal.targetAmount
  const annualRate = goal.annualRate ?? 0
  const isNewPeriod = Boolean(goal.planMonth && goal.planMonth !== monthKey)
  const savedForPlan = isNewPeriod ? goal.savedAmount : savedAmountAtMonthStart(goal, monthKey)

  const plannedMonthlyContribution = isCompleted
    ? 0
    : requiredMonthlyContribution(goal.targetAmount, savedForPlan, monthsRemaining, annualRate)

  return {
    planMonth: monthKey,
    plannedMonthlyContribution,
    missedPreviousPayment: isNewPeriod ? hadMissedPaymentSinceLastPlan(goal, monthKey) : false,
  }
}

export function buildGoalPlan(goal: SavingsGoal, today = new Date()): GoalPlan {
  const monthsRemaining = remainingContributionMonths(goal.targetDate, today)
  const isCompleted = goal.savedAmount >= goal.targetAmount
  const isOverdue = !isCompleted && startOfDay(today) > startOfDay(parseISODate(goal.targetDate))
  const annualRate = goal.annualRate ?? 0
  const monthKey = currentMonthKey(today)
  const contributedThisMonth = goal.contributedByMonth?.[monthKey] ?? 0
  const snapshot = computeGoalPlanSnapshot(goal, today)
  const monthlyContribution = isCompleted ? 0 : snapshot.plannedMonthlyContribution
  const remainingThisMonth = isCompleted
    ? 0
    : Math.max(0, monthlyContribution - contributedThisMonth)

  const savedForProjection = goal.planMonth === monthKey || !goal.planMonth
    ? savedAmountAtMonthStart(goal, monthKey)
    : goal.savedAmount

  const projectedAmount = isCompleted
    ? goal.savedAmount
    : projectGoalAmount(
        savedForProjection,
        monthlyContribution,
        Math.max(monthsRemaining, 0),
        annualRate,
      )

  const progressRatio =
    goal.targetAmount <= 0 ? 0 : Math.min(1, Math.max(0, goal.savedAmount / goal.targetAmount))

  const coveredByInterest =
    !isCompleted &&
    monthlyContribution === 0 &&
    monthsRemaining > 0 &&
    annualRate > 0

  return {
    monthsRemaining,
    monthlyContribution,
    remainingThisMonth,
    contributedThisMonth,
    projectedAmount,
    progressRatio,
    isCompleted,
    isOverdue,
    coveredByInterest,
    missedPreviousPayment: snapshot.missedPreviousPayment,
  }
}
