import { NavLink, Outlet } from 'react-router-dom'
import { Banknote, LayoutDashboard, Receipt, Tags, Target, Wallet } from 'lucide-react'

const NAV = [
  { to: '/', label: 'Обзор', icon: LayoutDashboard },
  { to: '/incomes', label: 'Доходы', icon: Banknote },
  { to: '/expenses', label: 'Расходы', icon: Receipt },
  { to: '/goals', label: 'Цели', icon: Target },
  { to: '/categories', label: 'Категории', icon: Tags },
]

export function AppShell() {
  return (
    <div className="mx-auto flex min-h-dvh max-w-6xl">
      <aside className="sticky top-0 hidden h-dvh w-60 shrink-0 flex-col border-r border-line/80 px-4 py-6 md:flex">
        <div className="mb-8 flex items-center gap-3 px-2">
          <span className="grid h-10 w-10 place-items-center rounded-2xl bg-pine text-white">
            <Wallet size={18} />
          </span>
          <div>
            <p className="font-semibold">My Money</p>
            <p className="text-xs text-muted">Офлайн-учёт</p>
          </div>
        </div>
        <nav className="flex flex-1 flex-col gap-1">
          {NAV.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/'}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-2xl px-3 py-2.5 text-sm font-medium transition ${
                  isActive ? 'bg-pine text-white' : 'text-ink hover:bg-paper-2'
                }`
              }
            >
              <item.icon size={18} />
              {item.label}
            </NavLink>
          ))}
        </nav>
        <p className="px-2 text-xs leading-5 text-muted">Все данные хранятся только на этом устройстве.</p>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex items-center justify-between px-4 pb-2 pt-4 md:hidden">
          <div className="flex items-center gap-2">
            <span className="grid h-9 w-9 place-items-center rounded-2xl bg-pine text-white">
              <Wallet size={16} />
            </span>
            <span className="font-semibold">My Money</span>
          </div>
        </header>

        <main className="flex-1 px-4 pb-28 pt-2 md:px-8 md:pb-10 md:pt-8">
          <Outlet />
        </main>
      </div>

      <nav className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-card/95 px-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] pt-2 backdrop-blur md:hidden">
        <div className="mx-auto grid max-w-lg grid-cols-5 gap-1">
          {NAV.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/'}
              className={({ isActive }) =>
                `flex flex-col items-center gap-1 rounded-2xl px-1 py-2 text-[11px] font-medium ${
                  isActive ? 'bg-pine-soft text-pine' : 'text-muted'
                }`
              }
            >
              <item.icon size={18} />
              {item.label}
            </NavLink>
          ))}
        </div>
      </nav>
    </div>
  )
}
