import { useState, type FormEvent } from 'react'
import { saveOneTimeExpense } from '../../db/repository'
import { todayISO } from '../../lib/dates'
import { parseMoneyInput } from '../../lib/money'
import type { Category, OneTimeExpense } from '../../types/models'
import { Button, Field, Input, Select } from '../ui'

export function OneTimeExpenseForm({
  categories,
  initial,
  onSaved,
}: {
  categories: Category[]
  initial?: OneTimeExpense
  onSaved: () => void
}) {
  const [name, setName] = useState(initial?.name ?? '')
  const [amount, setAmount] = useState(initial ? String(initial.amount) : '')
  const defaultCategoryId =
    categories.find((category) => category.id === 'cat-food')?.id ?? categories[0]?.id ?? ''
  const [categoryId, setCategoryId] = useState(initial?.categoryId ?? defaultCategoryId)
  const [date, setDate] = useState(initial?.date ?? todayISO())
  const [error, setError] = useState<string | null>(null)

  async function handleSubmit(event: FormEvent) {
    event.preventDefault()
    const parsedAmount = parseMoneyInput(amount)

    if (!name.trim()) {
      setError('Укажите название траты.')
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
    if (!date) {
      setError('Укажите дату.')
      return
    }

    await saveOneTimeExpense({
      id: initial?.id,
      name,
      amount: parsedAmount,
      categoryId,
      date,
    })
    onSaved()
  }

  return (
    <form className="space-y-4" onSubmit={handleSubmit}>
      <Field label="Название">
        <Input value={name} onChange={(event) => setName(event.target.value)} placeholder="Продукты" />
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
      <Field label="Дата">
        <Input type="date" value={date} onChange={(event) => setDate(event.target.value)} />
      </Field>
      {error ? <p className="text-sm text-rose">{error}</p> : null}
      <Button type="submit" className="w-full">
        {initial ? 'Сохранить трату' : 'Добавить трату'}
      </Button>
    </form>
  )
}
