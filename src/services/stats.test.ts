import { describe, expect, it } from 'vitest'
import { buildFixture, makeEntry } from '@/test/fixtures'
import { toEur } from './currency'
import { averageRating, computeTripStats, consumptionSeries, cumulativeKm, expensesByDay, expensesToCsv } from './stats'

const trip = buildFixture().trips[0]

describe('computeTripStats', () => {
  it('soma km registados e calcula dias e média', () => {
    const s = computeTripStats(trip, buildFixture().tripEntries, [])
    expect(s.totalKm).toBe(250)
    expect(s.days).toBe(3)
    expect(s.avgKmPerDay).toBeCloseTo(250 / 3)
    expect(s.places).toBe(2)
    expect(s.countries).toBe(1)
    expect(s.kmByDay).toEqual([{ day: '2026-03-01', km: 100 }, { day: '2026-03-02', km: 150 }])
  })
  it('agrega despesas por categoria em EUR', () => {
    const s = computeTripStats(trip, [], [
      { id: 'a', tripId: 't1', authorId: 'u1', date: '2026-03-01', category: 'alimentacao', amount: 385, currency: 'THB', description: '' },
      { id: 'b', tripId: 't1', authorId: 'u1', date: '2026-03-01', category: 'alimentacao', amount: 10, currency: 'EUR', description: '' },
    ])
    expect(s.byCategory.alimentacao).toBeCloseTo(toEur(385, 'THB') + 10)
    expect(s.expensesEur).toBeCloseTo(s.byCategory.alimentacao)
    expect(s.expensesPerDayEur).toBeCloseTo(s.expensesEur / 3)
  })
  it('consumo só com dados suficientes', () => {
    const few = [makeEntry({ id: 'a', distanceKm: 300, fuelLiters: 15 })]
    expect(computeTripStats(trip, few, []).consumption).toBeNull()
    const enough = [makeEntry({ id: 'a', distanceKm: 300, fuelLiters: 15 }), makeEntry({ id: 'b', date: '2026-03-02', distanceKm: 200, fuelLiters: 10 })]
    expect(computeTripStats(trip, enough, []).consumption).toBeCloseTo(5)
  })
  it('viagem em curso usa a data atual e mínimo de 1 dia', () => {
    const ongoing = { ...trip, status: 'ongoing' as const, endDate: undefined }
    expect(computeTripStats(ongoing, [], [], new Date('2026-03-05')).days).toBe(5)
    expect(computeTripStats(ongoing, [], [], new Date('2026-02-01')).days).toBe(1)
  })
  it('soma tempo de condução', () => {
    const e = [makeEntry({ id: 'a', drivingMinutes: 90 }), makeEntry({ id: 'b', drivingMinutes: 30 })]
    expect(computeTripStats(trip, e, []).drivingMinutes).toBe(120)
  })
})

describe('averageRating', () => {
  it('média e vazio', () => {
    expect(averageRating([{ rating: 4 }, { rating: 5 }])).toBe(4.5)
    expect(averageRating([])).toBe(0)
  })
})

describe('helpers de despesas e gráficos', () => {
  const xs = [
    { id: 'a', tripId: 't1', authorId: 'u1', date: '2026-03-02', category: 'portagens' as const, amount: 5, currency: 'EUR' as const, description: 'A "28", norte' },
    { id: 'b', tripId: 't1', authorId: 'u1', date: '2026-03-01', category: 'combustivel' as const, amount: 20, currency: 'EUR' as const, description: 'Gasolina' },
    { id: 'c', tripId: 't1', authorId: 'u1', date: '2026-03-01', category: 'outros' as const, amount: 10, currency: 'EUR' as const, description: '' },
  ]
  it('expensesByDay agrupa e ordena', () => {
    const r = expensesByDay(xs)
    expect(r.map((x) => x.day)).toEqual(['2026-03-01', '2026-03-02'])
    expect(r[0].total).toBe(30)
    expect(r[0].combustivel).toBe(20)
  })
  it('cumulativeKm acumula', () => {
    expect(cumulativeKm([{ day: 'a', km: 10 }, { day: 'b', km: 5 }]).map((x) => x.total)).toEqual([10, 15])
  })
  it('consumptionSeries ignora entradas sem dados', () => {
    const r = consumptionSeries([makeEntry({ id: 'a', distanceKm: 200, fuelLiters: 10 }), makeEntry({ id: 'b', distanceKm: 200 })])
    expect(r).toHaveLength(1)
    expect(r[0].value).toBeCloseTo(5)
  })
  it('expensesToCsv escapa e inclui EUR', () => {
    const csv = expensesToCsv(xs, { combustivel: 'Combustível', alimentacao: '', alojamento: '', manutencao: '', portagens: 'Portagens', atividades: '', outros: 'Outros' })
    const lines = csv.split('\r\n')
    expect(lines).toHaveLength(4)
    expect(lines[0].split(',')).toHaveLength(6)
    expect(lines[1]).toBe('2026-03-01,Combustível,Gasolina,20.00,EUR,20.00')
    expect(lines[3]).toContain('"A ""28"", norte"')
  })
})
