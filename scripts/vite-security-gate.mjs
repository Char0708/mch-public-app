import { readFileSync, readdirSync } from 'node:fs'
import { basename, join, relative } from 'node:path'

const APPROVAL_BASIS =
  'DEC-019 and the product owner approval recorded on 2026-08-06'

export const APPROVED_RISKS = Object.freeze([
  Object.freeze({
    ghsa: 'GHSA-fx2h-pf6j-xcff',
    packageName: 'vite',
    version: '5.4.21',
    paths: Object.freeze([
      '.>@dcloudio/uni-app>@dcloudio/uni-components>@dcloudio/uni-h5>@dcloudio/uni-h5-vite>@vitejs/plugin-basic-ssl>vite',
      '.>@dcloudio/uni-components>@dcloudio/uni-h5>@dcloudio/uni-h5-vite>@vitejs/plugin-basic-ssl>vite',
      '.>@dcloudio/uni-h5>@dcloudio/uni-h5-vite>@vitejs/plugin-basic-ssl>vite',
      '.>@dcloudio/vite-plugin-uni>@vitejs/plugin-legacy>vite',
      '.>@dcloudio/vite-plugin-uni>@vitejs/plugin-vue>vite',
      '.>@dcloudio/vite-plugin-uni>@vitejs/plugin-vue-jsx>vite',
      '.>@dcloudio/vite-plugin-uni>vite',
      '.>vite',
    ]),
  }),
  Object.freeze({
    ghsa: 'GHSA-rhx6-c78j-4q9w',
    packageName: 'path-to-regexp',
    version: '0.1.10',
    paths: Object.freeze([
      '.>@dcloudio/vite-plugin-uni>express>path-to-regexp',
    ]),
  }),
  Object.freeze({
    ghsa: 'GHSA-37ch-88jc-xwx2',
    packageName: 'path-to-regexp',
    version: '0.1.10',
    paths: Object.freeze([
      '.>@dcloudio/vite-plugin-uni>express>path-to-regexp',
    ]),
  }),
])

const APPROVED_BY_GHSA = new Map(
  APPROVED_RISKS.map((risk) => [risk.ghsa, risk]),
)
const SEVERITIES = ['info', 'low', 'moderate', 'high', 'critical']
const EXCLUDED_DIRECTORIES = new Set([
  '.git',
  'coverage',
  'dist',
  'node_modules',
  'unpackage',
])

function isObject(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value)
}

function sameStrings(left, right) {
  if (left.length !== right.length) {
    return false
  }

  const sortedLeft = [...left].sort()
  const sortedRight = [...right].sort()
  return sortedLeft.every((value, index) => value === sortedRight[index])
}

function validCount(value) {
  return Number.isInteger(value) && value >= 0
}

function validateAuditMetadata(report, errors) {
  const metadata = report.metadata
  const vulnerabilities = metadata?.vulnerabilities

  if (!isObject(metadata) || !isObject(vulnerabilities)) {
    errors.push('Audit metadata or vulnerability totals are missing.')
    return null
  }

  for (const severity of SEVERITIES) {
    if (!validCount(vulnerabilities[severity])) {
      errors.push(`Audit metadata is missing a valid ${severity} count.`)
    }
  }

  const dependencyFields = [
    'dependencies',
    'devDependencies',
    'optionalDependencies',
    'totalDependencies',
  ]
  for (const field of dependencyFields) {
    if (!validCount(metadata[field])) {
      errors.push(`Audit metadata is missing a valid ${field} count.`)
    }
  }

  if (
    dependencyFields.every((field) => validCount(metadata[field])) &&
    metadata.totalDependencies !==
      metadata.dependencies +
        metadata.devDependencies +
        metadata.optionalDependencies
  ) {
    errors.push('Audit dependency totals are internally inconsistent.')
  }

  if (metadata?.devDependencies === 0) {
    errors.push(
      'Audit metadata does not prove that development dependencies were included.',
    )
  }

  return metadata
}

function normalizedFinding(advisory, errors) {
  if (!Array.isArray(advisory.findings) || advisory.findings.length === 0) {
    errors.push(
      `${advisory.github_advisory_id ?? advisory.id ?? 'Unknown advisory'} has no dependency findings.`,
    )
    return { paths: [], versions: [] }
  }

  const paths = []
  const versions = []
  for (const finding of advisory.findings) {
    if (!isObject(finding) || typeof finding.version !== 'string') {
      errors.push(
        `${advisory.github_advisory_id ?? advisory.id ?? 'Unknown advisory'} has an invalid resolved version finding.`,
      )
      continue
    }
    if (!Array.isArray(finding.paths) || finding.paths.length === 0) {
      errors.push(
        `${advisory.github_advisory_id ?? advisory.id ?? 'Unknown advisory'} has no dependency paths.`,
      )
      continue
    }
    if (finding.paths.some((path) => typeof path !== 'string' || path === '')) {
      errors.push(
        `${advisory.github_advisory_id ?? advisory.id ?? 'Unknown advisory'} has an invalid dependency path.`,
      )
      continue
    }
    versions.push(finding.version)
    paths.push(...finding.paths)
  }

  return {
    paths: [...new Set(paths)],
    versions: [...new Set(versions)],
  }
}

export function evaluateAuditReport(report) {
  const errors = []
  const acceptedRisks = []
  const rejectedRisks = []

  if (!isObject(report) || !isObject(report.advisories)) {
    return {
      ok: false,
      status: 'REVIEW_REQUIRED / RED',
      errors: ['Audit report is missing the advisories object.'],
      acceptedRisks,
      rejectedRisks,
      metadata: null,
    }
  }

  const metadata = validateAuditMetadata(report, errors)
  const advisories = Object.values(report.advisories)
  const observedCounts = Object.fromEntries(
    SEVERITIES.map((severity) => [severity, 0]),
  )
  const observedApproved = new Set()

  for (const advisory of advisories) {
    if (
      !isObject(advisory) ||
      typeof advisory.severity !== 'string' ||
      !SEVERITIES.includes(advisory.severity)
    ) {
      errors.push('Audit report contains an advisory with invalid severity.')
      continue
    }

    observedCounts[advisory.severity] += 1
    if (!['high', 'critical'].includes(advisory.severity)) {
      continue
    }

    const ghsa = advisory.github_advisory_id
    const finding = normalizedFinding(advisory, errors)
    const observedRisk = {
      ghsa: typeof ghsa === 'string' ? ghsa : 'missing GHSA ID',
      packageName:
        typeof advisory.module_name === 'string'
          ? advisory.module_name
          : 'missing package name',
      versions: finding.versions,
      paths: finding.paths,
      severity: advisory.severity,
    }

    if (advisory.severity === 'critical') {
      errors.push(
        `Critical advisory ${observedRisk.ghsa} is never conditionally accepted.`,
      )
      rejectedRisks.push(observedRisk)
      continue
    }

    const approved = APPROVED_BY_GHSA.get(ghsa)
    if (!approved) {
      errors.push(`Unapproved high advisory ${observedRisk.ghsa} was found.`)
      rejectedRisks.push(observedRisk)
      continue
    }
    if (observedApproved.has(ghsa)) {
      errors.push(`Approved advisory ${ghsa} appears more than once.`)
      rejectedRisks.push(observedRisk)
      continue
    }
    observedApproved.add(ghsa)

    const riskErrors = []
    if (advisory.module_name !== approved.packageName) {
      riskErrors.push(
        `package changed from ${approved.packageName} to ${observedRisk.packageName}`,
      )
    }
    if (!sameStrings(finding.versions, [approved.version])) {
      riskErrors.push(
        `resolved version changed from ${approved.version} to ${finding.versions.join(', ') || 'missing'}`,
      )
    }
    if (!sameStrings(finding.paths, approved.paths)) {
      riskErrors.push('dependency path set changed')
    }

    if (riskErrors.length > 0) {
      errors.push(`${ghsa}: ${riskErrors.join('; ')}.`)
      rejectedRisks.push(observedRisk)
      continue
    }

    acceptedRisks.push({
      ...approved,
      severity: advisory.severity,
    })
  }

  for (const approved of APPROVED_RISKS) {
    if (!acceptedRisks.some((risk) => risk.ghsa === approved.ghsa)) {
      errors.push(
        `Approved advisory ${approved.ghsa} is absent or changed; risk acceptance must be reviewed.`,
      )
    }
  }

  if (metadata) {
    for (const severity of ['high', 'critical']) {
      if (metadata.vulnerabilities[severity] !== observedCounts[severity]) {
        errors.push(
          `Audit ${severity} total does not match the advisory details.`,
        )
      }
    }
  }

  const ok = errors.length === 0
  return {
    ok,
    status: ok ? 'CONDITIONALLY_ACCEPTED' : 'REVIEW_REQUIRED / RED',
    errors,
    acceptedRisks,
    rejectedRisks,
    metadata,
  }
}

export function evaluateAuditExecution(execution) {
  const executionErrors = []
  if (execution?.error) {
    executionErrors.push(`Audit command failed: ${execution.error.message}`)
  }
  if (execution?.signal) {
    executionErrors.push(`Audit command ended with signal ${execution.signal}.`)
  }
  if (![0, 1].includes(execution?.status)) {
    executionErrors.push(
      `Audit command returned unexpected exit code ${String(execution?.status)}.`,
    )
  }

  let report
  try {
    report = JSON.parse(execution?.stdout ?? '')
  } catch {
    executionErrors.push('Audit command did not return parseable JSON.')
  }

  const reportEvaluation = report
    ? evaluateAuditReport(report)
    : {
        ok: false,
        status: 'REVIEW_REQUIRED / RED',
        errors: [],
        acceptedRisks: [],
        rejectedRisks: [],
        metadata: null,
      }

  if (reportEvaluation.ok && execution.status !== 1) {
    executionErrors.push(
      'Audit command exit code did not preserve the unresolved high-severity result.',
    )
  }

  const errors = [...executionErrors, ...reportEvaluation.errors]
  return {
    ...reportEvaluation,
    ok: errors.length === 0,
    status:
      errors.length === 0
        ? 'CONDITIONALLY_ACCEPTED'
        : 'REVIEW_REQUIRED / RED',
    errors,
  }
}

function repositoryFiles(repositoryRoot) {
  const files = []
  const pending = [repositoryRoot]

  while (pending.length > 0) {
    const directory = pending.pop()
    for (const entry of readdirSync(directory, { withFileTypes: true })) {
      if (entry.isDirectory() && EXCLUDED_DIRECTORIES.has(entry.name)) {
        continue
      }
      const absolutePath = join(directory, entry.name)
      if (entry.isDirectory()) {
        pending.push(absolutePath)
      } else if (entry.isFile()) {
        files.push(absolutePath)
      }
    }
  }

  return files
}

export function collectRepositoryConstraintInputs(repositoryRoot) {
  const files = repositoryFiles(repositoryRoot)
  const configPattern = /^(?:vite|uni|vue)\.config\.(?:[cm]?[jt]s|json)$/i
  const workflowPattern = /[\\/]\.github[\\/]workflows[\\/].+\.ya?ml$/i

  return {
    packageJson: readFileSync(join(repositoryRoot, 'package.json'), 'utf8'),
    configFiles: files
      .filter(
        (file) =>
          configPattern.test(basename(file)) || basename(file) === 'manifest.json',
      )
      .map((file) => ({
        path: relative(repositoryRoot, file),
        content: readFileSync(file, 'utf8'),
      })),
    workflowFiles: files
      .filter((file) => workflowPattern.test(file))
      .map((file) => ({
        path: relative(repositoryRoot, file),
        content: readFileSync(file, 'utf8'),
      })),
  }
}

function inspectExplicitHosts(file, violations) {
  if (/--host(?:[=\s]|$)/i.test(file.content)) {
    violations.push(`${file.path} contains a prohibited --host override.`)
  }
  if (/\bserver\s*\.\s*host\b/i.test(file.content)) {
    violations.push(`${file.path} contains a prohibited server.host override.`)
  }
  if (/\b(?:0\.0\.0\.0|\[?::\]?)\b/.test(file.content)) {
    violations.push(`${file.path} contains an external listener address.`)
  }

  const hostPattern = /["']?host["']?\s*:\s*([^,\r\n}]+)/gi
  for (const match of file.content.matchAll(hostPattern)) {
    const value = match[1].trim().replace(/^(["'`])|(["'`])$/g, '')
    if (!['127.0.0.1', 'localhost', '::1'].includes(value)) {
      violations.push(
        `${file.path} contains a non-loopback or dynamic host value: ${match[1].trim()}.`,
      )
    }
  }
}

export function evaluateRepositoryConstraints(inputs) {
  const violations = []
  let packageJson
  try {
    packageJson =
      typeof inputs.packageJson === 'string'
        ? JSON.parse(inputs.packageJson)
        : inputs.packageJson
  } catch {
    return {
      ok: false,
      violations: ['package.json is not parseable JSON.'],
    }
  }

  if (!isObject(packageJson?.scripts)) {
    violations.push('package.json is missing scripts.')
  } else {
    const buildCommand = packageJson.scripts['build:h5']
      ?.trim()
      .replace(/\s+/g, ' ')
    if (buildCommand !== 'uni build') {
      violations.push(
        'build:h5 must produce the static H5 artifact with exactly "uni build".',
      )
    }

    for (const [name, command] of Object.entries(packageJson.scripts)) {
      if (!/(?:dev|build|preview|serve|start)/i.test(name)) {
        continue
      }
      if (typeof command !== 'string') {
        violations.push(`Script ${name} is not a string command.`)
        continue
      }
      if (/--host(?:[=\s]|$)|--listen(?:[=\s]|$)/i.test(command)) {
        violations.push(`Script ${name} contains an external-listener override.`)
      }
      if (/\b(?:0\.0\.0\.0|\[?::\]?)\b/.test(command)) {
        violations.push(`Script ${name} contains an external listener address.`)
      }
    }
  }

  for (const file of inputs.configFiles ?? []) {
    inspectExplicitHosts(file, violations)
  }

  const ciRules = [
    {
      pattern: /\$\{\{[^}]*\b(?:secrets|github\.token)\b/i,
      label: 'a GitHub secret or token reference',
    },
    {
      pattern: /(?:\.env\.(?:prod|production)|(?:prod|production)\.env)\b/i,
      label: 'a production environment file reference',
    },
    {
      pattern:
        /\b(?:PROD|PRODUCTION)_(?:TOKEN|SECRET|KEY|PASSWORD|CREDENTIALS?|ENDPOINT|URL)\b/i,
      label: 'a production credential or endpoint variable',
    },
    {
      pattern: /\$\{\{\s*vars\.[A-Z0-9_]*(?:ENDPOINT|URL)\s*}}/i,
      label: 'an environment endpoint variable',
    },
    {
      pattern: /https?:\/\//i,
      label: 'a literal service endpoint',
    },
  ]

  for (const file of inputs.workflowFiles ?? []) {
    for (const rule of ciRules) {
      if (rule.pattern.test(file.content)) {
        violations.push(`${file.path} contains ${rule.label}.`)
      }
    }
  }

  return {
    ok: violations.length === 0,
    violations,
  }
}

function markdownCell(value) {
  return String(value).replaceAll('|', '\\|').replaceAll('\n', '<br>')
}

export function formatGateSummary({
  auditEvaluation,
  boundaryCheck,
  repositoryConstraints,
  resolvedViteVersion,
  dcloudVitePeer,
}) {
  const ok =
    auditEvaluation.ok && boundaryCheck.ok && repositoryConstraints.ok
  const status = ok ? 'CONDITIONALLY_ACCEPTED' : 'REVIEW_REQUIRED / RED'
  const metadata = auditEvaluation.metadata
  const lines = [
    '# Vite conditional risk gate',
    '',
    '| Check | Result |',
    '|---|---|',
    `| Gate | **${status}** |`,
    '| Audit scope | Complete lock graph, including runtime, development and optional dependencies |',
    `| Resolved Vite | \`${markdownCell(resolvedViteVersion)}\` |`,
    `| DCloud Vite peer | \`${markdownCell(dcloudVitePeer)}\` |`,
    `| Engineering boundary scan | ${boundaryCheck.ok ? 'PASS' : 'FAIL'} |`,
    `| Static H5 and repository environment constraints | ${repositoryConstraints.ok ? 'PASS' : 'FAIL'} |`,
  ]

  if (metadata) {
    lines.push(
      `| Audit totals | info ${metadata.vulnerabilities.info}; low ${metadata.vulnerabilities.low}; moderate ${metadata.vulnerabilities.moderate}; high ${metadata.vulnerabilities.high}; critical ${metadata.vulnerabilities.critical} |`,
      `| Audited dependency entries | runtime ${metadata.dependencies}; development ${metadata.devDependencies}; optional ${metadata.optionalDependencies}; total ${metadata.totalDependencies} |`,
    )
  } else {
    lines.push('| Audit totals | unavailable; review required |')
  }
  lines.push('')

  if (auditEvaluation.acceptedRisks.length > 0) {
    lines.push(
      '## Explicitly accepted unresolved high-severity risks',
      '',
      '| Advisory | Package | Resolved version | Exact dependency path set |',
      '|---|---|---|---|',
    )
    for (const risk of auditEvaluation.acceptedRisks) {
      lines.push(
        `| ${risk.ghsa} | \`${risk.packageName}\` | \`${risk.version}\` | ${risk.paths.map((path) => `\`${markdownCell(path)}\``).join('<br>')} |`,
      )
    }
    lines.push('')
  }

  const failures = [
    ...auditEvaluation.errors,
    ...(boundaryCheck.ok
      ? []
      : [`Engineering boundary scan failed: ${boundaryCheck.details}`]),
    ...repositoryConstraints.violations,
  ]
  if (failures.length > 0) {
    lines.push('## Review-required findings', '')
    for (const failure of failures) {
      lines.push(`- ${failure}`)
    }
    lines.push('')
  }

  lines.push(
    `Approval basis: ${APPROVAL_BASIS}.`,
    '',
    'The three listed high-severity vulnerabilities are not fixed. A successful result is a narrow conditional risk acceptance for this exact locked toolchain, not a general security clearance.',
    '',
    'Re-evaluation is mandatory if any high or critical advisory is added, any approved advisory package, version or dependency path changes, any approved advisory disappears, the deployment model changes, or an officially compatible fix becomes available.',
    '',
    'Release-time hard gates remain outside repository-only verification: deploy only the static files produced by `pnpm build:h5`; do not deploy `node_modules`; do not run Vite, uni or Express as a production server; do not expose development or preview servers; and do not use production credentials, real data, real hospital samples or production endpoints in CI or development.',
    '',
  )

  return `${lines.join('\n')}\n`
}
