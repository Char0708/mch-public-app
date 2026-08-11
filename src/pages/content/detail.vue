<template>
  <view class="page-shell weekly-shell">
    <image
      class="page-background"
      src="/static/mch-3d-v1/page-bg-warm-v1.png"
      mode="widthFix"
      aria-hidden="true"
    />

    <view class="weekly-content">
      <view v-if="loading" class="glass-card loading-state" aria-live="polite">
        <wd-loading />
        <text>正在准备本周内容</text>
      </view>

      <template v-else-if="content">
        <header class="weekly-header">
          <text class="weekly-title">好孕周刊</text>
        </header>

        <view class="week-switcher" aria-label="孕周切换">
          <swiper
            class="week-swiper"
            :current="weekSwiperIndex"
            :display-multiple-items="5"
            :duration="260"
            :circular="false"
            aria-label="可横向滑动切换孕周"
            @change="handleWeekSwiperChange"
          >
            <swiper-item v-for="week in weeks" :key="week">
              <button
                class="week-button"
                :class="{
                  'week-button--active': week === activeWeek,
                  'week-button--near': Math.abs(week - activeWeek) === 1,
                  'week-button--edge': Math.abs(week - activeWeek) >= 2,
                }"
                type="button"
                :aria-current="week === activeWeek ? 'true' : 'false'"
                @click="selectWeek(week)"
              >
                <text>孕{{ week }}周</text>
                <view class="week-button__mark" aria-hidden="true" />
              </button>
            </swiper-item>
          </swiper>
        </view>

        <template v-if="activeWeek === 20">
          <view id="weekly-baby" class="glass-card overview-card baby-overview">
            <view class="card-heading">
              <view class="heading-icon heading-icon--rose">
                <image
                  class="heading-icon__asset"
                  src="/static/mch-3d-v1/icon-weekly-baby.webp"
                  mode="aspectFit"
                  aria-hidden="true"
                />
              </view>
              <view class="heading-copy">
                <text class="card-kicker">孕20周</text>
                <text class="card-title">胎宝宝本周概况</text>
              </view>
            </view>

            <view class="baby-stage">
              <image
                class="baby-stage__atmosphere"
                src="/static/mch-3d-v1/home-hero-uterus-bg-v1.png"
                mode="aspectFill"
                aria-hidden="true"
              />
              <image
                class="baby-stage__fetus"
                src="/static/mch-3d-v1/home-fetus-20w-v1.png"
                mode="aspectFit"
                aria-label="孕20周胎宝宝卡通形态"
              />
              <view class="baby-stage__copy">
                <text>孕20周</text>
                <text>成长正在继续</text>
              </view>
            </view>

            <text class="overview-copy">
              进入孕20周，宝宝正在继续生长，动作和感官也在逐步发展。每个人感受到变化的时间并不完全相同，按自己的节奏观察就好。
            </text>

            <view class="development-block">
              <view class="subheading-row">
                <view class="subheading-dot" aria-hidden="true" />
                <text class="subheading">发育数据</text>
                <wd-tooltip
                  content="水果仅用于直观对比，个体发育会有差异。"
                  placement="bottom-end"
                  :offset="8"
                  show-close
                >
                  <button class="development-help" type="button" aria-label="查看发育数据说明">
                    <wd-icon name="question-circle" size="17px" />
                  </button>
                </wd-tooltip>
              </view>
              <view class="development-compare">
                <view class="development-fruit-group">
                  <image
                    class="development-fruit"
                    src="/static/mch-3d-v1/weekly-banana-v1.png"
                    mode="aspectFit"
                    aria-label="香蕉大小对比图示"
                  />
                  <text class="development-fruit-caption">胎宝宝≈香蕉大小</text>
                </view>
                <view class="development-copy">
                  <view class="development-stat">
                    <text>身长</text>
                    <text>256–267 mm</text>
                  </view>
                  <view class="development-stat">
                    <text>体重</text>
                    <text>约 302–346 g</text>
                  </view>
                  <text class="development-copy__weight">约0斤6两–0斤7两</text>
                </view>
              </view>
            </view>

            <view class="imaging-block">
              <view class="subheading-row">
                <view class="subheading-dot" aria-hidden="true" />
                <text class="subheading">三维彩超和B超中的宝宝</text>
              </view>
              <view class="imaging-grid">
                <view class="imaging-slot" aria-label="三维彩超影像功能后续开放">
                  <image
                    class="imaging-slot__asset"
                    src="/static/mch-3d-v1/icon-ultrasound-3d.webp"
                    mode="aspectFit"
                    aria-hidden="true"
                  />
                  <text class="imaging-slot__title">三维彩超</text>
                  <text class="imaging-slot__hint">影像功能后续开放</text>
                </view>
                <view class="imaging-slot" aria-label="B超影像功能后续开放">
                  <image
                    class="imaging-slot__asset"
                    src="/static/mch-3d-v1/icon-ultrasound-b.webp"
                    mode="aspectFit"
                    aria-hidden="true"
                  />
                  <text class="imaging-slot__title">B超影像</text>
                  <text class="imaging-slot__hint">影像功能后续开放</text>
                </view>
              </view>
            </view>
          </view>

          <view id="weekly-mother" class="glass-card overview-card mother-overview">
            <view class="card-heading">
              <view class="heading-icon heading-icon--purple">
                <image
                  class="heading-icon__asset"
                  src="/static/mch-3d-v1/mode-pregnancy.png"
                  mode="aspectFit"
                  aria-hidden="true"
                />
              </view>
              <view class="heading-copy">
                <text class="card-kicker">孕20周</text>
                <text class="card-title">妈妈本周概况</text>
              </view>
            </view>
            <view class="mother-visual">
              <image
                src="/static/mch-3d-v1/mode-pregnancy.png"
                mode="aspectFit"
                aria-label="孕中期妈妈卡通形象"
              />
            </view>
            <text class="overview-copy">
              身体正在适应孕中期的变化。可以继续留意休息、饮食、活动和自己的日常感受；如果出现让你担心的不适，及时向专业人员咨询。
            </text>
          </view>

          <view class="section-nav" aria-label="周刊章节导航">
            <swiper
              class="section-swiper"
              :display-multiple-items="7"
              :duration="240"
              :circular="false"
              aria-label="可横向滑动的周刊章节"
            >
              <swiper-item v-for="section in sectionTabs" :key="section.key">
                <button
                  class="section-tab"
                  :class="{ 'section-tab--active': section.key === activeSection }"
                  type="button"
                  @click="scrollToSection(section.key)"
                >
                  <text>{{ section.label }}</text>
                </button>
              </swiper-item>
            </swiper>
          </view>

          <view id="weekly-checkup" class="chapter-section">
            <view class="chapter-heading">
              <image class="chapter-heading__asset" src="/static/mch-3d-v1/icon-checkup.webp" mode="aspectFit" aria-hidden="true" />
              <text>产检</text>
            </view>
            <view class="glass-card chapter-card">
              <view class="content-block">
                <text class="content-block__title">本周重点</text>
                <view class="focus-chip">本周与下周产检提醒</view>
                <text class="content-copy">
                  这一栏用于集中呈现本周和下周建议关注的产检事项。具体项目、时间和准备要求，将随专业审核后的周内容更新。
                </text>
                <view class="special-note">
                  <image class="special-note__asset" src="/static/mch-3d-v1/icon-reminder.webp" mode="aspectFit" aria-hidden="true" />
                  <text>如有既往病史、多胎妊娠或医生提示的特殊情况，请按个体化安排完成检查。</text>
                </view>
              </view>
              <view class="content-divider" />
              <view class="content-block">
                <text class="content-block__title">我的产检</text>
                <view class="inline-empty">
                  <image class="inline-empty__asset" src="/static/mch-3d-v1/icon-checkup.webp" mode="aspectFit" aria-hidden="true" />
                  <view>
                    <text>本周还没有待办产检</text>
                    <text>有安排后会集中显示在这里。</text>
                  </view>
                </view>
              </view>
            </view>
          </view>

          <view id="weekly-care" class="chapter-section">
            <view class="chapter-heading">
              <image class="chapter-heading__asset" src="/static/mch-3d-v1/icon-care.webp" mode="aspectFit" aria-hidden="true" />
              <text>生活照护</text>
            </view>
            <view class="glass-card chapter-card">
              <view class="content-block">
                <text class="content-block__title">本周重点</text>
                <view class="focus-chip focus-chip--purple">照顾好日常节奏</view>
                <text class="content-copy">
                  保持舒适、规律的作息，给身体留出休息时间。生活照护建议会根据孕周变化，由专业内容团队持续维护。
                </text>
              </view>
            </view>
          </view>

          <view id="weekly-nutrition" class="chapter-section">
            <view class="chapter-heading">
              <image class="chapter-heading__asset" src="/static/mch-3d-v1/icon-nutrition.webp" mode="aspectFit" aria-hidden="true" />
              <text>饮食营养</text>
            </view>
            <view class="glass-card chapter-card">
              <view class="content-block">
                <text class="content-block__title">本周重点</text>
                <view class="focus-chip focus-chip--gold">均衡比单一补充更重要</view>
                <text class="content-copy">
                  尽量保持食物种类丰富、规律进餐，不因为单一说法过度限制饮食。个体情况不同，如有特殊需求请咨询专业人员。
                </text>
              </view>
              <view class="content-divider" />
              <view class="content-block">
                <text class="content-block__title">营养需求</text>
                <view class="nutrition-tags" aria-label="本周营养关注项">
                  <wd-tag plain>优质蛋白</wd-tag>
                  <wd-tag plain>膳食纤维</wd-tag>
                  <wd-tag plain>铁</wd-tag>
                  <wd-tag plain>钙</wd-tag>
                </view>
                <text class="content-copy content-copy--compact">
                  本周重点营养成分及其建议范围将在专业审核后按孕周展示。
                </text>
              </view>
            </view>
          </view>

          <view id="weekly-weight" class="chapter-section">
            <view class="chapter-heading">
              <image class="chapter-heading__asset" src="/static/mch-3d-v1/icon-weight-record.webp" mode="aspectFit" aria-hidden="true" />
              <text>体重管理</text>
            </view>
            <view class="glass-card chapter-card">
              <view class="content-block">
                <view class="content-block-heading">
                  <text class="content-block__title">体重变化</text>
                  <wd-button size="small" plain @click="openWeightForm">去记录</wd-button>
                </view>
                <view class="weight-range-control" aria-label="体重趋势时间范围">
                  <wd-segmented
                    v-model:value="weightRangeMode"
                    :options="weightRangeOptions"
                    theme="outline"
                    @change="handleWeightRangeChange"
                  />
                </view>
                <canvas
                  id="weeklyWeightChart"
                  class="weight-chart"
                  canvas-id="weeklyWeightChart"
                  :aria-label="weightRangeMode === '每日' ? '近7天体重变化趋势图' : '近8周体重变化趋势图'"
                />
                <view class="weight-chart-caption">
                  <text>{{ weightRangeMode === '每日' ? '近7天' : '近8周' }}</text>
                  <text v-if="weightChartError">{{ weightChartError }}</text>
                  <text v-else-if="visibleWeightCount">{{ visibleWeightCount }} 个记录点</text>
                  <text v-else>暂无记录</text>
                </view>
                <view class="weight-status-legend" aria-label="体重状态颜色说明">
                  <view><view class="weight-dot weight-dot--under" /><text>偏瘦</text></view>
                  <view><view class="weight-dot weight-dot--normal" /><text>正常</text></view>
                  <view><view class="weight-dot weight-dot--over" /><text>偏重</text></view>
                </view>
                <text class="weight-status-note">需结合孕前 BMI、孕前体重与孕周增重范围后启用状态色；当前粉色点仅表示实际记录。</text>
              </view>
              <view class="content-divider" />
              <view class="content-block">
                <text class="content-block__title">本周重点</text>
                <text class="content-copy">
                  体重变化需要结合孕前情况和专业建议综合判断。保持规律记录，比只关注某一次数值更有参考意义。
                </text>
              </view>
            </view>
          </view>

          <view id="weekly-mood" class="chapter-section">
            <view class="chapter-heading">
              <image class="chapter-heading__asset" src="/static/mch-3d-v1/icon-mood.webp" mode="aspectFit" aria-hidden="true" />
              <text>孕妈心情</text>
            </view>
            <view class="glass-card chapter-card">
              <view class="content-block">
                <text class="content-block__title">本周重点</text>
                <view class="focus-chip focus-chip--purple">给情绪留一点空间</view>
                <text class="content-copy">
                  情绪有起伏很常见。可以把感受告诉信任的人，安排让自己放松的小事；当压力持续影响生活时，及时寻求专业支持。
                </text>
              </view>
            </view>
          </view>

          <view id="weekly-prenatal-education" class="chapter-section">
            <view class="chapter-heading">
              <image class="chapter-heading__asset" src="/static/mch-3d-v1/icon-prenatal-education.webp" mode="aspectFit" aria-hidden="true" />
              <text>宝宝胎教</text>
            </view>
            <view class="glass-card chapter-card">
              <view class="content-block">
                <text class="content-block__title">本周重点</text>
                <view class="focus-chip">温柔互动，不追求固定时长</view>
                <text class="content-copy">
                  可以在轻松的时候和宝宝说说话、读一小段文字，或一起听舒缓的声音。让互动自然融入日常即可。
                </text>
              </view>
            </view>
          </view>

          <view id="weekly-father" class="chapter-section">
            <view class="chapter-heading">
              <image class="chapter-heading__asset" src="/static/mch-3d-v1/icon-father.webp" mode="aspectFit" aria-hidden="true" />
              <text>准爸爸</text>
            </view>
            <view class="glass-card chapter-card father-card">
              <view class="content-block">
                <text class="content-block__title">本周可以做什么</text>
                <view class="father-list">
                  <view class="father-item">
                    <wd-icon name="check" size="17px" />
                    <text>陪伴散步或做轻松的日常活动。</text>
                  </view>
                  <view class="father-item">
                    <wd-icon name="check" size="17px" />
                    <text>主动分担家务，留意妈妈的休息需求。</text>
                  </view>
                  <view class="father-item">
                    <wd-icon name="check" size="17px" />
                    <text>一起记录下次沟通时想了解的问题。</text>
                  </view>
                </view>
              </view>
            </view>
          </view>

          <view class="weekly-boundary" role="note">
            <wd-icon name="info-circle" size="16px" />
            <text>本周内容用于日常健康教育，不能替代个体化医疗建议。</text>
          </view>
          <text class="weekly-update">内容更新于 {{ formatBusinessTime(content.publishedAt) }}</text>
        </template>

        <view v-else class="glass-card unavailable-week" aria-live="polite">
          <view class="unavailable-week__icon">
            <image src="/static/mch-3d-v1/icon-checkup.webp" mode="aspectFit" aria-hidden="true" />
          </view>
          <text class="unavailable-week__title">孕{{ activeWeek }}周内容后续开放</text>
          <text class="unavailable-week__copy">当前阶段只开放孕20周的周刊内容，其他孕周先保留切换位置。</text>
          <wd-button type="primary" block @click="selectWeek(20)">返回孕20周</wd-button>
        </view>
      </template>

      <view v-else class="glass-card error-state">
        <view class="inline-alert" role="alert">{{ errorMessage }}</view>
        <wd-button block plain @click="prepareContent">重试加载</wd-button>
      </view>
    </view>
  </view>
</template>

<script setup lang="ts">
import { onLoad, onPageScroll, onShow, onUnload } from '@dcloudio/uni-app'
import { computed, nextTick, ref } from 'vue'
import { currentPublicApi } from '../../api/current'
import { safeErrorMessage } from '../../api/errors'
import type { PublishedContent, WeightRecord, WeightTimeline } from '../../api/types'
import { isUserFacingContent } from '../../domain/flow'
import { ensurePublicIdentitySession } from '../../domain/identity'
import { buildMetricEvent, submitMetricWithSingleRetry } from '../../domain/metrics'
import { useSessionStore } from '../../stores/session'
import { selectScrollSpySection } from '../../utils/scroll-spy'
import { formatBusinessTime } from '../../utils/time'

type SectionKey = 'baby' | 'mother' | 'checkup' | 'care' | 'nutrition' | 'weight' | 'mood' | 'prenatal-education' | 'father'

interface SectionTab {
  key: Exclude<SectionKey, 'baby' | 'mother'>
  label: string
}

type WeightRangeMode = '每日' | '按周'

interface WeightChartPoint {
  label: string
  value: number | null
}

interface WeightChartScale {
  ticks: number[]
  min: number
  max: number
}

const session = useSessionStore()
const contentId = ref('')
const content = ref<PublishedContent | null>(null)
const weightTimeline = ref<WeightTimeline | null>(null)
const loading = ref(true)
const errorMessage = ref('')
const weightChartError = ref('')
const initialSection = ref<SectionKey | ''>('')
const weeks = Array.from({ length: 13 }, (_, index) => index + 14)
const activeWeek = ref(20)
const weekSwiperIndex = ref(4)
const activeSection = ref<SectionTab['key']>('checkup')
const weightRangeMode = ref<WeightRangeMode>('每日')
const weightRangeOptions: WeightRangeMode[] = ['每日', '按周']
const sectionScrollOffset = 112
const sectionScrollDuration = 320
const sectionScrollPauseDuration = sectionScrollDuration * 2
let anchorTimer: ReturnType<typeof setTimeout> | undefined
let scrollSpyResumeTimer: ReturnType<typeof setTimeout> | undefined
let scrollSpyFrame: number | undefined
let scrollSpyPausedUntil = 0

const sectionTabs: SectionTab[] = [
  { key: 'checkup', label: '产检' },
  { key: 'care', label: '护理' },
  { key: 'nutrition', label: '营养' },
  { key: 'weight', label: '体重' },
  { key: 'mood', label: '情绪' },
  { key: 'prenatal-education', label: '胎教' },
  { key: 'father', label: '准爸爸' },
]

const weightChartPoints = computed(() => buildWeightChartPoints(weightTimeline.value?.trend ?? [], weightRangeMode.value))
const visibleWeightCount = computed(() => weightChartPoints.value.filter((point) => point.value !== null).length)

onLoad((options) => {
  const rawContentId = typeof options?.contentId === 'string' ? decodeURIComponent(options.contentId) : ''
  const rawSection = typeof options?.section === 'string' ? decodeURIComponent(options.section) : ''
  const allowedSections: SectionKey[] = ['baby', 'mother', 'checkup', 'care', 'nutrition', 'weight', 'mood', 'prenatal-education', 'father']
  if (allowedSections.includes(rawSection as SectionKey)) initialSection.value = rawSection as SectionKey
  if (!rawContentId || rawContentId.length > 64) {
    loading.value = false
    errorMessage.value = '这个内容入口暂时无法打开。'
    return
  }
  contentId.value = rawContentId
  void prepareContent()
})

onShow(() => {
  if (!content.value || loading.value) return
  void refreshWeightSummary()
})

onPageScroll(() => {
  if (Date.now() < scrollSpyPausedUntil) return
  scheduleActiveSectionSync()
})

onUnload(() => {
  if (anchorTimer) clearTimeout(anchorTimer)
  if (scrollSpyResumeTimer) clearTimeout(scrollSpyResumeTimer)
  if (scrollSpyFrame !== undefined && typeof window !== 'undefined') window.cancelAnimationFrame(scrollSpyFrame)
})

async function prepareContent() {
  loading.value = true
  errorMessage.value = ''
  try {
    await ensurePublicIdentitySession()
    if (session.needsProfile) {
      uni.reLaunch({ url: '/pages/profile/profile' })
      return
    }
    await loadContent()
    if (content.value) await loadWeightSummary()
  } catch (error) {
    content.value = null
    errorMessage.value = safeErrorMessage(error)
  } finally {
    loading.value = false
  }
  await nextTick()
  drawWeightChart()
  queueInitialScroll()
  scheduleActiveSectionSync()
}

async function loadContent() {
  if (!contentId.value) return
  const loaded = await currentPublicApi().loadContent(contentId.value)
  if (!isUserFacingContent(loaded)) {
    content.value = null
    errorMessage.value = '这个内容暂时无法打开。'
    return
  }
  content.value = loaded
  const clickEvent = buildMetricEvent('CONTENT_CLICK', loaded)
  void submitMetricWithSingleRetry(currentPublicApi(), clickEvent).catch(() => undefined)
}

async function loadWeightSummary() {
  weightChartError.value = ''
  try {
    if (!session.subjectId) {
      const home = await currentPublicApi().loadHome()
      session.rememberSubject(home.subjectId)
    }
    if (session.subjectId) weightTimeline.value = await currentPublicApi().loadWeights(session.subjectId)
  } catch {
    weightTimeline.value = null
    weightChartError.value = '体重数据暂时无法加载'
  }
}

async function refreshWeightSummary() {
  await loadWeightSummary()
  await nextTick()
  drawWeightChart()
}

function handleWeekSwiperChange(event: { detail: { current: number } }) {
  const current = Number(event.detail.current)
  weekSwiperIndex.value = current
  const centeredWeek = weeks[current + 2]
  if (centeredWeek) activeWeek.value = centeredWeek
  if (activeWeek.value === 20) void nextTick(drawWeightChart)
}

function selectWeek(week: number) {
  activeWeek.value = week
  const targetIndex = weeks.indexOf(week)
  weekSwiperIndex.value = Math.max(0, Math.min(targetIndex - 2, weeks.length - 5))
  uni.pageScrollTo({ scrollTop: 0, duration: 240 })
  if (week === 20) void nextTick(drawWeightChart)
}

function scrollToSection(section: SectionKey) {
  if (section !== 'baby' && section !== 'mother') {
    activeSection.value = section
    pauseActiveSectionSync()
  }
  const selector = '#weekly-' + section
  if (typeof document !== 'undefined' && typeof window !== 'undefined') {
    const target = document.querySelector(selector)
    if (target) {
      const scrollTop = Math.max(0, window.scrollY + target.getBoundingClientRect().top - sectionScrollOffset)
      uni.pageScrollTo({ scrollTop, duration: sectionScrollDuration })
      return
    }
  }
  uni.pageScrollTo({ selector, offsetTop: -sectionScrollOffset, duration: sectionScrollDuration })
}

function pauseActiveSectionSync() {
  scrollSpyPausedUntil = Date.now() + sectionScrollPauseDuration
  if (scrollSpyResumeTimer) clearTimeout(scrollSpyResumeTimer)
  scrollSpyResumeTimer = setTimeout(() => {
    scrollSpyPausedUntil = 0
  }, sectionScrollPauseDuration)
}

function scheduleActiveSectionSync() {
  if (typeof window === 'undefined') return
  if (scrollSpyFrame !== undefined) return
  scrollSpyFrame = window.requestAnimationFrame(() => {
    scrollSpyFrame = undefined
    syncActiveSectionFromScroll()
  })
}

function syncActiveSectionFromScroll() {
  if (activeWeek.value !== 20 || typeof document === 'undefined' || typeof window === 'undefined') return
  const positions = sectionTabs.flatMap((section) => {
    const element = document.getElementById('weekly-' + section.key)
    if (!element) return []
    const bounds = element.getBoundingClientRect()
    return [{ key: section.key, top: bounds.top, bottom: bounds.bottom }]
  })
  const pageBottomDistance = Math.max(0, document.documentElement.scrollHeight - window.scrollY - window.innerHeight)
  const pageBottomReached = pageBottomDistance <= 2
  const nextActiveSection = selectScrollSpySection(positions, {
    activationTop: sectionScrollOffset,
    viewportBottom: window.innerHeight,
    pageBottomReached,
    pageBottomDistance,
    alignmentTolerance: 2,
  })
  if (nextActiveSection) activeSection.value = nextActiveSection
}

function queueInitialScroll() {
  if (!initialSection.value) return
  if (anchorTimer) clearTimeout(anchorTimer)
  anchorTimer = setTimeout(() => scrollToSection(initialSection.value as SectionKey), 120)
}

function openWeightForm() {
  uni.navigateTo({ url: '/pages/weight/new' })
}

function handleWeightRangeChange(event: { value?: string | number }) {
  if (event?.value === '每日' || event?.value === '按周') weightRangeMode.value = event.value
  void nextTick(drawWeightChart)
}

function buildWeightChartPoints(records: WeightRecord[], mode: WeightRangeMode): WeightChartPoint[] {
  const today = currentBusinessDate()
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

function latestRecordByBucket(records: WeightRecord[], bucket: (record: WeightRecord) => string): Map<string, WeightRecord> {
  const result = new Map<string, WeightRecord>()
  records.forEach((record) => {
    const key = bucket(record)
    if (!key) return
    const existing = result.get(key)
    if (!existing || Date.parse(record.businessTime) >= Date.parse(existing.businessTime)) result.set(key, record)
  })
  return result
}

function currentBusinessDate(): Date {
  return utcDateFromKey(businessDateKey(new Date()))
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

function formatWeightTick(value: number): string {
  return Number.isInteger(value) ? String(value) : value.toFixed(1)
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

function drawWeightChart() {
  if (activeWeek.value !== 20) return
  uni.createSelectorQuery()
    .select('#weeklyWeightChart')
    .boundingClientRect((rawRect) => {
      const rect = rawRect as { width?: number; height?: number } | null
      const width = Math.max(280, Number(rect?.width ?? 320))
      const height = Math.max(190, Number(rect?.height ?? 210))
      const context = uni.createCanvasContext('weeklyWeightChart')
      const left = 38
      const right = width - 10
      const top = 17
      const bottom = height - 36
      const points = weightChartPoints.value
      const yScale = buildWeightChartScale(points, weightRangeMode.value)

      context.setLineWidth(1)
      context.setStrokeStyle('rgba(221, 191, 200, 0.52)')
      context.setFillStyle('#a68b95')
      context.setFontSize(10)
      context.setTextAlign('right')
      yScale.ticks.forEach((tick, index) => {
        const y = top + ((bottom - top) * index) / (yScale.ticks.length - 1)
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
        .filter((point): point is WeightChartPoint & { index: number; value: number } => point.value !== null && Number.isFinite(point.value))
      if (plotted.length === 0) {
        context.setFillStyle('#a98e98')
        context.setFontSize(13)
        context.setTextAlign('center')
        context.fillText(weightChartError.value || '当前范围暂无体重记录', (left + right) / 2, (top + bottom) / 2 + 4)
        context.draw()
        return
      }

      const pointPosition = (point: WeightChartPoint & { index: number; value: number }) => {
        const x = points.length === 1 ? (left + right) / 2 : left + ((right - left) * point.index) / (points.length - 1)
        const clampedValue = Math.min(yScale.max, Math.max(yScale.min, point.value))
        const y = bottom - ((clampedValue - yScale.min) / (yScale.max - yScale.min)) * (bottom - top)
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
.weekly-shell {
  position: relative;
  width: min(100%, 430px);
  max-width: 430px;
  min-height: 100vh;
  padding: 0 14px 64px;
  isolation: isolate;
}

.page-background {
  position: absolute;
  z-index: -2;
  top: 0;
  left: 50%;
  width: 100%;
  min-width: 100%;
  opacity: 0.98;
  transform: translateX(-50%);
  pointer-events: none;
}

.weekly-shell::after {
  position: fixed;
  z-index: -3;
  inset: 0;
  background: #fff9f8;
  content: '';
}

.weekly-content {
  position: relative;
  z-index: 1;
}

.glass-card {
  box-sizing: border-box;
  border: 1px solid rgba(255, 255, 255, 0.96);
  border-radius: 22px;
  background: rgba(255, 253, 253, 0.8);
  box-shadow: 0 16px 34px rgba(158, 101, 112, 0.13), 0 3px 8px rgba(92, 57, 65, 0.06);
  backdrop-filter: blur(18px);
}

.weekly-header {
  display: grid;
  padding: 18px 4px 10px;
  text-align: center;
  justify-items: center;
}

.weekly-title,
.card-kicker,
.card-title,
.overview-copy,
.development-fruit-caption,
.development-copy__weight,
.imaging-slot__title,
.imaging-slot__hint,
.content-block__title,
.content-copy,
.weekly-update,
.unavailable-week__title,
.unavailable-week__copy {
  display: block;
}

.weekly-title {
  color: #33272c;
  font-size: 24px;
  font-weight: 760;
  letter-spacing: 0.02em;
  line-height: 1.22;
}

.week-switcher {
  box-sizing: border-box;
  width: 100%;
  margin: 0;
  padding: 2px 2px 0;
  overflow: hidden;
}

.week-swiper {
  height: 52px;
  cursor: grab;
}

.week-button,
.section-tab,
.chapter-link {
  box-sizing: border-box;
  margin: 0;
  padding: 0;
  border: 0;
  background: transparent;
  line-height: normal;
}

.week-button::after,
.section-tab::after,
.chapter-link::after {
  border: 0;
}

.week-button {
  display: grid;
  width: 100%;
  height: 50px;
  color: #a58e96;
  font-size: 13px;
  font-weight: 620;
  opacity: 0.48;
  transition: color 220ms ease, opacity 220ms ease, transform 220ms ease;
  place-items: center;
}

.week-button--near {
  opacity: 0.76;
}

.week-button--edge {
  opacity: 0.32;
}

.week-button__mark {
  width: 20px;
  height: 4px;
  margin-top: -7px;
  border-radius: 999px;
  background: transparent;
}

.week-button--active {
  color: #e95e7d;
  font-weight: 760;
  opacity: 1;
  transform: scale(1.04);
}

.week-button--active .week-button__mark {
  background: #ef708a;
}

.overview-card {
  position: relative;
  margin-top: 8px;
  padding: 18px;
  overflow: hidden;
}

.card-heading,
.subheading-row,
.chapter-heading,
.chapter-heading__label,
.chapter-link,
.special-note,
.father-item,
.weekly-boundary {
  display: flex;
  align-items: center;
}

.card-heading {
  gap: 11px;
}

.heading-icon {
  display: grid;
  flex: 0 0 42px;
  width: 42px;
  height: 42px;
  border-radius: 14px;
  place-items: center;
}

.heading-icon__asset {
  display: block;
  width: 46px;
  height: 46px;
}

.heading-copy {
  min-width: 0;
}

.card-kicker {
  color: #b58f9b;
  font-size: 12px;
  line-height: 1.3;
}

.card-title {
  margin-top: 2px;
  color: #33282d;
  font-size: 21px;
  font-weight: 750;
  line-height: 1.35;
}

.baby-stage {
  position: relative;
  height: 205px;
  margin-top: 16px;
  overflow: hidden;
  border: 1px solid rgba(255, 255, 255, 0.98);
  border-radius: 19px;
  background: #ffe9e2;
}

.baby-stage__atmosphere,
.baby-stage__fetus {
  position: absolute;
}

.baby-stage__atmosphere {
  inset: 0;
  width: 100%;
  height: 100%;
  opacity: 0.92;
}

.baby-stage__fetus {
  z-index: 2;
  top: 50%;
  right: 4px;
  width: 66%;
  height: 190px;
  transform: translateY(-50%);
}

.baby-stage__copy {
  position: absolute;
  z-index: 3;
  top: 52px;
  left: 18px;
  display: grid;
  gap: 6px;
  color: #463036;
  font-size: 15px;
  font-weight: 690;
}

.baby-stage__copy text:first-child {
  color: #ec647e;
  font-size: 28px;
  font-weight: 780;
}

.overview-copy {
  margin-top: 17px;
  color: #5f4d54;
  font-size: 15px;
  line-height: 1.85;
}

.development-block,
.imaging-block {
  margin-top: 21px;
  padding-top: 18px;
  border-top: 1px solid rgba(212, 181, 190, 0.42);
}

.subheading-row {
  gap: 8px;
}

.development-help {
  display: grid;
  width: 28px;
  height: 28px;
  margin: 0;
  padding: 0;
  border: 0;
  border-radius: 50%;
  background: transparent;
  color: #ad8d97;
  line-height: normal;
  place-items: center;
}

.development-help::after {
  border: 0;
}

.subheading-dot {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: #ee6e86;
  box-shadow: 0 0 0 5px rgba(239, 110, 134, 0.12);
}

.subheading {
  flex: 1;
  color: #3a2d32;
  font-size: 17px;
  font-weight: 720;
}

.development-compare {
  display: grid;
  grid-template-columns: 154px minmax(0, 1fr);
  align-items: center;
  gap: 8px;
  min-height: 170px;
  margin-top: 12px;
  padding: 8px 8px 10px;
  border-radius: 17px;
  background: rgba(255, 246, 236, 0.72);
}

.development-fruit-group {
  display: grid;
  justify-items: center;
}

.development-fruit {
  width: 136px;
  height: 126px;
}

.development-fruit-caption {
  margin-top: -2px;
  color: #7d626b;
  font-size: 12px;
  line-height: 1.4;
  text-align: center;
}

.development-copy {
  display: grid;
  gap: 13px;
  padding: 12px 9px 12px 0;
}

.development-stat {
  display: grid;
  gap: 2px;
}

.development-stat text:first-child {
  color: #a0838d;
  font-size: 11px;
}

.development-stat text:last-child {
  color: #4c383f;
  font-size: 15px;
  font-weight: 720;
  line-height: 1.35;
}

.development-copy__weight {
  color: #dd637d;
  font-size: 12px;
  font-weight: 680;
}

.imaging-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 10px;
  margin-top: 14px;
}

.imaging-slot {
  display: grid;
  min-height: 126px;
  padding: 16px 10px;
  border: 1px dashed rgba(222, 151, 168, 0.64);
  border-radius: 17px;
  background: rgba(255, 246, 248, 0.7);
  color: #d87389;
  text-align: center;
  place-items: center;
}

.imaging-slot__title {
  margin-top: 6px;
  color: #604850;
  font-size: 14px;
  font-weight: 690;
}

.imaging-slot__asset {
  display: block;
  width: 42px;
  height: 42px;
}

.imaging-slot__hint {
  margin-top: 2px;
  color: #ac8d96;
  font-size: 11px;
}

.mother-overview {
  min-height: 232px;
}

.mother-visual {
  position: absolute;
  top: 35px;
  right: 8px;
  width: 116px;
  height: 154px;
  opacity: 0.94;
}

.mother-visual image {
  width: 100%;
  height: 100%;
}

.mother-overview .overview-copy {
  max-width: 67%;
  margin-top: 22px;
}

.section-nav {
  position: sticky;
  z-index: 15;
  top: 44px;
  margin-top: 14px;
  padding: 4px 0;
  overflow: hidden;
  background: rgba(255, 250, 251, 0.84);
  backdrop-filter: blur(16px);
}

.section-swiper {
  height: 46px;
  cursor: grab;
}

.section-tab {
  position: relative;
  display: grid;
  width: 100%;
  height: 44px;
  color: #967c85;
  font-size: 12px;
  font-weight: 620;
  place-items: center;
}

.section-tab--active {
  color: #df5877;
  font-weight: 760;
}

.section-tab--active::before {
  position: absolute;
  right: 19%;
  bottom: 2px;
  left: 19%;
  height: 4px;
  border-radius: 99px;
  background: #ef718b;
  content: '';
}

.chapter-section {
  margin-top: 24px;
  scroll-margin-top: 72px;
}

.chapter-heading {
  gap: 9px;
  padding: 0 7px 10px;
  color: #e66782;
}

.chapter-heading__asset {
  display: block;
  width: 29px;
  height: 29px;
  flex: 0 0 29px;
}

.chapter-heading > text,
.chapter-heading__label > text {
  color: #33282d;
  font-size: 19px;
  font-weight: 760;
}

.chapter-heading--action {
  justify-content: space-between;
}

.chapter-heading__label,
.chapter-link {
  gap: 8px;
}

.chapter-link {
  padding: 7px 11px;
  border: 1px solid rgba(231, 112, 138, 0.5);
  border-radius: 999px;
  color: #dd617c;
  font-size: 13px;
  font-weight: 680;
}

.chapter-card {
  padding: 19px 18px;
}

.content-block__title {
  position: relative;
  padding-left: 12px;
  color: #3a2d32;
  font-size: 16px;
  font-weight: 740;
  line-height: 1.4;
}

.content-block__title::before {
  position: absolute;
  top: 4px;
  bottom: 4px;
  left: 0;
  width: 4px;
  border-radius: 99px;
  background: #f2a0b2;
  content: '';
}

.content-block-heading,
.weight-range-control,
.weight-status-legend,
.weight-status-legend > view {
  display: flex;
  align-items: center;
}

.content-block-heading {
  justify-content: space-between;
  gap: 12px;
}

.weight-range-control {
  justify-content: flex-start;
  margin-top: 3px;
}

.weight-range-control :deep(.wd-segmented) {
  width: 72px;
  gap: 2px;
  padding: 0;
  background: transparent;
  border: 0;
  border-radius: 0;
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
  background: transparent;
  border: 0;
}

.weight-range-control :deep(.wd-segmented.wd-segmented--outline::before) {
  display: none;
  border: 0;
  content: none;
}

.weight-range-control :deep(.wd-segmented--outline .wd-segmented__item + .wd-segmented__item) {
  border-left: 0;
}

.focus-chip {
  display: inline-flex;
  margin-top: 15px;
  padding: 7px 10px;
  border-radius: 10px;
  background: #ffeef2;
  color: #dc5f79;
  font-size: 13px;
  font-weight: 680;
}

.focus-chip--purple {
  background: #f1edff;
  color: #7363c5;
}

.focus-chip--gold {
  background: #fff4dc;
  color: #9c7024;
}

.content-copy {
  margin-top: 13px;
  color: #66535a;
  font-size: 14px;
  line-height: 1.85;
}

.content-copy--compact {
  margin-top: 10px;
}

.special-note {
  gap: 8px;
  margin-top: 15px;
  padding: 12px;
  border-radius: 13px;
  background: rgba(255, 245, 236, 0.9);
  color: #8d6652;
  font-size: 12px;
  line-height: 1.6;
}

.special-note__asset {
  display: block;
  width: 23px;
  height: 23px;
  flex: 0 0 auto;
}

.content-divider {
  height: 1px;
  margin: 19px 0;
  background: rgba(213, 183, 191, 0.48);
}

.inline-empty {
  display: grid;
  grid-template-columns: 34px 1fr;
  align-items: center;
  gap: 8px;
  margin-top: 14px;
  padding: 14px;
  border-radius: 14px;
  background: rgba(249, 243, 246, 0.8);
  color: #a17f8a;
}

.inline-empty view {
  display: grid;
  gap: 3px;
}

.inline-empty view text:first-child {
  color: #614951;
  font-size: 13px;
  font-weight: 680;
}

.inline-empty view text:last-child {
  font-size: 11px;
}

.inline-empty__asset {
  display: block;
  width: 32px;
  height: 32px;
}

.nutrition-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 7px;
  margin-top: 14px;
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

.father-card {
  background: rgba(247, 244, 255, 0.82);
}

.father-list {
  display: grid;
  gap: 10px;
  margin-top: 15px;
}

.father-item {
  align-items: flex-start;
  gap: 8px;
  color: #62556e;
  font-size: 14px;
  line-height: 1.65;
}

.father-item .wd-icon {
  flex: 0 0 auto;
  margin-top: 3px;
  color: #7a6dce;
}

.weekly-boundary {
  gap: 7px;
  margin: 24px 4px 0;
  padding: 12px 13px;
  border: 1px solid rgba(234, 151, 168, 0.45);
  border-radius: 14px;
  background: rgba(255, 249, 249, 0.78);
  color: #987681;
  font-size: 11px;
  line-height: 1.55;
}

.weekly-update {
  margin-top: 10px;
  color: #b1949e;
  font-size: 11px;
  text-align: center;
}

.unavailable-week {
  display: grid;
  gap: 10px;
  margin-top: 14px;
  padding: 30px 22px;
  text-align: center;
  justify-items: center;
}

.unavailable-week__icon {
  display: grid;
  width: 60px;
  height: 60px;
  border-radius: 20px;
  background: #ffe8ed;
  color: #e56b83;
  place-items: center;
}

.unavailable-week__icon image {
  display: block;
  width: 54px;
  height: 54px;
}

.unavailable-week__title {
  margin-top: 3px;
  color: #433239;
  font-size: 20px;
  font-weight: 740;
}

.unavailable-week__copy {
  margin-bottom: 8px;
  color: #947a83;
  font-size: 13px;
  line-height: 1.7;
}

.error-state,
.loading-state {
  margin-top: 24px;
}

@media (max-width: 359px) {
  .weekly-shell {
    padding-right: 10px;
    padding-left: 10px;
  }

  .overview-card,
  .chapter-card {
    padding-right: 14px;
    padding-left: 14px;
  }

  .development-compare {
    grid-template-columns: 128px minmax(0, 1fr);
  }

  .development-fruit {
    width: 118px;
    height: 110px;
  }
}
</style>
