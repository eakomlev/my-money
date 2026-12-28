import { useState, type FormEvent } from 'react'
import { saveIncome } from '../../db/repository'
import { parseMoneyInput } from '../../lib/money'
import type { Income } from '../../types/models'
import { Button, Field, Input } from '../ui'

export function IncomeForm({
  initial,
  onSaved,
}: {
  initial?: Income
  onSaved?: () => void
}) {
  const [name, setName] = useState(initial?.name ?? '')
  const [amount, setAmount] = useState(initial ? String(initial.amount) : '')
  const [dayOfMonth, setDayOfMonth] = useState(String(initial?.dayOfMonth ?? 1))
  const [error, setError] = useState<string | null>(null)

  async function handleSubmit(event: FormEvent) {
    event.preventDefault()
    const parsedAmount = parseMoneyInput(amount)
    const day = Number(dayOfMonth)

    if (!name.trim()) {
      setError('Укажите название дохода.')
      return
    }
    if (parsedAmount === null || parsedAmount <= 0) {
      setError('Введите сумму больше нуля.')
      return
    }
    if (!Number.isInteger(day) || day < 1 || day > 31) {
      setError('День месяца должен быть от 1 до 31.')
      return
    }

    await saveIncome({
      id: initial?.id,
      name,
      amount: parsedAmount,
      dayOfMonth: day,
    })
    onSaved?.()
  }

  return (
    <form className="space-y-4" onSubmit={handleSubmit}>
      <Field label="Название">
        <Input
          value={name}
          onChange={(event) => setName(event.target.value)}
          placeholder="Зарплата"
          autoFocus
        />
      </Field>
      <Field label="Сумма, ₽">
        <Input
          inputMode="decimal"
          value={amount}
          onChange={(event) => setAmount(event.target.value)}
          placeholder="120000"
        />
      </Field>
      <Field label="День поступления" hint="Если в месяце меньше дней, доход всё равно учитывается в этом месяце.">
        <Input
          type="number"
          min={1}
          max={31}
          value={dayOfMonth}
          onChange={(event) => setDayOfMonth(event.target.value)}
        />
      </Field>
      {error ? <p className="text-sm text-rose">{error}</p> : null}
      <Button type="submit" className="w-full">
        {initial ? 'Сохранить доход' : 'Добавить доход'}
      </Button>
    </form>
  )
}
