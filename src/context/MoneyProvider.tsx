import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'
import { ensureSeedData } from '../db/database'
import { syncGoalPlans } from '../db/repository'

const ReadyContext = createContext(false)
const PLAN_SYNC_INTERVAL_MS = 60_000

export function MoneyProvider({ children }: { children: ReactNode }) {
  const [ready, setReady] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let cancelled = false

    async function bootstrap() {
      await ensureSeedData()
      await syncGoalPlans()
      if (!cancelled) setReady(true)
    }

    bootstrap().catch((cause: unknown) => {
      const message = cause instanceof Error ? cause.message : 'Не удалось открыть локальную базу'
      if (!cancelled) setError(message)
    })

    return () => {
      cancelled = true
    }
  }, [])

  useEffect(() => {
    if (!ready) return

    const refreshPlans = () => {
      void syncGoalPlans()
    }

    const intervalId = window.setInterval(refreshPlans, PLAN_SYNC_INTERVAL_MS)
    const onVisible = () => {
      if (document.visibilityState === 'visible') refreshPlans()
    }

    window.addEventListener('focus', refreshPlans)
    document.addEventListener('visibilitychange', onVisible)

    return () => {
      window.clearInterval(intervalId)
      window.removeEventListener('focus', refreshPlans)
      document.removeEventListener('visibilitychange', onVisible)
    }
  }, [ready])

  if (error) {
    return (
      <div className="grid min-h-dvh place-items-center px-6 text-center">
        <div>
          <p className="text-lg font-semibold text-ink">Ошибка хранилища</p>
          <p className="mt-2 text-sm text-muted">{error}</p>
        </div>
      </div>
    )
  }

  if (!ready) {
    return (
      <div className="grid min-h-dvh place-items-center text-sm text-muted">
        Загружаем данные…
      </div>
    )
  }

  return <ReadyContext.Provider value={ready}>{children}</ReadyContext.Provider>
}

export function useMoneyReady(): boolean {
  return useContext(ReadyContext)
}
