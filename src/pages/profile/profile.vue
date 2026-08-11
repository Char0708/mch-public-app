<template>
  <view class="page-shell profile-shell">
    <image
      class="page-background"
      src="/static/mch-3d-v1/page-bg-warm-v1.png"
      mode="widthFix"
      aria-hidden="true"
    />

    <view class="page-content">
    <view class="page-hero">
      <wd-tag type="primary" custom-class="step-tag">第一步</wd-tag>
      <text class="page-title">定制个性化服务</text>
      <text class="page-subtitle">选择当前需要的服务，我们会为你准备对应的内容与记录入口。</text>
    </view>

    <wd-card custom-class="public-card identity-card glass-card">
      <view class="identity-row">
        <view class="identity-avatar-frame">
          <image
            class="identity-avatar"
            src="/static/mch-3d-v1/profile-woman.png"
            mode="aspectFit"
            aria-label="用户卡通头像"
          />
        </view>
        <view class="identity-row__content">
          <text class="identity-row__label">用户信息</text>
          <text v-if="identityReady" class="identity-row__value">
            {{ session.displayName }} · {{ session.ageYears }}岁
          </text>
          <text v-else class="identity-row__pending">正在获取用户信息…</text>
        </view>
      </view>
    </wd-card>

    <wd-card title="当前状态" custom-class="public-card service-card glass-card">
      <view class="service-mode-cards" role="list" aria-label="当前状态">
        <view
          v-for="option in serviceOptions"
          :key="option.value"
          class="mode-card"
          :class="{
            'mode-card--active': option.value === serviceMode,
            'mode-card--disabled': option.disabled,
          }"
          role="listitem"
          :aria-current="option.value === serviceMode ? 'true' : undefined"
          :aria-disabled="option.disabled ? 'true' : 'false'"
        >
          <image
            class="mode-card__art"
            :src="option.payload.art"
            mode="aspectFit"
            aria-hidden="true"
          />
          <text class="mode-card__label">{{ option.payload.label }}</text>
          <text class="mode-card__note">
            {{ option.value === serviceMode ? '当前' : option.payload.note }}
          </text>
        </view>
      </view>

      <view v-if="serviceMode === 'PREGNANCY'" class="pregnancy-form">
        <text class="section-title">经期信息</text>

        <wd-cell
          title="最近一次月经日期"
          label="请选择末次月经开始的第一天"
          :value="lastMenstrualPeriodDate ? displayDate(lastMenstrualPeriodDate) : ''"
          placeholder="请选择"
          required
          is-link
          @click="openLastMenstrualPicker"
        />

        <view class="duration-field">
          <view class="duration-field__text">
            <text class="duration-field__title">月经平均持续天数</text>
            <text class="duration-field__hint">可选 3—15 天</text>
          </view>
          <view class="duration-field__control">
            <wd-input-number
              v-model="averageMenstrualDurationDays"
              :min="3"
              :max="15"
              :step="1"
              theme="outline"
            />
            <text class="duration-field__unit">天</text>
          </view>
        </view>

        <text class="section-title section-title--spaced">预产期依据</text>
        <wd-segmented
          v-model:value="datingSource"
          :options="datingSourceOptions"
          theme="outline"
          custom-class="dating-source-segmented"
        >
          <template #label="{ option }">
            <text class="dating-option">{{ option.payload.label }}</text>
          </template>
        </wd-segmented>

        <view v-if="datingSource === 'LMP'" class="calculation-note">
          <wd-icon name="info-circle" size="17px" />
          <text v-if="estimatedDueDate">
            将按末次月经日期推算，预计日期为 {{ displayDate(estimatedDueDate) }}
          </text>
          <text v-else>选择末次月经日期后，将按 280 天推算预计日期。</text>
        </view>

        <wd-cell
          v-else
          title="医生告知的预产期"
          label="填写你已从医生处获得的日期"
          :value="clinicianEstimatedDueDate ? displayDate(clinicianEstimatedDueDate) : ''"
          placeholder="请选择"
          required
          is-link
          @click="openClinicianDueDatePicker"
        />
      </view>

      <view v-if="errorMessage" class="inline-alert" role="alert">{{ errorMessage }}</view>

      <wd-button
        type="primary"
        block
        :loading="busy"
        :disabled="busy || !identityReady"
        @click="submit"
      >
        {{ busy ? '正在保存' : '确认' }}
      </wd-button>
    </wd-card>

    <wd-datetime-picker
      ref="lastMenstrualPicker"
      v-model="lastMenstrualPickerValue"
      type="date"
      title="选择最近一次月经日期"
      :min-date="minimumLastMenstrualDate"
      :max-date="maximumLastMenstrualDate"
      @confirm="confirmLastMenstrualDate"
    />
    <wd-datetime-picker
      ref="clinicianDueDatePicker"
      v-model="clinicianDueDatePickerValue"
      type="date"
      title="选择医生告知的预产期"
      :min-date="minimumClinicianDueDate"
      :max-date="maximumClinicianDueDate"
      @confirm="confirmClinicianDueDate"
    />
    </view>
  </view>
</template>

<script setup lang="ts">
import { onLoad } from '@dcloudio/uni-app'
import { computed, ref } from 'vue'
import { currentPublicApi } from '../../api/current'
import { safeErrorMessage } from '../../api/errors'
import type { ProfileInput } from '../../api/types'
import { ensurePublicIdentitySession } from '../../domain/identity'
import { useSessionStore } from '../../stores/session'
import { IdempotentIntent, performIdempotent } from '../../utils/idempotency'
import { secureSyntheticAlias } from '../../utils/random'
import { toOffsetRfc3339 } from '../../utils/time'

type ServiceMode = 'PRECONCEPTION' | 'PREGNANCY' | 'CHILD_BORN'
type DatingSource = 'LMP' | 'CLINICIAN'
type PickerExpose = { open: () => void }
type PickerConfirmEvent = { value: string | number | Array<string | number> }

const session = useSessionStore()
const busy = ref(false)
const errorMessage = ref('')
const serviceMode = ref<ServiceMode>('PREGNANCY')
const datingSource = ref<DatingSource>('LMP')
const lastMenstrualPeriodDate = ref('')
const clinicianEstimatedDueDate = ref('')
const averageMenstrualDurationDays = ref<number | string>(5)
const intent = new IdempotentIntent()
let profileAlias = ''

const serviceOptions = [
  {
    value: 'PRECONCEPTION',
    disabled: true,
    payload: {
      label: '备孕中',
      note: '后续开放',
      art: '/static/mch-3d-v1/mode-preconception.png',
    },
  },
  {
    value: 'PREGNANCY',
    payload: {
      label: '怀孕中',
      note: '当前',
      art: '/static/mch-3d-v1/mode-pregnancy.png',
    },
  },
  {
    value: 'CHILD_BORN',
    disabled: true,
    payload: {
      label: '宝宝已出生',
      note: '后续开放',
      art: '/static/mch-3d-v1/mode-child-born.png',
    },
  },
]
const datingSourceOptions = [
  { value: 'LMP', payload: { label: '按末次月经推算' } },
  { value: 'CLINICIAN', payload: { label: '使用医生告知日期' } },
]

const now = new Date()
const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime()
const identityReady = computed(() => Boolean(session.displayName) && session.ageYears !== null)
const minimumLastMenstrualDate = new Date(now.getFullYear() - 2, 0, 1).getTime()
const maximumLastMenstrualDate = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 23, 59, 59).getTime()
const minimumClinicianDueDate = todayStart
const maximumClinicianDueDate = new Date(now.getFullYear() + 1, 11, 31, 23, 59, 59).getTime()
const lastMenstrualPickerValue = ref(new Date(now.getFullYear(), now.getMonth(), now.getDate() - 143).getTime())
const clinicianDueDatePickerValue = ref(new Date(now.getFullYear(), now.getMonth(), now.getDate() + 137).getTime())
const lastMenstrualPicker = ref<PickerExpose | null>(null)
const clinicianDueDatePicker = ref<PickerExpose | null>(null)

const estimatedDueDate = computed(() => {
  if (!lastMenstrualPeriodDate.value) return ''
  const [year, month, day] = lastMenstrualPeriodDate.value.split('-').map(Number)
  const date = new Date(Date.UTC(year, month - 1, day + 280))
  return [date.getUTCFullYear(), date.getUTCMonth() + 1, date.getUTCDate()]
    .map((value, index) => index === 0 ? String(value) : String(value).padStart(2, '0'))
    .join('-')
})

onLoad(() => {
  void prepareIdentity()
})

async function prepareIdentity() {
  errorMessage.value = ''
  try {
    await ensurePublicIdentitySession()
    if (session.hasSession && !session.needsProfile) {
      uni.reLaunch({ url: '/pages/home/home' })
    }
  } catch (error) {
    errorMessage.value = safeErrorMessage(error)
  }
}

function openLastMenstrualPicker() {
  lastMenstrualPicker.value?.open()
}

function openClinicianDueDatePicker() {
  clinicianDueDatePicker.value?.open()
}

function confirmLastMenstrualDate(event: PickerConfirmEvent) {
  const value = pickerTimestamp(event.value)
  if (value !== null) lastMenstrualPeriodDate.value = isoDateFromTimestamp(value)
}

function confirmClinicianDueDate(event: PickerConfirmEvent) {
  const value = pickerTimestamp(event.value)
  if (value !== null) clinicianEstimatedDueDate.value = isoDateFromTimestamp(value)
}

function pickerTimestamp(value: PickerConfirmEvent['value']): number | null {
  if (Array.isArray(value) || value === '') return null
  const timestamp = Number(value)
  return Number.isFinite(timestamp) ? timestamp : null
}

function isoDateFromTimestamp(timestamp: number): string {
  const date = new Date(timestamp)
  return [date.getFullYear(), date.getMonth() + 1, date.getDate()]
    .map((value, index) => index === 0 ? String(value) : String(value).padStart(2, '0'))
    .join('-')
}

function displayDate(value: string): string {
  const [year, month, day] = value.split('-')
  return `${year}年${month}月${day}日`
}

function validateForm(): string {
  if (serviceMode.value !== 'PREGNANCY') return '当前请选择怀孕中服务。'
  if (!lastMenstrualPeriodDate.value) return '请选择最近一次月经日期。'
  const duration = Number(averageMenstrualDurationDays.value)
  if (!Number.isInteger(duration) || duration < 3 || duration > 15) {
    return '月经平均持续天数请选择 3—15 天。'
  }
  if (datingSource.value === 'CLINICIAN' && !clinicianEstimatedDueDate.value) {
    return '请选择医生告知的预产期。'
  }
  return ''
}

async function submit() {
  if (busy.value) return
  errorMessage.value = validateForm()
  if (errorMessage.value) return

  busy.value = true
  try {
    await ensurePublicIdentitySession()
    if (!session.needsProfile) {
      uni.reLaunch({ url: '/pages/home/home' })
      return
    }
    profileAlias ||= secureSyntheticAlias()
    const input: ProfileInput = {
      subjectType: 'PREGNANT_WOMAN',
      syntheticAlias: profileAlias,
      serviceMode: 'PREGNANCY',
      stageCode: 'PREGNANCY_SECOND_TRIMESTER',
      stageBusinessTime: toOffsetRfc3339(Date.now() - 1000),
      lastMenstrualPeriodDate: lastMenstrualPeriodDate.value,
      averageMenstrualDurationDays: Number(averageMenstrualDurationDays.value),
      synthetic: true,
    }
    if (datingSource.value === 'CLINICIAN') {
      input.clinicianEstimatedDueDate = clinicianEstimatedDueDate.value
    }
    const profile = await performIdempotent(intent, input, (key) => currentPublicApi().createProfile(input, key))
    session.completeProfile(profile.subjectId)
    uni.reLaunch({ url: '/pages/home/home' })
  } catch (error) {
    errorMessage.value = safeErrorMessage(error)
  } finally {
    busy.value = false
  }
}
</script>

<style lang="scss" scoped>
.profile-shell {
  position: relative;
  min-height: 100vh;
  isolation: isolate;
}

.page-background {
  position: fixed;
  z-index: 0;
  top: 0;
  left: 0;
  width: 100vw;
  min-width: 100%;
  pointer-events: none;
}

.page-content {
  position: relative;
  z-index: 1;
}

.page-hero {
  padding-bottom: 20px;
}

:deep(.step-tag) {
  border-color: rgba(235, 116, 148, 0.18) !important;
  background: rgba(253, 226, 234, 0.92) !important;
  color: #cc5575 !important;
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.84);
}

:deep(.glass-card) {
  border: 1px solid rgba(255, 255, 255, 0.94) !important;
  background: rgba(255, 255, 255, 0.72) !important;
  box-shadow:
    0 16px 38px rgba(174, 104, 124, 0.13),
    0 3px 10px rgba(133, 91, 104, 0.06),
    inset 0 1px 0 rgba(255, 255, 255, 0.92) !important;
  backdrop-filter: blur(18px) saturate(1.08);
  -webkit-backdrop-filter: blur(18px) saturate(1.08);
}

:deep(.glass-card .wd-card__title),
:deep(.glass-card .wd-card__content) {
  background: transparent !important;
}

.identity-card {
  margin-bottom: 14px;
}

.identity-row {
  display: flex;
  align-items: center;
  gap: 14px;
  min-height: 68px;
  padding: 1px 0;

  &__content,
  &__label,
  &__value,
  &__pending {
    display: block;
  }

  &__content {
    flex: 1;
    min-width: 0;
  }

  &__label {
    color: var(--color-text-secondary);
    font-size: 12px;
    line-height: 1.5;
  }

  &__value {
    margin-top: 3px;
    overflow: hidden;
    font-size: 17px;
    font-weight: 700;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  &__pending {
    margin-top: 4px;
    color: var(--color-text-secondary);
    font-size: 14px;
  }
}

.identity-avatar-frame {
  display: grid;
  box-sizing: border-box;
  flex: 0 0 62px;
  width: 62px;
  height: 62px;
  overflow: hidden;
  border: 1px solid rgba(255, 255, 255, 0.98);
  border-radius: 20px;
  background: rgba(255, 239, 244, 0.82);
  box-shadow:
    0 9px 20px rgba(207, 111, 139, 0.14),
    inset 0 1px 0 rgba(255, 255, 255, 0.92);
  place-items: center;
}

.identity-avatar {
  width: 58px;
  height: 58px;
}

.service-card {
  padding-top: 1px;
}

.service-mode-cards {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 8px;
  margin-top: 2px;
}

.mode-card {
  display: flex;
  box-sizing: border-box;
  min-width: 0;
  min-height: 126px;
  padding: 9px 5px 8px;
  border: 1px solid rgba(255, 255, 255, 0.96);
  border-radius: 22px;
  background: rgba(255, 255, 255, 0.58);
  box-shadow:
    0 8px 20px rgba(154, 104, 119, 0.08),
    inset 0 1px 0 rgba(255, 255, 255, 0.9);
  flex-direction: column;
  align-items: center;
  justify-content: flex-start;
  transition: transform 160ms ease, box-shadow 160ms ease, background 160ms ease;

  &__art {
    display: block;
    width: 64px;
    height: 64px;
  }

  &__label {
    display: block;
    max-width: 100%;
    margin-top: 2px;
    overflow: hidden;
    color: #5d555a;
    font-size: 13px;
    font-weight: 700;
    line-height: 1.35;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  &__note {
    display: block;
    margin-top: 3px;
    color: #a69ba0;
    font-size: 10px;
    line-height: 1.3;
    white-space: nowrap;
  }
}

.mode-card--active {
  border-color: rgba(255, 255, 255, 1);
  background: rgba(255, 236, 242, 0.9);
  box-shadow:
    0 14px 28px rgba(205, 90, 124, 0.18),
    inset 0 1px 0 rgba(255, 255, 255, 0.96);
  transform: translateY(-3px);
}

.mode-card--active .mode-card__label,
.mode-card--active .mode-card__note {
  color: #d05275;
}

.mode-card--disabled {
  opacity: 0.66;
}

.pregnancy-form {
  margin-top: 20px;
  padding-top: 20px;
  border-top: 1px solid rgba(255, 255, 255, 0.94);
}

.section-title {
  display: block;
  margin-bottom: 4px;
  color: var(--color-text-primary);
  font-size: 15px;
  font-weight: 700;

  &--spaced {
    margin-top: 20px;
    margin-bottom: 10px;
  }
}

.duration-field {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 14px 0;
  border-top: 1px solid rgba(230, 217, 221, 0.72);
  border-bottom: 1px solid rgba(230, 217, 221, 0.72);

  &__text,
  &__title,
  &__hint {
    display: block;
  }

  &__text {
    min-width: 0;
  }

  &__title {
    color: var(--color-text-primary);
    font-size: 14px;
  }

  &__hint {
    margin-top: 5px;
    color: var(--color-text-secondary);
    font-size: 11px;
  }

  &__control {
    display: flex;
    flex: 0 0 auto;
    align-items: center;
    gap: 6px;
  }

  &__unit {
    color: var(--color-text-secondary);
    font-size: 13px;
  }
}

.dating-option {
  display: block;
  padding: 8px 2px;
  font-size: 12px;
  line-height: 1.35;
}

:deep(.dating-source-segmented .wd-segmented__item.is-active) {
  background: var(--color-brand-coral);
}

:deep(.service-card .wd-cell) {
  background: transparent;
}

.calculation-note {
  display: flex;
  align-items: flex-start;
  gap: 7px;
  margin: 12px 0 4px;
  padding: 11px 12px;
  border: 1px solid rgba(255, 255, 255, 0.92);
  border-radius: 10px;
  background: rgba(255, 245, 248, 0.76);
  color: #a35f79;
  font-size: 12px;
  line-height: 1.6;
}

@media (max-width: 359px) {
  .service-mode-cards {
    gap: 5px;
  }

  .mode-card {
    min-height: 116px;
    border-radius: 18px;

    &__art {
      width: 56px;
      height: 56px;
    }

    &__label {
      font-size: 12px;
    }
  }

  .duration-field {
    align-items: flex-start;
    flex-direction: column;
  }
}
</style>
