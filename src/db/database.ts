import Dexie, { type EntityTable } from 'dexie'
import type {
  AppSettings,
  Category,
  Income,
  OneTimeExpense,
  RecurringExpense,
  SavingsGoal,
} from '../types/models'
import { SETTINGS_ID } from '../types/models'
import { DEFAULT_CATEGORIES } from './defaults'

export class MoneyDatabase extends Dexie {
  settings!: EntityTable<AppSettings, 'id'>
  incomes!: EntityTable<Income, 'id'>
  categories!: EntityTable<Category, 'id'>
  recurringExpenses!: EntityTable<RecurringExpense, 'id'>
  oneTimeExpenses!: EntityTable<OneTimeExpense, 'id'>
  goals!: EntityTable<SavingsGoal, 'id'>

  constructor() {
    super('my-money')

    this.version(1).stores({
      settings: 'id',
      categories: 'id, name',
      recurringExpenses: 'id, categoryId, dayOfMonth',
      oneTimeExpenses: 'id, categoryId, date',
      goals: 'id, targetDate',
    })

    this.version(2)
      .stores({
        settings: 'id',
        incomes: 'id, dayOfMonth',
        categories: 'id, name',
        recurringExpenses: 'id, categoryId, dayOfMonth',
        oneTimeExpenses: 'id, categoryId, date',
        goals: 'id, targetDate',
      })
      .upgrade(async (tx) => {
        const settings = await tx.table('settings').get(SETTINGS_ID)
        const incomeCount = await tx.table('incomes').count()

        // Старые данные хранили один доход — переносим его в список источников.
        if (incomeCount === 0 && settings?.monthlyIncome > 0) {
          await tx.table('incomes').add({
            id: 'migrated-main-income',
            name: 'Основной доход',
            amount: settings.monthlyIncome,
            dayOfMonth: 1,
          })
        }
      })
  }
}

export const db = new MoneyDatabase()

/** Создаёт настройки и встроенные категории при первом запуске. */
export async function ensureSeedData(): Promise<void> {
  await db.transaction('rw', db.settings, db.categories, async () => {
    const settings = await db.settings.get(SETTINGS_ID)
    if (!settings) {
      await db.settings.put({ id: SETTINGS_ID, monthlyIncome: 0 })
    }

    const categoryCount = await db.categories.count()
    if (categoryCount === 0) {
      await db.categories.bulkAdd(DEFAULT_CATEGORIES)
    }
  })
}
