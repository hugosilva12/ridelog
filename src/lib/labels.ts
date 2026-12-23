import { t } from '@/i18n'
import type { EntryType, ExpenseCategory, PlaceCategory, TripStatus, TripType } from '@/types'

/** Build an object whose properties are resolved lazily in the current language. */
function localized<K extends string>(prefix: string, keys: readonly K[]): Record<K, string> {
  const o = {} as Record<K, string>
  for (const k of keys) Object.defineProperty(o, k, { enumerable: true, get: () => t(`${prefix}.${k}`) })
  return o
}

export const ENTRY_TYPE_LABEL = localized<EntryType>('entryType', ['paragem','estrada','restaurante','alojamento','miradouro','monumento','abastecimento','manutencao','aventura','outro'])
export const PLACE_CATEGORY_LABEL = localized<PlaceCategory>('placeCat', ['restaurante','cafe','hotel','hostel','estrada','miradouro','oficina','posto-combustivel','campismo','ponto-interesse'])
export const EXPENSE_LABEL = localized<ExpenseCategory>('expense', ['combustivel','alimentacao','alojamento','manutencao','portagens','atividades','outros'])
export const STATUS_LABEL = localized<TripStatus>('status', ['planning','ongoing','completed'])
export const TRIP_TYPE_LABEL = localized<TripType>('tripType', ['aventura','estrada','off-road','touring','urbano'])

export const EXPENSE_COLOR: Record<ExpenseCategory, string> = {
  combustivel: '#FF632E', alimentacao: '#344D41', alojamento: '#151718', manutencao: '#747B80', portagens: '#C9A66B', atividades: '#E8A33D', outros: '#B9B2A3',
}

const WX = ['Sol','Parcialmente nublado','Nublado','Nevoeiro','Chuva','Tempestade','Calor intenso','Frio']
const MD = ['Eufórico','Feliz','Tranquilo','Cansado','Aventureiro','Nostálgico','Desafiado','Grato']
/** Stored values stay as the canonical pt keys; display through weatherLabel/moodLabel. */
export const WEATHER_OPTIONS = WX
export const MOOD_OPTIONS = MD
export const weatherLabel = (v: string) => (WX.includes(v) ? t(`weather.${v}`) : v)
export const moodLabel = (v: string) => (MD.includes(v) ? t(`mood.${v}`) : v)
