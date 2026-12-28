import {
  Baby,
  Briefcase,
  Bus,
  Clapperboard,
  Coffee,
  Dumbbell,
  Ellipsis,
  Gift,
  GraduationCap,
  HeartPulse,
  Home,
  Landmark,
  PawPrint,
  Plane,
  Repeat,
  Shirt,
  ShoppingCart,
  Smartphone,
  Wrench,
  Zap,
  type LucideIcon,
} from 'lucide-react'

const ICONS: Record<string, LucideIcon> = {
  'shopping-cart': ShoppingCart,
  coffee: Coffee,
  bus: Bus,
  home: Home,
  zap: Zap,
  smartphone: Smartphone,
  clapperboard: Clapperboard,
  'heart-pulse': HeartPulse,
  shirt: Shirt,
  repeat: Repeat,
  landmark: Landmark,
  ellipsis: Ellipsis,
  gift: Gift,
  briefcase: Briefcase,
  'graduation-cap': GraduationCap,
  plane: Plane,
  baby: Baby,
  dumbbell: Dumbbell,
  wrench: Wrench,
  'paw-print': PawPrint,
}

interface CategoryIconProps {
  name: string
  color?: string
  size?: number
  className?: string
}

export function CategoryIcon({ name, color, size = 18, className }: CategoryIconProps) {
  const Icon = ICONS[name] ?? Ellipsis
  return <Icon size={size} color={color} className={className} strokeWidth={1.8} />
}

export function CategoryMark({
  name,
  color,
  size = 36,
}: {
  name: string
  color: string
  size?: number
}) {
  return (
    <span
      className="inline-grid shrink-0 place-items-center rounded-2xl"
      style={{
        width: size,
        height: size,
        backgroundColor: `${color}1f`,
        color,
      }}
    >
      <CategoryIcon name={name} color={color} size={Math.round(size * 0.48)} />
    </span>
  )
}
