import { NetworkRequestError } from '../api/errors'
import { secureOpaqueToken } from './random'

function stableSerialize(value: unknown): string {
  if (Array.isArray(value)) {
    return `[${value.map(stableSerialize).join(',')}]`
  }
  if (value !== null && typeof value === 'object') {
    const record = value as Record<string, unknown>
    return `{${Object.keys(record)
      .sort()
      .map((key) => `${JSON.stringify(key)}:${stableSerialize(record[key])}`)
      .join(',')}}`
  }
  return JSON.stringify(value)
}

export class IdempotentIntent {
  private fingerprint = ''
  private key = ''

  constructor(private readonly keyFactory: () => string = () => secureOpaqueToken('idem')) {}

  keyFor(payload: unknown): string {
    const nextFingerprint = stableSerialize(payload)
    if (!this.key || nextFingerprint !== this.fingerprint) {
      this.fingerprint = nextFingerprint
      this.key = this.keyFactory()
    }
    return this.key
  }

  complete(): void {
    this.fingerprint = ''
    this.key = ''
  }
}

export async function performIdempotent<T>(
  intent: IdempotentIntent,
  payload: unknown,
  operation: (key: string) => Promise<T>,
): Promise<T> {
  const key = intent.keyFor(payload)
  try {
    const result = await operation(key)
    intent.complete()
    return result
  } catch (error) {
    if (!(error instanceof NetworkRequestError)) {
      intent.complete()
    }
    throw error
  }
}
