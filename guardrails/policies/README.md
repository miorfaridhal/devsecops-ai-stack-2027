# Policy as code

The infrastructure and runtime guardrails from the stack, as policies a machine enforces: risky cloud config is stopped before `terraform apply`, risky workloads are stopped before they reach the cluster, and risky CI workflows are stopped before they merge.

## Kubernetes (Kyverno 1.20)

Written in Kyverno's CEL policy types (`policies.kyverno.io/v1`). Kyverno 1.20 no longer runs the older `kyverno.io/v1` `ClusterPolicy` format that most examples online still use.

| File | What it stops | Threat it answers |
|---|---|---|
| [`require-image-digest.yaml`](kubernetes/require-image-digest.yaml) | Images not pinned by `@sha256:` digest | Hijacked or moved tags |
| [`restrict-image-registries.yaml`](kubernetes/restrict-image-registries.yaml) | Images from registries you haven't approved | Look-alike and malicious images |
| [`harden-pods.yaml`](kubernetes/harden-pods.yaml) | Root, privileged containers, privilege escalation, host access, extra Linux capabilities, writable filesystems, auto-mounted Kubernetes tokens | Container escape; stolen service account tokens |
| [`verify-image-provenance.yaml`](kubernetes/verify-image-provenance.yaml) | Images without signed SLSA provenance from your own GitHub workflows ([sample 02](../../pipeline/02-container-build-sign.yml)) | Unsigned or tampered builds |
| [`namespace-restricted.yaml`](kubernetes/namespace-restricted.yaml) | Kubernetes' built-in Pod Security "restricted" level, as namespace labels | A baseline with no extra software |

All of them start in `Audit` mode: problems show up in policy reports but nothing is blocked. Read the reports, fix or grant exceptions, then switch `validationActions` to `[Deny]`. Policies also cover Deployments, StatefulSets, DaemonSets, Jobs and CronJobs, so problems show up when you apply the workload, not only when its pods fail to start.

Before you apply them, swap `your-org` in `restrict-image-registries.yaml` and `verify-image-provenance.yaml` for your registry and GitHub organisation.

**Tests:** `kyverno test guardrails/policies/kubernetes/tests` runs 19 checks against good and bad pods and deployments. All pass on the Kyverno 1.20 CLI. The provenance policy was checked against Kyverno's schema and loads and runs in the CLI, but checking a real signed image needs a cluster that can reach your registry and Sigstore: try it in `Audit` mode first.

## Terraform (OPA / Conftest)

[`terraform/terraform.rego`](terraform/terraform.rego) checks a Terraform plan before it's applied. Written for AWS.

| Blocks | Warns |
|---|---|
| SSH or RDP open to the internet, or all traffic from it · public S3 buckets and ACLs · public or unencrypted databases · IAM policies that allow every action on every resource · ML notebooks with direct internet or root access | Resources without an `owner` tag (every control has a named owner) |

```bash
terraform plan -out=tfplan && terraform show -json tfplan > plan.json
conftest test plan.json -p guardrails/policies/terraform
```

**Tests:** `opa test guardrails/policies/terraform -v` runs 18 unit tests (risky and safe cases for every rule). All pass on OPA 1.23.

## GitHub Actions (OPA / Conftest)

[`github-actions/workflows.rego`](github-actions/workflows.rego) checks your workflow files. It answers the late-2026 attacks where pull requests from forks ran code in their targets' CI, and the risk of AI bots that read issues and comments from anyone.

| Blocks | Warns |
|---|---|
| Checking out a pull request's own code under `pull_request_target` or `workflow_run` · secrets (other than `GITHUB_TOKEN`) in workflows that issues, comments, forks or other runs can start · issue, comment, pull request or branch text pasted straight into a shell script · AI agent actions with write access on those triggers, unless the job only runs for trusted authors | Any `pull_request_target` · no top-level `permissions` block |

```bash
conftest test .github/workflows/*.yml -p guardrails/policies/github-actions
```

[`examples/risky.yml`](github-actions/examples/risky.yml) shows each problem, and [`examples/safe.yml`](github-actions/examples/safe.yml) the same jobs done safely. zizmor, which runs in [sample 05](../../pipeline/05-repo-hardening.yml), finds many of the same problems. This policy adds the AI-bot rule and lets you write your own.

Two repo settings go with it: Settings → Actions → General → "Require approval for all outside collaborators", and "Workflow permissions: read repository contents".

**Tests:** `opa test guardrails/policies/github-actions --ignore examples -v` runs 15 unit tests. All pass on OPA 1.21. Every workflow in this repo passes the policy.

## In CI

Add these steps to a workflow (they run alongside Checkov in [sample 01](../../pipeline/01-code-scan.yml), which covers the common misconfigurations; these policies add your own rules):

```yaml
- name: Check Kubernetes manifests against the policies
  run: |
    P=guardrails/policies/kubernetes
    kyverno apply $P/require-image-digest.yaml $P/restrict-image-registries.yaml $P/harden-pods.yaml --resource k8s/
- name: Check the Terraform plan
  run: conftest test plan.json -p guardrails/policies/terraform
- name: Check the workflow files
  run: conftest test .github/workflows/*.yml -p guardrails/policies/github-actions
```

The Kyverno CLI exits with an error on any failed check, even for policies in `Audit` mode, so CI catches problems before the cluster does. Install the Kyverno CLI and Conftest from their GitHub releases, pinned to a version and checked against the published checksums.
