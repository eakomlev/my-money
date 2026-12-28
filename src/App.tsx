import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { AppShell } from './components/layout/AppShell'
import { MoneyProvider } from './context/MoneyProvider'
import { CategoriesPage } from './pages/CategoriesPage'
import { DashboardPage } from './pages/DashboardPage'
import { ExpensesPage } from './pages/ExpensesPage'
import { GoalsPage } from './pages/GoalsPage'
import { IncomesPage } from './pages/IncomesPage'

export default function App() {
  return (
    <MoneyProvider>
      <BrowserRouter basename={import.meta.env.BASE_URL}>
        <Routes>
          <Route element={<AppShell />}>
            <Route index element={<DashboardPage />} />
            <Route path="incomes" element={<IncomesPage />} />
            <Route path="expenses" element={<ExpensesPage />} />
            <Route path="goals" element={<GoalsPage />} />
            <Route path="categories" element={<CategoriesPage />} />
            <Route path="settings" element={<Navigate to="/incomes" replace />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </MoneyProvider>
  )
}
