import type { Category } from '../types/models'

export const CATEGORY_ICONS = [
  'shopping-cart',
  'coffee',
  'bus',
  'home',
  'zap',
  'smartphone',
  'clapperboard',
  'heart-pulse',
  'shirt',
  'repeat',
  'landmark',
  'ellipsis',
  'gift',
  'briefcase',
  'graduation-cap',
  'plane',
  'baby',
  'dumbbell',
  'wrench',
  'paw-print',
] as const

export type CategoryIconName = (typeof CATEGORY_ICONS)[number]

export const CATEGORY_COLORS = [
  '#1f6f5b',
  '#c2410c',
  '#1d4ed8',
  '#7c3aed',
  '#b45309',
  '#0e7490',
  '#be185d',
  '#be123c',
  '#4338ca',
  '#3f6212',
  '#57534e',
  '#0369a1',
] as const

export const DEFAULT_CATEGORIES: Category[] = [
  { id: 'cat-food', name: 'Продукты', color: '#1f6f5b', icon: 'shopping-cart', isBuiltIn: true },
  { id: 'cat-cafe', name: 'Кафе', color: '#c2410c', icon: 'coffee', isBuiltIn: true },
  { id: 'cat-transport', name: 'Транспорт', color: '#1d4ed8', icon: 'bus', isBuiltIn: true },
  { id: 'cat-housing', name: 'Жильё', color: '#4338ca', icon: 'home', isBuiltIn: true },
  { id: 'cat-utilities', name: 'Коммуналка', color: '#b45309', icon: 'zap', isBuiltIn: true },
  { id: 'cat-telecom', name: 'Связь', color: '#0e7490', icon: 'smartphone', isBuiltIn: true },
  { id: 'cat-fun', name: 'Развлечения', color: '#7c3aed', icon: 'clapperboard', isBuiltIn: true },
  { id: 'cat-health', name: 'Здоровье', color: '#be123c', icon: 'heart-pulse', isBuiltIn: true },
  { id: 'cat-clothes', name: 'Одежда', color: '#be185d', icon: 'shirt', isBuiltIn: true },
  { id: 'cat-subscriptions', name: 'Подписки', color: '#0369a1', icon: 'repeat', isBuiltIn: true },
  { id: 'cat-credit', name: 'Кредит', color: '#57534e', icon: 'landmark', isBuiltIn: true },
  { id: 'cat-other', name: 'Прочее', color: '#3f6212', icon: 'ellipsis', isBuiltIn: true },
]
