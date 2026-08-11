import type { HomeView, IdentitySessionResult, PublishedContent } from '../api/types'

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
