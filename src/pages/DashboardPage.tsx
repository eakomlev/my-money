import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Plus } from 'lucide-react'
import { CategoryMark } from '../components/CategoryIcon'
import { OneTimeExpenseForm } from '../components/forms/OneTimeExpenseForm'
import { RecurringExpenseForm } from '../components/forms/RecurringExpenseForm'
import { IncomeForm } from '../components/forms/IncomeForm'
import { Button, Card, EmptyState, Modal, MonthSwitcher, ProgressBar } from '../components/ui'
import { useMoneyData } from '../hooks/useMoneyData'
import { calculateMonthBalance, filterOneTimeByMonth } from '../lib/balance'
import { currentMonthKey, formatShortDateRu, shiftMonth } from '../lib/dates'
import { formatMoney } from '../lib/money'
import { buildGoalPlan } from '../lib/savingsPlan'

export function DashboardPage() {
  const data = useMoneyData()
  const [monthKey, setMonthKey] = useState(currentMonthKey)
  const [incomeOpen, setIncomeOpen] = useState(false)
  const [recurringOpen, setRecurringOpen] = useState(false)
  const [oneTimeOpen, setOneTimeOpen] = useState(false)

  const categoryMap = useMemo(
    () => new Map(data.categories.map((category) => [category.id, category])),
    [data.categories],
  )

  const monthOneTime = useMemo(
    () => filterOneTimeByMonth(data.oneTimeExpenses, monthKey),
    [data.oneTimeExpenses, monthKey],
  )

  const balance = calculateMonthBalance(
    data.incomes,
    data.recurringExpenses,
    data.oneTimeExpenses,
    monthKey,
  )

  if (data.isLoading) {
    return <p className="text-sm text-muted">Загружаем обзор…</p>
  }

  return (
    <div className="space-y-5">
      <div className="space-y-3">
        <div>
          <p className="text-sm text-muted">Остаток месяца</p>
          <h1 className="mt-1 text-3xl font-semibold tracking-tight md:text-4xl">Обзор</h1>
        </div>
        <MonthSwitcher
          monthKey={monthKey}
          onPrev={() => setMonthKey((value) => shiftMonth(value, -1))}
          onNext={() => setMonthKey((value) => shiftMonth(value, 1))}
        />
      </div>

      <Card className="overflow-hidden bg-pine text-white">
        <p className="text-sm text-white/75">После постоянных и разовых расходов</p>
        <p className={`tabular mt-2 text-4xl font-semibold ${balance.remainder < 0 ? 'text-[#ffd0dc]' : ''}`}>
          {formatMoney(balance.remainder, true)}
        </p>
        <div className="mt-5 grid grid-cols-3 gap-3 text-sm">
          <div>
            <p className="text-white/70">Доход</p>
            <p className="tabular mt-1 font-semibold">{formatMoney(balance.income, true)}</p>
          </div>
          <div>
            <p className="text-white/70">Постоянные</p>
            <p className="tabular mt-1 font-semibold">{formatMoney(balance.recurringTotal, true)}</p>
          </div>
          <div>
            <p className="text-white/70">Разовые</p>
            <p className="tabular mt-1 font-semibold">{formatMoney(balance.oneTimeTotal, true)}</p>
          </div>
        </div>
        {data.incomes.length === 0 ? (
          <Button className="mt-5" variant="inverse" onClick={() => setIncomeOpen(true)}>
            Добавить доход
          </Button>
        ) : (
          <Link to="/incomes" className="mt-4 inline-block text-sm text-white/80 underline-offset-2 hover:underline">
            Управлять доходами
          </Link>
        )}
      </Card>

      <div className="grid gap-5 lg:grid-cols-2">
        <Card>
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-semibold">Доходы</h2>
            <Button variant="secondary" onClick={() => setIncomeOpen(true)}>
              <Plus size={16} />
              Добавить
            </Button>
          </div>
          {data.incomes.length === 0 ? (
            <EmptyState title="Доходов пока нет" text="Добавьте зарплату, подработку или другой регулярный доход." />
          ) : (
            <ul className="space-y-3">
              {data.incomes.map((income) => (
                <li key={income.id} className="flex items-center gap-3">
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-medium">{income.name}</p>
                    <p className="text-xs text-muted">{income.dayOfMonth} числа</p>
                  </div>
                  <p className="tabular font-semibold">{formatMoney(income.amount, true)}</p>
                </li>
              ))}
            </ul>
          )}
        </Card>

        <Card>
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-semibold">Постоянные расходы</h2>
            <Button variant="secondary" onClick={() => setRecurringOpen(true)}>
              <Plus size={16} />
              Добавить
            </Button>
          </div>
          {data.recurringExpenses.length === 0 ? (
            <EmptyState title="Пока пусто" text="Добавьте аренду, подписки и другие регулярные платежи." />
          ) : (
            <ul className="space-y-3">
              {data.recurringExpenses.map((expense) => {
                const category = categoryMap.get(expense.categoryId)
                return (
                  <li key={expense.id} className="flex items-center gap-3">
                    <CategoryMark name={category?.icon ?? 'ellipsis'} color={category?.color ?? '#57534e'} />
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-medium">{expense.name}</p>
                      <p className="text-xs text-muted">
                        {category?.name ?? 'Без категории'} · {expense.dayOfMonth} числа
                      </p>
                    </div>
                    <p className="tabular font-semibold">{formatMoney(expense.amount, true)}</p>
                  </li>
                )
              })}
            </ul>
          )}
        </Card>

        <Card>
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-semibold">Разовые траты</h2>
            <Button variant="secondary" onClick={() => setOneTimeOpen(true)}>
              <Plus size={16} />
              Добавить
            </Button>
          </div>
          {monthOneTime.length === 0 ? (
            <EmptyState title="В этом месяце трат нет" text="Добавьте продукты, кафе или покупки." />
          ) : (
            <ul className="space-y-3">
              {monthOneTime.map((expense) => {
                const category = categoryMap.get(expense.categoryId)
                return (
                  <li key={expense.id} className="flex items-center gap-3">
                    <CategoryMark name={category?.icon ?? 'ellipsis'} color={category?.color ?? '#57534e'} />
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-medium">{expense.name}</p>
                      <p className="text-xs text-muted">
                        {category?.name ?? 'Без категории'} · {formatShortDateRu(expense.date)}
                      </p>
                    </div>
                    <p className="tabular font-semibold">{formatMoney(expense.amount, true)}</p>
                  </li>
                )
              })}
            </ul>
          )}
        </Card>
      </div>

      <Card>
        <div className="mb-4 flex items-center justify-between">
          <h2 className="font-semibold">Цели накопления</h2>
          <Link to="/goals" className="text-sm font-medium text-pine">
            Управлять
          </Link>
        </div>
        {data.goals.length === 0 ? (
          <EmptyState
            title="Целей пока нет"
            text="Создайте цель, и приложение посчитает ежемесячный взнос."
            action={
              <Link to="/goals">
                <Button>Создать цель</Button>
              </Link>
            }
          />
        ) : (
          <ul className="space-y-4">
            {data.goals.map((goal) => {
              const plan = buildGoalPlan(goal)
              return (
                <li key={goal.id} className="space-y-2">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="font-medium">{goal.name}</p>
                      <p className="text-xs text-muted">
                        {formatMoney(goal.savedAmount, true)} из {formatMoney(goal.targetAmount, true)}
                      </p>
                    </div>
                    <p className="text-sm font-semibold text-pine">
                      {plan.isCompleted
                        ? 'Готово'
                        : plan.remainingThisMonth === 0
                          ? 'взнос сделан'
                          : `отложить ${formatMoney(plan.remainingThisMonth, true)}`}
                    </p>
                  </div>
                  <ProgressBar value={plan.progressRatio} />
                  {!plan.isCompleted ? (
                    <p className="text-sm text-muted">
                      {plan.remainingThisMonth === 0
                        ? `В этом месяце взнос на цель «${goal.name}» уже сделан.`
                        : plan.missedPreviousPayment
                          ? `Прошлый взнос пропущен. В этом месяце нужно отложить ${formatMoney(plan.remainingThisMonth, true)} на цель «${goal.name}».`
                          : `В этом месяце нужно отложить ${formatMoney(plan.remainingThisMonth, true)} на цель «${goal.name}».`}
                    </p>
                  ) : null}
                </li>
              )
            })}
          </ul>
        )}
      </Card>

      <Modal title="Новый доход" open={incomeOpen} onClose={() => setIncomeOpen(false)}>
        <IncomeForm onSaved={() => setIncomeOpen(false)} />
      </Modal>
      <Modal title="Постоянный расход" open={recurringOpen} onClose={() => setRecurringOpen(false)}>
        <RecurringExpenseForm categories={data.categories} onSaved={() => setRecurringOpen(false)} />
      </Modal>
      <Modal title="Разовая трата" open={oneTimeOpen} onClose={() => setOneTimeOpen(false)}>
        <OneTimeExpenseForm categories={data.categories} onSaved={() => setOneTimeOpen(false)} />
      </Modal>
    </div>
  )
}
