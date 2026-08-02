import { spawnSync } from 'node:child_process'
import { appendFileSync } from 'node:fs'
import { createRequire } from 'node:module'

const require = createRequire(import.meta.url)
const vitePackage = require('vite/package.json')
const dcloudPluginPackage = require('@dcloudio/vite-plugin-uni/package.json')
const auditCommand = process.platform === 'win32' ? 'pwsh' : 'pnpm'
const auditArguments =
  process.platform === 'win32'
    ? [
        '-NoLogo',
        '-NoProfile',
        '-Command',
        'pnpm audit --prod --audit-level high --json',
      ]
    : ['audit', '--prod', '--audit-level', 'high', '--json']

const audit = spawnSync(
  auditCommand,
  auditArguments,
  {
    encoding: 'utf8',
  },
)

if (audit.error) {
  throw audit.error
}

let report
try {
  report = JSON.parse(audit.stdout)
} catch (error) {
  console.error(audit.stdout)
  console.error(audit.stderr)
  throw new Error('Production dependency audit did not return valid JSON.', {
    cause: error,
  })
}

const advisories = Object.values(report.advisories ?? {})
const blockingAdvisories = advisories.filter((advisory) =>
  ['high', 'critical'].includes(advisory.severity),
)
const blockingViteAdvisories = blockingAdvisories.filter(
  (advisory) => advisory.module_name === 'vite',
)
const gateStatus = blockingAdvisories.length === 0 ? 'GREEN' : 'RED'

const summaryLines = [
  '# Vite security gate',
  '',
  '| Check | Result |',
  '|---|---|',
  `| Gate | **${gateStatus}** |`,
  `| Resolved Vite | \`${vitePackage.version}\` |`,
  `| DCloud Vite peer | \`${dcloudPluginPackage.peerDependencies?.vite ?? 'not declared'}\` |`,
  `| Blocking Vite advisories | ${blockingViteAdvisories.length} |`,
  `| All high/critical production advisories | ${blockingAdvisories.length} |`,
  '',
]

if (blockingAdvisories.length > 0) {
  summaryLines.push('| Package | Severity | Advisory | Patched versions |')
  summaryLines.push('|---|---|---|---|')
  for (const advisory of blockingAdvisories) {
    const advisoryLabel = advisory.github_advisory_id ?? advisory.id
    const advisoryCell = advisory.url
      ? `[${advisoryLabel}](${advisory.url})`
      : advisoryLabel
    summaryLines.push(
      `| \`${advisory.module_name}\` | ${advisory.severity} | ${advisoryCell} | \`${advisory.patched_versions}\` |`,
    )
  }
  summaryLines.push('')
}

summaryLines.push(
  gateStatus === 'GREEN'
    ? 'No high or critical production advisory blocks this locked dependency graph.'
    : 'The H5 artifact remains blocked. Do not suppress this result or promote the artifact.',
)

const summary = `${summaryLines.join('\n')}\n`
process.stdout.write(summary)

if (process.env.GITHUB_STEP_SUMMARY) {
  appendFileSync(process.env.GITHUB_STEP_SUMMARY, summary, 'utf8')
}

if (blockingAdvisories.length > 0 || audit.status !== 0) {
  process.exitCode = 1
}
