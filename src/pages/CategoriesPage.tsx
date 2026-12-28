import { useState } from 'react'
import { Pencil, Plus, Trash2 } from 'lucide-react'
import { CategoryMark } from '../components/CategoryIcon'
import { CategoryForm } from '../components/forms/CategoryForm'
import { Button, Card, Modal } from '../components/ui'
import { deleteCategory } from '../db/repository'
import { useMoneyData } from '../hooks/useMoneyData'
import type { Category } from '../types/models'

export function CategoriesPage() {
  const data = useMoneyData()
  const [editor, setEditor] = useState<Category | 'new' | null>(null)
  const [error, setError] = useState<string | null>(null)

  async function removeCategory(id: string) {
    if (!window.confirm('Удалить категорию?')) return
    try {
      setError(null)
      await deleteCategory(id)
    } catch (cause: unknown) {
      setError(cause instanceof Error ? cause.message : 'Не удалось удалить категорию.')
    }
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm text-muted">Встроенные и свои категории</p>
          <h1 className="mt-1 text-3xl font-semibold tracking-tight">Категории</h1>
        </div>
        <Button onClick={() => setEditor('new')}>
          <Plus size={16} />
          Добавить
        </Button>
      </div>

      {error ? <p className="text-sm text-rose">{error}</p> : null}

      <Card>
        <ul className="divide-y divide-line">
          {data.categories.map((category) => (
            <li key={category.id} className="flex items-center gap-3 py-3">
              <CategoryMark name={category.icon} color={category.color} />
              <div className="min-w-0 flex-1">
                <p className="font-medium">{category.name}</p>
                <p className="text-xs text-muted">{category.isBuiltIn ? 'Встроенная' : 'Своя'}</p>
              </div>
              <button className="grid h-9 w-9 place-items-center rounded-full hover:bg-paper-2" onClick={() => setEditor(category)} aria-label="Редактировать категорию">
                <Pencil size={16} />
              </button>
              <button className="grid h-9 w-9 place-items-center rounded-full hover:bg-rose-soft" onClick={() => removeCategory(category.id)} aria-label="Удалить категорию">
                <Trash2 size={16} />
              </button>
            </li>
          ))}
        </ul>
      </Card>

      <Modal
        title={editor === 'new' ? 'Новая категория' : 'Категория'}
        open={editor !== null}
        onClose={() => setEditor(null)}
      >
        <CategoryForm
          initial={editor && editor !== 'new' ? editor : undefined}
          onSaved={() => setEditor(null)}
        />
      </Modal>
    </div>
  )
}
