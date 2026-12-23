import { BedDouble, Fuel, Milestone, MoreHorizontal, Mountain, Utensils, Wrench, type LucideProps } from 'lucide-react'
import type { ExpenseCategory } from '@/types'

const ICONS = { combustivel: Fuel, alimentacao: Utensils, alojamento: BedDouble, manutencao: Wrench, portagens: Milestone, atividades: Mountain, outros: MoreHorizontal }

export function ExpenseIcon({ category, ...p }: { category: ExpenseCategory } & LucideProps) {
  const Icon = ICONS[category]
  return <Icon aria-hidden {...p} />
}
