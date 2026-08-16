import { spawnSync } from 'node:child_process'
import { appendFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

import {
  collectRepositoryConstraintInputs,
  evaluateAuditExecution,
  evaluateRepositoryConstraints,
  formatGateSummary,
} from './vite-security-gate.mjs'

const require = createRequire(import.meta.url)
const vitePackage = require('vite/package.json')
const dcloudPluginPackage = require('@dcloudio/vite-plugin-uni/package.json')
const repositoryRoot = resolve(dirname(fileURLToPath(import.meta.url)), '..')

function runPnpm(arguments_) {
  const pnpmEntryPoint = process.env.npm_execpath
  if (!pnpmEntryPoint) {
    return {
      error: new Error(
        'The security gate must be invoked through the locked pnpm package script.',
      ),
      status: null,
      signal: null,
      stdout: '',
      stderr: '',
    }
  }

  return spawnSync(process.execPath, [pnpmEntryPoint, ...arguments_], {
    cwd: repositoryRoot,
    encoding: 'utf8',
  })
}

let repositoryConstraints
try {
  repositoryConstraints = evaluateRepositoryConstraints(
    collectRepositoryConstraintInputs(repositoryRoot),
  )
} catch (error) {
  repositoryConstraints = {
    ok: false,
    violations: [
      `Repository constraint inspection failed: ${error instanceof Error ? error.message : String(error)}`,
    ],
  }
}

const boundaryExecution = runPnpm(['verify:boundaries'])
const boundaryCheck = {
  ok:
    !boundaryExecution.error &&
    boundaryExecution.signal === null &&
    boundaryExecution.status === 0,
  details:
    boundaryExecution.error?.message ??
    boundaryExecution.stderr?.trim() ??
    boundaryExecution.stdout?.trim() ??
    'Engineering boundary verification returned no details.',
}

const auditExecution = runPnpm(['audit', '--audit-level', 'high', '--json'])
const auditEvaluation = evaluateAuditExecution(auditExecution)

const summary = formatGateSummary({
  auditEvaluation,
  boundaryCheck,
  repositoryConstraints,
  resolvedViteVersion: vitePackage.version,
  dcloudVitePeer:
    dcloudPluginPackage.peerDependencies?.vite ?? 'not declared',
})

process.stdout.write(summary)

if (process.env.GITHUB_STEP_SUMMARY) {
  appendFileSync(process.env.GITHUB_STEP_SUMMARY, summary, 'utf8')
}

if (
  !auditEvaluation.ok ||
  !boundaryCheck.ok ||
  !repositoryConstraints.ok
) {
  process.exitCode = 1
}
