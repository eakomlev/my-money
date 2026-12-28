import {
  useEffect,
  type ButtonHTMLAttributes,
  type InputHTMLAttributes,
  type ReactNode,
  type SelectHTMLAttributes,
  type TextareaHTMLAttributes,
} from 'react'
import { ChevronLeft, ChevronRight, X } from 'lucide-react'
import { formatMonthName, parseMonthKey } from '../lib/dates'

export function Card({
  children,
  className = '',
}: {
  children: ReactNode
  className?: string
}) {
  return (
    <section className={`rounded-3xl border border-line bg-card p-5 shadow-[0_10px_30px_rgba(28,36,33,0.04)] ${className}`}>
      {children}
    </section>
  )
}

export function Button({
  variant = 'primary',
  className = '',
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger' | 'inverse'
}) {
  const styles = {
    primary: 'bg-pine text-white hover:bg-pine-dark',
    secondary: 'bg-paper-2 text-ink hover:bg-line',
    ghost: 'bg-transparent text-ink hover:bg-paper-2',
    danger: 'bg-rose-soft text-rose hover:bg-[#f8d5df]',
    inverse: 'bg-white text-pine hover:bg-paper',
  }[variant]

  return (
    <button
      className={`inline-flex items-center justify-center gap-2 rounded-2xl px-4 py-2.5 text-sm font-semibold transition disabled:cursor-not-allowed disabled:opacity-50 ${styles} ${className}`}
      {...props}
    />
  )
}

export function Field({
  label,
  hint,
  children,
}: {
  label: string
  hint?: string
  children: ReactNode
}) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-sm font-medium text-ink">{label}</span>
      {children}
      {hint ? <span className="mt-1 block text-xs text-muted">{hint}</span> : null}
    </label>
  )
}

const controlClass =
  'w-full rounded-2xl border border-line bg-white px-3.5 py-2.5 text-ink outline-none transition focus:border-pine focus:ring-4 focus:ring-pine/10'

export function Input(props: InputHTMLAttributes<HTMLInputElement>) {
  return <input className={controlClass} {...props} />
}

export function Select(props: SelectHTMLAttributes<HTMLSelectElement>) {
  return <select className={controlClass} {...props} />
}

export function Textarea(props: TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return <textarea className={`${controlClass} min-h-24 resize-y`} {...props} />
}

export function Modal({
  title,
  open,
  onClose,
  children,
}: {
  title: string
  open: boolean
  onClose: () => void
  children: ReactNode
}) {
  useEffect(() => {
    if (!open) return
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, onClose])

  if (!open) return null

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-ink/40 p-0 sm:items-center sm:p-6">
      <button className="absolute inset-0 cursor-default" aria-label="Закрыть" onClick={onClose} />
      <div className="relative z-10 max-h-[92dvh] w-full overflow-y-auto rounded-t-3xl bg-card p-5 shadow-2xl sm:max-w-lg sm:rounded-3xl">
        <div className="mb-4 flex items-center justify-between gap-3">
          <h2 className="text-lg font-semibold">{title}</h2>
          <button
            className="grid h-9 w-9 place-items-center rounded-full hover:bg-paper-2"
            onClick={onClose}
            aria-label="Закрыть"
          >
            <X size={18} />
          </button>
        </div>
        {children}
      </div>
    </div>
  )
}

export function EmptyState({
  title,
  text,
  action,
}: {
  title: string
  text: string
  action?: ReactNode
}) {
  return (
    <div className="rounded-3xl border border-dashed border-line px-5 py-10 text-center">
      <p className="font-semibold">{title}</p>
      <p className="mt-1 text-sm text-muted">{text}</p>
      {action ? <div className="mt-4">{action}</div> : null}
    </div>
  )
}

export function ProgressBar({ value, color = '#1f6f5b' }: { value: number; color?: string }) {
  const width = `${Math.round(Math.min(1, Math.max(0, value)) * 100)}%`
  return (
    <div className="h-2.5 overflow-hidden rounded-full bg-paper-2">
      <div className="h-full rounded-full transition-all" style={{ width, backgroundColor: color }} />
    </div>
  )
}

export function MonthSwitcher({
  monthKey,
  onPrev,
  onNext,
}: {
  monthKey: string
  onPrev: () => void
  onNext: () => void
}) {
  const year = parseMonthKey(monthKey).getFullYear()

  return (
    <div className="flex w-full items-center rounded-2xl border border-line bg-card p-1 shadow-[0_8px_20px_rgba(28,36,33,0.04)]">
      <button
        type="button"
        className="grid h-11 w-11 shrink-0 place-items-center rounded-xl text-muted transition hover:bg-pine-soft hover:text-pine"
        onClick={onPrev}
        aria-label="Предыдущий месяц"
      >
        <ChevronLeft size={18} strokeWidth={2} />
      </button>
      <div className="min-w-0 flex-1 px-2 text-center">
        <p className="text-sm font-semibold leading-none text-ink">{formatMonthName(monthKey)}</p>
        <p className="mt-1 text-[11px] font-medium tracking-wide text-muted">{year}</p>
      </div>
      <button
        type="button"
        className="grid h-11 w-11 shrink-0 place-items-center rounded-xl text-muted transition hover:bg-pine-soft hover:text-pine"
        onClick={onNext}
        aria-label="Следующий месяц"
      >
        <ChevronRight size={18} strokeWidth={2} />
      </button>
    </div>
  )
}
