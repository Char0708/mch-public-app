import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'

import {
  evaluateAuditExecution,
  evaluateRepositoryConstraints,
} from './vite-security-gate.mjs'

const fixtureText = readFileSync(
  new URL('./fixtures/vite-security/current-accepted-audit.json', import.meta.url),
  'utf8',
)

function fixtureReport() {
  return JSON.parse(fixtureText)
}

function auditExecution(report, status = 1) {
  return {
    error: undefined,
    signal: null,
    status,
    stderr: '',
    stdout: JSON.stringify(report),
  }
}

function repositoryInputs() {
  return {
    packageJson: {
      scripts: {
        'dev:h5': 'uni',
        'build:h5': 'uni build',
      },
    },
    configFiles: [
      {
        path: 'vite.config.ts',
        content:
          "export default { server: { host: '127.0.0.1' }, preview: { host: 'localhost' } }",
      },
    ],
    workflowFiles: [
      {
        path: '.github/workflows/ci.yml',
        content: 'steps:\n  - run: pnpm security:vite\n',
      },
    ],
  }
}

test('accepts only the exact three approved unresolved high advisories', () => {
  const result = evaluateAuditExecution(auditExecution(fixtureReport()))

  assert.equal(result.ok, true)
  assert.equal(result.status, 'CONDITIONALLY_ACCEPTED')
  assert.equal(result.acceptedRisks.length, 3)
})

test('fails closed when an unknown high advisory appears', () => {
  const report = fixtureReport()
  report.advisories.unknown = {
    github_advisory_id: 'GHSA-xxxx-yyyy-zzzz',
    module_name: 'synthetic-package',
    severity: 'high',
    findings: [{ version: '1.0.0', paths: ['.>synthetic-package'] }],
  }
  report.metadata.vulnerabilities.high = 4

  const result = evaluateAuditExecution(auditExecution(report))
  assert.equal(result.ok, false)
  assert.match(result.errors.join('\n'), /Unapproved high advisory/)
})

test('fails closed when a critical advisory appears', () => {
  const report = fixtureReport()
  report.advisories.critical = {
    github_advisory_id: 'GHSA-crit-ical-test',
    module_name: 'synthetic-critical-package',
    severity: 'critical',
    findings: [
      { version: '2.0.0', paths: ['.>synthetic-critical-package'] },
    ],
  }
  report.metadata.vulnerabilities.critical = 1

  const result = evaluateAuditExecution(auditExecution(report))
  assert.equal(result.ok, false)
  assert.match(result.errors.join('\n'), /Critical advisory/)
})

test('fails closed when an approved advisory resolved version changes', () => {
  const report = fixtureReport()
  report.advisories['1123525'].findings[0].version = '5.4.22'

  const result = evaluateAuditExecution(auditExecution(report))
  assert.equal(result.ok, false)
  assert.match(result.errors.join('\n'), /resolved version changed/)
})

test('fails closed when an approved advisory dependency path changes', () => {
  const report = fixtureReport()
  report.advisories['1105199'].findings[0].paths = [
    '.>@dcloudio/vite-plugin-uni>changed>path-to-regexp',
  ]

  const result = evaluateAuditExecution(auditExecution(report))
  assert.equal(result.ok, false)
  assert.match(result.errors.join('\n'), /dependency path set changed/)
})

test('fails closed and requests review when the approved set decreases', () => {
  const report = fixtureReport()
  delete report.advisories['1115527']
  report.metadata.vulnerabilities.high = 2

  const result = evaluateAuditExecution(auditExecution(report))
  assert.equal(result.ok, false)
  assert.match(result.errors.join('\n'), /is absent or changed/)
})

test('fails closed when audit JSON is damaged', () => {
  const result = evaluateAuditExecution({
    ...auditExecution(fixtureReport()),
    stdout: '{ damaged',
  })

  assert.equal(result.ok, false)
  assert.match(result.errors.join('\n'), /parseable JSON/)
})

test('fails closed when the audit command fails', () => {
  const result = evaluateAuditExecution({
    ...auditExecution(fixtureReport(), 2),
    stderr: 'synthetic command failure',
  })

  assert.equal(result.ok, false)
  assert.match(result.errors.join('\n'), /unexpected exit code 2/)
})

test('accepts only a static H5 build and loopback development configuration', () => {
  const result = evaluateRepositoryConstraints(repositoryInputs())
  assert.deepEqual(result, { ok: true, violations: [] })
})

test('fails closed on an externally listening script or configuration', () => {
  const inputs = repositoryInputs()
  inputs.packageJson.scripts['dev:h5'] = 'uni --host 0.0.0.0'
  inputs.configFiles[0].content =
    "export default { server: { host: '0.0.0.0' } }"

  const result = evaluateRepositoryConstraints(inputs)
  assert.equal(result.ok, false)
  assert.match(result.violations.join('\n'), /listener|non-loopback/)
})

test('fails closed on a CI secret reference', () => {
  const inputs = repositoryInputs()
  inputs.workflowFiles[0].content =
    'steps:\n  - run: deploy\n    env:\n      PROD_TOKEN: ${{ secrets.PROD_TOKEN }}\n'

  const result = evaluateRepositoryConstraints(inputs)
  assert.equal(result.ok, false)
  assert.match(result.violations.join('\n'), /secret or token reference/)
})
