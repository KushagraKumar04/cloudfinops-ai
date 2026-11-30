import { seedRand } from '@/lib/random'
import type {
  ForecastPoint,
  ForecastQueryParams,
  ForecastScenario,
  ForecastSummary,
  Provider,
  ServiceForecast,
} from './types'

function shiftDate(base: Date, deltaDays: number): string {
  const d = new Date(base)
  d.setDate(base.getDate() + deltaDays)
  return d.toISOString().slice(0, 10)
}

interface SeriesSpec {
  aws: number
  azure: number
  trendAws: number
  trendAzure: number
  seed: number
}

const SERIES: SeriesSpec = {
  aws: 4200,
  azure: 1900,
  trendAws: 0.0035,
  trendAzure: 0.0018,
  seed: 41,
}

function buildHistorical(days: number, base: number, trendPerDay: number, seed: number): number[] {
  const rand = seedRand(seed)
  const out: number[] = []
  for (let i = days - 1; i >= 0; i--) {
    const dow = ((days - 1 - i) % 7)
    const weekend = dow === 5 || dow === 6 ? 0.82 : 1
    const trend = 1 + ((days - 1 - i) / days) * (trendPerDay * days * 40)
    const noise = 1 + (rand() - 0.5) * 0.14
    out.push(Math.round(base * weekend * trend * noise))
  }
  return out
}

function buildForecast(lastValue: number, days: number, trendPerDay: number, seed: number): number[] {
  const rand = seedRand(seed)
  const out: number[] = []
  let current = lastValue
  for (let i = 0; i < days; i++) {
    const dow = i % 7
    const weekend = dow === 5 || dow === 6 ? 0.82 : 1
    const noise = 1 + (rand() - 0.5) * 0.08
    current = current * (1 + trendPerDay) * weekend * noise / (weekend || 1)
    out.push(Math.round(current))
  }
  return out
}

function ciWidth(value: number, i: number, days: number): { lower: number; upper: number } {
  const widening = 0.03 + (i / days) * 0.06
  return {
    lower: Math.round(value * (1 - widening)),
    upper: Math.round(value * (1 + widening)),
  }
}

function providerScale(p: ForecastQueryParams['provider']): { aws: number; azure: number } {
  return {
    aws: p === 'Azure' ? 0 : 1,
    azure: p === 'AWS' ? 0 : 1,
  }
}

const HIST_DAYS = 60

export function mockForecastSeries(q: ForecastQueryParams): ForecastPoint[] {
  const scale = providerScale(q.provider)
  const awsHist = buildHistorical(HIST_DAYS, SERIES.aws, SERIES.trendAws, SERIES.seed).map((v) => Math.round(v * scale.aws))
  const azHist = buildHistorical(HIST_DAYS, SERIES.azure, SERIES.trendAzure, SERIES.seed + 5).map((v) => Math.round(v * scale.azure))
  const histTotals = awsHist.map((v, i) => v + azHist[i])

  const last = histTotals[histTotals.length - 1]
  const trend = SERIES.trendAws * scale.aws + SERIES.trendAzure * scale.azure
  const horizonDays = q.horizon === '30d' ? 30 : q.horizon === '60d' ? 60 : 90
  const forecast = buildForecast(last, horizonDays, trend || 0.002, SERIES.seed + 11)

  const today = new Date()
  const out: ForecastPoint[] = []
  for (let i = HIST_DAYS - 1; i >= 0; i--) {
    const actual = histTotals[HIST_DAYS - 1 - i]
    out.push({
      date: shiftDate(today, -i),
      actual,
      forecast: null,
      lower: null,
      upper: null,
    })
  }
  for (let i = 0; i < horizonDays; i++) {
    const value = forecast[i]
    const { lower, upper } = ciWidth(value, i, horizonDays)
    out.push({
      date: shiftDate(today, i + 1),
      actual: null,
      forecast: value,
      lower,
      upper,
    })
  }
  return out
}

function remainderOfMonthDays(): number {
  const today = new Date()
  const end = new Date(today.getFullYear(), today.getMonth() + 1, 0)
  return Math.max(1, end.getDate() - today.getDate())
}

export function mockForecastSummary(q: ForecastQueryParams): ForecastSummary {
  const series = mockForecastSeries(q)
  const actualMtd = series.filter((p) => p.actual !== null).reduce((s, p) => s + (p.actual ?? 0), 0)
  const daysRemaining = remainderOfMonthDays()
  const horizonForecast = series.filter((p) => p.forecast !== null).slice(0, daysRemaining)
  const forecastRemaining = horizonForecast.reduce((s, p) => s + (p.forecast ?? 0), 0)
  const monthEndProjection = actualMtd + forecastRemaining
  const lower = actualMtd + horizonForecast.reduce((s, p) => s + (p.lower ?? 0), 0)
  const upper = actualMtd + horizonForecast.reduce((s, p) => s + (p.upper ?? 0), 0)

  const first = series.find((p) => p.forecast !== null)?.forecast ?? 0
  const last = [...series].reverse().find((p) => p.forecast !== null)?.forecast ?? 0
  const trendPct = first > 0 ? ((last - first) / first) * 100 : 0
  const trendDirection: ForecastSummary['trendDirection'] =
    trendPct > 1 ? 'up' : trendPct < -1 ? 'down' : 'flat'

  const budgetUtilization = (monthEndProjection / q.budget) * 100
  const breachProbability =
    upper <= q.budget ? 0.02 : lower >= q.budget ? 0.95 : 0.4 + (upper - q.budget) / Math.max(1, upper - lower) * 0.5

  return {
    monthEndProjection,
    monthEndLower: lower,
    monthEndUpper: upper,
    budget: q.budget,
    budgetUtilization,
    breachProbability,
    trendDirection,
    trendPct,
    confidence: 0.82,
    currency: 'USD',
    horizon: q.horizon,
    asOf: new Date().toISOString(),
  }
}

const SERVICE_BASELINES: { name: string; provider: Provider; current: number; changePct: number }[] = [
  { name: 'EC2', provider: 'AWS', current: 64200, changePct: 8.4 },
  { name: 'RDS', provider: 'AWS', current: 21800, changePct: 2.1 },
  { name: 'S3', provider: 'AWS', current: 12600, changePct: 4.6 },
  { name: 'EKS', provider: 'AWS', current: 11200, changePct: 11.8 },
  { name: 'CloudWatch', provider: 'AWS', current: 4100, changePct: 1.2 },
  { name: 'Data Transfer', provider: 'AWS', current: 8900, changePct: 6.3 },
  { name: 'Azure VMs', provider: 'Azure', current: 28400, changePct: 5.9 },
  { name: 'Azure SQL', provider: 'Azure', current: 14200, changePct: 3.4 },
  { name: 'Blob Storage', provider: 'Azure', current: 7800, changePct: 2.8 },
]

export function mockServiceForecast(q: ForecastQueryParams): ServiceForecast[] {
  let rows = SERVICE_BASELINES
  if (q.provider !== 'all') rows = rows.filter((r) => r.provider === q.provider)
  const projected = rows.map((r) => ({
    ...r,
    projected: Math.round(r.current * (1 + r.changePct / 100)),
  }))
  const total = projected.reduce((s, r) => s + r.projected, 0)
  return projected
    .map((r) => ({ ...r, share: total > 0 ? r.projected / total : 0 }))
    .sort((a, b) => b.projected - a.projected)
}

export function mockScenarios(q: ForecastQueryParams): ForecastScenario[] {
  const summary = mockForecastSummary(q)
  const base = summary.monthEndProjection

  const scenarios: Omit<ForecastScenario, 'budgetStatus' | 'newProjection'>[] = [
    {
      id: 'sc_compute_20',
      label: 'Reduce compute spend by 20%',
      description: 'Apply all open compute rightsizing and idle candidates. Excludes production database changes.',
      monthlyDelta: -Math.round(base * 0.14),
      actions: ['Rightsize 3 EC2 instances', 'Reduce EKS node group by 3', 'Schedule dev/staging VMs'],
    },
    {
      id: 'sc_storage_tier',
      label: 'Enable intelligent storage tiering',
      description: 'Apply S3 Intelligent-Tiering and Azure blob lifecycle rules to cold data.',
      monthlyDelta: -Math.round(base * 0.04),
      actions: ['S3 Intelligent-Tiering on logs bucket', 'Blob lifecycle on cold container'],
    },
    {
      id: 'sc_no_action',
      label: 'Take no action',
      description: 'Hold current architecture. Assumes no new workloads and no traffic growth.',
      monthlyDelta: 0,
      actions: [],
    },
    {
      id: 'sc_growth_30',
      label: 'Traffic grows 30%',
      description: 'Assume steady workload growth. Useful for budget planning.',
      monthlyDelta: Math.round(base * 0.18),
      actions: ['Plan for capacity expansion', 'Review commitment coverage'],
    },
  ]

  return scenarios.map((s) => {
    const newProjection = base + s.monthlyDelta
    const ratio = newProjection / q.budget
    const budgetStatus: ForecastScenario['budgetStatus'] = ratio > 1 ? 'over' : ratio > 0.95 ? 'near' : 'under'
    return { ...s, newProjection, budgetStatus }
  })
}