import { useState } from 'react'
import { Pencil, Plus, Trash2 } from 'lucide-react'
import { ContributionForm } from '../components/forms/ContributionForm'
import { GoalForm } from '../components/forms/GoalForm'
import { Button, Card, EmptyState, Modal, ProgressBar } from '../components/ui'
import { deleteGoal } from '../db/repository'
import { useMoneyData } from '../hooks/useMoneyData'
import { formatDateRu } from '../lib/dates'
import { formatMoney } from '../lib/money'
import { buildGoalPlan } from '../lib/savingsPlan'
import type { SavingsGoal } from '../types/models'

export function GoalsPage() {
  const data = useMoneyData()
  const [editor, setEditor] = useState<SavingsGoal | 'new' | null>(null)
  const [contributionGoal, setContributionGoal] = useState<SavingsGoal | null>(null)

  async function removeGoal(id: string) {
    if (window.confirm('Удалить цель накопления?')) {
      await deleteGoal(id)
    }
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm text-muted">План с учётом срока и процентов</p>
          <h1 className="mt-1 text-3xl font-semibold tracking-tight">Цели</h1>
        </div>
        <Button onClick={() => setEditor('new')}>
          <Plus size={16} />
          Новая цель
        </Button>
      </div>

      {data.goals.length === 0 ? (
        <EmptyState
          title="Целей пока нет"
          text="Например: накопить на отпуск 300 000 ₽ к выбранной дате."
          action={<Button onClick={() => setEditor('new')}>Создать цель</Button>}
        />
      ) : (
        <div className="grid gap-4">
          {data.goals.map((goal) => {
            const plan = buildGoalPlan(goal)
            return (
              <Card key={goal.id}>
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h2 className="text-lg font-semibold">{goal.name}</h2>
                    <p className="mt-1 text-sm text-muted">К {formatDateRu(goal.targetDate)}</p>
                  </div>
                  <div className="flex">
                    <button className="grid h-9 w-9 place-items-center rounded-full hover:bg-paper-2" onClick={() => setEditor(goal)} aria-label="Редактировать цель">
                      <Pencil size={16} />
                    </button>
                    <button className="grid h-9 w-9 place-items-center rounded-full hover:bg-rose-soft" onClick={() => removeGoal(goal.id)} aria-label="Удалить цель">
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>

                <div className="mt-4 flex items-end justify-between gap-3">
                  <p className="tabular text-2xl font-semibold">{formatMoney(goal.savedAmount, true)}</p>
                  <p className="text-sm text-muted">из {formatMoney(goal.targetAmount, true)}</p>
                </div>
                <div className="mt-3">
                  <ProgressBar value={plan.progressRatio} />
                </div>

                <div className="mt-4 grid gap-3 sm:grid-cols-3">
                  <div className="rounded-2xl bg-paper px-3 py-3">
                    <p className="text-xs text-muted">В этом месяце</p>
                    <p className="tabular mt-1 font-semibold">{formatMoney(plan.remainingThisMonth, true)}</p>
                  </div>
                  <div className="rounded-2xl bg-paper px-3 py-3">
                    <p className="text-xs text-muted">Осталось месяцев</p>
                    <p className="mt-1 font-semibold">{plan.monthsRemaining}</p>
                  </div>
                  <div className="rounded-2xl bg-paper px-3 py-3">
                    <p className="text-xs text-muted">Ставка</p>
                    <p className="mt-1 font-semibold">{goal.annualRate ? `${goal.annualRate}%` : 'без процентов'}</p>
                  </div>
                </div>

                <p className="mt-4 text-sm text-muted">
                  {plan.isCompleted
                    ? 'Цель уже достигнута.'
                    : plan.isOverdue
                      ? `Срок прошёл. Чтобы закрыть цель, нужно ещё ${formatMoney(goal.targetAmount - goal.savedAmount, true)}.`
                      : plan.coveredByInterest
                        ? 'Текущих накоплений и процентов достаточно, дополнительные взносы не нужны.'
                        : plan.remainingThisMonth === 0
                          ? `В этом месяце взнос на цель «${goal.name}» уже сделан.`
                          : plan.missedPreviousPayment
                            ? `Прошлый взнос был пропущен или меньше плана. Платёж пересчитан: в этом месяце нужно отложить ${formatMoney(plan.remainingThisMonth, true)} на цель «${goal.name}».`
                            : `В этом месяце нужно отложить ${formatMoney(plan.remainingThisMonth, true)} на цель «${goal.name}».`}
                </p>

                {!plan.isCompleted ? (
                  <Button className="mt-4" variant="secondary" onClick={() => setContributionGoal(goal)}>
                    Внести сумму
                  </Button>
                ) : null}
              </Card>
            )
          })}
        </div>
      )}

      <Modal
        title={editor === 'new' ? 'Новая цель' : 'Цель накопления'}
        open={editor !== null}
        onClose={() => setEditor(null)}
      >
        <GoalForm
          initial={editor && editor !== 'new' ? editor : undefined}
          onSaved={() => setEditor(null)}
        />
      </Modal>
      <Modal
        title={contributionGoal ? `Взнос: ${contributionGoal.name}` : 'Взнос'}
        open={contributionGoal !== null}
        onClose={() => setContributionGoal(null)}
      >
        {contributionGoal ? (
          <ContributionForm
            goalId={contributionGoal.id}
            suggestedAmount={buildGoalPlan(contributionGoal).remainingThisMonth}
            onSaved={() => setContributionGoal(null)}
          />
        ) : null}
      </Modal>
    </div>
  )
}
