# Public visibility review

> Status: reviewed after the repository owner changed `Char0708/mch-public-app` from private to public.  
> Review date: 2026-08-03.  
> Boundary: engineering scaffold only; no real or de-identified resident/staff data, hospital interface, credential, deployment or business implementation was introduced.

## Verified exposure surface

- GitHub Connector and GitHub CLI both report repository visibility as `public`.
- All 7 remote branch heads and 9 reachable commits were included in the history scan.
- All 16 existing GitHub Actions runs were read and pattern-scanned; Actions artifact count is zero.
- Commit author addresses are GitHub no-reply addresses for `@Char0708` and Dependabot.
- No private key, GitHub/AWS token, bearer token, credential assignment, credential-bearing database URL, private-network URL, Chinese resident ID pattern or resident/staff mobile number was found.
- One 11-digit mobile-format match in run `30709322916` was inspected with the digits masked and confirmed to be a substring created by adjacent commit SHAs, not a phone number.

The GitHub secret-scanning alerts endpoint was unavailable to the authenticated CLI at review time. That endpoint is therefore recorded as `NOT EVIDENCED`, not as a passing control. The repository has no uploaded Actions artifact and no declared license. Public visibility makes the code readable and forkable; it does not by itself grant an open-source license or constitute a release decision.

## Continuing controls

- Active ruleset [`20241755`](https://github.com/Char0708/mch-public-app/rules/20241755) protects `main` and requires `verify` plus `vite-security`.
- Draft PR [#8](https://github.com/Char0708/mch-public-app/pull/8) remains blocked while `vite-security` is red.
- Do not upload secrets, resident/staff data, production-derived samples, hospital payloads, deployment artifacts or shared-environment logs.
- Treat GitHub protection as one remote enforcement mechanism, not as a universal prerequisite for development. Any replacement must be documented and explicitly accepted with its residual risk.
- Select a repository license only through a separate owner decision; do not infer an open-source grant from public visibility.
