const ERROR_MESSAGES: Readonly<Record<string, string>> = Object.freeze({
  INVALID_REQUEST: '请检查填写的信息后重试。',
  AUTHENTICATION_REQUIRED: '身份连接已失效，请重新进入。',
  AUTHENTICATION_FAILED: '暂时无法确认你的身份，请稍后重试。',
  FORBIDDEN: '暂时无法访问这项内容。',
  CONTENT_NOT_FOUND_OR_NOT_PUBLISHED: '这个内容暂时无法打开。',
  SELF_PROFILE_ALREADY_EXISTS: '本人档案已存在。',
  PROFILE_REQUIRED: '请先完成本人档案。',
  RELATION_FLOW_NOT_ADMITTED: '当前仅支持孕妇本人档案。',
  IDEMPOTENCY_KEY_REUSED: '此次操作与已有重试不一致，请重新发起。',
  DUPLICATE_WEIGHT_RECORD: '相同时间和数值的体重已经记录。',
  BUSINESS_TIME_IN_FUTURE: '记录时间不能晚于当前时间。',
  GESTATIONAL_AGE_OUT_OF_R1_RANGE: '当前仅支持20周+0天至20周+6天的服务。',
  SYNTHETIC_ONLY_VIOLATION: '当前无法保存这些信息，请检查后重试。',
  INTERNAL_ERROR: '服务暂时不可用，请稍后重试。',
})

export class ApiRequestError extends Error {
  constructor(
    public readonly code: string,
    public readonly status: number,
    public readonly requestId?: string,
  ) {
    super(ERROR_MESSAGES[code] ?? '操作未完成，请稍后重试。')
    this.name = 'ApiRequestError'
  }
}

export class NetworkRequestError extends Error {
  constructor() {
    super('网络连接暂时不可用，请稍后重试。')
    this.name = 'NetworkRequestError'
  }
}

export class SessionAccessError extends Error {
  constructor() {
    super('当前身份无法使用此入口。')
    this.name = 'SessionAccessError'
  }
}

export function safeErrorMessage(error: unknown): string {
  if (
    typeof error === 'object'
    && error !== null
    && 'name' in error
    && error.name === 'SessionAccessError'
  ) {
    return '当前身份无法使用此入口。'
  }
  if (
    error instanceof ApiRequestError
    || error instanceof NetworkRequestError
    || error instanceof SessionAccessError
  ) {
    return error.message
  }
  return '操作未完成，请稍后重试。'
}
