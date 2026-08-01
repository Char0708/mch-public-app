# Contributing

This repository is currently limited to a minimal, non-business engineering sample.

1. Create changes on a branch and keep the `main` branch releasable.
2. Run `pnpm verify:boundaries`, `pnpm type-check`, and `pnpm build:h5` before proposing a change.
3. Do not add health fields, login flows, medical rules, production adapters, real endpoints, or business pages before the corresponding DG2 slice is approved.
4. Update the lockfile deliberately and review license/security changes.
5. A green build proves only engineering compatibility; it does not close product, medical, privacy, interface, or user-research gates.
