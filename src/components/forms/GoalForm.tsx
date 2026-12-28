import { useState, type FormEvent } from 'react'
import { saveGoal } from '../../db/repository'
import { todayISO } from '../../lib/dates'
import { parseMoneyInput } from '../../lib/money'
import type { SavingsGoal } from '../../types/models'
import { Button, Field, Input } from '../ui'

export function GoalForm({
  initial,
  onSaved,
}: {
  initial?: SavingsGoal
  onSaved: () => void
}) {
  const [name, setName] = useState(initial?.name ?? '')
  const [targetAmount, setTargetAmount] = useState(initial ? String(initial.targetAmount) : '')
  const [savedAmount, setSavedAmount] = useState(initial ? String(initial.savedAmount) : '0')
  const [targetDate, setTargetDate] = useState(initial?.targetDate ?? '')
  const [annualRate, setAnnualRate] = useState(
    initial?.annualRate !== undefined ? String(initial.annualRate) : '',
  )
  const [error, setError] = useState<string | null>(null)

  async function handleSubmit(event: FormEvent) {
    event.preventDefault()
    const parsedTarget = parseMoneyInput(targetAmount)
    const parsedSaved = parseMoneyInput(savedAmount || '0')
    const parsedRate = annualRate.trim() ? Number(annualRate.replace(',', '.')) : undefined

    if (!name.trim()) {
      setError('Укажите название цели.')
      return
    }
    if (parsedTarget === null || parsedTarget <= 0) {
      setError('Введите целевую сумму больше нуля.')
      return
    }
    if (parsedSaved === null) {
      setError('Введите корректную уже накопленную сумму.')
      return
    }
    if (!targetDate) {
      setError('Укажите желаемую дату.')
      return
    }
    if (targetDate < todayISO() && !initial) {
      setError('Дата цели должна быть сегодня или позже.')
      return
    }
    if (parsedRate !== undefined && (!Number.isFinite(parsedRate) || parsedRate < 0)) {
      setError('Ставка должна быть неотрицательным числом.')
      return
    }

    await saveGoal({
      id: initial?.id,
      createdAt: initial?.createdAt,
      name,
      targetAmount: parsedTarget,
      savedAmount: parsedSaved,
      targetDate,
      annualRate: parsedRate,
    })
    onSaved()
  }

  return (
    <form className="space-y-4" onSubmit={handleSubmit}>
      <Field label="Название">
        <Input value={name} onChange={(event) => setName(event.target.value)} placeholder="Отпуск" />
      </Field>
      <Field label="Целевая сумма, ₽">
        <Input
          inputMode="decimal"
          value={targetAmount}
          onChange={(event) => setTargetAmount(event.target.value)}
        />
      </Field>
      <Field label="Уже накоплено, ₽">
        <Input
          inputMode="decimal"
          value={savedAmount}
          onChange={(event) => setSavedAmount(event.target.value)}
        />
      </Field>
      <Field label="Желаемая дата">
        <Input type="date" value={targetDate} onChange={(event) => setTargetDate(event.target.value)} />
      </Field>
      <Field
        label="Годовая ставка, %"
        hint="Необязательно. Если деньги лежат на пополняемом вкладе, проценты уменьшат ежемесячный взнос."
      >
        <Input
          inputMode="decimal"
          value={annualRate}
          onChange={(event) => setAnnualRate(event.target.value)}
          placeholder="12"
        />
      </Field>
      {error ? <p className="text-sm text-rose">{error}</p> : null}
      <Button type="submit" className="w-full">
        {initial ? 'Сохранить цель' : 'Создать цель'}
      </Button>
    </form>
  )
}
