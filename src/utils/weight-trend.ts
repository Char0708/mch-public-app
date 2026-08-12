import type { WeightRecord } from '../api/types'

export type WeightRangeMode = '每日' | '按周'

export interface WeightChartPoint {
  label: string
  value: number | null
}

export interface WeightChartScale {
  ticks: number[]
  min: number
  max: number
}

export interface WeightTrendChartModel {
  points: WeightChartPoint[]
  scale: WeightChartScale
  rangeLabel: '近7天' | '近8周'
  recordCount: number
}

export function buildWeightTrendChartModel(
  records: Pick<WeightRecord, 'recordId' | 'value' | 'businessTime'>[],
  mode: WeightRangeMode,
  referenceTime = new Date(),
): WeightTrendChartModel {
  const points = buildWeightChartPoints(records, mode, referenceTime)
  return {
    points,
    scale: buildWeightChartScale(points, mode),
    rangeLabel: mode === '每日' ? '近7天' : '近8周',
    recordCount: points.filter((point) => point.value !== null).length,
  }
}

function buildWeightChartPoints(
  records: Pick<WeightRecord, 'recordId' | 'value' | 'businessTime'>[],
  mode: WeightRangeMode,
  referenceTime: Date,
): WeightChartPoint[] {
  const today = currentBusinessDate(referenceTime)
  if (mode === '每日') {
    const dates = Array.from({ length: 7 }, (_, index) => addUtcDays(today, index - 6))
    const latestByDay = latestRecordByBucket(records, (record) => businessDateKey(new Date(record.businessTime)))
    return dates.map((date) => {
      const key = utcDateKey(date)
      const record = latestByDay.get(key)
      return { label: formatAxisDate(key), value: record ? Number(record.value) : null }
    })
  }

  const currentMonday = startOfUtcWeek(today)
  const weekStarts = Array.from({ length: 8 }, (_, index) => addUtcDays(currentMonday, (index - 7) * 7))
  const oldestWeekTime = weekStarts[0].getTime()
  const latestByWeek = latestRecordByBucket(records, (record) => {
    const recordDate = utcDateFromKey(businessDateKey(new Date(record.businessTime)))
    const offset = Math.floor((recordDate.getTime() - oldestWeekTime) / 86_400_000)
    if (offset < 0 || offset >= 56) return ''
    return utcDateKey(weekStarts[Math.floor(offset / 7)])
  })
  return weekStarts.map((date) => {
    const key = utcDateKey(date)
    const record = latestByWeek.get(key)
    return { label: formatAxisDate(key), value: record ? Number(record.value) : null }
  })
}

function latestRecordByBucket<T extends Pick<WeightRecord, 'businessTime'>>(
  records: T[],
  bucket: (record: T) => string,
): Map<string, T> {
  const result = new Map<string, T>()
  records.forEach((record) => {
    const key = bucket(record)
    if (!key) return
    const existing = result.get(key)
    if (!existing || Date.parse(record.businessTime) >= Date.parse(existing.businessTime)) result.set(key, record)
  })
  return result
}

function currentBusinessDate(referenceTime: Date): Date {
  return utcDateFromKey(businessDateKey(referenceTime))
}

function businessDateKey(date: Date): string {
  if (!Number.isFinite(date.getTime())) return ''
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Hong_Kong',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(date)
  const value = (type: Intl.DateTimeFormatPartTypes) => parts.find((part) => part.type === type)?.value ?? ''
  return `${value('year')}-${value('month')}-${value('day')}`
}

function utcDateFromKey(key: string): Date {
  const [year, month, day] = key.split('-').map(Number)
  return new Date(Date.UTC(year, month - 1, day))
}

function utcDateKey(date: Date): string {
  return `${date.getUTCFullYear()}-${String(date.getUTCMonth() + 1).padStart(2, '0')}-${String(date.getUTCDate()).padStart(2, '0')}`
}

function addUtcDays(date: Date, days: number): Date {
  const copy = new Date(date.getTime())
  copy.setUTCDate(copy.getUTCDate() + days)
  return copy
}

function startOfUtcWeek(date: Date): Date {
  const day = date.getUTCDay()
  return addUtcDays(date, -(day === 0 ? 6 : day - 1))
}

function formatAxisDate(key: string): string {
  const [, month, day] = key.split('-')
  return `${Number(month)}/${Number(day)}`
}

function roundWeightTick(value: number): number {
  return Math.round(value * 10) / 10
}

function buildWeightChartScale(points: WeightChartPoint[], mode: WeightRangeMode): WeightChartScale {
  if (mode === '按周') return { ticks: [100, 80, 60, 40, 20], min: 20, max: 100 }

  const values = points
    .map((point) => point.value)
    .filter((value): value is number => value !== null && Number.isFinite(value))
  const average = values.length
    ? roundWeightTick(values.reduce((sum, value) => sum + value, 0) / values.length)
    : 60
  const maxDeviation = values.length
    ? Math.max(...values.map((value) => Math.abs(value - average)))
    : 10
  const tickStep = 5
  const tickRadius = Math.max(2, Math.ceil(maxDeviation / tickStep))
  const ticks = Array.from(
    { length: tickRadius * 2 + 1 },
    (_, index) => roundWeightTick(average + (tickRadius - index) * tickStep),
  )
  return { ticks, min: ticks[ticks.length - 1], max: ticks[0] }
}
