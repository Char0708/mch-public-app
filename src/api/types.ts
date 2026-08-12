export type ProfileStatus = 'REQUIRED' | 'COMPLETE'
export type StageCode = 'PREGNANCY_SECOND_TRIMESTER'
export type MetricEventType = 'CONTENT_EXPOSURE' | 'CONTENT_CLICK'
export type MoodCode = 'HAPPY' | 'CALM' | 'LOW' | 'DISTRESSED'

export interface ApiEnvelope<T> {
  requestId: string
  data: T
}

export interface FieldError {
  field: string
  reason: string
}

export interface ErrorEnvelope {
  error: {
    code: string
    message: string
    fieldErrors: FieldError[]
    requestId: string
  }
}

export interface IdentitySessionResult {
  personId: string
  sessionToken: string
  principalType: 'NATURAL_PERSON'
  profileStatus: ProfileStatus
  subjectId: string | null
  displayName: string
  ageYears: number
  synthetic: boolean
}

export interface ProfileInput {
  subjectType: 'PREGNANT_WOMAN'
  syntheticAlias: string
  serviceMode: 'PREGNANCY'
  stageCode: StageCode
  stageBusinessTime: string
  lastMenstrualPeriodDate: string
  averageMenstrualDurationDays: number
  clinicianEstimatedDueDate?: string
  synthetic: true
}

export interface RelationView {
  relationId: string
  relationType: 'SELF'
  status: 'ACTIVE'
  validFrom: string
}

export interface ProfileView {
  subjectId: string
  subjectType: 'PREGNANT_WOMAN'
  syntheticAlias: string
  serviceMode: 'PREGNANCY'
  stageCode: StageCode
  stageBusinessTime: string
  stageSourceType: 'USER_SELF_REPORTED'
  lastMenstrualPeriodDate: string
  averageMenstrualDurationDays: number
  clinicianEstimatedDueDate: string | null
  estimatedDueDate: string
  estimatedDueDateSource: 'USER_REPORTED_CLINICIAN_ESTIMATE' | 'LMP_280_DAY_ESTIMATE'
  gestationalAgeAsOfDate: string
  gestationalAgeWeeks: number
  gestationalAgeDays: number
  gestationalAgeDisplay: string
  validityStatus: 'ACTIVE'
  synthetic: true
  createdAt: string
  relation: RelationView
}

export interface PublishedContent {
  contentId: string
  versionId: string
  versionNumber: number
  title: string
  body: string
  targetStageCode: StageCode
  syntheticDisplayLabel: string
  publishedAt: string
}

export interface WeightRecord {
  recordId: string
  subjectId: string
  recordType: 'WEIGHT'
  value: string
  unit: 'KG'
  businessTime: string
  sourceType: 'USER_SELF_REPORTED'
  moodCode: MoodCode | null
  validityStatus: 'ACTIVE'
  createdAt: string
}

export interface HomeView {
  subjectId: string
  stageCode: StageCode
  stageBusinessTime: string
  contents: PublishedContent[]
  latestWeight: WeightRecord | null
  trend: WeightRecord[]
}

export interface WeightInput {
  value: string
  unit: 'KG'
  businessTime: string
  sourceType: 'USER_SELF_REPORTED'
  prePregnancyWeightKg: string
  heightCm: string
  moodCode: MoodCode
  synthetic: true
}

export interface WeightBaselineInput {
  prePregnancyWeightKg: string
  heightCm: string
}

export interface WeightManagementBaseline {
  prePregnancyWeightKg: string
  heightCm: string
  bmi: string
  updatedAt: string
}

export interface WeightManagementAdvice {
  stageCode: StageCode
  title: '体重管理建议'
  body: string
  personalized: false
}

export interface WeightTimeline {
  records: WeightRecord[]
  trend: WeightRecord[]
  latestWeight: WeightRecord | null
  baseline: WeightManagementBaseline | null
  managementAdvice: WeightManagementAdvice
}

export interface ContentMetricEvent {
  eventId: string
  eventType: MetricEventType
  contentId: string
  versionId: string
  occurredAt: string
  sourceType: 'SYNTHETIC_PUBLIC_APP'
  synthetic: true
}

export interface MetricResult {
  accepted: boolean
  duplicate: boolean
}
