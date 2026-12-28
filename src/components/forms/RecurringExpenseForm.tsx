import { useState, type FormEvent } from 'react'
import { saveRecurringExpense } from '../../db/repository'
import { parseMoneyInput } from '../../lib/money'
import type { Category, RecurringExpense } from '../../types/models'
import { Button, Field, Input, Select } from '../ui'

export function RecurringExpenseForm({
  categories,
  initial,
  onSaved,
}: {
  categories: Category[]
  initial?: RecurringExpense
  onSaved: () => void
}) {
  const [name, setName] = useState(initial?.name ?? '')
  const [amount, setAmount] = useState(initial ? String(initial.amount) : '')
  const defaultCategoryId =
    categories.find((category) => category.id === 'cat-housing')?.id ?? categories[0]?.id ?? ''
  const [categoryId, setCategoryId] = useState(initial?.categoryId ?? defaultCategoryId)
  const [dayOfMonth, setDayOfMonth] = useState(String(initial?.dayOfMonth ?? 1))
  const [error, setError] = useState<string | null>(null)

  async function handleSubmit(event: FormEvent) {
    event.preventDefault()
    const parsedAmount = parseMoneyInput(amount)
    const day = Number(dayOfMonth)

    if (!name.trim()) {
      setError('Укажите название расхода.')
      return
    }
    if (parsedAmount === null || parsedAmount <= 0) {
      setError('Введите сумму больше нуля.')
      return
    }
    if (!categoryId) {
      setError('Выберите категорию.')
      return
    }
    if (!Number.isInteger(day) || day < 1 || day > 31) {
      setError('День месяца должен быть от 1 до 31.')
      return
    }

    await saveRecurringExpense({
      id: initial?.id,
      name,
      amount: parsedAmount,
      categoryId,
      dayOfMonth: day,
    })
    onSaved()
  }

  return (
    <form className="space-y-4" onSubmit={handleSubmit}>
      <Field label="Название">
        <Input value={name} onChange={(event) => setName(event.target.value)} placeholder="Аренда" />
      </Field>
      <Field label="Сумма, ₽">
        <Input inputMode="decimal" value={amount} onChange={(event) => setAmount(event.target.value)} />
      </Field>
      <Field label="Категория">
        <Select value={categoryId} onChange={(event) => setCategoryId(event.target.value)}>
          {categories.map((category) => (
            <option key={category.id} value={category.id}>
              {category.name}
            </option>
          ))}
        </Select>
      </Field>
      <Field label="День списания" hint="Если в месяце меньше дней, расход всё равно учитывается в этом месяце.">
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
        {initial ? 'Сохранить расход' : 'Добавить расход'}
      </Button>
    </form>
  )
}
