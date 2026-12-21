# Demo: watch the pipelines catch real problems

A tiny order-lookup service (Python, Flask) with a Dockerfile and Kubernetes manifests, used to show the [sample pipelines](../pipeline/) and [policies](../guardrails/policies/) doing their job.

- **On `main`** the app is written safely, and every check passes.
- **In the open pull request "demo: introduce vulnerabilities"** the same app gets the mistakes that AI assistants and busy people really make. Each check fails on the change that caused it. The pull request stays open and is never merged.

**[See the pull request and its failing checks →](https://github.com/miorfaridhal/devsecops-ai-stack-2027/pull/1)**

| Check | Tool | What the pull request introduces | Caught by |
|---|---|---|---|
| Code | Semgrep | SQL built from user input with an f-string · a shell command built from user input · the Flask debugger switched on · unsafe YAML loading | [`.github/workflows/demo.yml`](../.github/workflows/demo.yml) job **Code (Semgrep)** |
| Dependencies | OSV-Scanner | Old versions of PyYAML, requests and Jinja2 with published vulnerabilities | job **Dependencies (OSV-Scanner)** |
| Infrastructure | Checkov | A `:latest` base image, no non-root user, no health check, a privileged container with host access | job **Infrastructure (Checkov)** |
| Kubernetes policies | Kyverno | An image from an unapproved registry with no digest, root, privilege escalation, host network and an auto-mounted API token | job **Kubernetes policies (Kyverno)** |

Each job writes a summary of what it found on the workflow run page.

## Not in the demo, on purpose

- **Leaked secrets.** Committing even a fake key to a public repo trains people to ignore secret alerts, and GitHub may block the push. [Sample 01](../pipeline/01-code-scan.yml) runs TruffleHog for this, and the [pre-commit config](../guardrails/pre-commit/) stops it before the commit.
- **Container build and signing.** [Sample 02](../pipeline/02-container-build-sign.yml) runs on `main` and release tags, not on pull requests, so it can't run on unmerged demo code.

## Safety

The pull request's code is deliberately insecure. It isn't built, deployed or merged, and it holds no real secrets. Don't copy it into a real project.
