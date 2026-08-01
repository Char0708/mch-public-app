# Open dependency compatibility gate

## Current finding

The locked uni-app H5 toolchain builds and type-checks, but `pnpm audit --prod --audit-level high` reports `GHSA-fx2h-pf6j-xcff` against Vite versions through `6.4.2`. The compatible DCloud release currently pins its Vite plugin peer to Vite 5, so a supported patched upgrade has not been demonstrated in this engineering sample.

## Required controls

- CI keeps the high-severity audit as a failing gate; the alert is not suppressed.
- Do not expose `pnpm dev:h5` or the Vite development server outside a loopback-only developer workstation.
- ENV-2 may run only locked install, boundary check, type check, production build and audit. It must not host a shared development server.
- Do not promote or deploy the generated H5 artifact while the dependency gate is red.
- Re-evaluate a patched DCloud/Vite combination through peer check, type check, H5 build and audit before changing this decision.

No risk acceptance has been signed. This finding therefore remains a technical admission blocker rather than an accepted exception.
