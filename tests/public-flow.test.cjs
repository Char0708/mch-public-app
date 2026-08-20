const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const test = require('node:test')
const { createPinia, setActivePinia } = require('pinia')

const compiled = '../node_modules/.cache/public-001-tests/src'
const { API_BASE, PublicApiClient } = require(`${compiled}/api/client.js`)
const { ApiRequestError, NetworkRequestError, safeErrorMessage } = require(`${compiled}/api/errors.js`)
const {
  contentForDailySection,
  destinationAfterIdentity,
  isUserFacingContent,
  presentHome,
  presentHomeDating,
  selectDailyChanges,
} = require(`${compiled}/domain/flow.js`)
const { useSessionStore } = require(`${compiled}/stores/session.js`)
const { IdempotentIntent, performIdempotent } = require(`${compiled}/utils/idempotency.js`)
const { toOffsetRfc3339 } = require(`${compiled}/utils/time.js`)
const { secureSyntheticAlias } = require(`${compiled}/utils/random.js`)
const scrollSpyModulePath = path.resolve(__dirname, `${compiled}/utils/scroll-spy.js`)
const { selectScrollSpySection } = fs.existsSync(scrollSpyModulePath)
  ? require(scrollSpyModulePath)
  : { selectScrollSpySection: () => null }
const { buildWeightTrendChartModel } = require(`${compiled}/utils/weight-trend.js`)
const {
  buildWeightSummary,
  formatWeightFromSlider,
  isWeightBaselineComplete,
  toWeightSliderValue,
} = require(`${compiled}/utils/weight-entry.js`)
const {
  validateSyntheticAlias,
  validateWeightValue,
} = require(`${compiled}/utils/validation.js`)

function ok(data, status = 200) {
  return {
    ok: true,
    status,
    async json() {
      return { requestId: 'req_synthetic', data }
    },
  }
}

function failed(code, status = 400, unsafeMessage = 'SQL stack token') {
  return {
    ok: false,
    status,
    async json() {
      return {
        error: {
          code,
          message: unsafeMessage,
          fieldErrors: [],
          requestId: 'req_synthetic',
        },
      }
    },
  }
}

const identityResult = {
  personId: 'person_synthetic',
  userDisplayId: 'U000001',
  sessionToken: 'runtime_synthetic_token',
  principalType: 'NATURAL_PERSON',
  profileStatus: 'REQUIRED',
  subjectId: null,
  displayName: '林女士',
  ageYears: 32,
  synthetic: true,
}

test('public identity session uses only the relative API and sends no identity attributes or credentials', async () => {
  const calls = []
  const api = new PublicApiClient({
    transport: async (url, init) => {
      calls.push({ url, init })
      return ok(identityResult, 201)
    },
  })
  const result = await api.establishIdentitySession()

  assert.equal(API_BASE, '/api/v1')
  assert.equal(calls[0].url, '/api/v1/public-identity/sessions')
  assert.equal(calls[0].init.headers['Idempotency-Key'], undefined)
  assert.equal(calls[0].init.headers.Authorization, undefined)
  assert.deepEqual(JSON.parse(calls[0].init.body), {})
  for (const forbidden of ['personId', 'name', 'age', 'idCard', 'phone', 'password', 'assertion']) {
    assert.equal(calls[0].init.body.includes(forbidden), false)
  }
  assert.deepEqual(result, identityResult)
})

test('natural-person identity routes by health-profile status', () => {
  assert.equal(destinationAfterIdentity(identityResult), '/pages/profile/profile')
  assert.equal(destinationAfterIdentity({ ...identityResult, profileStatus: 'COMPLETE', subjectId: 'subject_synthetic' }), '/pages/home/home')
})

test('manual scrolling selects the most visible weekly chapter below the sticky navigation', () => {
  const sections = [
    { key: 'checkup', top: -1548.5, bottom: -1124.5 },
    { key: 'care', top: -1099.5, bottom: -890.5 },
    { key: 'nutrition', top: -866.5, bottom: -496.5 },
    { key: 'weight', top: -472.5, bottom: 89.5 },
    { key: 'mood', top: 112.5, bottom: 321.5 },
    { key: 'prenatal-education', top: 345.5, bottom: 554.5 },
    { key: 'father', top: 578.5, bottom: 780.5 },
  ]

  assert.equal(selectScrollSpySection(sections, { activationTop: 112, viewportBottom: 919, pageBottomReached: false, alignmentTolerance: 2 }), 'mood')
  assert.equal(selectScrollSpySection(sections.map((section) => ({ ...section, top: section.top + 1800, bottom: section.bottom + 1800 })), { activationTop: 112, viewportBottom: 919, pageBottomReached: false, alignmentTolerance: 2 }), 'checkup')
})

test('scroll spy selects the final weekly chapter when the page reaches its end', () => {
  const sections = [
    { key: 'mood', top: 99, bottom: 308 },
    { key: 'prenatal-education', top: 332, bottom: 541 },
    { key: 'father', top: 565, bottom: 767 },
  ]

  assert.equal(selectScrollSpySection(sections, { activationTop: 112, viewportBottom: 919, pageBottomReached: true, alignmentTolerance: 2 }), 'father')
})

test('merged weight page builds a seven-day trend with latest daily records and a five-kilogram centered scale', () => {
  const records = [
    { recordId: 'w_1', value: '70.00', businessTime: '2026-08-06T08:00:00+08:00' },
    { recordId: 'w_2', value: '71.00', businessTime: '2026-08-06T20:00:00+08:00' },
    { recordId: 'w_3', value: '57.00', businessTime: '2026-08-08T08:00:00+08:00' },
    { recordId: 'w_4', value: '61.00', businessTime: '2026-08-10T08:00:00+08:00' },
    { recordId: 'w_5', value: '60.00', businessTime: '2026-08-11T08:00:00+08:00' },
  ]

  const model = buildWeightTrendChartModel(records, '每日', new Date('2026-08-11T04:00:00Z'))

  assert.equal(model.rangeLabel, '近7天')
  assert.equal(model.recordCount, 4)
  assert.deepEqual(model.points.map((point) => point.label), ['8/5', '8/6', '8/7', '8/8', '8/9', '8/10', '8/11'])
  assert.deepEqual(model.points.map((point) => point.value), [null, 71, null, 57, null, 61, 60])
  assert.equal(model.scale.ticks[2], 62.3)
  assert.deepEqual(model.scale.ticks, [72.3, 67.3, 62.3, 57.3, 52.3])
})

test('merged weight page builds an eight-week trend with the accepted fixed weekly scale', () => {
  const records = [
    { recordId: 'w_1', value: '58.00', businessTime: '2026-07-28T08:00:00+08:00' },
    { recordId: 'w_2', value: '59.00', businessTime: '2026-08-04T08:00:00+08:00' },
    { recordId: 'w_3', value: '60.00', businessTime: '2026-08-11T08:00:00+08:00' },
  ]

  const model = buildWeightTrendChartModel(records, '按周', new Date('2026-08-11T04:00:00Z'))

  assert.equal(model.rangeLabel, '近8周')
  assert.equal(model.recordCount, 3)
  assert.deepEqual(model.points.map((point) => point.label), ['6/22', '6/29', '7/6', '7/13', '7/20', '7/27', '8/3', '8/10'])
  assert.deepEqual(model.points.map((point) => point.value), [null, null, null, null, null, 58, 59, 60])
  assert.deepEqual(model.scale, { ticks: [100, 80, 60, 40, 20], min: 20, max: 100 })
})

test('scroll spy exposes prenatal education while the final chapters share the viewport', () => {
  const sections = [
    { key: 'mood', top: 99, bottom: 308 },
    { key: 'prenatal-education', top: 332, bottom: 541 },
    { key: 'father', top: 565, bottom: 767 },
  ]

  assert.equal(selectScrollSpySection(sections, { activationTop: 112, viewportBottom: 919, pageBottomReached: false, alignmentTolerance: 2 }), 'prenatal-education')
})

test('scroll spy gives the final two short chapters usable ranges before page end', () => {
  const approachingEnd = [
    { key: 'mood', top: 367, bottom: 576 },
    { key: 'prenatal-education', top: 600, bottom: 809 },
    { key: 'father', top: 833, bottom: 1035 },
  ]
  const nearEnd = approachingEnd.map((section) => ({ ...section, top: section.top - 180, bottom: section.bottom - 180 }))

  assert.equal(selectScrollSpySection(approachingEnd, { activationTop: 112, viewportBottom: 919, pageBottomReached: false, pageBottomDistance: 271, alignmentTolerance: 2 }), 'prenatal-education')
  assert.equal(selectScrollSpySection(nearEnd, { activationTop: 112, viewportBottom: 919, pageBottomReached: false, pageBottomDistance: 91, alignmentTolerance: 2 }), 'father')
})

test('scroll spy treats subpixel-aligned chapter headings as crossing the activation line', () => {
  const sections = [
    { key: 'weight', top: -472.5, bottom: 89.5 },
    { key: 'mood', top: 112.5, bottom: 321.5 },
    { key: 'prenatal-education', top: 345.5, bottom: 554.5 },
  ]

  assert.equal(selectScrollSpySection(sections, { activationTop: 112, viewportBottom: 919, pageBottomReached: false, alignmentTolerance: 2 }), 'mood')
})

test('natural-person session is Pinia runtime memory only and rejects operator principals', () => {
  setActivePinia(createPinia())
  const session = useSessionStore()
  session.acceptIdentitySession(identityResult)
  assert.equal(session.hasSession, true)
  assert.equal(session.needsProfile, true)
  assert.equal(session.personId, 'person_synthetic')
  assert.equal(session.userDisplayId, 'U000001')
  assert.equal(session.principalType, 'NATURAL_PERSON')
  assert.equal(session.displayName, '林女士')
  assert.equal(session.ageYears, 32)
  session.completeProfile('subject_synthetic')
  assert.equal(session.subjectId, 'subject_synthetic')
  assert.equal(session.profileStatus, 'COMPLETE')
  session.expire()
  assert.equal(session.sessionToken, '')
  assert.equal(session.userDisplayId, '')
  assert.equal(session.displayName, '')
  assert.equal(session.ageYears, null)
  assert.equal(session.consumeNotice(), '身份连接已失效，请重新进入。')
  assert.equal(session.consumeNotice(), '')
  session.clear()
  assert.equal(session.sessionToken, '')

  let principalError
  try {
    session.acceptIdentitySession({ ...identityResult, principalType: 'OPERATIONS_ACCOUNT' })
  } catch (error) {
    principalError = error
  }
  assert.match(principalError.message, /only|current|\u5f53前|\u4ec5/)
  assert.equal(safeErrorMessage(principalError), '当前身份无法使用此入口。')
  assert.equal(session.hasSession, false)

  assert.throws(
    () => session.acceptIdentitySession({ ...identityResult, displayName: undefined }),
    /only|current|\u5f53前|\u4ec5/,
  )
  assert.equal(session.hasSession, false)

  assert.throws(
    () => session.acceptIdentitySession({ ...identityResult, userDisplayId: '00000000000000000000000000000001' }),
    /only|current|\u5f53前|\u4ec5/,
  )
  assert.equal(session.hasSession, false)
})

test('profile creation sends only the admitted pregnant-woman fields and bearer token', async () => {
  let call
  const api = new PublicApiClient({
    getSessionToken: () => 'runtime_synthetic_token',
    transport: async (url, init) => {
      call = { url, init }
      return ok({ subjectId: 'subject_synthetic' }, 201)
    },
  })
  const input = {
    subjectType: 'PREGNANT_WOMAN',
    syntheticAlias: 'SYNTHETIC_PERSON_01',
    serviceMode: 'PREGNANCY',
    stageCode: 'PREGNANCY_SECOND_TRIMESTER',
    stageBusinessTime: '2026-08-09T08:00:00+08:00',
    lastMenstrualPeriodDate: '2026-03-22',
    averageMenstrualDurationDays: 5,
    synthetic: true,
  }
  await api.createProfile(input, 'idem_profile')

  assert.equal(call.url, '/api/v1/me/health-subjects/self')
  assert.equal(call.init.headers.Authorization, 'Bearer runtime_synthetic_token')
  assert.deepEqual(Object.keys(JSON.parse(call.init.body)).sort(), Object.keys(input).sort())
  assert.equal(call.init.body.includes('CHILD'), false)
})

test('home presentation distinguishes empty and latest-weight states without defaults', () => {
  const empty = presentHome({
    subjectId: 'subject_synthetic',
    stageCode: 'PREGNANCY_SECOND_TRIMESTER',
    stageBusinessTime: '2026-08-09T00:00:00Z',
    contents: [],
    latestWeight: null,
    trend: [],
  })
  assert.deepEqual(empty, {
    hasContents: false,
    hasWeight: false,
    latestWeightText: '暂无体重记录',
    trendCount: 0,
  })

  const latest = presentHome({
    subjectId: 'subject_synthetic',
    stageCode: 'PREGNANCY_SECOND_TRIMESTER',
    stageBusinessTime: '2026-08-09T00:00:00Z',
    contents: [{ contentId: 'content_1', versionId: 'version_1' }],
    latestWeight: { value: '60.50' },
    trend: [{ recordId: 'weight_1' }],
  })
  assert.equal(latest.hasContents, true)
  assert.equal(latest.latestWeightText, '60.50 kg')
  assert.equal(latest.trendCount, 1)
})

test('home daily changes bind each published type to its own content and preserve a missing side', () => {
  assert.equal(typeof selectDailyChanges, 'function')
  const changes = selectDailyChanges([
    {
      contentId: 'content_mom', versionId: 'version_mom', versionNumber: 1,
      title: '妈妈今天的变化', body: '身体正在适应新的阶段，留意日常感受。',
      targetStageCode: 'PREGNANCY_SECOND_TRIMESTER', slotCode: 'P20D3_MOM_CHANGE',
      contentTypeCode: 'MOM_CHANGE', syntheticDisplayLabel: '纯合成展示数据',
      publishedAt: '2026-08-20T08:00:00Z',
    },
    {
      contentId: 'content_baby', versionId: 'version_baby', versionNumber: 1,
      title: '宝宝今天的变化', body: '宝宝的感官和动作正在继续发展。',
      targetStageCode: 'PREGNANCY_SECOND_TRIMESTER', slotCode: 'P20D3_BABY_CHANGE',
      contentTypeCode: 'BABY_CHANGE', syntheticDisplayLabel: '纯合成展示数据',
      publishedAt: '2026-08-20T08:01:00Z',
    },
  ])

  assert.equal(changes.baby.contentId, 'content_baby')
  assert.equal(changes.baby.body, '宝宝的感官和动作正在继续发展。')
  assert.equal(changes.mother.contentId, 'content_mom')
  assert.equal(changes.mother.body, '身体正在适应新的阶段，留意日常感受。')

  assert.equal(typeof contentForDailySection, 'function')
  assert.equal(contentForDailySection(changes, 'baby').contentId, 'content_baby')
  assert.equal(contentForDailySection(changes, 'mother').contentId, 'content_mom')

  const missingMother = selectDailyChanges([changes.baby])
  assert.equal(missingMother.baby.contentId, 'content_baby')
  assert.equal(missingMother.mother, null)
  assert.equal(contentForDailySection(missingMother, 'mother'), null)
})

test('home pregnancy dating presentation uses the API authoritative D6 values', () => {
  const home = {
    subjectId: 'subject_synthetic',
    stageCode: 'PREGNANCY_SECOND_TRIMESTER',
    stageBusinessTime: '2026-08-20T00:00:00Z',
    gestationalAgeWeeks: 20,
    gestationalAgeDays: 6,
    gestationalAgeDisplay: '20周+6天',
    daysUntilEstimatedDueDate: 134,
    contents: [
      {
        contentId: 'content_baby_d6', versionId: 'version_baby_d6', versionNumber: 1,
        title: '宝宝第7天变化', body: '宝宝第7天的当前内容。',
        targetStageCode: 'PREGNANCY_SECOND_TRIMESTER', slotCode: 'P20D6_BABY_CHANGE',
        contentTypeCode: 'BABY_CHANGE', syntheticDisplayLabel: '纯合成展示数据',
        publishedAt: '2026-08-20T08:00:00Z',
      },
      {
        contentId: 'content_mom_d6', versionId: 'version_mom_d6', versionNumber: 1,
        title: '妈妈第7天变化', body: '妈妈第7天的当前内容。',
        targetStageCode: 'PREGNANCY_SECOND_TRIMESTER', slotCode: 'P20D6_MOM_CHANGE',
        contentTypeCode: 'MOM_CHANGE', syntheticDisplayLabel: '纯合成展示数据',
        publishedAt: '2026-08-20T08:01:00Z',
      },
    ],
    latestWeight: null,
    trend: [],
  }

  assert.deepEqual(presentHomeDating(home), {
    weeks: 20,
    days: 6,
    display: '20周+6天',
    daysUntilEstimatedDueDate: 134,
    ariaLabel: '孕20周+6天，距离预产期134天',
  })
  const changes = selectDailyChanges(home.contents)
  assert.equal(changes.baby.slotCode, 'P20D6_BABY_CHANGE')
  assert.equal(changes.mother.slotCode, 'P20D6_MOM_CHANGE')
  assert.equal(home.contents.some((content) => content.slotCode.includes('P20D3_')), false)
})

test('content detail uses the protected published-content route with an encoded opaque id', async () => {
  let call
  const api = new PublicApiClient({
    getSessionToken: () => 'runtime_synthetic_token',
    transport: async (url, init) => {
      call = { url, init }
      return ok({ contentId: 'content synthetic', versionId: 'version_1' })
    },
  })
  await api.loadContent('content synthetic')
  assert.equal(call.url, '/api/v1/public/contents/content%20synthetic')
  assert.equal(call.init.method, 'GET')
  assert.equal(call.init.headers.Authorization, 'Bearer runtime_synthetic_token')
})

test('published content with development attributes is not admitted to final user pages', () => {
  assert.equal(isUserFacingContent({ title: '孕中期健康内容', body: '保持日常记录。' }), true)
  assert.equal(isUserFacingContent({ title: '演示内容', body: '保持日常记录。' }), false)
  assert.equal(isUserFacingContent({ title: '孕中期健康内容', body: '这是测试数据。' }), false)
})

test('weight write and timeline routes preserve contract fields', async () => {
  const calls = []
  const api = new PublicApiClient({
    getSessionToken: () => 'runtime_synthetic_token',
    transport: async (url, init) => {
      calls.push({ url, init })
      return ok(url.endsWith('/weights') && init.method === 'GET' ? { records: [], trend: [], latestWeight: null } : { recordId: 'weight_1' })
    },
  })
  const input = {
    value: '60.50',
    unit: 'KG',
    businessTime: '2026-08-09T08:00:00+08:00',
    sourceType: 'USER_SELF_REPORTED',
    prePregnancyWeightKg: '54.0',
    heightCm: '165.0',
    moodCode: 'HAPPY',
    synthetic: true,
  }
  await api.recordWeight('subject_1', input, 'idem_weight')
  await api.saveWeightBaseline('subject_1', {
    prePregnancyWeightKg: '54.0',
    heightCm: '165.0',
  })
  await api.loadWeights('subject_1')

  assert.equal(calls[0].url, '/api/v1/me/health-subjects/subject_1/weights')
  assert.equal(calls[0].init.headers['Idempotency-Key'], 'idem_weight')
  assert.deepEqual(JSON.parse(calls[0].init.body), input)
  assert.equal(calls[1].url, '/api/v1/me/health-subjects/subject_1/weights/baseline')
  assert.equal(calls[1].init.method, 'PUT')
  assert.deepEqual(JSON.parse(calls[1].init.body), {
    prePregnancyWeightKg: '54.0',
    heightCm: '165.0',
  })
  assert.equal(calls[2].init.method, 'GET')
})

test('weight text input and Wot slider stay linked on the approved synthetic range', () => {
  assert.equal(toWeightSliderValue('55.05', 55), 55.1)
  assert.equal(toWeightSliderValue('29.5', 55), 30)
  assert.equal(toWeightSliderValue('100.8', 55), 100)
  assert.equal(toWeightSliderValue('', 55), 55)
  assert.equal(formatWeightFromSlider(55.1), '55.1')
})

test('weight summary shows a compact empty state until today has a record', () => {
  assert.deepEqual(buildWeightSummary(null, '2026-08-12'), { recorded: false, value: null })
  assert.deepEqual(buildWeightSummary({ value: '60.20', businessTime: '2026-08-11T23:59:59+08:00' }, '2026-08-12'), { recorded: false, value: null })
  assert.deepEqual(buildWeightSummary({ value: '60.20', businessTime: '2026-08-12T08:20:00+08:00' }, '2026-08-12'), { recorded: true, value: '60.20' })
  assert.deepEqual(buildWeightSummary({ value: '60.20', businessTime: '2026-08-11T16:00:00Z' }, '2026-08-12'), { recorded: true, value: '60.20' })
})

test('weight baseline becomes complete only after both optional values are present', () => {
  assert.equal(isWeightBaselineComplete(null), false)
  assert.equal(isWeightBaselineComplete({ prePregnancyWeightKg: '', heightCm: '165.0' }), false)
  assert.equal(isWeightBaselineComplete({ prePregnancyWeightKg: '54.0', heightCm: '165.0' }), true)
})

test('public content loading has no content metric API or page-side event request path', async () => {
  assert.equal(Object.hasOwn(PublicApiClient.prototype, 'submitMetric'), false)

  const homeSource = fs.readFileSync(path.resolve(__dirname, '../src/pages/home/home.vue'), 'utf8')
  const detailSource = fs.readFileSync(path.resolve(__dirname, '../src/pages/content/detail.vue'), 'utf8')
  for (const source of [homeSource, detailSource]) {
    assert.equal(source.includes('domain/metrics'), false)
    assert.equal(/CONTENT_(?:EXPOSURE|CLICK)/.test(source), false)
  }

  const calls = []
  const api = new PublicApiClient({
    getSessionToken: () => 'runtime_synthetic_token',
    transport: async (url, init) => {
      calls.push({ url, init })
      return ok(url.endsWith('/me/home')
        ? { subjectId: 'subject_1', contents: [] }
        : { contentId: 'content_1', versionId: 'version_1' })
    },
  })
  await api.loadHome()
  await api.loadContent('content_1')

  assert.deepEqual(calls.map((call) => call.url), [
    '/api/v1/me/home',
    '/api/v1/public/contents/content_1',
  ])
  assert.equal(calls.some((call) => call.url.includes('/public/content-events')), false)
})

test('network retry reuses one idempotency key while a changed intent gets a new key', async () => {
  const generated = ['idem_first', 'idem_second']
  const intent = new IdempotentIntent(() => generated.shift())
  const observed = []
  let attempts = 0
  const operation = async (key) => {
    observed.push(key)
    attempts += 1
    if (attempts === 1) throw new NetworkRequestError()
    return 'ok'
  }

  await assert.rejects(() => performIdempotent(intent, { value: '60.5' }, operation), NetworkRequestError)
  assert.equal(await performIdempotent(intent, { value: '60.5' }, operation), 'ok')
  assert.deepEqual(observed, ['idem_first', 'idem_first'])
  assert.equal(intent.keyFor({ value: '61.0' }), 'idem_second')
})

test('stable errors map to safe local text and never surface server internals', async () => {
  const api = new PublicApiClient({
    transport: async () => failed('AUTHENTICATION_FAILED', 401),
  })
  await assert.rejects(
    () => api.establishIdentitySession(),
    (error) => {
      assert.equal(error instanceof ApiRequestError, true)
      assert.equal(error.code, 'AUTHENTICATION_FAILED')
      assert.equal(error.message.includes('SQL'), false)
      assert.equal(safeErrorMessage(error).includes('token'), false)
      return true
    },
  )
})

test('all public-flow error families use bounded user-facing messages', () => {
  const expected = new Map([
    ['AUTHENTICATION_REQUIRED', '身份连接已失效，请重新进入。'],
    ['AUTHENTICATION_FAILED', '暂时无法确认你的身份，请稍后重试。'],
    ['PROFILE_REQUIRED', '请先完成本人档案。'],
    ['CONTENT_NOT_FOUND_OR_NOT_PUBLISHED', '这个内容暂时无法打开。'],
    ['FORBIDDEN', '暂时无法访问这项内容。'],
    ['DUPLICATE_WEIGHT_RECORD', '相同时间和数值的体重已经记录。'],
    ['BUSINESS_TIME_IN_FUTURE', '记录时间不能晚于当前时间。'],
    ['GESTATIONAL_AGE_OUT_OF_R1_RANGE', '当前仅支持20周+0天至20周+6天的服务。'],
  ])
  for (const [code, message] of expected) {
    const mapped = safeErrorMessage(new ApiRequestError(code, 409, 'request_internal'))
    assert.equal(mapped, message)
    assert.equal(/SQL|token|request_internal|stack/i.test(mapped), false)
  }
  assert.equal(safeErrorMessage(new NetworkRequestError()), '网络连接暂时不可用，请稍后重试。')
})

test('authentication expiry clears only runtime session through the callback', async () => {
  let cleared = false
  const api = new PublicApiClient({
    getSessionToken: () => 'expired_synthetic_token',
    onAuthenticationRequired: () => { cleared = true },
    transport: async () => failed('AUTHENTICATION_REQUIRED', 401),
  })
  await assert.rejects(() => api.loadHome(), ApiRequestError)
  assert.equal(cleared, true)
})

test('client validation enforces only structural synthetic contract rules', () => {
  assert.equal(validateSyntheticAlias('SYNTHETIC_PERSON_01'), null)
  assert.equal(validateSyntheticAlias('REAL_NAME') !== null, true)
  assert.equal(validateWeightValue('60.50'), null)
  assert.equal(validateWeightValue('0.00') !== null, true)
  assert.match(toOffsetRfc3339(Date.now()), /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}[+-]\d{2}:\d{2}$/)
})

test('profile alias is generated from browser-style secure random bytes and remains contract-safe', () => {
  const source = {
    getRandomValues(array) {
      for (let index = 0; index < array.length; index += 1) array[index] = index
      return array
    },
  }
  const alias = secureSyntheticAlias(source)
  assert.equal(alias, 'SYNTHETIC_000102030405060708090A0B')
  assert.equal(validateSyntheticAlias(alias), null)
})

test('final user pages hide development attributes and preserve accepted page-review boundaries', () => {
  const pageFiles = [
    'index.html',
    'src/manifest.json',
    'src/pages.json',
    'src/pages/profile/profile.vue',
    'src/pages/home/home.vue',
    'src/pages/content/detail.vue',
    'src/pages/weight/new.vue',
  ]
  const visibleSource = pageFiles.map((file) => fs.readFileSync(path.resolve(file), 'utf8')).join('\n')
  for (const forbidden of ['合成', '演示', '测试', '非真实服务', '测试数据', 'syntheticDisplayLabel']) {
    assert.equal(visibleSource.includes(forbidden), false, `visible source contains ${forbidden}`)
  }
  for (const removedAccountUi of ['账号登录', '注册账号', '登录账号', '用户名', '密码']) {
    assert.equal(visibleSource.includes(removedAccountUi), false, `visible source contains ${removedAccountUi}`)
  }

  const pages = JSON.parse(fs.readFileSync(path.resolve('src/pages.json'), 'utf8'))
  assert.equal(pages.pages[0].path, 'pages/profile/profile')
  assert.equal(pages.pages[0].style.navigationBarTitleText, '定制个性化服务')
  assert.equal(pages.pages.find((page) => page.path === 'pages/content/detail').style.navigationBarTitleText, '好孕周刊')
  assert.equal(pages.pages.find((page) => page.path === 'pages/weight/new').style.navigationBarTitleText, '体重记录')
  assert.equal(pages.pages.some((page) => page.path === 'pages/weight/trend'), false)
  assert.equal(JSON.stringify(pages).includes('pages/index/index'), false)

  const profileSource = fs.readFileSync(path.resolve('src/pages/profile/profile.vue'), 'utf8')
  for (const approvedText of ['第一步', '定制个性化服务', '用户信息', '当前状态', '备孕中', '怀孕中', '宝宝已出生', '后续开放', '确认']) {
    assert.equal(profileSource.includes(approvedText), true, `profile source is missing ${approvedText}`)
  }
  for (const wotComponent of ['wd-segmented', 'wd-datetime-picker', 'wd-input-number', 'wd-cell', 'wd-button']) {
    assert.equal(profileSource.includes(wotComponent), true, `profile source is missing ${wotComponent}`)
  }
  assert.equal((profileSource.match(/disabled: true/g) ?? []).length, 2)
  assert.equal(profileSource.includes("serviceMode: 'PREGNANCY'"), true)
  assert.equal(profileSource.includes('选择服务模式'), false)
  assert.equal(profileSource.includes('backdrop-filter'), true)
  assert.equal(profileSource.includes('linear-gradient'), false)
  for (const asset of [
    'page-bg-warm-v1.png',
    'profile-woman.png',
    'mode-preconception.png',
    'mode-pregnancy.png',
    'mode-child-born.png',
  ]) {
    assert.equal(profileSource.includes(`/static/mch-3d-v1/${asset}`), true, `profile source is missing ${asset}`)
    assert.equal(fs.statSync(path.resolve(`src/static/mch-3d-v1/${asset}`)).size > 0, true)
  }
  assert.equal(profileSource.includes('林女士'), false)
  assert.equal(profileSource.includes('1994-06-15'), false)

  const sessionSource = fs.readFileSync(path.resolve('src/stores/session.ts'), 'utf8')
  for (const persistedApi of ['localStorage', 'sessionStorage', 'uni.setStorage', 'uni.setStorageSync']) {
    assert.equal(sessionSource.includes(persistedApi), false)
  }

  const clientSource = fs.readFileSync(path.resolve('src/api/client.ts'), 'utf8')
  assert.equal(clientSource.includes('/synthetic-auth/registrations'), false)
  assert.equal(clientSource.includes('/synthetic-auth/sessions'), false)
  assert.equal(clientSource.includes('/public-identity/sessions'), true)
  for (const secretOrIdentityHeader of [
    'X-Trusted-Identity-Provider',
    'X-Trusted-Person-Reference',
    'X-Trusted-Identity-Assertion',
    'r1-default-natural-person',
    '00000000000000000000000000000001',
  ]) {
    assert.equal(visibleSource.includes(secretOrIdentityHeader), false)
    assert.equal(clientSource.includes(secretOrIdentityHeader), false)
  }

  const homeSource = fs.readFileSync(path.resolve('src/pages/home/home.vue'), 'utf8')
  for (const admitted of [
    '孕中期',
    '距离预产期',
    '查看宝宝3D形态',
    '宝宝变化',
    '妈妈变化',
    '近期关注重点',
    '近期足迹',
    '体重记录',
    '孕期日历',
    '产检准备',
    '健康内容',
    '全部工具',
    '首页',
    '记录',
    '工具',
    '我',
  ]) {
    assert.equal(homeSource.includes(admitted), true, `home source is missing ${admitted}`)
  }
  assert.equal(homeSource.includes('session.displayName'), true)
  assert.equal(homeSource.includes('presentHomeDating'), true)
  assert.equal(homeSource.includes('homeDating?.weeks'), true)
  assert.equal(homeSource.includes('homeDating?.daysUntilEstimatedDueDate'), true)
  assert.equal(homeSource.includes('孕20周+3天'), false)
  assert.equal(homeSource.includes('距离预产期137天'), false)
  assert.equal(homeSource.includes('孕20周3天'), false)
  assert.equal(homeSource.includes('@keyframes uterus-breathe'), true)
  assert.equal(homeSource.includes('@media (prefers-reduced-motion: reduce)'), true)
  assert.equal(homeSource.includes('grid-template-columns: repeat(5'), true)
  assert.equal(homeSource.includes('grid-template-rows: repeat(2'), true)
  assert.equal(homeSource.includes('<swiper'), true)
  assert.equal(homeSource.includes('@change="handleToolPageChange"'), true)
  assert.equal(homeSource.includes('cursor: grab'), true)
  assert.equal(homeSource.includes('<scroll-view'), false)
  assert.equal(homeSource.includes('bottom-navigation'), true)
  assert.equal(homeSource.includes("openWeeklySection('baby')"), true)
  assert.equal(homeSource.includes("openWeeklySection('mother')"), true)
  assert.equal(homeSource.includes("&section="), true)
  assert.equal(homeSource.includes('-webkit-line-clamp: 2'), true)
  const toolsSource = homeSource.slice(
    homeSource.indexOf('const toolPages'),
    homeSource.indexOf('const navigationItems'),
  )
  assert.equal((toolsSource.match(/\{ label: /g) ?? []).length, 20)
  assert.equal((toolsSource.match(/asset:/g) ?? []).length, 1)
  assert.equal(toolsSource.includes("label: '体重记录', icon: 'dashboard', tone: 'purple', asset: '/static/mch-3d-v1/icon-weight-record.webp'"), true)
  for (const asset of [
    'icon-home-attention.webp',
    'icon-weight-record.webp',
    'icon-health-content.webp',
    'icon-recent-footprint.webp',
    'icon-nav-home.webp',
    'icon-nav-record.webp',
    'icon-nav-tools.webp',
    'icon-nav-profile.webp',
  ]) {
    assert.equal(homeSource.includes(`/static/mch-3d-v1/${asset}`), true, `home source is missing ${asset}`)
    const assetBytes = fs.readFileSync(path.resolve(`src/static/mch-3d-v1/${asset}`))
    assert.equal(assetBytes.subarray(0, 4).toString('ascii'), 'RIFF', `${asset} is not a WebP raster asset`)
  }
  for (const asset of ['home-hero-uterus-bg-v1.png', 'home-fetus-20w-v1.png', 'profile-woman.png']) {
    assert.equal(homeSource.includes(`/static/mch-3d-v1/${asset}`), true, `home source is missing ${asset}`)
    assert.equal(fs.statSync(path.resolve(`src/static/mch-3d-v1/${asset}`)).size > 0, true)
  }

  const weeklySource = fs.readFileSync(path.resolve('src/pages/content/detail.vue'), 'utf8')
  for (const approvedText of [
    '好孕周刊',
    '胎宝宝本周概况',
    '发育数据',
    '三维彩超和B超中的宝宝',
    '妈妈本周概况',
    '产检',
    '生活照护',
    '饮食营养',
    '体重管理',
    '孕妈心情',
    '宝宝胎教',
    '准爸爸',
    '本周可以做什么',
  ]) {
    assert.equal(weeklySource.includes(approvedText), true, `weekly source is missing ${approvedText}`)
  }
  for (const excludedSection of ['好物', '食谱推荐', '音乐推荐', '故事推荐']) {
    assert.equal(weeklySource.includes(excludedSection), false, `weekly source contains excluded ${excludedSection}`)
  }
  assert.equal(weeklySource.includes(':display-multiple-items="5"'), true)
  assert.equal(weeklySource.includes(':display-multiple-items="7"'), true)
  assert.equal(weeklySource.includes('handleWeekSwiperChange'), true)
  assert.equal(weeklySource.includes("'week-button--edge'"), true)
  assert.match(weeklySource, /\.week-switcher\s*\{[\s\S]*?width: 100%;[\s\S]*?margin: 0;/)
  assert.match(weeklySource, /\.week-swiper\s*\{[\s\S]*?height: 52px;/)
  assert.match(weeklySource, /\.overview-card\s*\{[\s\S]*?margin-top: 8px;/)
  assert.equal(weeklySource.includes("const selector = '#weekly-' + section"), true)
  assert.equal(weeklySource.includes("uni.navigateTo({ url: '/pages/weight/new' })"), true)
  assert.equal(weeklySource.includes('胎宝宝≈香蕉大小'), true)
  assert.equal(weeklySource.includes('256–267 mm'), true)
  assert.equal(weeklySource.includes('302–346 g'), true)
  assert.equal(weeklySource.includes('<wd-tooltip'), true)
  assert.equal(weeklySource.includes('了解这周宝宝与妈妈的变化'), false)
  assert.equal(weeklySource.includes('<wd-segmented'), true)
  assert.match(weeklySource, /\.weight-range-control\s*\{[\s\S]*?justify-content: flex-start;[\s\S]*?margin-top: 3px;/)
  assert.match(weeklySource, /\.weight-range-control :deep\(\.wd-segmented\)\s*\{[\s\S]*?width: 72px;[\s\S]*?gap: 2px;[\s\S]*?background: transparent;[\s\S]*?border: 0;/)
  assert.match(weeklySource, /\.weight-range-control :deep\(\.wd-segmented__item\)\s*\{[\s\S]*?font-size: 11px;/)
  assert.match(weeklySource, /\.weight-range-control :deep\(\.wd-segmented\.wd-segmented--outline::before\)\s*\{[\s\S]*?display: none;[\s\S]*?border: 0;/)
  assert.equal(weeklySource.includes("const weightRangeOptions: WeightRangeMode[] = ['每日', '按周']"), true)
  assert.equal(weeklySource.includes("if (mode === '按周') return { ticks: [100, 80, 60, 40, 20], min: 20, max: 100 }"), true)
  assert.equal(weeklySource.includes('const tickStep = 5'), true)
  assert.equal(weeklySource.includes('average + (tickRadius - index) * tickStep'), true)
  assert.equal(weeklySource.includes('onShow(() =>'), true)
  assert.equal(weeklySource.includes('refreshWeightSummary'), true)
  assert.equal(weeklySource.includes('需结合孕前 BMI、孕前体重与孕周增重范围后启用状态色'), true)
  assert.equal(weeklySource.includes('/static/mch-3d-v1/page-bg-warm-v1.png'), true)
  assert.equal(weeklySource.includes('/static/mch-3d-v1/weekly-banana-v1.png'), true)
  for (const asset of [
    'icon-weekly-baby.webp',
    'icon-ultrasound-3d.webp',
    'icon-ultrasound-b.webp',
    'icon-checkup.webp',
    'icon-care.webp',
    'icon-nutrition.webp',
    'icon-weight-record.webp',
    'icon-mood.webp',
    'icon-prenatal-education.webp',
    'icon-father.webp',
    'icon-reminder.webp',
  ]) {
    assert.equal(weeklySource.includes(`/static/mch-3d-v1/${asset}`), true, `weekly source is missing ${asset}`)
    const assetBytes = fs.readFileSync(path.resolve(`src/static/mch-3d-v1/${asset}`))
    assert.equal(assetBytes.subarray(0, 4).toString('ascii'), 'RIFF', `${asset} is not a WebP raster asset`)
  }
  assert.equal(fs.statSync(path.resolve('src/static/mch-3d-v1/weekly-banana-v1.png')).size > 0, true)
  assert.equal(weeklySource.includes('backdrop-filter'), true)
  assert.equal(weeklySource.includes('linear-gradient'), false)

  const weightSource = fs.readFileSync(path.resolve('src/pages/weight/new.vue'), 'utf8')
  for (const approvedText of [
    '今日体重',
    '孕前体重',
    '身高',
    '孕前 BMI',
    '今日状态',
    '当前体重',
    '记录日期',
    '今日心情',
    '开心',
    '平静',
    '低落',
    '糟糕',
    '体重变化',
    '体重管理建议',
  ]) {
    assert.equal(weightSource.includes(approvedText), true, `weight source is missing ${approvedText}`)
  }
  for (const wotComponent of ['<wd-input', '<wd-slider', '<wd-datetime-picker', '<wd-radio-group', '<wd-button']) {
    assert.equal(weightSource.includes(wotComponent), true, `weight source is missing ${wotComponent}`)
  }
  assert.equal(weightSource.includes('新增体重记录'), false)
  assert.equal(weightSource.includes('hero-icon'), false)
  assert.equal(weightSource.includes('icon-weight-record.webp'), false)
  assert.equal(weightSource.includes("const moodOptions"), true)
  assert.equal(weightSource.includes('<wd-icon :name="option.icon"'), false)
  for (const moodAsset of ['mood-happy-v1.png', 'mood-calm-v1.png', 'mood-low-v1.png', 'mood-distressed-v1.png']) {
    assert.equal(weightSource.includes(`/static/mch-3d-v1/${moodAsset}`), true, `weight source is missing ${moodAsset}`)
  }
  assert.equal(weightSource.includes('暂无记录'), true)
  assert.equal(weightSource.includes('保存基础信息'), true)
  assert.equal(weightSource.includes('aria-label="修改孕前体重和身高"'), true)
  assert.equal(weightSource.includes('孕前 BMI 仅用于后续体重管理基础信息展示，不作为诊断结论。'), false)
  assert.equal(weightSource.includes('为精准管理体重，请填写孕前身高和体重'), true)
  assert.equal(weightSource.includes("moodCode: moodCode.value"), true)
  assert.equal(weightSource.includes('@input="syncSliderFromInput"'), true)
  assert.equal(weightSource.includes('prePregnancyWeightKg: normalizedPrePregnancyWeightKg'), true)
  assert.equal(weightSource.includes('heightCm: normalizedHeightCm'), true)
  assert.equal(weightSource.includes('/static/mch-3d-v1/page-bg-warm-v1.png'), true)
  assert.equal(weightSource.includes('backdrop-filter'), true)
  assert.equal(weightSource.includes('linear-gradient'), false)
})
