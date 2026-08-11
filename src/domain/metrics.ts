import { NetworkRequestError } from '../api/errors'
import type { PublicApiClient } from '../api/client'
import type { ContentMetricEvent, MetricEventType, MetricResult, PublishedContent } from '../api/types'
import { IdempotentIntent, performIdempotent } from '../utils/idempotency'
import { secureOpaqueToken } from '../utils/random'
import { toOffsetRfc3339 } from '../utils/time'

export function buildMetricEvent(
  eventType: MetricEventType,
  content: Pick<PublishedContent, 'contentId' | 'versionId'>,
  now: number = Date.now(),
  eventId: string = secureOpaqueToken('evt'),
): ContentMetricEvent {
  return {
    eventId,
    eventType,
    contentId: content.contentId,
    versionId: content.versionId,
    occurredAt: toOffsetRfc3339(now),
    sourceType: 'SYNTHETIC_PUBLIC_APP',
    synthetic: true,
  }
}

export async function submitMetricWithSingleRetry(
  api: Pick<PublicApiClient, 'submitMetric'>,
  event: ContentMetricEvent,
  intent: IdempotentIntent = new IdempotentIntent(),
): Promise<MetricResult> {
  const submit = () => performIdempotent(intent, event, (key) => api.submitMetric(event, key))
  try {
    return await submit()
  } catch (error) {
    if (error instanceof NetworkRequestError) {
      return submit()
    }
    throw error
  }
}
