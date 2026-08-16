# mch-public-app

Pure-synthetic public H5 client for the first admitted local vertical slice of the maternal and child full-cycle health product. It is an implementation and verification environment only, not a real service, medical content, production identity, or production admission.

## Included

- uni-app Vue 3 and TypeScript official CLI baseline
- H5 build only
- Wot UI v2 compatibility probe
- Pinia registration without persisted business state
- trusted-loopback natural-person identity handoff; the current “定制个性化服务” page with one active pregnancy mode and two disabled future placeholders; explicit second-trimester home, published content detail, and weight entry with its integrated trend
- safe loading, empty, failure, session-expiry, duplicate, and idempotent-retry states
- boundary scan, type check, build, a dedicated Vite security status, CI and account-level CODEOWNERS

## Explicitly excluded

There are no real resident/staff/hospital data, real endpoints, production credentials, production identity, phone/SMS, child/delegation flows, reminders, messages, payments, AI, hospital adapters, uploads, diagnosis, risk grading, clinical dating, or medical advice. The only date calculation is the approved local R1 navigation estimate, with the server as authority and only `20周+0天`–`20周+6天` admitted. R1 does not collect content exposure or click events.

The public session token, natural-person identifier, runtime display name/age, profile state, and subject context used by the current identity handoff are kept only in the running Pinia memory store. The current “定制个性化服务” page does not persist those runtime values to browser storage, URLs, metrics, logs, or repository constants. The date of birth is never returned to the H5. This H5 contains no username/password registration or login UI, no trusted identity headers, no external person reference, and no gateway assertion. A full refresh intentionally re-establishes the synthetic natural-person session through the trusted loopback gateway. The protected PUBLIC-001 home contains product-accepted static synthetic display copy; it is not evidence of the runtime identity path. Dynamic daily-content binding remains outside this Git handoff.

## Local pure-synthetic flow

The H5 artifact always calls the same-origin relative `/api/v1` base. For local development only, `vite.config.ts` proxies that path to the accepted SERVICE-001 loopback endpoint at `http://127.0.0.1:8080`; both development and preview hosts remain restricted to `127.0.0.1`. The proxy is absent from the static artifact, which retains only the relative API path. The formal R1 preview uses a separate loopback-only gateway outside this repository to add the trusted synthetic identity assertion; browser code cannot select a person or obtain that assertion.

Start the separately accepted pure-synthetic service on loopback first, then use `pnpm dev:h5` for local implementation work. Do not expose the development server, use production credentials/endpoints, or use this flow with real or derived-from-production data. Release verification and delivery use only `pnpm build:h5` static files.

## Commands

```bash
pnpm install --frozen-lockfile
pnpm test:public
pnpm verify:boundaries
pnpm test:security:vite
pnpm type-check
pnpm build:h5
pnpm security:vite
```

`pnpm security:vite` audits the complete locked dependency graph. It reports `CONDITIONALLY_ACCEPTED` only when the graph contains exactly the three unresolved high-severity toolchain advisories approved in DEC-019, their packages, resolved versions and dependency paths are unchanged, there is no other high or critical advisory, and the repository-level static H5 and environment controls pass. The vulnerabilities remain unfixed and fully reported. Any addition, removal or drift returns `REVIEW_REQUIRED / RED`; the gate never converts this decision into a general security clearance.

Production is limited to the static output of `pnpm build:h5`. `node_modules` and Vite, uni or Express servers must not be deployed, and development or preview servers must remain loopback-only. Production credentials, real data, real hospital samples and production endpoints are prohibited in CI and development. See [the security boundary](./SECURITY.md) for the manual release hard gates and re-evaluation triggers.

The current technical owner is `@Char0708`; backup and independent review remain unresolved admission items. The repository is public by owner decision, and `main` is protected by active ruleset `20241755`, which requires both `verify` and `vite-security`. See [ownership](./docs/OWNERSHIP.md), the [main branch gate](./docs/BRANCH-PROTECTION.md), the [public visibility review](./docs/PUBLIC-VISIBILITY-REVIEW.md), and the pre-DEC-019 [security compatibility investigation](./docs/SECURITY-COMPATIBILITY.md). DEC-019 supersedes that investigation's former no-risk-acceptance conclusion without changing its historical findings.
