<template>
  <view class="page-shell weight-shell">
    <image
      class="page-background"
      src="/static/mch-3d-v1/page-bg-warm-v1.png"
      mode="widthFix"
      aria-hidden="true"
    />

    <view class="weight-content">
      <view class="weight-summary" aria-live="polite">
        <text class="weight-summary__label">今日体重</text>
        <view v-if="todayWeightSummary.recorded" class="weight-summary__value">
          <text>{{ todayWeightSummary.value }}</text>
          <text class="weight-summary__unit">kg</text>
        </view>
        <text v-else class="weight-summary__empty">暂无记录</text>
      </view>

      <wd-card custom-class="public-card glass-card baseline-card">
        <view class="card-heading">
          <text class="card-title card-title--no-margin">体重管理基础信息</text>
          <view v-if="baselineSaved" class="baseline-heading-actions">
            <text class="bmi-value">孕前 BMI {{ timeline?.baseline?.bmi }}</text>
            <button
              class="baseline-edit-button"
              aria-label="修改孕前体重和身高"
              @click="editBaseline"
            >
              <wd-icon name="tools" size="15px" />
            </button>
          </view>
        </view>
        <text class="card-description">为精准管理体重，请填写孕前身高和体重</text>
        <view v-if="!baselineSaved || baselineEditing" class="baseline-grid">
          <view class="field field--compact">
            <text class="field__label">孕前体重</text>
            <view class="compact-input-row">
              <wd-input
                v-model="prePregnancyWeightKg"
                custom-class="form-input compact-input"
                type="digit"
                inputmode="decimal"
                :maxlength="6"
                placeholder="例：54.0"
              />
              <text class="unit unit--compact">kg</text>
            </view>
          </view>
          <view class="field field--compact">
            <text class="field__label">身高</text>
            <view class="compact-input-row">
              <wd-input
                v-model="heightCm"
                custom-class="form-input compact-input"
                type="digit"
                inputmode="decimal"
                :maxlength="6"
                placeholder="例：165.0"
              />
              <text class="unit unit--compact">cm</text>
            </view>
          </view>
        </view>
        <view v-if="baselineSaved && !baselineEditing" class="baseline-static-grid">
          <view class="baseline-static-item">
            <text class="baseline-static-label">孕前体重</text>
            <text class="baseline-static-value">{{ timeline?.baseline?.prePregnancyWeightKg }} kg</text>
          </view>
          <view class="baseline-static-item">
            <text class="baseline-static-label">身高</text>
            <text class="baseline-static-value">{{ timeline?.baseline?.heightCm }} cm</text>
          </view>
        </view>
        <wd-button
          v-if="!baselineSaved || baselineEditing"
          custom-class="baseline-save-button"
          type="primary"
          size="small"
          :loading="baselineBusy"
          :disabled="baselineBusy"
          @click="saveBaseline"
        >
          {{ baselineBusy ? '正在保存' : '保存基础信息' }}
        </wd-button>
      </wd-card>

      <wd-card custom-class="public-card glass-card entry-card">
        <text class="card-title">今日状态</text>

        <view class="field">
          <view class="field-heading">
            <text class="field__label">当前体重</text>
            <text class="field-heading__value">{{ currentWeightDisplay }} kg</text>
          </view>
          <view class="weight-input-row">
            <wd-input
              v-model="value"
              custom-class="form-input weight-value-input"
              type="digit"
              inputmode="decimal"
              :maxlength="6"
              placeholder="例：60.5"
              @input="syncSliderFromInput"
              @blur="syncSliderFromInput"
            />
            <text class="unit">kg</text>
          </view>
          <text class="field__hint">最多输入 3 位整数和 2 位小数。</text>
          <view class="weight-slider-wrap">
            <wd-slider
              v-model="sliderWeight"
              :min="30"
              :max="100"
              :step="0.1"
              :show-extreme-value="true"
              popover-visible="normal"
              active-color="#ef7d91"
              inactive-color="rgba(255, 255, 255, 0.94)"
              @change="handleSliderChange"
            />
          </view>
        </view>

        <view class="field">
          <text class="field__label">记录日期</text>
          <view
            class="time-value"
            role="button"
            tabindex="0"
            aria-label="选择记录日期"
            @click="openPicker"
            @keyup.enter="openPicker"
          >
            <text>{{ formatRecordDate(businessTime) }}</text>
            <wd-icon name="calendar" size="18px" />
          </view>
        </view>

        <view class="field field--last">
          <text class="field__label">今日心情</text>
          <wd-radio-group
            v-model="moodCode"
            custom-class="mood-options"
            type="button"
            direction="horizontal"
            checked-color="#ef6f89"
          >
            <wd-radio
              v-for="option in moodOptions"
              :key="option.value"
              :value="option.value"
              custom-class="mood-option"
              custom-label-class="mood-option__label"
            >
              <view class="mood-option__content">
                <image class="mood-option__asset" :src="option.asset" mode="aspectFit" />
                <text>{{ option.label }}</text>
              </view>
            </wd-radio>
          </wd-radio-group>
        </view>

        <view v-if="formErrorMessage" class="inline-alert" role="alert">{{ formErrorMessage }}</view>

        <wd-button type="primary" block :loading="busy" :disabled="busy" @click="submit">
          {{ busy ? '正在保存' : '保存记录' }}
        </wd-button>
      </wd-card>

      <view class="glass-card trend-card">
        <view class="trend-heading">
          <view>
            <text class="card-title card-title--compact">体重变化</text>
            <view class="weight-range-control" aria-label="体重趋势时间范围">
              <wd-segmented
                v-model:value="weightRangeMode"
                :options="weightRangeOptions"
                theme="outline"
                @change="handleWeightRangeChange"
              />
            </view>
          </view>
          <text v-if="timeline?.latestWeight" class="latest-weight">
            最新 {{ timeline.latestWeight.value }} kg
          </text>
        </view>

        <canvas
          id="weightRecordChart"
          class="weight-chart"
          canvas-id="weightRecordChart"
          :aria-label="weightRangeMode === '每日' ? '近7天体重变化趋势图' : '近8周体重变化趋势图'"
        />
        <view class="weight-chart-caption">
          <text>{{ weightChartModel.rangeLabel }}</text>
          <text v-if="weightChartError">{{ weightChartError }}</text>
          <text v-else-if="chartLoading">正在加载</text>
          <text v-else-if="weightChartModel.recordCount">{{ weightChartModel.recordCount }} 个记录点</text>
          <text v-else>暂无记录</text>
        </view>
        <view class="weight-status-legend" aria-label="体重状态颜色说明">
          <view><view class="weight-dot weight-dot--under" /><text>偏瘦</text></view>
          <view><view class="weight-dot weight-dot--normal" /><text>正常</text></view>
          <view><view class="weight-dot weight-dot--over" /><text>偏重</text></view>
        </view>
        <text class="weight-status-note">
          需结合孕前 BMI、孕前体重与孕周增重范围后启用状态色；当前粉色点仅表示实际记录。
        </text>
      </view>

      <view class="glass-card advice-card">
        <text class="card-title card-title--compact">体重管理建议</text>
        <text v-if="timeline?.managementAdvice" class="advice-copy">
          {{ timeline.managementAdvice.body }}
        </text>
        <text v-else class="advice-copy advice-copy--muted">正在加载本孕周建议。</text>
      </view>

      <wd-datetime-picker
        ref="picker"
        v-model="businessTime"
        type="date"
        title="选择记录日期"
        :max-date="maxTime"
      />
    </view>
  </view>
</template>

<script setup lang="ts">
import { onLoad, onReady, onShow } from '@dcloudio/uni-app'
import { computed, nextTick, ref } from 'vue'
import { currentPublicApi } from '../../api/current'
import { safeErrorMessage } from '../../api/errors'
import type { MoodCode, WeightInput, WeightTimeline } from '../../api/types'
import { ensurePublicIdentitySession } from '../../domain/identity'
import { useSessionStore } from '../../stores/session'
import { IdempotentIntent, performIdempotent } from '../../utils/idempotency'
import { toOffsetRfc3339 } from '../../utils/time'
import { validateWeightValue } from '../../utils/validation'
import {
  buildWeightSummary,
  formatWeightFromSlider,
  isWeightBaselineComplete,
  toWeightSliderValue,
} from '../../utils/weight-entry'
import { buildWeightTrendChartModel, type WeightRangeMode } from '../../utils/weight-trend'

const session = useSessionStore()
const value = ref('55.0')
const sliderWeight = ref(55)
const prePregnancyWeightKg = ref('')
const heightCm = ref('')
const moodCode = ref<MoodCode>('HAPPY')
const businessTime = ref(Date.now() - 60_000)
const maxTime = ref(Date.now())
const picker = ref<{ open: () => void } | null>(null)
const busy = ref(false)
const baselineBusy = ref(false)
const baselineEditing = ref(false)
const formErrorMessage = ref('')
const timeline = ref<WeightTimeline | null>(null)
const chartLoading = ref(true)
const weightChartError = ref('')
const weightRangeMode = ref<WeightRangeMode>('每日')
const weightRangeOptions: WeightRangeMode[] = ['每日', '按周']
const intent = new IdempotentIntent()
const moodOptions: Array<{ value: MoodCode; label: string; asset: string }> = [
  { value: 'HAPPY', label: '开心', asset: '/static/mch-3d-v1/mood-happy-v1.png' },
  { value: 'CALM', label: '平静', asset: '/static/mch-3d-v1/mood-calm-v1.png' },
  { value: 'LOW', label: '低落', asset: '/static/mch-3d-v1/mood-low-v1.png' },
  { value: 'DISTRESSED', label: '糟糕', asset: '/static/mch-3d-v1/mood-distressed-v1.png' },
]
let prepared = false
let canvasReady = false

const currentWeightDisplay = computed(() => {
  const normalized = value.value.trim()
  return validateWeightValue(normalized) === null
    ? normalized
    : timeline.value?.latestWeight?.value ?? '--'
})

const todayDateKey = computed(() => formatLocalDateKey(new Date()))
const todayWeightSummary = computed(() => buildWeightSummary(timeline.value?.latestWeight ?? null, todayDateKey.value))
const baselineSaved = computed(() => isWeightBaselineComplete(timeline.value?.baseline ?? null))

const weightChartModel = computed(() => (
  buildWeightTrendChartModel(timeline.value?.trend ?? [], weightRangeMode.value)
))

onLoad(() => {
  void prepareWeightEntry()
})

onReady(() => {
  canvasReady = true
  void nextTick(drawWeightChart)
})

onShow(() => {
  if (prepared && session.subjectId) void loadTimeline()
})

async function prepareWeightEntry() {
  formErrorMessage.value = ''
  try {
    await ensurePublicIdentitySession()
    if (session.needsProfile) {
      uni.reLaunch({ url: '/pages/profile/profile' })
      return
    }
    if (!session.subjectId) {
      uni.reLaunch({ url: '/pages/home/home' })
      return
    }
    prepared = true
    await loadTimeline()
  } catch (error) {
    formErrorMessage.value = safeErrorMessage(error)
  }
}

async function loadTimeline() {
  chartLoading.value = true
  weightChartError.value = ''
  try {
    timeline.value = await currentPublicApi().loadWeights(session.subjectId)
    if (timeline.value.baseline) {
      prePregnancyWeightKg.value = timeline.value.baseline.prePregnancyWeightKg
      heightCm.value = timeline.value.baseline.heightCm
      baselineEditing.value = false
    }
    if (timeline.value.latestWeight && !busy.value) {
      value.value = timeline.value.latestWeight.value
      sliderWeight.value = toWeightSliderValue(value.value, sliderWeight.value)
    }
  } catch (error) {
    weightChartError.value = safeErrorMessage(error)
  } finally {
    chartLoading.value = false
    if (canvasReady) {
      await nextTick()
      drawWeightChart()
    }
  }
}

function formatLocalDateKey(date: Date): string {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

function editBaseline() {
  baselineEditing.value = true
}

function validateBaselineFields(): { prePregnancyWeightKg: string; heightCm: string } | null {
  const normalizedPrePregnancyWeightKg = prePregnancyWeightKg.value.trim()
  const normalizedHeightCm = heightCm.value.trim()
  if (!normalizedPrePregnancyWeightKg && !normalizedHeightCm) {
    formErrorMessage.value = '请填写孕前体重和身高。'
    return null
  }
  if (!normalizedPrePregnancyWeightKg || validateWeightValue(normalizedPrePregnancyWeightKg)) {
    formErrorMessage.value = '请填写有效的孕前体重，最多输入 3 位整数和 2 位小数。'
    return null
  }
  if (!/^[0-9]{2,3}(?:\.[0-9]{1,2})?$/.test(normalizedHeightCm)
    || Number(normalizedHeightCm) < 50
    || Number(normalizedHeightCm) > 250) {
    formErrorMessage.value = '请填写 50–250 cm 之间的有效身高。'
    return null
  }
  return { prePregnancyWeightKg: normalizedPrePregnancyWeightKg, heightCm: normalizedHeightCm }
}

async function saveBaseline() {
  if (baselineBusy.value) return
  formErrorMessage.value = ''
  const baseline = validateBaselineFields()
  if (!baseline) return
  baselineBusy.value = true
  try {
    await ensurePublicIdentitySession()
    if (!session.subjectId) {
      uni.reLaunch({ url: '/pages/home/home' })
      return
    }
    await currentPublicApi().saveWeightBaseline(session.subjectId, baseline)
    await loadTimeline()
    baselineEditing.value = false
    uni.showToast({ title: '基础信息已保存', icon: 'success' })
  } catch (error) {
    formErrorMessage.value = safeErrorMessage(error)
  } finally {
    baselineBusy.value = false
  }
}

function openPicker() {
  maxTime.value = Date.now()
  picker.value?.open()
}

function formatRecordDate(timestamp: number): string {
  const date = new Date(timestamp)
  if (Number.isNaN(date.getTime())) return '日期不可用'
  return new Intl.DateTimeFormat('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(date)
}

function syncSliderFromInput() {
  sliderWeight.value = toWeightSliderValue(value.value, sliderWeight.value)
}

function handleSliderChange(nextValue: number | number[]) {
  if (Array.isArray(nextValue)) return
  sliderWeight.value = nextValue
  value.value = formatWeightFromSlider(nextValue)
}

async function submit() {
  if (busy.value) return
  formErrorMessage.value = ''
  const normalizedValue = value.value.trim()
  const validationMessage = validateWeightValue(normalizedValue)
  if (validationMessage) {
    formErrorMessage.value = validationMessage
    return
  }
  if (businessTime.value > Date.now()) {
    formErrorMessage.value = '业务时间不能晚于当前时间。'
    return
  }
  busy.value = true
  try {
    await ensurePublicIdentitySession()
    if (session.needsProfile) {
      uni.reLaunch({ url: '/pages/profile/profile' })
      return
    }
    if (!session.subjectId) {
      uni.reLaunch({ url: '/pages/home/home' })
      return
    }
    const input: WeightInput = {
      value: normalizedValue,
      unit: 'KG',
      businessTime: toOffsetRfc3339(businessTime.value),
      sourceType: 'USER_SELF_REPORTED',
      prePregnancyWeightKg: timeline.value?.baseline?.prePregnancyWeightKg ?? '',
      heightCm: timeline.value?.baseline?.heightCm ?? '',
      moodCode: moodCode.value,
      synthetic: true,
    }
    await performIdempotent(intent, input, (key) => currentPublicApi().recordWeight(session.subjectId, input, key))
    value.value = normalizedValue
    sliderWeight.value = toWeightSliderValue(normalizedValue, sliderWeight.value)
    businessTime.value = Date.now() - 60_000
    await loadTimeline()
    uni.showToast({ title: '已保存', icon: 'success' })
  } catch (error) {
    formErrorMessage.value = safeErrorMessage(error)
  } finally {
    busy.value = false
  }
}

function handleWeightRangeChange(event: { value?: string | number }) {
  if (event?.value === '每日' || event?.value === '按周') weightRangeMode.value = event.value
  void nextTick(drawWeightChart)
}

function formatWeightTick(value: number): string {
  return Number.isInteger(value) ? String(value) : value.toFixed(1)
}

function drawWeightChart() {
  if (!canvasReady) return
  uni.createSelectorQuery()
    .select('#weightRecordChart')
    .boundingClientRect((rawRect) => {
      const rect = rawRect as { width?: number; height?: number } | null
      const width = Math.max(280, Number(rect?.width ?? 320))
      const height = Math.max(190, Number(rect?.height ?? 210))
      const context = uni.createCanvasContext('weightRecordChart')
      const left = 38
      const right = width - 10
      const top = 17
      const bottom = height - 36
      const { points, scale } = weightChartModel.value

      context.setLineWidth(1)
      context.setStrokeStyle('rgba(221, 191, 200, 0.52)')
      context.setFillStyle('#a68b95')
      context.setFontSize(10)
      context.setTextAlign('right')
      scale.ticks.forEach((tick, index) => {
        const y = top + ((bottom - top) * index) / (scale.ticks.length - 1)
        context.beginPath()
        context.moveTo(left, y)
        context.lineTo(right, y)
        context.stroke()
        context.fillText(formatWeightTick(tick), left - 7, y + 3)
      })
      context.setTextAlign('left')
      context.fillText('kg', 5, top - 4)

      context.setFillStyle('#a68b95')
      context.setFontSize(9)
      context.setTextAlign('center')
      points.forEach((point, index) => {
        const x = points.length === 1 ? (left + right) / 2 : left + ((right - left) * index) / (points.length - 1)
        context.fillText(point.label, x, bottom + 18)
      })

      const plotted = points
        .map((point, index) => ({ ...point, index }))
        .filter((point): point is typeof point & { value: number } => point.value !== null && Number.isFinite(point.value))
      if (plotted.length === 0) {
        context.setFillStyle('#a98e98')
        context.setFontSize(13)
        context.setTextAlign('center')
        const emptyMessage = weightChartError.value || (chartLoading.value ? '正在加载体重记录' : '当前范围暂无体重记录')
        context.fillText(emptyMessage, (left + right) / 2, (top + bottom) / 2 + 4)
        context.draw()
        return
      }

      const pointPosition = (point: typeof plotted[number]) => {
        const x = points.length === 1 ? (left + right) / 2 : left + ((right - left) * point.index) / (points.length - 1)
        const clampedValue = Math.min(scale.max, Math.max(scale.min, point.value))
        const y = bottom - ((clampedValue - scale.min) / (scale.max - scale.min)) * (bottom - top)
        return { x, y }
      }

      context.setLineWidth(3)
      context.setStrokeStyle('#ef7d91')
      context.setLineCap('round')
      context.setLineJoin('round')
      context.beginPath()
      plotted.forEach((point, index) => {
        const { x, y } = pointPosition(point)
        if (index === 0) context.moveTo(x, y)
        else context.lineTo(x, y)
      })
      context.stroke()
      plotted.forEach((point) => {
        const { x, y } = pointPosition(point)
        context.beginPath()
        context.setFillStyle('#ef6f89')
        context.setStrokeStyle('#ffffff')
        context.setLineWidth(2)
        context.arc(x, y, 5, 0, Math.PI * 2)
        context.fill()
        context.stroke()
      })
      context.draw()
    })
    .exec()
}
</script>

<style lang="scss" scoped>
.weight-shell {
  --public-color-text-primary: #33282d;
  position: relative;
  min-height: 100vh;
  padding: 18px 14px 58px;
  color: var(--public-color-text-primary);
  isolation: isolate;
}

.weight-shell::after {
  position: fixed;
  z-index: -3;
  inset: 0;
  background: #fff9f8;
  content: '';
}

.page-background {
  position: fixed;
  z-index: -2;
  top: 0;
  left: 50%;
  width: min(100vw, 430px);
  min-height: 100vh;
  transform: translateX(-50%);
  pointer-events: none;
}

.weight-content {
  position: relative;
  z-index: 1;
  width: 100%;
  max-width: 430px;
  margin: 0 auto;
}

.weight-summary {
  padding: 12px 4px 22px;
  text-align: center;
}

.weight-summary__label {
  display: block;
  color: #745e67;
  font-size: 15px;
  font-weight: 680;
}

.weight-summary__value {
  display: flex;
  align-items: baseline;
  justify-content: center;
  gap: 6px;
  margin-top: 5px;
  color: var(--public-color-text-primary);
  font-size: 28px;
  font-weight: 790;
  line-height: 1.1;
}

.weight-summary__empty {
  display: block;
  margin-top: 9px;
  color: #aa969e;
  font-size: 13px;
  font-weight: 560;
}

.weight-summary__unit {
  color: #806b73;
  font-size: 15px;
  font-weight: 680;
}

:deep(.glass-card),
.glass-card {
  box-sizing: border-box;
  border: 1px solid rgba(255, 255, 255, 0.96) !important;
  border-radius: 22px !important;
  background: rgba(255, 253, 253, 0.8) !important;
  box-shadow: 0 16px 34px rgba(158, 101, 112, 0.13), 0 3px 8px rgba(92, 57, 65, 0.06) !important;
  backdrop-filter: blur(18px);
  -webkit-backdrop-filter: blur(18px);
}

:deep(.baseline-card),
:deep(.entry-card) {
  margin-bottom: 14px;
}

:deep(.baseline-card .wd-card__content),
:deep(.entry-card .wd-card__content) {
  padding: 19px 18px 20px;
  background: transparent !important;
}

.card-heading,
.field-heading,
.compact-input-row,
.baseline-heading-actions,
.baseline-static-item {
  display: flex;
  align-items: center;
}

.baseline-heading-actions {
  gap: 8px;
}

.baseline-edit-button {
  display: inline-flex;
  width: 30px;
  height: 30px;
  align-items: center;
  justify-content: center;
  margin: 0;
  padding: 0;
  border: 1px solid rgba(239, 111, 137, 0.2);
  border-radius: 50%;
  background: rgba(255, 236, 241, 0.88);
  color: #d95d79;
  line-height: 1;
}

.baseline-edit-button::after {
  border: 0;
}

.card-heading,
.field-heading {
  justify-content: space-between;
  gap: 12px;
}

.card-description {
  display: block;
  margin-top: 6px;
  color: #806b73;
  font-size: 12px;
  line-height: 1.55;
}

.bmi-value,
.field-heading__value {
  color: #df6680;
  font-size: 12px;
  font-weight: 720;
}

.baseline-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 12px;
  margin-top: 18px;
}

.baseline-static-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 12px;
  margin-top: 18px;
}

.baseline-static-item {
  min-height: 52px;
  justify-content: space-between;
  gap: 8px;
  padding: 0 12px;
  border: 1px solid rgba(255, 255, 255, 0.98);
  border-radius: 14px;
  background: rgba(255, 248, 250, 0.62);
}

.baseline-static-label {
  color: #806b73;
  font-size: 11px;
}

.baseline-static-value {
  color: var(--public-color-text-primary);
  font-size: 13px;
  font-weight: 720;
}

:deep(.baseline-save-button) {
  width: 100%;
  margin-top: 13px;
}

.card-title {
  display: block;
  margin-bottom: 18px;
  color: var(--public-color-text-primary);
  font-size: 17px;
  font-weight: 740;
  line-height: 1.4;
}

.card-title--no-margin {
  margin-bottom: 0;
}

.card-title--compact {
  margin-bottom: 0;
  padding-left: 12px;
  position: relative;
  font-size: 16px;
}

.card-title--compact::before {
  position: absolute;
  top: 3px;
  bottom: 3px;
  left: 0;
  width: 4px;
  border-radius: 999px;
  background: #f09ab0;
  content: '';
}

.field {
  margin-bottom: 20px;
}

.field--compact {
  min-width: 0;
  margin-bottom: 12px;
}

.field--last {
  margin-bottom: 18px;
}

.field__label {
  display: block;
  margin-bottom: 8px;
  color: var(--public-color-text-primary);
  font-size: 13px;
  font-weight: 680;
}

.weight-input-row,
.time-value,
.trend-heading,
.weight-range-control,
.weight-status-legend,
.weight-status-legend > view {
  display: flex;
  align-items: center;
}

.weight-input-row {
  gap: 10px;
}

.compact-input-row {
  gap: 6px;
}

.weight-input-row :deep(.weight-value-input) {
  flex: 1;
  border-color: rgba(222, 193, 201, 0.68);
  background: rgba(255, 255, 255, 0.78);
}

.compact-input-row :deep(.compact-input) {
  min-width: 0;
  flex: 1;
  border-color: rgba(222, 193, 201, 0.68);
  background: rgba(255, 255, 255, 0.78);
}

.unit {
  min-width: 34px;
  color: #806b73;
  font-size: 15px;
  font-weight: 680;
}

.unit--compact {
  min-width: 24px;
  font-size: 12px;
}

.field__hint {
  display: block;
  margin-top: 7px;
  color: #a08891;
  font-size: 11px;
  line-height: 1.45;
}

.weight-slider-wrap {
  margin-top: 20px;
  padding: 0 3px;
}

.weight-slider-wrap :deep(.wd-slider__value) {
  color: #9f8991;
  font-size: 10px;
}

.weight-slider-wrap :deep(.wd-slider__dot-slider) {
  border: 3px solid #f69aaa;
  background: #fff;
  box-shadow: 0 4px 12px rgba(216, 102, 126, 0.2);
}

.mood-options {
  display: grid !important;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 8px;
}

.mood-options :deep(.mood-option) {
  box-sizing: border-box;
  display: block;
  min-width: 0;
  max-width: none;
  margin: 0;
  border: 1px solid rgba(255, 255, 255, 0.98);
  border-radius: 16px;
  background: rgba(255, 255, 255, 0.64);
  box-shadow: 0 6px 16px rgba(150, 94, 108, 0.08);
}

.mood-options :deep(.mood-option.is-checked) {
  border-color: rgba(239, 111, 137, 0.44);
  background: rgba(255, 218, 227, 0.86);
}

.mood-options :deep(.mood-option__label) {
  padding: 11px 2px 10px;
  overflow: visible;
}

.mood-option__content {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 5px;
  color: #806b73;
  font-size: 11px;
}

.mood-option__asset {
  width: 32px;
  height: 32px;
}

.mood-options :deep(.mood-option.is-checked) .mood-option__content {
  color: #d95473;
  font-weight: 720;
}

.time-value {
  justify-content: space-between;
  min-height: 46px;
  padding: 0 12px;
  border: 1px solid rgba(222, 193, 201, 0.68);
  border-radius: 12px;
  background: rgba(255, 255, 255, 0.78);
  color: var(--public-color-text-primary);
  font-size: 14px;
}

.time-value .wd-icon {
  color: #ad8f99;
}

.trend-card {
  padding: 19px 18px 20px;
}

.advice-card {
  margin-top: 14px;
  padding: 19px 18px 20px;
}

.advice-copy {
  display: block;
  margin-top: 15px;
  color: #6f5962;
  font-size: 13px;
  line-height: 1.8;
}

.advice-copy--muted {
  color: #a08891;
}

.trend-heading {
  justify-content: space-between;
  gap: 12px;
}

.latest-weight {
  color: #df6680;
  font-size: 12px;
  font-weight: 680;
}

.weight-range-control {
  justify-content: flex-start;
  margin-top: 3px;
}

.weight-range-control :deep(.wd-segmented) {
  width: 72px;
  gap: 2px;
  padding: 0;
  border: 0;
  border-radius: 0;
  background: transparent;
  box-shadow: none;
}

.weight-range-control :deep(.wd-segmented__item) {
  min-width: 0;
  padding: 2px 0;
  color: #9f8991;
  font-size: 11px;
  line-height: 18px;
}

.weight-range-control :deep(.wd-segmented__item.is-active) {
  color: #e95e7d;
  font-weight: 760;
  background: transparent;
}

.weight-range-control :deep(.wd-segmented.wd-segmented--outline) {
  border: 0;
  background: transparent;
}

.weight-range-control :deep(.wd-segmented.wd-segmented--outline::before) {
  display: none;
  border: 0;
  content: none;
}

.weight-range-control :deep(.wd-segmented--outline .wd-segmented__item + .wd-segmented__item) {
  border-left: 0;
}

.weight-chart {
  width: 100%;
  height: 210px;
  margin-top: 10px;
  border-radius: 14px;
  background: rgba(255, 249, 250, 0.72);
}

.weight-chart-caption {
  display: flex;
  justify-content: space-between;
  margin-top: 7px;
  color: #aa8e97;
  font-size: 11px;
}

.weight-status-legend {
  flex-wrap: wrap;
  gap: 14px;
  margin-top: 11px;
  color: #9c828b;
  font-size: 10px;
}

.weight-status-legend > view {
  gap: 5px;
}

.weight-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
}

.weight-dot--under {
  background: #58aee7;
}

.weight-dot--normal {
  background: #4bc79b;
}

.weight-dot--over {
  background: #f0a14b;
}

.weight-status-note {
  display: block;
  margin-top: 7px;
  color: #b0959e;
  font-size: 10px;
  line-height: 1.55;
}

@media (max-width: 359px) {
  .weight-shell {
    padding-right: 10px;
    padding-left: 10px;
  }

  .mood-options {
    gap: 5px;
  }

  .mood-options :deep(.mood-option__label) {
    padding-right: 0;
    padding-left: 0;
  }
}
</style>
