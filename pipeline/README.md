# Sample pipelines

Five GitHub Actions workflows that put the open-source picks from the [2027 stack](https://miorfaridhal.github.io/devsecops-ai-stack-2027/) to work. Each one stands alone: copy the ones you need into `.github/workflows/` in your own repo. They don't run in this repo; its own checks are in [`.github/workflows/security.yml`](../.github/workflows/security.yml).

| File | Layer | What it checks | Runs on | You need |
|---|---|---|---|---|
| [`01-code-scan.yml`](01-code-scan.yml) | Code | Leaked secrets (TruffleHog), insecure code (Semgrep), vulnerable dependencies (OSV-Scanner), risky infrastructure config (Checkov) | Every pull request and push to `main` | Nothing |
| [`02-container-build-sign.yml`](02-container-build-sign.yml) | Supply chain | Builds and pushes the image, blocks high or critical vulnerabilities (Grype), creates an SBOM (Syft), signs SLSA provenance and the SBOM without stored keys | Push to `main` and `v*` tags | A `Dockerfile`; a public repo or GitHub Enterprise Cloud for attestations |
| [`03-ai-redteam.yml`](03-ai-redteam.yml) | AI & agents | Prompt injection, jailbreaks, data leaks and excessive agency against your LLM app (promptfoo) | Pull requests, weekly, on demand | A `promptfooconfig.yaml` ([sample](../guardrails/ai-redteam/promptfooconfig.yaml)), a `TARGET_URL` variable and a `LLM_API_KEY` secret |
| [`04-dast.yml`](04-dast.yml) | Test | Baseline scan of your running staging site (OWASP ZAP) | Nightly, on demand | A `STAGING_URL` repository variable |
| [`05-repo-hardening.yml`](05-repo-hardening.yml) | Govern | Your workflow files (zizmor) and your repo's security score (OpenSSF Scorecard) | Pushes, pull requests, weekly | Nothing |

Start with **01** and **05**: they need no setup and catch the most common problems.

## How they're built

- **No permissions by default.** Each job asks only for what it needs (`permissions: {}` at the top).
- **Everything pinned.** Every action is pinned to a full commit SHA, with the version in a comment, and every container image to a version plus its `sha256` digest. Tags can be moved: in March 2026 attackers force-pushed most tags of `aquasecurity/trivy-action`.
- **Runner egress watched.** Every job starts with Harden-Runner in `audit` mode. Once you know which hosts a job needs, switch to `egress-policy: block` with an allowlist.
- **No stored credentials.** Checkouts don't keep the token, and signing uses short-lived OIDC tokens.
- **Checked.** All five files pass [zizmor](https://docs.zizmor.sh) and [actionlint](https://github.com/rhysd/actionlint) with no findings. Pins were last checked in December 2026.

## Keeping the pins up to date

Let Renovate or Dependabot propose updates, then review them like any other change. This Renovate config keeps actions pinned to digests and waits a week before taking any new release, which is the package cooldown from the threat watch:

```json
{
  "extends": ["config:recommended", "helpers:pinGitHubActionDigests"],
  "minimumReleaseAge": "7 days"
}
```

## Settings to switch on outside the workflows

- **Pin enforcement:** Settings → Actions → General → "Require actions to be pinned to a full-length commit SHA".
- **Secret push protection:** Settings → Code security → Push protection.
- **Branch protection on `main`:** require a pull request, at least one review and these checks to pass. People approve what AI agents propose.
- **Review for CI and agent settings:** add a `CODEOWNERS` file so changes to workflows and AI agent settings need a security reviewer:

  ```text
  /.github/workflows/  @your-org/security
  /.mcp.json           @your-org/security
  /CLAUDE.md           @your-org/security
  /AGENTS.md           @your-org/security
  /.cursor/            @your-org/security
  ```

- **Install scripts off:** for npm projects, add `ignore-scripts=true` to `.npmrc` and allow-list the few packages that need install scripts.
- **Signed images only in production:** in Kubernetes, use a Kyverno or OPA Gatekeeper policy that admits only images with valid attestations from sample 02.
