# Sample pipelines

Six GitHub Actions workflows that put the open-source picks from the [2027 stack](https://miorfaridhal.github.io/devsecops-ai-stack-2027/) to work. Each one stands alone: copy the ones you need into `.github/workflows/` in your own repo. If you'd rather not copy files at all, you can [call the first five instead](#call-them-instead-of-copying-them). The copies in this folder don't run here; this repo's own checks are in [`.github/workflows/security.yml`](../.github/workflows/security.yml).

| File | Layer | What it checks | Runs on | You need |
|---|---|---|---|---|
| [`01-code-scan.yml`](01-code-scan.yml) | Code | Leaked secrets (TruffleHog), insecure code (Semgrep), vulnerable dependencies (OSV-Scanner), risky infrastructure config (Checkov). Stops outright on any flaw [being exploited right now](#stopping-on-flaws-being-exploited-right-now) | Every pull request and push to `main` | Nothing |
| [`02-container-build-sign.yml`](02-container-build-sign.yml) | Supply chain | Builds and pushes the image, blocks high or critical vulnerabilities, and anything being exploited right now whatever its severity (Grype), creates an SBOM (Syft), signs SLSA provenance and the SBOM without stored keys | Push to `main` and `v*` tags | A `Dockerfile`; a public repo or GitHub Enterprise Cloud for attestations |
| [`03-ai-redteam.yml`](03-ai-redteam.yml) | AI & agents | Prompt injection, jailbreaks, data leaks and excessive agency against your LLM app (promptfoo) | Pull requests, weekly, on demand | A `promptfooconfig.yaml` ([sample](../guardrails/ai-redteam/promptfooconfig.yaml)), a `TARGET_URL` variable and a `LLM_API_KEY` secret |
| [`04-dast.yml`](04-dast.yml) | Test | Baseline scan of your running staging site (OWASP ZAP) | Nightly, on demand | A `STAGING_URL` repository variable |
| [`05-repo-hardening.yml`](05-repo-hardening.yml) | Govern | Your workflow files (zizmor) and your repo's security score (OpenSSF Scorecard) | Pushes, pull requests, weekly | Nothing |
| [`06-release.yml`](06-release.yml) | Supply chain | Only people on your release list can start a release, someone else approves it, and it publishes with trusted publishing and signed provenance. No bot or CI account can release on its own | `v*` tags | A `release` environment with required reviewers, a `RELEASE_MANAGERS` variable, a tag ruleset and a PyPI (or npm) trusted publisher. Steps are at the top of the file |

Start with **01** and **05**: they need no setup and catch the most common problems.

## Call them instead of copying them

Each sample also comes as a reusable workflow in [`.github/workflows/`](../.github/workflows/). You add a short workflow to your repo that calls mine, pinned to a commit, so nothing changes under you. When I update a pin or fix something, you move to a newer commit once you've read what changed.

This is all you need for samples 01 and 05:

```yaml
name: security

on:
  pull_request:
  push:
    branches: [main]

permissions: {}

jobs:
  code-scan:
    permissions:
      contents: read
      security-events: write
    uses: miorfaridhal/devsecops-ai-stack-2027/.github/workflows/reusable-code-scan.yml@bd15561d3b06b0d8b50e1efa5a78c2f7b21d68a0 # 2026-12-24

  repo-hardening:
    permissions:
      contents: read
      security-events: write
    uses: miorfaridhal/devsecops-ai-stack-2027/.github/workflows/reusable-repo-hardening.yml@bd15561d3b06b0d8b50e1efa5a78c2f7b21d68a0 # 2026-12-24
```

| Workflow | Inputs (default) | Your calling job must give it | Secrets |
|---|---|---|---|
| [`reusable-code-scan.yml`](../.github/workflows/reusable-code-scan.yml) | `path` (`.`), `semgrep-config` (`p/default`), `upload-sarif` (`true`), `kev-gate` (`true`) | `contents: read`, `security-events: write` | None |
| [`reusable-container-build-sign.yml`](../.github/workflows/reusable-container-build-sign.yml) | `context` (`.`), `dockerfile` (the one in the context), `image` (`ghcr.io/OWNER/REPO`), `fail-on` (`high`), `kev-gate` (`true`). Gives back `image` and `digest` | `contents: read`, `packages: write`, `id-token: write`, `attestations: write` | None |
| [`reusable-ai-redteam.yml`](../.github/workflows/reusable-ai-redteam.yml) | `config` (`promptfooconfig.yaml`), `target-url` (required) | `contents: read` | `llm-api-key` |
| [`reusable-dast.yml`](../.github/workflows/reusable-dast.yml) | `target-url` (required), `fail-on-warnings` (`false`) | `contents: read` | None |
| [`reusable-repo-hardening.yml`](../.github/workflows/reusable-repo-hardening.yml) | `workflows-path` (`.github/workflows`), `scorecard` (`true`) | `contents: read`, `security-events: write` | None |

Passing inputs and a secret looks like this:

```yaml
  redteam:
    permissions:
      contents: read
    uses: miorfaridhal/devsecops-ai-stack-2027/.github/workflows/reusable-ai-redteam.yml@bd15561d3b06b0d8b50e1efa5a78c2f7b21d68a0 # 2026-12-24
    with:
      config: guardrails/promptfooconfig.yaml
      target-url: ${{ vars.TARGET_URL }}
    secrets:
      llm-api-key: ${{ secrets.LLM_API_KEY }}
```

A few things worth knowing:

- **Your permissions are the ceiling.** A reusable workflow can't use more than the calling job gives it, so give each job only what the table lists.
- **Pin the full commit SHA,** the same as for any action. Branches and tags can be moved.
- **Signed images name my workflow as the builder.** That's deliberate: your own workflow files can't change how the image was built or signed, which is what SLSA Build Level 3 asks for. Check an image with `gh attestation verify oci://ghcr.io/OWNER/REPO@sha256:DIGEST --owner OWNER --signer-repo miorfaridhal/devsecops-ai-stack-2027`. That checks both that it came from your organisation and that my workflow signed it. The [Kyverno provenance policy](../guardrails/policies/kubernetes/verify-image-provenance.yaml) expects images signed by your own workflows, so adjust it before you rely on it with the reusable version.
- **No Scorecard badge from the reusable version.** Results still go to your Security tab, but publishing to the public Scorecard site has strict rules about the workflow that runs it. Use sample 05 directly if you want the badge.
- **They're tested here.** [`reusable-selftest.yml`](../.github/workflows/reusable-selftest.yml) calls the code scan, repo hardening and DAST workflows on this repo whenever one of them changes. Build-and-sign and the red team aren't in it: one would publish an image from this repo and the other needs a live LLM app to attack.

## How they're built

- **No permissions by default.** Each job asks only for what it needs (`permissions: {}` at the top).
- **Everything pinned.** Every action is pinned to a full commit SHA, with the version in a comment, and every container image to a version plus its `sha256` digest. Tags can be moved: in March 2026 attackers force-pushed most tags of `aquasecurity/trivy-action`.
- **Runner egress watched.** Every job starts with Harden-Runner in `audit` mode. Once you know which hosts a job needs, switch to `egress-policy: block` with an allowlist.
- **No stored credentials.** Checkouts don't keep the token, and signing uses short-lived OIDC tokens.
- **Checked.** All six files pass [zizmor](https://docs.zizmor.sh) and [actionlint](https://github.com/rhysd/actionlint) with no findings. Pins were last checked in December 2026.

## Stopping on flaws being exploited right now

Severity tells you how bad a flaw could be. CISA's [Known Exploited Vulnerabilities](https://www.cisa.gov/known-exploited-vulnerabilities-catalog) list (KEV) tells you attackers are already using it. Samples 01 and 02, and their reusable versions, check every finding against that list:

- The step downloads the list from CISA, or from CISA's own [GitHub mirror](https://github.com/cisagov/kev-data) if the site doesn't answer.
- Any match fails the job, whatever its severity, with an error on the run and a table in the job summary: the CVE, the product, when it was added and whether ransomware groups use it.
- If neither copy of the list can be downloaded, the step warns and passes, so a CISA outage doesn't stop your releases.
- In the reusable versions you can turn it off with `kev-gate: false`. I wouldn't.
- If you switch Harden-Runner to `egress-policy: block`, allow `www.cisa.gov` and `raw.githubusercontent.com`.

## A release that a person approves

Sample 06 is there because of how the December 2026 pymilvus attack worked: an attacker took over the project's CI bot account and used the project's own release pipeline to publish a backdoored version. The pipeline didn't ask whether a person meant to release. This one checks that the tag came from someone on your `RELEASE_MANAGERS` list and points at a commit on `main`, then waits in a protected environment until someone else approves. The registry trusts only that environment, so there's no API token to steal. The setup steps are at the top of the file. It isn't offered as a reusable workflow, because PyPI and npm trust one specific workflow file in your own repo.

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
