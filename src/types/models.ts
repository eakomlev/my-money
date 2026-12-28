/** Идентификатор единственной записи настроек приложения. */
export const SETTINGS_ID = 'app' as const

export interface AppSettings {
  id: typeof SETTINGS_ID
  /** Устаревшее поле: раньше хранился один ежемесячный доход. */
  monthlyIncome: number
}

export interface Income {
  id: string
  name: string
  amount: number
  /** День месяца, когда доход обычно поступает (1–31). */
  dayOfMonth: number
}

export interface Category {
  id: string
  name: string
  color: string
  icon: string
  isBuiltIn: boolean
}

export interface RecurringExpense {
  id: string
  name: string
  amount: number
  categoryId: string
  /** День месяца, когда расход списывается (1–31). */
  dayOfMonth: number
}

export interface OneTimeExpense {
  id: string
  name: string
  amount: number
  categoryId: string
  /** Дата траты в формате YYYY-MM-DD. */
  date: string
}

export interface SavingsGoal {
  id: string
  name: string
  targetAmount: number
  /** Желаемая дата достижения в формате YYYY-MM-DD. */
  targetDate: string
  /**
   * Годовая процентная ставка пополняемого вклада, %.
   * Если не задана, план считается без процентов.
   */
  annualRate?: number
  /** Уже накопленная сумма по цели. */
  savedAmount: number
  /**
   * Взносы по календарным месяцам, ключ YYYY-MM.
   * Нужны, чтобы после взноса в текущем месяце не пересчитывать
   * «ещё нужно отложить» так, будто взноса не было.
   */
  contributedByMonth?: Record<string, number>
  /** Месяц, для которого зафиксирован текущий платёж, YYYY-MM. */
  planMonth?: string
  /** Платёж, рассчитанный на planMonth по фактическим накоплениям и оставшемуся сроку. */
  plannedMonthlyContribution?: number
  /** В прошлом периоде взнос был пропущен или меньше плана. */
  missedPreviousPayment?: boolean
  createdAt: string
}

export interface MonthBalance {
  income: number
  recurringTotal: number
  oneTimeTotal: number
  /** Остаток = сумма доходов − постоянные − разовые за выбранный месяц. */
  remainder: number
}

export interface GoalPlan {
  monthsRemaining: number
  /** Рекомендуемый взнос на текущий месяц до учёта уже внесённой суммы. */
  monthlyContribution: number
  /** Сколько ещё нужно отложить в этом месяце. */
  remainingThisMonth: number
  contributedThisMonth: number
  projectedAmount: number
  progressRatio: number
  isCompleted: boolean
  isOverdue: boolean
  /** Цель достижима только за счёт процентов, без дополнительных взносов. */
  coveredByInterest: boolean
  /** Платёж пересчитан после пропуска или недоплаты в прошлом месяце. */
  missedPreviousPayment: boolean
}
