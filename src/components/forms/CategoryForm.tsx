import { useState, type FormEvent } from 'react'
import { CATEGORY_COLORS, CATEGORY_ICONS } from '../../db/defaults'
import { saveCategory } from '../../db/repository'
import type { Category } from '../../types/models'
import { CategoryIcon } from '../CategoryIcon'
import { Button, Field, Input } from '../ui'

export function CategoryForm({
  initial,
  onSaved,
}: {
  initial?: Category
  onSaved: () => void
}) {
  const [name, setName] = useState(initial?.name ?? '')
  const [color, setColor] = useState(initial?.color ?? CATEGORY_COLORS[0])
  const [icon, setIcon] = useState(initial?.icon ?? CATEGORY_ICONS[0])
  const [error, setError] = useState<string | null>(null)

  async function handleSubmit(event: FormEvent) {
    event.preventDefault()
    if (!name.trim()) {
      setError('Укажите название категории.')
      return
    }

    await saveCategory({
      id: initial?.id,
      name,
      color,
      icon,
      isBuiltIn: initial?.isBuiltIn,
    })
    onSaved()
  }

  return (
    <form className="space-y-4" onSubmit={handleSubmit}>
      <Field label="Название">
        <Input value={name} onChange={(event) => setName(event.target.value)} placeholder="Путешествия" />
      </Field>
      <Field label="Цвет">
        <div className="flex flex-wrap gap-2">
          {CATEGORY_COLORS.map((item) => (
            <button
              key={item}
              type="button"
              className={`h-8 w-8 rounded-full border-2 ${color === item ? 'border-ink' : 'border-transparent'}`}
              style={{ backgroundColor: item }}
              onClick={() => setColor(item)}
              aria-label={item}
            />
          ))}
        </div>
      </Field>
      <Field label="Иконка">
        <div className="grid grid-cols-5 gap-2 sm:grid-cols-8">
          {CATEGORY_ICONS.map((item) => (
            <button
              key={item}
              type="button"
              className={`grid h-10 place-items-center rounded-2xl border ${
                icon === item ? 'border-pine bg-pine-soft' : 'border-line bg-white'
              }`}
              onClick={() => setIcon(item)}
              aria-label={item}
            >
              <CategoryIcon name={item} color={color} />
            </button>
          ))}
        </div>
      </Field>
      {error ? <p className="text-sm text-rose">{error}</p> : null}
      <Button type="submit" className="w-full">
        {initial ? 'Сохранить категорию' : 'Добавить категорию'}
      </Button>
    </form>
  )
}
