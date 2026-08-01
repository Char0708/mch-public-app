# mch-public-app

Minimal non-business engineering sample for the public H5 client of the maternal and child full-cycle health product.

## Included

- uni-app Vue 3 and TypeScript official CLI baseline
- H5 build only
- Wot UI v2 compatibility probe
- Pinia registration without persisted business state
- boundary scan, type check, build, dependency audit, CI and account-level CODEOWNERS

## Explicitly excluded

There are no business pages, login flows, resident/child records, medical fields or rules, real endpoints, production credentials, hospital adapters, messages, analytics, uploads, or data samples. The single page is an engineering status shell and must not be treated as a production feature.

## Commands

```bash
pnpm install --frozen-lockfile
pnpm verify:boundaries
pnpm type-check
pnpm build:h5
```

The current technical owner is `@Char0708`; backup and independent review remain unresolved admission items. See [ownership](./docs/OWNERSHIP.md), the [main branch target gate](./docs/BRANCH-PROTECTION.md), and the open [security compatibility gate](./docs/SECURITY-COMPATIBILITY.md).
