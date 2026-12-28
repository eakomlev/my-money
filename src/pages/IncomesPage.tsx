import { useState } from 'react'
import { Pencil, Plus, Trash2 } from 'lucide-react'
import { IncomeForm } from '../components/forms/IncomeForm'
import { Button, Card, EmptyState, Modal } from '../components/ui'
import { deleteIncome } from '../db/repository'
import { useMoneyData } from '../hooks/useMoneyData'
import { formatMoney } from '../lib/money'
import type { Income } from '../types/models'

export function IncomesPage() {
  const data = useMoneyData()
  const [editor, setEditor] = useState<Income | 'new' | null>(null)

  async function removeIncome(id: string) {
    if (window.confirm('Удалить этот доход?')) {
      await deleteIncome(id)
    }
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm text-muted">Можно указать несколько источников</p>
          <h1 className="mt-1 text-3xl font-semibold tracking-tight">Доходы</h1>
        </div>
        <Button onClick={() => setEditor('new')}>
          <Plus size={16} />
          Добавить
        </Button>
      </div>

      <Card>
        <p className="text-sm text-muted">Сумма за месяц</p>
        <p className="tabular mt-1 text-3xl font-semibold">{formatMoney(data.monthlyIncome, true)}</p>
      </Card>

      <Card>
        {data.incomes.length === 0 ? (
          <EmptyState
            title="Доходов пока нет"
            text="Добавьте зарплату, подработку или другой регулярный доход."
            action={<Button onClick={() => setEditor('new')}>Добавить доход</Button>}
          />
        ) : (
          <ul className="divide-y divide-line">
            {data.incomes.map((income) => (
              <li key={income.id} className="flex items-start gap-3 py-3">
                <div className="min-w-0 flex-1">
                  <div className="flex items-start justify-between gap-3">
                    <p className="font-medium">{income.name}</p>
                    <p className="tabular shrink-0 font-semibold">{formatMoney(income.amount, true)}</p>
                  </div>
                  <p className="text-xs text-muted">{income.dayOfMonth} числа</p>
                </div>
                <button
                  className="grid h-9 w-9 place-items-center rounded-full hover:bg-paper-2"
                  onClick={() => setEditor(income)}
                  aria-label="Редактировать доход"
                >
                  <Pencil size={16} />
                </button>
                <button
                  className="grid h-9 w-9 place-items-center rounded-full hover:bg-rose-soft"
                  onClick={() => removeIncome(income.id)}
                  aria-label="Удалить доход"
                >
                  <Trash2 size={16} />
                </button>
              </li>
            ))}
          </ul>
        )}
      </Card>

      <Card>
        <h2 className="font-semibold">Хранение данных</h2>
        <p className="mt-2 text-sm leading-6 text-muted">
          Доходы, расходы, категории и цели сохраняются в IndexedDB на этом устройстве.
          Приложение работает без сервера и остаётся доступным офлайн после первой загрузки.
        </p>
      </Card>

      <Modal
        title={editor === 'new' ? 'Новый доход' : 'Доход'}
        open={editor !== null}
        onClose={() => setEditor(null)}
      >
        <IncomeForm
          initial={editor && editor !== 'new' ? editor : undefined}
          onSaved={() => setEditor(null)}
        />
      </Modal>
    </div>
  )
}
