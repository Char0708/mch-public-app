# Vite security compatibility gate

> Status: `RED / ADMISSION BLOCKED` as of 2026-08-02.

## Current finding

The locked uni-app H5 toolchain builds and type-checks, but `pnpm security:vite` reports `GHSA-fx2h-pf6j-xcff` against the resolved Vite `5.4.21`. The advisory fixes begin at Vite `6.4.3`, `7.3.5`, and `8.0.16`.

The admitted DCloud `3.0.0-5010520260709002` line and the newer Vue 3 channel inspected on 2026-08-02 still declare a Vite 5 peer. Experimental DCloud alpha packages that move to Vite 7 or 8 are not accepted as a production-safe replacement without a separately authorized stack migration and compatibility review. A supported patched upgrade has therefore not been demonstrated.

## Required controls

- CI exposes a dedicated required-status candidate named `vite-security`; it writes the resolved Vite version, DCloud peer declaration, blocking advisory and patched range to the Actions job summary.
- `pnpm security:vite` fails closed on any high or critical production advisory and must remain red while the Vite finding exists; the alert is not suppressed.
- Do not expose `pnpm dev:h5` or the Vite development server outside a loopback-only developer workstation.
- `vite.config.ts` explicitly binds both development and preview servers to `127.0.0.1`; command-line overrides that expose them to a network are prohibited.
- ENV-2 may run only locked install, boundary check, type check, production build and audit. It must not host a shared development server.
- Do not promote or deploy the generated H5 artifact while the dependency gate is red.
- Re-evaluate a patched DCloud/Vite combination through locked install, peer check, boundary scan, type check, H5 build and the dedicated security gate before changing this decision.

## Green conditions

The gate may change to green only when one of these paths is both authorized and evidenced:

1. DCloud publishes an admitted line that supports a patched Vite version and the complete local/CI compatibility chain passes; or
2. the project explicitly approves a DCloud/Vite stack migration, records the alpha/stability and rollback risk, and the complete local/CI compatibility chain passes.

A passing build, loopback binding, or an unsigned risk statement does not close the dependency gate.

No risk acceptance or stack-migration approval has been signed. This finding therefore remains a technical admission blocker rather than an accepted exception.
