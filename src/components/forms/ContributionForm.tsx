import { useState, type FormEvent } from 'react'
import { addGoalContribution } from '../../db/repository'
import { parseMoneyInput } from '../../lib/money'
import { Button, Field, Input } from '../ui'

export function ContributionForm({
  goalId,
  suggestedAmount,
  onSaved,
}: {
  goalId: string
  suggestedAmount: number
  onSaved: () => void
}) {
  const [amount, setAmount] = useState(suggestedAmount > 0 ? String(suggestedAmount) : '')
  const [error, setError] = useState<string | null>(null)

  async function handleSubmit(event: FormEvent) {
    event.preventDefault()
    const parsed = parseMoneyInput(amount)
    if (parsed === null || parsed <= 0) {
      setError('Введите сумму взноса больше нуля.')
      return
    }
    await addGoalContribution(goalId, parsed)
    onSaved()
  }

  return (
    <form className="space-y-4" onSubmit={handleSubmit}>
      <Field label="Сумма взноса, ₽">
        <Input inputMode="decimal" value={amount} onChange={(event) => setAmount(event.target.value)} autoFocus />
      </Field>
      {error ? <p className="text-sm text-rose">{error}</p> : null}
      <Button type="submit" className="w-full">
        Зачислить на цель
      </Button>
    </form>
  )
}
