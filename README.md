# mch-public-app

Minimal non-business engineering sample for the public H5 client of the maternal and child full-cycle health product.

## Included

- uni-app Vue 3 and TypeScript official CLI baseline
- H5 build only
- Wot UI v2 compatibility probe
- Pinia registration without persisted business state
- boundary scan, type check, build, a dedicated Vite security status, CI and account-level CODEOWNERS

## Explicitly excluded

There are no business pages, login flows, resident/child records, medical fields or rules, real endpoints, production credentials, hospital adapters, messages, analytics, uploads, or data samples. The single page is an engineering status shell and must not be treated as a production feature.

## Commands

```bash
pnpm install --frozen-lockfile
pnpm verify:boundaries
pnpm type-check
pnpm build:h5
pnpm security:vite
```

`pnpm security:vite` is intentionally expected to fail while the locked dependency graph contains the open high-severity Vite advisory. A red result blocks artifact promotion; it is not a reason to suppress or downgrade the gate.

The current technical owner is `@Char0708`; backup and independent review remain unresolved admission items. The repository is public by owner decision, and `main` is protected by active ruleset `20241755`, which requires both `verify` and `vite-security`. See [ownership](./docs/OWNERSHIP.md), the [main branch gate](./docs/BRANCH-PROTECTION.md), the [public visibility review](./docs/PUBLIC-VISIBILITY-REVIEW.md), and the open [security compatibility gate](./docs/SECURITY-COMPATIBILITY.md).
