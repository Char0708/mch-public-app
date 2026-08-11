export interface SecureRandomSource {
  getRandomValues<T extends ArrayBufferView | null>(array: T): T
}

export function secureOpaqueToken(
  prefix: 'evt' | 'idem' = 'idem',
  source: SecureRandomSource | undefined = globalThis.crypto,
): string {
  if (!source) {
    throw new Error('当前浏览器不支持安全随机能力。')
  }
  const bytes = new Uint8Array(16)
  source.getRandomValues(bytes)
  const body = Array.from(bytes, (value) => value.toString(16).padStart(2, '0')).join('')
  return `${prefix}_${body}`
}

export function secureSyntheticAlias(source: SecureRandomSource | undefined = globalThis.crypto): string {
  const opaque = secureOpaqueToken('idem', source).slice('idem_'.length, 'idem_'.length + 24)
  return `SYNTHETIC_${opaque.toUpperCase()}`
}
