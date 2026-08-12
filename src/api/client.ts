import { ApiRequestError, NetworkRequestError } from './errors'
import type {
  ApiEnvelope,
  ContentMetricEvent,
  ErrorEnvelope,
  HomeView,
  IdentitySessionResult,
  MetricResult,
  ProfileInput,
  ProfileView,
  PublishedContent,
  WeightInput,
  WeightBaselineInput,
  WeightManagementBaseline,
  WeightRecord,
  WeightTimeline,
} from './types'

const API_BASE = '/api/v1'

export interface TransportResponse {
  ok: boolean
  status: number
  json(): Promise<unknown>
}

export type Transport = (url: string, init: RequestInit) => Promise<TransportResponse>

export interface PublicApiClientOptions {
  getSessionToken?: () => string
  onAuthenticationRequired?: () => void
  transport?: Transport
}

function defaultTransport(url: string, init: RequestInit): Promise<TransportResponse> {
  return fetch(url, init)
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === 'object' && !Array.isArray(value)
}

function errorDetails(payload: unknown): { code: string; requestId?: string } {
  if (!isRecord(payload) || !isRecord(payload.error)) {
    return { code: 'INTERNAL_ERROR' }
  }
  return {
    code: typeof payload.error.code === 'string' ? payload.error.code : 'INTERNAL_ERROR',
    requestId: typeof payload.error.requestId === 'string' ? payload.error.requestId : undefined,
  }
}

function envelopeData<T>(payload: unknown): T {
  if (!isRecord(payload) || !('data' in payload)) {
    throw new ApiRequestError('INTERNAL_ERROR', 500)
  }
  return (payload as unknown as ApiEnvelope<T>).data
}

export class PublicApiClient {
  private readonly transport: Transport

  constructor(private readonly options: PublicApiClientOptions = {}) {
    this.transport = options.transport ?? defaultTransport
  }

  establishIdentitySession(): Promise<IdentitySessionResult> {
    return this.request('/public-identity/sessions', {
      method: 'POST',
      body: {},
      protectedRoute: false,
    })
  }

  createProfile(input: ProfileInput, idempotencyKey: string): Promise<ProfileView> {
    return this.request('/me/health-subjects/self', {
      method: 'POST',
      body: input,
      idempotencyKey,
    })
  }

  loadHome(): Promise<HomeView> {
    return this.request('/me/home', { method: 'GET' })
  }

  loadContent(contentId: string): Promise<PublishedContent> {
    return this.request(`/public/contents/${encodeURIComponent(contentId)}`, { method: 'GET' })
  }

  recordWeight(subjectId: string, input: WeightInput, idempotencyKey: string): Promise<WeightRecord> {
    return this.request(`/me/health-subjects/${encodeURIComponent(subjectId)}/weights`, {
      method: 'POST',
      body: input,
      idempotencyKey,
    })
  }

  loadWeights(subjectId: string): Promise<WeightTimeline> {
    return this.request(`/me/health-subjects/${encodeURIComponent(subjectId)}/weights`, { method: 'GET' })
  }

  saveWeightBaseline(subjectId: string, input: WeightBaselineInput): Promise<WeightManagementBaseline> {
    return this.request(`/me/health-subjects/${encodeURIComponent(subjectId)}/weights/baseline`, {
      method: 'PUT',
      body: input,
    })
  }

  submitMetric(event: ContentMetricEvent, idempotencyKey: string): Promise<MetricResult> {
    return this.request('/public/content-events', {
      method: 'POST',
      body: event,
      idempotencyKey,
    })
  }

  private async request<T>(
    path: string,
    options: {
      method: 'GET' | 'POST' | 'PUT'
      body?: unknown
      idempotencyKey?: string
      protectedRoute?: boolean
    },
  ): Promise<T> {
    const headers: Record<string, string> = { Accept: 'application/json' }
    if (options.body !== undefined) {
      headers['Content-Type'] = 'application/json'
    }
    if (options.idempotencyKey) {
      headers['Idempotency-Key'] = options.idempotencyKey
    }
    if (options.protectedRoute !== false) {
      const token = this.options.getSessionToken?.() ?? ''
      if (!token) {
        this.options.onAuthenticationRequired?.()
        throw new ApiRequestError('AUTHENTICATION_REQUIRED', 401)
      }
      headers.Authorization = `Bearer ${token}`
    }

    let response: TransportResponse
    try {
      response = await this.transport(`${API_BASE}${path}`, {
        method: options.method,
        headers,
        body: options.body === undefined ? undefined : JSON.stringify(options.body),
        credentials: 'omit',
        cache: 'no-store',
      })
    } catch {
      throw new NetworkRequestError()
    }

    let payload: unknown
    try {
      payload = await response.json()
    } catch {
      throw new ApiRequestError('INTERNAL_ERROR', response.status)
    }
    if (!response.ok) {
      const details = errorDetails(payload as ErrorEnvelope)
      if (details.code === 'AUTHENTICATION_REQUIRED') {
        this.options.onAuthenticationRequired?.()
      }
      throw new ApiRequestError(details.code, response.status, details.requestId)
    }
    return envelopeData<T>(payload)
  }
}

export { API_BASE }
