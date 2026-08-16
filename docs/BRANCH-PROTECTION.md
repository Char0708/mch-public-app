# Main branch gate

Read-only verification on 2026-08-02 found `main` unprotected while the repository was private. After the owner changed the repository to public, active repository ruleset [`20241755`](https://github.com/Char0708/mch-public-app/rules/20241755) was created and verified on 2026-08-03. GitHub now reports `main` as protected.

The active repository rule for `main`:

- require a pull request before merge;
- require both `verify` and `vite-security` from `.github/workflows/ci.yml`;
- require the branch to be up to date before merge;
- block force pushes and branch deletion;
- require conversation resolution;
- do not permit failed or skipped checks to satisfy the gate.

The ruleset is active, has no bypass actor, requires the branch to be current, and requires both status contexts. The SEC-001 implementation preserves the `vite-security` context name and makes that job run fail-closed contract tests before evaluating the live complete-lock-graph audit. It can pass only as `CONDITIONALLY_ACCEPTED` for the exact three unresolved risks approved in DEC-019; any new critical or high advisory, approved-risk drift or repository environment violation keeps the context failing. This task does not modify the remote ruleset. The repository currently has only one authorized owner, `@Char0708`; approval count remains zero because self-review would not create independent review, and no CODEOWNERS approval control is claimed.

Branch protection is a defense-in-depth control, not a prerequisite for software development in general. Its role here is to make the recorded PR and CI policy enforceable on the remote mainline. Equivalent governance could be implemented on another hosting platform or through an explicitly accepted manual process; GitHub product availability must not be treated as the definition of whether development is technically possible.

The first baseline commit remains the bootstrap exception because the repository started empty. It does not authorize later direct pushes to `main`.
