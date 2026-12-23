import { differenceInCalendarDays, format, formatDistanceToNow, parseISO } from 'date-fns'
import { dateLocale, intlLocale } from '@/i18n'

export const fmtDate = (iso: string, pattern = "d 'de' MMMM 'de' yyyy") => format(parseISO(iso), pattern, { locale: dateLocale() })
export const fmtShort = (iso: string) => format(parseISO(iso), 'd MMM', { locale: dateLocale() })
export const fmtRelative = (iso: string) => formatDistanceToNow(parseISO(iso), { locale: dateLocale(), addSuffix: true })
export const fmtKm = (n: number) => `${Math.round(n).toLocaleString(intlLocale())} km`
export const fmtNum = (n: number, digits = 0) => n.toLocaleString(intlLocale(), { maximumFractionDigits: digits, minimumFractionDigits: digits })
export const fmtMoney = (n: number, currency = 'EUR') =>
  new Intl.NumberFormat(intlLocale(), { style: 'currency', currency, maximumFractionDigits: currency === 'THB' ? 0 : 2 }).format(n)

/** Trip day (1-based) for a local date relative to the trip start. */
export const tripDay = (startDate: string, date: string) => differenceInCalendarDays(parseISO(date), parseISO(startDate)) + 1

export const todayISO = () => format(new Date(), 'yyyy-MM-dd')
export const nowTime = () => format(new Date(), 'HH:mm')
export const uid = (prefix: string) => `${prefix}-${crypto.randomUUID().slice(0, 8)}`
export const nowISO = () => new Date().toISOString()

export const flagFor = (country: string) =>
  ({ Thailand: '🇹🇭', Tailândia: '🇹🇭', Portugal: '🇵🇹', Spain: '🇪🇸', Espanha: '🇪🇸', France: '🇫🇷', França: '🇫🇷', Italy: '🇮🇹', Itália: '🇮🇹', Germany: '🇩🇪', Alemanha: '🇩🇪', Morocco: '🇲🇦', Marrocos: '🇲🇦', Vietnam: '🇻🇳', Vietname: '🇻🇳', Laos: '🇱🇦', Cambodia: '🇰🇭', Camboja: '🇰🇭', Iceland: '🇮🇸', Islândia: '🇮🇸', 'United Kingdom': '🇬🇧', 'Reino Unido': '🇬🇧', Scotland: '🏴󠁧󠁢󠁳󠁣󠁴󠁿', Argentina: '🇦🇷', Chile: '🇨🇱', Mongolia: '🇲🇳', Austria: '🇦🇹', Switzerland: '🇨🇭', Netherlands: '🇳🇱', Brazil: '🇧🇷', Australia: '🇦🇺', 'New Zealand': '🇳🇿' } as Record<string, string>)[country] ?? '📍'
