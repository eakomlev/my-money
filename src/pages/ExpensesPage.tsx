import { useMemo, useState } from 'react'
import { Pencil, Plus, Trash2 } from 'lucide-react'
import { CategoryMark } from '../components/CategoryIcon'
import { OneTimeExpenseForm } from '../components/forms/OneTimeExpenseForm'
import { RecurringExpenseForm } from '../components/forms/RecurringExpenseForm'
import { Button, Card, EmptyState, Modal, MonthSwitcher, Select } from '../components/ui'
import { deleteOneTimeExpense, deleteRecurringExpense } from '../db/repository'
import { useMoneyData } from '../hooks/useMoneyData'
import { filterByCategory, filterOneTimeByMonth, sumAmounts } from '../lib/balance'
import { currentMonthKey, formatShortDateRu, shiftMonth } from '../lib/dates'
import { formatMoney } from '../lib/money'
import type { OneTimeExpense, RecurringExpense } from '../types/models'

type Tab = 'recurring' | 'one-time'

export function ExpensesPage() {
  const data = useMoneyData()
  const [tab, setTab] = useState<Tab>('one-time')
  const [monthKey, setMonthKey] = useState(currentMonthKey)
  const [categoryId, setCategoryId] = useState<string | 'all'>('all')
  const [recurringEditor, setRecurringEditor] = useState<RecurringExpense | 'new' | null>(null)
  const [oneTimeEditor, setOneTimeEditor] = useState<OneTimeExpense | 'new' | null>(null)

  const categoryMap = useMemo(
    () => new Map(data.categories.map((category) => [category.id, category])),
    [data.categories],
  )

  const recurring = filterByCategory(data.recurringExpenses, categoryId)
  const oneTime = filterByCategory(filterOneTimeByMonth(data.oneTimeExpenses, monthKey), categoryId)

  async function removeRecurring(id: string) {
    if (window.confirm('Удалить постоянный расход?')) {
      await deleteRecurringExpense(id)
    }
  }

  async function removeOneTime(id: string) {
    if (window.confirm('Удалить разовую трату?')) {
      await deleteOneTimeExpense(id)
    }
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm text-muted">Фильтры по месяцу и категории</p>
          <h1 className="mt-1 text-3xl font-semibold tracking-tight">Расходы</h1>
        </div>
        <Button onClick={() => (tab === 'recurring' ? setRecurringEditor('new') : setOneTimeEditor('new'))}>
          <Plus size={16} />
          Добавить
        </Button>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="inline-flex rounded-full border border-line bg-card p-1">
          <button
            className={`rounded-full px-4 py-2 text-sm font-medium ${tab === 'one-time' ? 'bg-pine text-white' : ''}`}
            onClick={() => setTab('one-time')}
          >
            Разовые
          </button>
          <button
            className={`rounded-full px-4 py-2 text-sm font-medium ${tab === 'recurring' ? 'bg-pine text-white' : ''}`}
            onClick={() => setTab('recurring')}
          >
            Постоянные
          </button>
        </div>
        <div className="flex flex-col gap-3">
          {tab === 'one-time' ? (
            <MonthSwitcher
              monthKey={monthKey}
              onPrev={() => setMonthKey((value) => shiftMonth(value, -1))}
              onNext={() => setMonthKey((value) => shiftMonth(value, 1))}
            />
          ) : null}
          <Select value={categoryId} onChange={(event) => setCategoryId(event.target.value)}>
            <option value="all">Все категории</option>
            {data.categories.map((category) => (
              <option key={category.id} value={category.id}>
                {category.name}
              </option>
            ))}
          </Select>
        </div>
      </div>

      <Card>
        <div className="mb-4 flex items-center justify-between">
          <h2 className="font-semibold">{tab === 'recurring' ? 'Постоянные расходы' : 'Разовые траты'}</h2>
          <p className="tabular text-sm font-semibold">
            {formatMoney(sumAmounts(tab === 'recurring' ? recurring : oneTime), true)}
          </p>
        </div>

        {tab === 'recurring' ? (
          recurring.length === 0 ? (
            <EmptyState title="Нет постоянных расходов" text="Добавьте регулярный платёж или смените фильтр." />
          ) : (
            <ul className="divide-y divide-line">
              {recurring.map((expense) => {
                const category = categoryMap.get(expense.categoryId)
                return (
                  <li key={expense.id} className="flex items-start gap-3 py-3">
                    <CategoryMark name={category?.icon ?? 'ellipsis'} color={category?.color ?? '#57534e'} />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-start justify-between gap-3">
                        <p className="font-medium">{expense.name}</p>
                        <p className="tabular shrink-0 font-semibold">{formatMoney(expense.amount, true)}</p>
                      </div>
                      <p className="text-xs text-muted">
                        {category?.name ?? 'Без категории'} · {expense.dayOfMonth} числа
                      </p>
                    </div>
                    <button className="grid h-9 w-9 place-items-center rounded-full hover:bg-paper-2" onClick={() => setRecurringEditor(expense)} aria-label="Редактировать расход">
                      <Pencil size={16} />
                    </button>
                    <button className="grid h-9 w-9 place-items-center rounded-full hover:bg-rose-soft" onClick={() => removeRecurring(expense.id)} aria-label="Удалить расход">
                      <Trash2 size={16} />
                    </button>
                  </li>
                )
              })}
            </ul>
          )
        ) : oneTime.length === 0 ? (
          <EmptyState title="Нет разовых трат" text="За выбранный месяц записей нет." />
        ) : (
          <ul className="divide-y divide-line">
            {oneTime.map((expense) => {
              const category = categoryMap.get(expense.categoryId)
              return (
                <li key={expense.id} className="flex items-start gap-3 py-3">
                  <CategoryMark name={category?.icon ?? 'ellipsis'} color={category?.color ?? '#57534e'} />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-3">
                      <p className="font-medium">{expense.name}</p>
                      <p className="tabular shrink-0 font-semibold">{formatMoney(expense.amount, true)}</p>
                    </div>
                    <p className="text-xs text-muted">
                      {category?.name ?? 'Без категории'} · {formatShortDateRu(expense.date)}
                    </p>
                  </div>
                  <button className="grid h-9 w-9 place-items-center rounded-full hover:bg-paper-2" onClick={() => setOneTimeEditor(expense)} aria-label="Редактировать трату">
                    <Pencil size={16} />
                  </button>
                  <button className="grid h-9 w-9 place-items-center rounded-full hover:bg-rose-soft" onClick={() => removeOneTime(expense.id)} aria-label="Удалить трату">
                    <Trash2 size={16} />
                  </button>
                </li>
              )
            })}
          </ul>
        )}
      </Card>

      <Modal
        title={recurringEditor === 'new' ? 'Новый постоянный расход' : 'Постоянный расход'}
        open={recurringEditor !== null}
        onClose={() => setRecurringEditor(null)}
      >
        <RecurringExpenseForm
          categories={data.categories}
          initial={recurringEditor && recurringEditor !== 'new' ? recurringEditor : undefined}
          onSaved={() => setRecurringEditor(null)}
        />
      </Modal>
      <Modal
        title={oneTimeEditor === 'new' ? 'Новая разовая трата' : 'Разовая трата'}
        open={oneTimeEditor !== null}
        onClose={() => setOneTimeEditor(null)}
      >
        <OneTimeExpenseForm
          categories={data.categories}
          initial={oneTimeEditor && oneTimeEditor !== 'new' ? oneTimeEditor : undefined}
          onSaved={() => setOneTimeEditor(null)}
        />
      </Modal>
    </div>
  )
}
