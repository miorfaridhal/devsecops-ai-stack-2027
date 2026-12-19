# DevSecOps for the AI era: a 2027 stack

AI now writes, reviews and fixes a lot of our code. This repo is the stack I'd put in place for 2027: seven layers, the tools I'd pick for each, the controls around them, and the attacks each layer stops. It's vendor-neutral, and every layer has an open-source option.

## Where I'd start in 2027

One list for everyone, whether you approve the budget or write the pipeline.

1. **Fix faster before buying more scanners.** Most teams already find more security issues than they can fix, so the backlog itself is the risk. In practice: autofix pull requests (Semgrep, CodeQL Autofix) and reachability analysis (Endor Labs), so people fix what an attacker could actually reach.
2. **Treat AI like a new team member.** Coding agents and AI tools now change code and call other systems on their own. In practice: give them limited, short-lived access, review their pull requests like anyone else's, log what they do, and keep production credentials away from them.
3. **Know what goes into every build.** AI assistants sometimes suggest packages that don't exist, and attackers register those names. In practice: block unknown packages at the registry, sign every build, and keep a parts list (an SBOM) for each release.
4. **Protect the pipeline like production.** In March 2026 a popular scanner's GitHub Action was hijacked to steal pipeline secrets. In practice: pin every action to a full commit SHA and use short-lived OIDC tokens instead of cloud keys stored in CI.
5. **Test AI features like an attacker would.** Prompt injection and tool misuse don't show up in normal functional tests. In practice: run red-team tests (promptfoo, PyRIT) on every release and filter prompts and outputs in production.
6. **Plan back from 11 December 2027.** That is when the EU Cyber Resilience Act's main obligations apply; incident reporting already does. In practice: track four numbers every month: time to fix, share of changes reviewed, share of releases signed, and bad packages blocked.

**Live site:** <https://miorfaridhal.github.io/devsecops-ai-stack-2027/>. Drag the tower to turn it, then pick a layer to see its tools, its controls and the attacks it stops.

| File | What it is |
|---|---|
| [`index.html`](index.html) | Interactive explorer: 3D tower with a live threat map; click a layer for a detail view with every tool scored, every control, the attacks it stops and its hand-offs |
| [`poster.html`](poster.html) | The poster; add `?mode=video` for the 27-second animated version |
| [`data/stack.js`](data/stack.js) | All the data: layers, tools and scores, controls, attacks and hand-offs. Edit it and every page follows |
| [`pipeline/devsecops-ai-2027.yml`](pipeline/devsecops-ai-2027.yml) | Reference GitHub Actions pipeline using the open-source picks |

---

## 1. The stack in seven layers

From the foundation up. Each layer has one enterprise pick and one open-source pick per category.

| Layer | Category | Enterprise pick | Open-source pick |
|---|---|---|---|
| **Runtime & AI SOC** | Cloud & runtime protection | Wiz / Sysdig Secure | Falco + Tetragon + Kubescape |
| | ASPM & vulnerability management | Apiiro / ArmorCode | DefectDojo |
| | AI SOC, detection & response | Charlotte AI / Sentinel + Security Copilot | Wazuh |
| | Observability for apps & agents | Datadog | OpenTelemetry + Langfuse |
| **AI & agent security** | AI red teaming (LLM & agents) | promptfoo (enterprise) | promptfoo + PyRIT + garak |
| | AI guardrails, MCP & model security | Prisma AIRS / Lakera Guard | LLM Guard + ModelScan + MCP gateway |
| **Test & DAST** | DAST & API testing | Burp Suite DAST / StackHawk | ZAP + Nuclei |
| **Infra & containers** | IaC & policy as code | Wiz Code (with Wiz CNAPP) | Checkov + OPA / Kyverno |
| | Containers & base images | Chainguard Images | Trivy / Grype (pinned by SHA and digest) |
| **Supply chain** | SCA + reachability | Endor Labs | OSV-Scanner + Renovate |
| | Malicious packages & slopsquatting | Socket | OpenSSF Scorecard + proxy allowlist |
| | SBOM, AIBOM & provenance | Anchore Enterprise | Syft + Cosign + SLSA + Dependency-Track |
| | CI/CD pipeline hardening | StepSecurity Harden-Runner | zizmor + pinact + SHA-pinning policy |
| **Code & AI agents** | AI coding agents (governed) | GitHub Copilot or Claude Code | Org rules files + policy gates |
| | Secrets detection | GitGuardian | TruffleHog + Gitleaks |
| | SAST + AI autofix | Semgrep + CodeQL Autofix | Semgrep CE + CodeQL (public repos) |
| **Govern & identity** | AI threat modeling | IriusRisk | Threat Dragon + STRIDE GPT |
| | Identity, secrets & non-human identity | HashiCorp Vault | OpenBao + SPIFFE/SPIRE + OIDC |

Frameworks underneath: **NIST SSDF SP 800-218 + 800-218A** (GenAI), **NIST AI RMF**, **ISO/IEC 42001**, **EU Cyber Resilience Act**, **OWASP Top 10 for LLM Applications**, **OWASP Top 10 for Agentic Applications**, **MITRE ATLAS**, **SLSA**, **OpenSSF Scorecard**.

## 2. Governance for every component, and how the layers connect

Open any layer on the [live page](https://miorfaridhal.github.io/devsecops-ai-stack-2027/) to see its controls. Each of the **31 components** carries:

| Field | Example (SAST + AI autofix) |
|---|---|
| Owner | AppSec + code owners |
| Policy / gate | No new high or critical finding merges; autofix PRs need code-owner review, never auto-merge |
| Evidence | SARIF per PR, fix rate and MTTR |
| Controls | NIST SSDF PW.7.2, RV.2.2 · EU CRA Annex I Part II(3) |

The layers work as a relay. **11 hand-offs** connect them, each with a gate and an artifact the next layer trusts. A few examples: signed image + SBOM from supply chain to infra (verified at admission), red-team results gating AI releases, and runtime alerts flowing back to developers as autofix PRs. Full list on the site: [governance](https://miorfaridhal.github.io/devsecops-ai-stack-2027/#gov) and [hand-offs](https://miorfaridhal.github.io/devsecops-ai-stack-2027/#flows).

## 3. How the tools were scored

| Criterion | Weight |
|---|---|
| Vulnerability detection & coverage | 30% |
| AI capability (autofix, triage, reachability) | 20% |
| AI / agent-era risk coverage | 15% |
| Integration & open standards (SARIF, CycloneDX, OIDC) | 15% |
| Openness, cost & lock-in | 10% |
| Data privacy & self-host options | 10% |

Each candidate is scored 1 to 5 per criterion, weighted and scaled to 100. Highest scorers: **promptfoo 92, Socket 89, Semgrep 87, Endor Labs 86, GitGuardian 85, Wiz 85**. Every candidate and its six scores are on the site: open any layer, for example [AI & agent security](https://miorfaridhal.github.io/devsecops-ai-stack-2027/#layer-ai).

### December 2026 review

After the 2026 incidents in the [threat watch](#6-threat-watch-2026-and-2027) I went back over every score. The weights stay the same. Four scores moved, one category was added (now 64 tools in 18 categories), and two entries got a note without a score change.

| Tool | Criterion | Change | Why |
|---|---|---|---|
| Registry allowlist proxy (Artifactory / Nexus) | Vulnerability detection & coverage | 3 → 4 (now 66/100) | A minimum-age rule at the registry (package cooldown) stopped fresh worm versions even when they were signed. That makes the proxy a real detection control, not just a cache. |
| Syft + Cosign + SLSA attestations | AI / agent-era risk coverage | 4 → 3 (now 76/100) | In May 2026 malicious packages shipped with valid SLSA L3 provenance. Signing still matters, but on its own it no longer proves a release was authorised. |
| Lakera Guard | AI / agent-era risk coverage | 5 → 4 (now 78/100) | 2026 attacks moved to MCP tools, agent skills and memory files, which a prompt and output filter alone doesn't cover. Prisma AIRS now edges ahead as the enterprise pick. |
| SPIFFE / SPIRE + CI OIDC | AI / agent-era risk coverage | 4 → 5 (now 75/100) | Stolen tokens and over-permitted agents are among the biggest 2026–27 threats. A short-lived identity per workload and per agent answers both directly. |
| StepSecurity Harden-Runner | All six | New, 72/100 | New category. Pipelines became a main target in 2026 (trivy-action tags, Shai-Hulud token theft), so CI/CD hardening is now scored on its own. |
| zizmor + pinact + Renovate | All six | New, 72/100 | New category. Open-source checks for unpinned actions, risky triggers and broad workflow permissions. |
| GitHub org policies (SHA pinning, OIDC, rulesets) | All six | New, 61/100 | New category. Since August 2025 GitHub can require every action to be pinned to a full commit SHA, at no extra cost. |
| Trivy | Vulnerability detection & coverage | No change | No score change. Its GitHub Action, a release binary and Docker images were compromised in March 2026, so use it pinned by commit SHA and image digest, like any tool. |
| AI coding agents (all four) | AI / agent-era risk coverage | No change | No score change. All four have had prompt-injection or tampering findings in 2025–26, so the answer is the same for each: sandbox, no secrets, protected settings. |

> **Indicative expert assessment, not a lab benchmark.** No vendor sponsored or reviewed it. Run a proof of concept on your own code before buying.

## 4. Eight processes that change with AI

| Process | Before | With AI in 2027 | KPI |
|---|---|---|---|
| Threat modeling | Workshops once a year | AI drafts a model from every design doc; architect approves | % features with a threat model |
| Code review | Human-only, security skipped under pressure | AI security review on every PR; human signs off high-risk changes | % PRs security-reviewed |
| Remediation | Ticket backlog of thousands | AI autofix PRs with tests, merged by owners | Mean time to remediate |
| Triage | Alert fatigue | Reachability + AI false-positive filtering | False-positive rate |
| Dependency risk | Known CVEs only | Behaviour analysis blocks malware and hallucinated packages | Malicious packages blocked |
| SBOM & compliance | PDF evidence before audits | Signed SBOM + AIBOM per build | % releases with signed SBOM |
| Pen testing | Annual pen test | Continuous AI-assisted DAST and LLM red teaming in CI | Days since last test per app |
| Incident response | Manual SOC triage | Agentic triage, human-approved containment, CRA 24h early warning | Mean time to respond |

## 5. New risks that come with AI, and how to handle each

Updated December 2026. The risks with a 2026 reference showed up in real incidents this year.

| Risk | Reference | Control in this stack |
|---|---|---|
| Prompt injection / agent goal hijack | OWASP LLM01, ASI01 | promptfoo/PyRIT in CI, LLM Guard at runtime, least agency |
| Excessive agency & tool misuse | OWASP ASI02 | Scoped OIDC tokens, MCP allowlist, human approval for destructive actions |
| Poisoned MCP tools & rug pulls | OWASP ASI04 · new in 2026 | Approved MCP catalogue, tool fingerprints with drift alerts, every call logged |
| Agents running injected code | OWASP ASI05 · new in 2026 | Agents in a sandbox with no secrets, protected agent settings, read-only on outside input |
| Malicious skills & poisoned memory | OWASP ASI06 · new in 2026 | Internal skill catalogue, memory files under version control, shadow-agent scans |
| Hallucinated packages (slopsquatting) | Supply chain | Socket, registry proxy allowlist, block brand-new packages |
| Self-spreading package worms | Shai-Hulud, 2025–26 | 7-day package cooldown, install scripts off, rotate every secret within 24 h |
| Valid signatures on malicious builds | SLSA L3 abused, May 2026 | Verify source repo, workflow and branch, not just the signature; retire unused publish paths |
| Compromised CI actions & scanners | trivy-action, Mar 2026 | Org-wide SHA pinning, Harden-Runner egress allowlist, one OIDC token per job |
| Insecure AI-generated code | SSDF 800-218A | Same SAST/SCA gates for AI code, no bypass; autofix + review |
| Poisoned models & pickle files | OWASP LLM03/LLM04 | ModelScan, safetensors only, AIBOM, signed models |
| Secrets leaking into prompts & logs | OWASP LLM02 | Push protection, prompt redaction, short-lived credentials |
| Stolen agent & SaaS tokens | OWASP ASI03 · Klue, Jun 2026 | Machine identity inventory, one identity per agent, no long-lived personal tokens |
| Shadow AI & unmanaged agents | ISO/IEC 42001 | AI inventory, approved model catalogue, egress control |

## 6. Threat watch: 2026 and 2027

The threats that grew fastest in 2026, or are expected to grow in 2027, each with the governance I would add: an owner, a check that passes or fails, and the evidence it leaves. That is 39 controls on top of the 31 above. Forecasts for 2027 come from security vendors and analysts and are predictions, not facts. Sources, all three controls per threat and the framework references are on the [site](https://miorfaridhal.github.io/devsecops-ai-stack-2027/#watch).

| Threat | When | Layer | Controls to add (owner) | Track |
|---|---|---|---|---|
| **Self-spreading package worms** | Seen in 2026 | Supply chain | Package cooldown (Platform team); Install scripts off by default (Platform team); Rotate-everything playbook (Security operations) | Hours from a bad install to all secrets rotated |
| **Valid signatures on malicious packages** | Seen in 2026 | Supply chain | Check who built it, not just that it's signed (Release engineering); Retire unused publish paths (Release engineering); A person approves each release (Code owners) | Share of releases that pass the repo, workflow and branch check |
| **Hijacked CI actions and moving tags** | Seen in 2026 | Supply chain | Enforce SHA pinning (Platform team); Runner egress allowlist (Platform team); One short-lived token per job (Cloud platform) | Unpinned action references and static CI keys (target: zero) |
| **Poisoned MCP tools and rug pulls** | Seen in 2026 | AI & agent security | Approved MCP catalogue (AI platform owner); Tool fingerprints and drift alerts (AI platform owner); Log every tool call (Security operations) | Tools running outside the catalogue (target: zero) |
| **Prompt injection that runs code through coding agents** | Seen in 2026 | Code & AI agents | Agents run in a sandbox with no secrets (Engineering manager); Protect agent settings (Code owners); No write access on outside input (Platform team) | Agent workflows with write access on untrusted triggers (target: zero) |
| **Malicious agent skills and poisoned memory** | Seen in 2026 | AI & agent security | Internal skill catalogue (AI platform owner); Treat memory as config (AI platform owner); Find shadow agents (CISO) | Unapproved agents found each month (should trend down) |
| **Stolen SaaS tokens and machine identities** | Seen in 2026 | Govern & identity | Machine identity inventory (IAM lead); No long-lived personal tokens (IAM lead); Review every third-party integration (Vendor risk) | Tokens with no owner or no expiry (target: zero) |
| **Fake hires and deepfake interviews** | Seen in 2026 | Govern & identity | Identity checks at hiring (HR and Security); Access that grows over time (Engineering manager); No interview code on work machines (Security awareness) | Remote-control tools found on company laptops (investigate each one) |
| **Exploits before the patch** | Expected in 2027 | Runtime & AI SOC | Fix deadlines by exploitability (Head of AppSec); Virtual patch first (Security operations); Daily exploit watch (Security operations) | Hours from KEV listing to a fix or virtual patch |
| **AI-run intrusions at machine speed** | Expected in 2027 | Runtime & AI SOC | Automated containment, human sign-off (Security operations); Practise at machine speed (CISO); Identity-first detection (Security operations) | Minutes from first alert to containment |
| **Your own agents become the breach** | Expected in 2027 | AI & agent security | Every agent has its own identity (IAM lead); Permission reviews and a kill switch (AI platform owner); A person approves high-impact actions (Product owner) | Agents with admin or write-all access (target: zero) |
| **Harvest now, decrypt later** | Expected in 2027 | Govern & identity | Cryptography inventory (Security architect); Swap-ready crypto (Security architect); Quantum-safe roadmap from vendors (Procurement) | Share of long-lived data and signing keys with a migration plan |
| **Compliance deadlines in late 2027** | Expected in 2027 | Govern & identity | AI system register (Compliance lead); 24-hour reporting runbook (Security operations); Evidence collected by the pipeline (Head of AppSec) | Releases with a complete evidence pack |

## 7. Eight rules for AI in the SDLC

1. AI-generated code passes the same gates as human code. No bypass.
2. Agents get **least agency**: scoped, short-lived tokens; never production credentials.
3. Humans approve merges, deploys and anything destructive that an agent proposes.
4. MCP servers and agent tools are allowlisted, version-pinned and scanned.
5. Every CI action is pinned to a full commit SHA.
6. New or unknown packages are blocked until reviewed (slopsquatting defence).
7. Models, datasets and prompts go in the AIBOM; model files are scanned before loading.
8. Every prompt, tool call and agent action is traced (OpenTelemetry).

## 8. 2027 roadmap

| Quarter | Theme | Actions |
|---|---|---|
| Q1 | Foundations | SHA-pin actions, Harden-Runner, Scorecard; keyless OIDC; secrets push protection; AI inventory |
| Q2 | Guardrails for AI | Govern coding agents; MCP gateway; block malicious & hallucinated packages; LLM red teaming as a CI gate |
| Q3 | Autonomous remediation | AI autofix PRs; reachability SCA; AI review on every PR; ASPM |
| Q4 | Continuous compliance | Signed SBOM + AIBOM, SLSA Build L3; EU CRA readiness before **11 Dec 2027**; ISO/IEC 42001; agentic SOC |

## 9. Pages in this repo

| Page | What it shows |
|---|---|
| [`index.html`](https://miorfaridhal.github.io/devsecops-ai-stack-2027/) | Interactive explorer: live threat map, layer detail views at `#layer-<id>` (for example [`#layer-ai`](https://miorfaridhal.github.io/devsecops-ai-stack-2027/#layer-ai)) |
| [`poster.html?mode=video`](https://miorfaridhal.github.io/devsecops-ai-stack-2027/poster.html?mode=video) | The 27-second story used for the LinkedIn video: build, guardrails, a tour of every layer's components, then the threat map |
| [`poster.html`](https://miorfaridhal.github.io/devsecops-ai-stack-2027/poster.html) | The static poster |

All three read [`data/stack.js`](data/stack.js): change a pick or a score there and the pages follow. The 3D scene uses [Three.js](https://threejs.org) r170, vendored under `assets/vendor/three/` (MIT).

## License

Content and code: MIT. Three.js: MIT. Fonts: Outfit and Inter under the SIL Open Font License (see `assets/fonts/`). Product names are trademarks of their owners and are used descriptively.

Contributions welcome: open an issue to challenge a score with evidence.
