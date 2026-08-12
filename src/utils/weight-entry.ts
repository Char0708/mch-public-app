const MIN_WEIGHT_KG = 30
const MAX_WEIGHT_KG = 100

function clampWeight(value: number): number {
  return Math.min(MAX_WEIGHT_KG, Math.max(MIN_WEIGHT_KG, value))
}

function roundToSliderStep(value: number): number {
  return Math.round(value * 10) / 10
}

export function toWeightSliderValue(raw: string, fallback: number): number {
  const parsed = Number.parseFloat(raw)
  if (!Number.isFinite(parsed)) return roundToSliderStep(clampWeight(fallback))
  return roundToSliderStep(clampWeight(parsed))
}

export function formatWeightFromSlider(value: number): string {
  return roundToSliderStep(clampWeight(value)).toFixed(1)
}

type LatestWeightSummaryInput = {
  value: string
  businessTime: string
}

type WeightBaselineInput = {
  prePregnancyWeightKg: string
  heightCm: string
}

function hongKongDateKey(value: string): string | null {
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return null
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Hong_Kong',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(date)
  const year = parts.find((part) => part.type === 'year')?.value
  const month = parts.find((part) => part.type === 'month')?.value
  const day = parts.find((part) => part.type === 'day')?.value
  return year && month && day ? `${year}-${month}-${day}` : null
}

export function buildWeightSummary(
  latestWeight: LatestWeightSummaryInput | null,
  today: string,
): { recorded: boolean; value: string | null } {
  if (!latestWeight || hongKongDateKey(latestWeight.businessTime) !== today) {
    return { recorded: false, value: null }
  }
  return { recorded: true, value: latestWeight.value }
}

export function isWeightBaselineComplete(baseline: WeightBaselineInput | null): boolean {
  return Boolean(baseline?.prePregnancyWeightKg.trim() && baseline?.heightCm.trim())
}
