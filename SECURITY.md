# Security policy

## Reporting a problem

If you find a security problem in this repo, such as a sample pipeline or guardrail that is unsafe as written, a pin that points to a compromised release, or a weakness in the site, please report it privately:

**[Report a vulnerability](https://github.com/miorfaridhal/devsecops-ai-stack-2027/security/advisories/new)** (GitHub private vulnerability reporting)

Please don't open a public issue for security problems. I aim to reply within 7 days and to fix confirmed problems in the samples within 30 days, sooner for anything being exploited.

## What's in scope

- The sample pipelines in [`pipeline/`](pipeline/) and the guardrails in [`guardrails/`](guardrails/)
- This repo's own workflows in [`.github/workflows/`](.github/workflows/)
- The static site (HTML and JavaScript) served from this repo

The tools the samples use (Semgrep, Trivy, promptfoo and others) have their own security policies. Please report problems in them to their maintainers.

## How this repo protects itself

- Every action is pinned to a full commit SHA and every image to a digest; Renovate proposes updates after a 7-day wait.
- Workflows start with no permissions, and [zizmor](https://docs.zizmor.sh) and [OpenSSF Scorecard](https://scorecard.dev) check them on every push.
- Changes to workflows, samples and guardrails need the code owner's review ([`.github/CODEOWNERS`](.github/CODEOWNERS)).
