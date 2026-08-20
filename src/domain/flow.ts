import type { HomePublishedContent, HomeView, IdentitySessionResult, PublishedContent } from '../api/types'

const DEVELOPMENT_ATTRIBUTE = /合成|演示|测试|非真实服务|测试数据/

export function destinationAfterIdentity(result: IdentitySessionResult): '/pages/profile/profile' | '/pages/home/home' {
  return result.profileStatus === 'REQUIRED' ? '/pages/profile/profile' : '/pages/home/home'
}

export interface HomePresentation {
  hasContents: boolean
  hasWeight: boolean
  latestWeightText: string
  trendCount: number
}

export function presentHome(home: HomeView): HomePresentation {
  return {
    hasContents: home.contents.length > 0,
    hasWeight: home.latestWeight !== null,
    latestWeightText: home.latestWeight ? `${home.latestWeight.value} kg` : '暂无体重记录',
    trendCount: home.trend.length,
  }
}

export function isUserFacingContent(content: Pick<PublishedContent, 'title' | 'body'>): boolean {
  return !DEVELOPMENT_ATTRIBUTE.test(content.title) && !DEVELOPMENT_ATTRIBUTE.test(content.body)
}

export interface DailyChanges {
  baby: HomePublishedContent | null
  mother: HomePublishedContent | null
}

export function selectDailyChanges(contents: HomePublishedContent[]): DailyChanges {
  const visibleContents = contents.filter(isUserFacingContent)
  return {
    baby: visibleContents.find((content) => content.contentTypeCode === 'BABY_CHANGE') ?? null,
    mother: visibleContents.find((content) => content.contentTypeCode === 'MOM_CHANGE') ?? null,
  }
}

export function contentForDailySection(
  changes: DailyChanges,
  section: 'baby' | 'mother',
): HomePublishedContent | null {
  return section === 'baby' ? changes.baby : changes.mother
}
