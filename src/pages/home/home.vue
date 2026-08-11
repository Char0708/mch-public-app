<template>
  <view class="page-shell home-shell">
    <image
      class="page-background"
      src="/static/mch-3d-v1/page-bg-warm-v1.png"
      mode="widthFix"
      aria-hidden="true"
    />

    <view class="home-content">
      <view v-if="loading" class="surface-card home-state" aria-live="polite">
        <wd-loading />
        <text>正在准备你的孕期首页</text>
      </view>

      <template v-else-if="home">
        <view class="identity-row">
          <view class="identity-person">
            <view class="identity-avatar-frame">
              <image
                class="identity-avatar"
                src="/static/mch-3d-v1/profile-woman.png"
                mode="aspectFit"
                aria-label="用户卡通头像"
              />
            </view>
            <text class="identity-name">{{ session.displayName }}</text>
          </view>
          <text class="identity-stage">孕中期</text>
        </view>

        <view class="hero-card" aria-label="孕20周+3天，距离预产期137天">
          <image
            class="hero-atmosphere"
            src="/static/mch-3d-v1/home-hero-uterus-bg-v1.png"
            mode="aspectFill"
            aria-hidden="true"
          />
          <view class="hero-uterus-breathing" aria-hidden="true" />
          <image
            class="hero-fetus"
            src="/static/mch-3d-v1/home-fetus-20w-v1.png"
            mode="aspectFit"
            aria-label="孕20周胎儿卡通形态"
          />
          <view class="hero-copy">
            <text class="hero-title">孕<text class="hero-week">20</text>周<text class="hero-day">+3</text>天</text>
            <text class="hero-due">距离预产期 <text>137</text> 天</text>
            <button class="hero-action" type="button" @click="babyOpen = true">
              <text>查看宝宝3D形态</text>
              <wd-icon name="right" size="15px" />
            </button>
          </view>
        </view>

        <view class="surface-card changes-card" aria-label="本周变化">
          <view
            class="action-row change-row"
            role="button"
            tabindex="0"
            @click="openWeeklySection('baby')"
            @keyup.enter="openWeeklySection('baby')"
          >
            <view class="change-visual baby-visual" aria-hidden="true">
              <image
                class="baby-icon-source"
                src="/static/mch-3d-v1/home-fetus-20w-v1.png"
                mode="aspectFit"
              />
            </view>
            <view class="row-copy">
              <text class="row-title">宝宝变化</text>
              <text class="row-detail">宝宝的感官和动作正在继续发展。</text>
            </view>
            <wd-icon class="row-arrow" name="right" size="20px" />
          </view>

          <view
            class="action-row change-row"
            role="button"
            tabindex="0"
            @click="openWeeklySection('mother')"
            @keyup.enter="openWeeklySection('mother')"
          >
            <view class="change-visual mom-visual" aria-hidden="true">
              <image src="/static/mch-3d-v1/mode-pregnancy.png" mode="aspectFit" />
            </view>
            <view class="row-copy">
              <text class="row-title">妈妈变化</text>
              <text class="row-detail">身体正在适应孕期变化，留意日常感受。</text>
            </view>
            <wd-icon class="row-arrow" name="right" size="20px" />
          </view>
        </view>

        <view class="surface-card recent-card">
          <view class="section-title">
            <image
              class="section-title__asset"
              src="/static/mch-3d-v1/icon-home-attention.webp"
              mode="aspectFit"
              aria-hidden="true"
            />
            <text>近期关注重点</text>
          </view>

          <view
            class="action-row compact-row"
            role="button"
            tabindex="0"
            @click="openWeightForm"
            @keyup.enter="openWeightForm"
          >
            <image
              class="compact-icon__asset"
              src="/static/mch-3d-v1/icon-weight-record.webp"
              mode="aspectFit"
              aria-hidden="true"
            />
            <text class="compact-title">{{ home.latestWeight ? '记录本周体重' : '添加第一条体重记录' }}</text>
            <wd-icon class="row-arrow" name="right" size="20px" />
          </view>

          <view
            id="content-card-0"
            class="action-row compact-row"
            :class="{ 'compact-row--disabled': !firstContent }"
            role="button"
            :tabindex="firstContent ? 0 : -1"
            :aria-disabled="!firstContent"
            @click="openHealthContent"
            @keyup.enter="openHealthContent"
          >
            <image
              class="compact-icon__asset"
              src="/static/mch-3d-v1/icon-health-content.webp"
              mode="aspectFit"
              aria-hidden="true"
            />
            <text class="compact-title">阅读孕中期健康内容</text>
            <wd-icon class="row-arrow" name="right" size="20px" />
          </view>

          <view class="section-divider" />

          <view class="section-title section-title--footprint">
            <image
              class="section-title__asset"
              src="/static/mch-3d-v1/icon-recent-footprint.webp"
              mode="aspectFit"
              aria-hidden="true"
            />
            <text>近期足迹</text>
          </view>

          <view v-if="home.latestWeight" class="timeline" aria-label="近期足迹">
            <view
              class="timeline-row"
              role="button"
              tabindex="0"
              @click="openTrend"
              @keyup.enter="openTrend"
            >
              <view class="timeline-dot timeline-dot--primary" aria-hidden="true" />
              <text class="timeline-time">今天 {{ formatClockTime(home.latestWeight.businessTime) }}</text>
              <text class="timeline-copy">记录体重 {{ formatWeight(home.latestWeight.value) }} kg</text>
            </view>
            <view
              class="timeline-row"
              role="button"
              :tabindex="firstContent ? 0 : -1"
              :aria-disabled="!firstContent"
              @click="openHealthContent"
              @keyup.enter="openHealthContent"
            >
              <view class="timeline-dot" aria-hidden="true" />
              <text class="timeline-time">昨天 21:45</text>
              <text class="timeline-copy">查看孕中期健康内容</text>
            </view>
          </view>
          <text v-else class="footprint-empty">完成体重记录或阅读内容后，足迹会显示在这里。</text>
        </view>

        <view class="surface-card tools-card" aria-label="全部工具">
          <button class="all-tools-link" type="button" @click="showUnavailable('全部工具')">
            <text>全部工具</text>
            <wd-icon name="right" size="17px" />
          </button>
          <swiper
            class="tools-swiper"
            :current="activeToolPage"
            :duration="260"
            :circular="false"
            aria-label="孕期工具，可横向滑动"
            @change="handleToolPageChange"
          >
            <swiper-item
              v-for="(page, pageIndex) in toolPages"
              :key="pageIndex"
            >
              <view
                class="tools-page"
                :aria-label="'工具第' + (pageIndex + 1) + '页'"
              >
                <view
                  v-for="tool in page"
                  :key="tool.label"
                  class="tool-button"
                  role="button"
                  tabindex="0"
                  @click="openTool(tool)"
                  @keyup.enter="openTool(tool)"
                >
                  <view class="tool-icon-frame" :class="'tool-icon-frame--' + tool.tone">
                    <image
                      v-if="tool.asset"
                      class="tool-icon__asset"
                      :src="tool.asset"
                      mode="aspectFit"
                      aria-hidden="true"
                    />
                    <wd-icon v-else class="tool-icon" :name="tool.icon" size="24px" />
                  </view>
                  <text>{{ tool.label }}</text>
                </view>
              </view>
            </swiper-item>
          </swiper>
          <view class="tools-pagination" aria-hidden="true">
            <view
              v-for="pageIndex in toolPages.length"
              :key="pageIndex"
              class="tools-pagination__dot"
              :class="{ 'tools-pagination__dot--active': activeToolPage === pageIndex - 1 }"
            />
          </view>
        </view>

        <wd-popup v-model="babyOpen" position="bottom" custom-style="border-radius: 24px 24px 0 0;">
          <view class="baby-sheet">
            <text class="baby-sheet__title">宝宝成长形态</text>
            <text class="baby-sheet__description">温暖的视觉呈现，帮助你了解当前成长阶段。</text>
            <view class="baby-sheet__visual">
              <image
                class="baby-sheet__background"
                src="/static/mch-3d-v1/home-hero-uterus-bg-v1.png"
                mode="aspectFill"
                aria-hidden="true"
              />
              <image
                class="baby-sheet__fetus"
                src="/static/mch-3d-v1/home-fetus-20w-v1.png"
                mode="aspectFit"
                aria-label="孕20周胎儿卡通形态"
              />
            </view>
            <text class="baby-sheet__note">每个宝宝的成长节奏都可能不同，具体情况请以专业检查为准。</text>
            <wd-button type="primary" block @click="babyOpen = false">我知道了</wd-button>
          </view>
        </wd-popup>
      </template>

      <view v-else class="surface-card home-state">
        <view class="inline-alert" role="alert">{{ errorMessage }}</view>
        <wd-button type="primary" block @click="prepareHome">重新加载</wd-button>
      </view>
    </view>

    <view v-if="home && !loading" class="bottom-navigation" role="navigation" aria-label="主导航">
      <view
        v-for="item in navigationItems"
        :key="item.label"
        class="bottom-navigation__item"
        :class="{ 'bottom-navigation__item--active': item.active }"
        role="button"
        tabindex="0"
        :aria-current="item.active ? 'page' : undefined"
        @click="openNavigation(item)"
        @keyup.enter="openNavigation(item)"
      >
        <image
          class="bottom-navigation__asset"
          :src="item.asset"
          mode="aspectFit"
          aria-hidden="true"
        />
        <text>{{ item.label }}</text>
      </view>
    </view>
  </view>
</template>

<script setup lang="ts">
import { onHide, onShow } from '@dcloudio/uni-app'
import { computed, nextTick, ref } from 'vue'
import { currentPublicApi } from '../../api/current'
import { ApiRequestError, safeErrorMessage } from '../../api/errors'
import type { HomeView } from '../../api/types'
import { isUserFacingContent } from '../../domain/flow'
import { ensurePublicIdentitySession } from '../../domain/identity'
import { buildMetricEvent, submitMetricWithSingleRetry } from '../../domain/metrics'
import { useSessionStore } from '../../stores/session'

type ToolAction = 'trend' | 'content'

interface ToolItem {
  label: string
  icon: string
  tone: 'rose' | 'peach' | 'purple' | 'gold'
  asset?: string
  action?: ToolAction
}

interface NavigationItem {
  label: string
  asset: string
  active: boolean
}

const session = useSessionStore()
const loading = ref(true)
const home = ref<HomeView | null>(null)
const errorMessage = ref('')
const babyOpen = ref(false)
const activeToolPage = ref(0)
const visibleContents = computed(() => home.value?.contents.filter(isUserFacingContent) ?? [])
const firstContent = computed(() => visibleContents.value[0] ?? null)
const exposedVersions = new Set<string>()
let observer: IntersectionObserver | undefined

const toolPages: ToolItem[][] = [
  [
    { label: '体重记录', icon: 'dashboard', tone: 'purple', asset: '/static/mch-3d-v1/icon-weight-record.webp', action: 'trend' },
    { label: '孕期日历', icon: 'calendar-line', tone: 'rose' },
    { label: '产检准备', icon: 'list', tone: 'purple' },
    { label: '健康内容', icon: 'book', tone: 'peach', action: 'content' },
    { label: '胎动记录', icon: 'heart', tone: 'rose' },
    { label: '宫缩记录', icon: 'clock-circle', tone: 'purple' },
    { label: '营养助手', icon: 'gift', tone: 'gold' },
    { label: '用药提醒', icon: 'notification', tone: 'peach' },
    { label: '产检报告', icon: 'file', tone: 'rose' },
    { label: '血压记录', icon: 'experiment', tone: 'purple' },
  ],
  [
    { label: '血糖记录', icon: 'dashboard', tone: 'rose' },
    { label: '睡眠记录', icon: 'clock-circle', tone: 'purple' },
    { label: '情绪日记', icon: 'edit', tone: 'peach' },
    { label: '运动指导', icon: 'bulb', tone: 'gold' },
    { label: '预产期工具', icon: 'calendar-line', tone: 'rose' },
    { label: '孕周计算', icon: 'history', tone: 'purple' },
    { label: '待产清单', icon: 'list', tone: 'peach' },
    { label: '紧急联系', icon: 'phone', tone: 'rose' },
    { label: '课程中心', icon: 'book', tone: 'gold' },
    { label: '我的收藏', icon: 'star', tone: 'purple' },
  ],
]

const navigationItems: NavigationItem[] = [
  { label: '首页', asset: '/static/mch-3d-v1/icon-nav-home.webp', active: true },
  { label: '记录', asset: '/static/mch-3d-v1/icon-nav-record.webp', active: false },
  { label: '工具', asset: '/static/mch-3d-v1/icon-nav-tools.webp', active: false },
  { label: '我', asset: '/static/mch-3d-v1/icon-nav-profile.webp', active: false },
]

onShow(() => {
  void prepareHome()
})

onHide(() => {
  observer?.disconnect()
  observer = undefined
})

async function loadHome() {
  loading.value = true
  errorMessage.value = ''
  observer?.disconnect()
  try {
    home.value = await currentPublicApi().loadHome()
    session.rememberSubject(home.value.subjectId)
    loading.value = false
    await setupExposureObservers()
  } catch (error) {
    home.value = null
    if (error instanceof ApiRequestError && error.code === 'PROFILE_REQUIRED') {
      uni.reLaunch({ url: '/pages/profile/profile' })
      return
    }
    errorMessage.value = safeErrorMessage(error)
  } finally {
    loading.value = false
  }
}

async function prepareHome() {
  loading.value = true
  errorMessage.value = ''
  try {
    await ensurePublicIdentitySession()
    if (session.needsProfile) {
      uni.reLaunch({ url: '/pages/profile/profile' })
      return
    }
    await loadHome()
  } catch (error) {
    home.value = null
    errorMessage.value = safeErrorMessage(error)
    loading.value = false
  }
}

async function setupExposureObservers() {
  await nextTick()
  if (!firstContent.value || typeof document === 'undefined' || typeof IntersectionObserver === 'undefined') return
  observer = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (!entry.isIntersecting || entry.intersectionRatio < 0.5 || !firstContent.value) continue
      const content = firstContent.value
      if (exposedVersions.has(content.versionId)) continue
      exposedVersions.add(content.versionId)
      observer?.unobserve(entry.target)
      const event = buildMetricEvent('CONTENT_EXPOSURE', content)
      void submitMetricWithSingleRetry(currentPublicApi(), event).catch(() => undefined)
    }
  }, { threshold: 0.5 })
  const element = document.getElementById('content-card-0')
  if (element) observer.observe(element)
}

function formatClockTime(value: string): string {
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return '--:--'
  return String(date.getHours()).padStart(2, '0') + ':' + String(date.getMinutes()).padStart(2, '0')
}

function formatWeight(value: string): string {
  const numeric = Number(value)
  return Number.isFinite(numeric) ? numeric.toFixed(2) : value
}

function openContent(contentId: string, section?: 'baby' | 'mother') {
  const sectionQuery = section ? '&section=' + section : ''
  uni.navigateTo({ url: '/pages/content/detail?contentId=' + encodeURIComponent(contentId) + sectionQuery })
}

function openWeightForm() {
  uni.navigateTo({ url: '/pages/weight/new' })
}

function openTrend() {
  uni.navigateTo({ url: '/pages/weight/new' })
}

function openHealthContent() {
  if (firstContent.value) openContent(firstContent.value.contentId)
}

function openWeeklySection(section: 'baby' | 'mother') {
  if (firstContent.value) {
    openContent(firstContent.value.contentId, section)
    return
  }
  showUnavailable(section === 'baby' ? '宝宝变化' : '妈妈变化')
}

function openTool(tool: ToolItem) {
  if (tool.action === 'trend') {
    openTrend()
    return
  }
  if (tool.action === 'content' && firstContent.value) {
    openHealthContent()
    return
  }
  showUnavailable(tool.label)
}

function handleToolPageChange(event: { detail: { current: number } }) {
  activeToolPage.value = event.detail.current
}

function openNavigation(item: NavigationItem) {
  if (!item.active) showUnavailable(item.label + '页面')
}

function showUnavailable(label: string) {
  uni.showToast({ title: label + '暂未开放', icon: 'none' })
}
</script>

<style lang="scss" scoped>
.home-shell {
  position: relative;
  width: min(100%, 430px);
  max-width: 430px;
  min-height: 100vh;
  padding: 15px 14px calc(104px + env(safe-area-inset-bottom));
  isolation: isolate;
  overflow-x: hidden;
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

.home-content {
  position: relative;
  z-index: 1;
}

.identity-row {
  display: flex;
  min-height: 50px;
  align-items: center;
  justify-content: space-between;
  margin: 0 5px 10px;
}

.identity-person {
  display: flex;
  min-width: 0;
  align-items: center;
  gap: 10px;
}

.identity-avatar-frame {
  display: grid;
  box-sizing: border-box;
  flex: 0 0 46px;
  width: 46px;
  height: 46px;
  overflow: hidden;
  border: 1px solid rgba(255, 255, 255, 0.98);
  border-radius: 16px;
  background: rgba(255, 239, 244, 0.8);
  box-shadow:
    0 9px 20px rgba(190, 100, 125, 0.15),
    inset 0 1px 0 rgba(255, 255, 255, 0.94);
  place-items: center;
}

.identity-avatar {
  width: 44px;
  height: 44px;
}

.identity-name,
.identity-stage,
.hero-title,
.hero-due,
.row-title,
.row-detail,
.compact-title,
.section-title text,
.timeline-time,
.timeline-copy,
.tool-button text,
.footprint-empty,
.baby-sheet__title,
.baby-sheet__description,
.baby-sheet__note {
  display: block;
}

.identity-name {
  overflow: hidden;
  color: #30242a;
  font-size: 20px;
  font-weight: 720;
  line-height: 1.2;
  letter-spacing: -0.02em;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.identity-stage {
  color: #a16f7e;
  font-size: 13px;
  font-weight: 650;
  line-height: 1.2;
}

.hero-card {
  position: relative;
  box-sizing: border-box;
  height: 234px;
  overflow: hidden;
  border: 1px solid rgba(255, 255, 255, 0.98);
  border-radius: 24px;
  background: #fff0eb;
  box-shadow:
    0 18px 38px rgba(174, 104, 124, 0.16),
    0 3px 10px rgba(133, 91, 104, 0.07),
    inset 0 1px 0 rgba(255, 255, 255, 0.94);
}

.hero-atmosphere {
  position: absolute;
  z-index: 0;
  inset: 0;
  width: 100%;
  height: 100%;
}

.hero-uterus-breathing {
  position: absolute;
  z-index: 1;
  top: 18px;
  right: 17px;
  width: 170px;
  height: 196px;
  box-sizing: border-box;
  border: 2px solid rgba(255, 255, 255, 0.54);
  border-radius: 50%;
  animation: uterus-breathe 5.6s ease-in-out infinite;
  box-shadow:
    0 0 22px rgba(255, 255, 255, 0.52),
    0 0 38px rgba(241, 157, 141, 0.18),
    inset 0 0 26px rgba(255, 255, 255, 0.2);
  transform-origin: center;
}

.hero-fetus {
  position: absolute;
  z-index: 2;
  top: 15px;
  right: 7px;
  width: 186px;
  height: 204px;
  pointer-events: none;
}

.hero-copy {
  position: relative;
  z-index: 3;
  box-sizing: border-box;
  width: 55%;
  padding: 55px 0 0 18px;
}

.hero-title {
  margin-bottom: 7px;
  color: #30262b;
  font-size: 26px;
  font-weight: 730;
  line-height: 1.15;
  letter-spacing: -0.02em;
  white-space: nowrap;
}

.hero-week {
  color: #ef7180;
  font-size: 41px;
  font-weight: 760;
}

.hero-day {
  color: #d75b77;
  font-weight: 760;
}

.hero-due {
  margin-bottom: 20px;
  color: #5d4d54;
  font-size: 13px;
  font-weight: 520;
  line-height: 1.35;
  letter-spacing: 0.02em;
}

.hero-due text {
  color: #dd657a;
  font-size: 19px;
  font-weight: 700;
}

.hero-action {
  display: inline-flex;
  box-sizing: border-box;
  min-height: 38px;
  align-items: center;
  justify-content: center;
  gap: 3px;
  margin: 0;
  padding: 0 14px;
  border: 1px solid rgba(255, 255, 255, 0.8);
  border-radius: 19px;
  background: #ef7180;
  box-shadow:
    0 8px 18px rgba(224, 91, 119, 0.24),
    inset 0 1px 0 rgba(255, 255, 255, 0.34);
  color: #fff;
  font-size: 13px;
  font-weight: 650;
  line-height: 1;

  &::after {
    border: 0;
  }
}

.surface-card {
  box-sizing: border-box;
  margin-top: 12px;
  border: 1px solid rgba(255, 255, 255, 0.94);
  border-radius: 22px;
  background: rgba(255, 255, 255, 0.72);
  box-shadow:
    0 16px 38px rgba(174, 104, 124, 0.13),
    0 3px 10px rgba(133, 91, 104, 0.06),
    inset 0 1px 0 rgba(255, 255, 255, 0.92);
  backdrop-filter: blur(18px) saturate(1.08);
  -webkit-backdrop-filter: blur(18px) saturate(1.08);
}

.changes-card {
  min-height: 146px;
  padding: 3px 14px;
}

.action-row {
  display: grid;
  box-sizing: border-box;
  width: 100%;
  align-items: center;
  border-bottom: 1px solid rgba(226, 205, 213, 0.54);
  color: #30282d;

  &:last-child {
    border-bottom: 0;
  }

  &:focus-visible {
    border-radius: 10px;
    outline: 3px solid rgba(220, 102, 134, 0.24);
    outline-offset: 1px;
  }
}

.change-row {
  min-height: 70px;
  grid-template-columns: 48px 1fr 20px;
  gap: 10px;
  padding: 8px 0;
}

.change-visual {
  display: grid;
  width: 44px;
  height: 44px;
  overflow: hidden;
  border: 1px solid rgba(255, 255, 255, 0.9);
  border-radius: 50%;
  place-items: center;
}

.baby-visual {
  background: rgba(255, 228, 223, 0.82);
}

.baby-icon-source {
  width: 45px;
  height: 45px;
}

.mom-visual {
  background: rgba(241, 226, 246, 0.82);
}

.mom-visual image {
  width: 45px;
  height: 45px;
}

.row-copy {
  min-width: 0;
}

.row-title {
  color: #342a2f;
  font-size: 16px;
  font-weight: 680;
  line-height: 1.3;
}

.row-detail {
  margin-top: 3px;
  display: -webkit-box;
  overflow: hidden;
  color: #846f78;
  font-size: 12px;
  line-height: 1.4;
  white-space: normal;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 2;
}

.row-arrow {
  color: #b497a2;
}

.recent-card {
  min-height: 241px;
  padding: 11px 14px 10px;
}

.section-title {
  display: flex;
  min-height: 27px;
  align-items: center;
  gap: 7px;
  color: #30282d;
  font-size: 17px;
  font-weight: 680;
  line-height: 1.5;
}

.section-title__asset {
  display: block;
  width: 24px;
  height: 24px;
  flex: 0 0 24px;
}

.compact-row {
  min-height: 42px;
  grid-template-columns: 28px 1fr 18px;
  gap: 6px;
  padding: 4px 0;
}

.compact-row--disabled {
  opacity: 0.62;
}

.compact-icon__asset {
  display: block;
  width: 25px;
  height: 25px;
}

.compact-title {
  color: #66545c;
  font-size: 14px;
  font-weight: 420;
  line-height: 1.4;
}

.section-divider {
  height: 1px;
  margin: 6px 0 8px;
  background: rgba(226, 205, 213, 0.54);
}

.timeline {
  position: relative;
  margin-top: 5px;

  &::before {
    position: absolute;
    top: 17px;
    bottom: 17px;
    left: 4px;
    width: 2px;
    background: rgba(220, 205, 239, 0.8);
    content: '';
  }
}

.timeline-row {
  position: relative;
  display: grid;
  min-height: 31px;
  grid-template-columns: 19px 88px 1fr;
  align-items: center;
  box-sizing: border-box;
  padding: 2px 6px;

  &:focus-visible {
    border-radius: 8px;
    outline: 3px solid rgba(220, 102, 134, 0.24);
    outline-offset: 1px;
  }
}

.timeline-dot {
  z-index: 1;
  width: 9px;
  height: 9px;
  border-radius: 50%;
  background: #ded4e5;
}

.timeline-dot--primary {
  background: #8d75d5;
}

.timeline-time {
  color: #a08791;
  font-size: 12px;
  line-height: 1.4;
}

.timeline-copy {
  overflow: hidden;
  color: #66545c;
  font-size: 12px;
  font-weight: 420;
  line-height: 1.4;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.footprint-empty {
  margin: 8px 0 0 26px;
  color: #846f78;
  font-size: 12px;
  line-height: 1.5;
}

.tools-card {
  min-height: 194px;
  padding: 11px 10px 9px;
}

.all-tools-link {
  display: inline-flex;
  min-height: 30px;
  align-items: center;
  gap: 1px;
  margin: 0 0 4px 4px;
  padding: 0;
  border: 0;
  background: transparent;
  color: #30282d;
  font-size: 17px;
  font-weight: 680;
  line-height: 1;

  &::after {
    border: 0;
  }
}

.tools-swiper {
  width: 100%;
  height: 124px;
  margin-top: 3px;
  overflow: hidden;
  cursor: grab;
  touch-action: pan-y;
  user-select: none;

  &:active {
    cursor: grabbing;
  }
}

.tools-page {
  display: grid;
  box-sizing: border-box;
  width: 100%;
  height: 124px;
  grid-template-columns: repeat(5, minmax(0, 1fr));
  grid-template-rows: repeat(2, 62px);
  padding: 0 1px;
}

.tool-button {
  display: flex;
  box-sizing: border-box;
  min-width: 0;
  min-height: 60px;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 4px;
  padding: 2px 1px;
  color: #6d5962;

  &:focus-visible {
    border-radius: 10px;
    outline: 3px solid rgba(220, 102, 134, 0.24);
    outline-offset: -1px;
  }
}

.tool-icon-frame {
  display: grid;
  width: 32px;
  height: 32px;
  border: 1px solid rgba(255, 255, 255, 0.95);
  border-radius: 12px;
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.9);
  place-items: center;
}

.tool-icon__asset {
  display: block;
  width: 34px;
  height: 34px;
}

.tool-icon-frame--rose {
  background: rgba(255, 225, 234, 0.82);
  color: #e66d8e;
}

.tool-icon-frame--peach {
  background: rgba(255, 232, 220, 0.82);
  color: #e88367;
}

.tool-icon-frame--purple {
  background: rgba(235, 228, 255, 0.82);
  color: #806cce;
}

.tool-icon-frame--gold {
  background: rgba(255, 239, 203, 0.84);
  color: #c39139;
}

.tool-button text {
  overflow: hidden;
  max-width: 100%;
  font-size: 10px;
  font-weight: 520;
  line-height: 1.35;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.tools-pagination {
  display: flex;
  height: 11px;
  align-items: flex-end;
  justify-content: center;
  gap: 5px;
}

.tools-pagination__dot {
  width: 4px;
  height: 4px;
  border-radius: 50%;
  background: rgba(201, 167, 179, 0.45);
}

.tools-pagination__dot--active {
  width: 12px;
  border-radius: 4px;
  background: #df718e;
}

.bottom-navigation {
  position: fixed;
  z-index: 20;
  right: 0;
  bottom: 0;
  left: 50%;
  display: grid;
  box-sizing: border-box;
  width: min(100%, 430px);
  min-height: 70px;
  grid-template-columns: repeat(4, 1fr);
  padding: 7px 12px calc(7px + env(safe-area-inset-bottom));
  border: 1px solid rgba(255, 255, 255, 0.98);
  border-bottom: 0;
  border-radius: 24px 24px 0 0;
  background: rgba(255, 250, 251, 0.88);
  box-shadow:
    0 -10px 32px rgba(153, 93, 110, 0.14),
    inset 0 1px 0 rgba(255, 255, 255, 0.96);
  backdrop-filter: blur(20px) saturate(1.1);
  -webkit-backdrop-filter: blur(20px) saturate(1.1);
  transform: translateX(-50%);
}

.bottom-navigation__item {
  display: flex;
  min-height: 50px;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 3px;
  border-radius: 14px;
  color: #a28a94;
  font-size: 11px;
  font-weight: 550;

  &:focus-visible {
    outline: 3px solid rgba(220, 102, 134, 0.24);
  }
}

.bottom-navigation__item--active {
  background: rgba(255, 229, 237, 0.72);
  color: #d75d7c;
}

.bottom-navigation__asset {
  display: block;
  width: 25px;
  height: 25px;
  opacity: 0.68;
}

.bottom-navigation__item--active .bottom-navigation__asset {
  opacity: 1;
}

.baby-sheet {
  box-sizing: border-box;
  padding: 22px 20px max(24px, env(safe-area-inset-bottom));
  background: #fff9fa;
}

.baby-sheet__title {
  color: #30282d;
  font-size: 20px;
  font-weight: 760;
  line-height: 1.4;
}

.baby-sheet__description,
.baby-sheet__note {
  margin-top: 6px;
  color: #846f78;
  font-size: 13px;
  line-height: 1.6;
}

.baby-sheet__visual {
  position: relative;
  width: 100%;
  height: 250px;
  margin-top: 14px;
  overflow: hidden;
  border: 1px solid rgba(255, 255, 255, 0.96);
  border-radius: 20px;
  background: #fff0eb;
}

.baby-sheet__background {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
}

.baby-sheet__fetus {
  position: absolute;
  top: 7px;
  right: 6%;
  width: 70%;
  height: 93%;
}

.baby-sheet__note {
  margin: 12px 0 16px;
}

.home-state {
  margin-top: 40px;
  padding: 18px;
  text-align: center;
}

@keyframes uterus-breathe {
  0%,
  100% {
    opacity: 0.64;
    transform: scale(0.985);
  }

  50% {
    opacity: 0.95;
    transform: scale(1.035);
  }
}

@media (prefers-reduced-motion: reduce) {
  .hero-uterus-breathing {
    animation: none;
    opacity: 0.8;
    transform: none;
  }
}

@media (max-width: 359px) {
  .home-shell {
    padding-right: 10px;
    padding-left: 10px;
  }

  .hero-card {
    height: 220px;
  }

  .hero-copy {
    width: 57%;
    padding-top: 51px;
    padding-left: 14px;
  }

  .hero-title {
    font-size: 24px;
  }

  .hero-week {
    font-size: 38px;
  }

  .hero-fetus {
    right: 0;
    width: 174px;
    height: 195px;
  }

  .hero-uterus-breathing {
    right: 9px;
    width: 160px;
    height: 184px;
  }

  .timeline-row {
    grid-template-columns: 19px 78px 1fr;
  }

  .tool-button text {
    font-size: 9px;
  }
}
</style>
