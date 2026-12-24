# DevSecOps for the AI era: a 2027 stack

[![security](https://github.com/miorfaridhal/devsecops-ai-stack-2027/actions/workflows/security.yml/badge.svg)](https://github.com/miorfaridhal/devsecops-ai-stack-2027/actions/workflows/security.yml) [![OpenSSF Scorecard](https://api.scorecard.dev/projects/github.com/miorfaridhal/devsecops-ai-stack-2027/badge)](https://scorecard.dev/viewer/?uri=github.com/miorfaridhal/devsecops-ai-stack-2027)

**[Live site](https://miorfaridhal.github.io/devsecops-ai-stack-2027/)** · **[Threat watch](https://miorfaridhal.github.io/devsecops-ai-stack-2027/#watch)** · **[Toolkit](https://miorfaridhal.github.io/devsecops-ai-stack-2027/toolkit.html)** · **[Self-assessment](https://miorfaridhal.github.io/devsecops-ai-stack-2027/assess.html)** · **[Compliance mapping](https://miorfaridhal.github.io/devsecops-ai-stack-2027/compliance.html)** · **[Poster](https://miorfaridhal.github.io/devsecops-ai-stack-2027/poster.html)** · **[Video](https://miorfaridhal.github.io/devsecops-ai-stack-2027/poster.html?mode=video)** · **[Sample pipelines](pipeline/)** · **[Guardrails](guardrails/)** · **[Runbooks](runbooks/)** · **[Live demo PR](https://github.com/miorfaridhal/devsecops-ai-stack-2027/pull/1)**

AI now writes, reviews and fixes a large share of our code, and attackers use it too. This repo is my proposal for a DevSecOps stack that holds up in 2027. It has seven security layers, the tools I'd pick for each, a named owner and a pass/fail check for every control, and the attacks each layer is there to stop. It's vendor-neutral, and every layer has an open-source option, so a small team can run all of it.

**See it live:** <https://miorfaridhal.github.io/devsecops-ai-stack-2027/>

## Why it matters

- **Fixing is now the bottleneck, not finding.** Most teams already find more issues than they can fix, so the stack leans on autofix and reachability to clear the backlog.
- **AI is a new kind of team member.** Coding agents change code and call other systems on their own, so they get limited access, reviews and logs, like anyone else.
- **Attackers went after the pipeline in 2026.** Self-spreading npm worms, hijacked GitHub Actions tags and malicious packages with valid signatures all hit this year.
- **2027 has hard deadlines.** The EU AI Act's high-risk rules apply from 2 December 2027 and the EU Cyber Resilience Act's main obligations from 11 December 2027.

## Where I'd start in 2027

1. **Fix faster before buying more scanners.**
2. **Treat AI like a new team member.**
3. **Know what goes into every build.**
4. **Protect the pipeline like production.**
5. **Test AI features like an attacker would.**
6. **Plan back from 11 December 2027.**

On the site, each step comes with the reason behind it and what it looks like in practice.

## What's inside

| Section | What you get |
|---|---|
| [Explorer](https://miorfaridhal.github.io/devsecops-ai-stack-2027/#explore) | A 3D tower of the seven layers with a live threat map. Open any layer to see its tools, controls and the attacks it stops |
| [Governance](https://miorfaridhal.github.io/devsecops-ai-stack-2027/#gov) | 31 controls, each with an owner, a pass/fail check, the evidence it leaves and its framework mapping |
| [Threat watch](https://miorfaridhal.github.io/devsecops-ai-stack-2027/#watch) | 16 threats seen in 2026 or expected in 2027, with 49 extra controls to answer them, and links to sources |
| [Hand-offs](https://miorfaridhal.github.io/devsecops-ai-stack-2027/#flows) | How the layers pass work to each other, and what each one checks before trusting the last |
| [Matrix](https://miorfaridhal.github.io/devsecops-ai-stack-2027/#matrix) | An enterprise pick and an open-source pick for each of 18 categories |
| [Scoring](https://miorfaridhal.github.io/devsecops-ai-stack-2027/#method) | How 64 tools were scored, plus a December 2026 review of what changed and why |
| [AI risks](https://miorfaridhal.github.io/devsecops-ai-stack-2027/#threats) | 14 AI-era risks mapped to OWASP, with the control that handles each |
| [Roadmap](https://miorfaridhal.github.io/devsecops-ai-stack-2027/#roadmap) | A 2027 plan in four quarters |
| [Toolkit](https://miorfaridhal.github.io/devsecops-ai-stack-2027/toolkit.html) | The practical side: everything in the repo you can reuse, where each piece fits from laptop to production, and the order I'd take it on in |
| [Poster](https://miorfaridhal.github.io/devsecops-ai-stack-2027/poster.html) | One-page summary; add `?mode=video` for a 27-second animated version |
| [Self-assessment](https://miorfaridhal.github.io/devsecops-ai-stack-2027/assess.html) | 31 questions, one per control in the stack. You get a score for each layer and the few things I'd fix first. Answers stay in your browser, and you can share a link to your results |
| [Compliance mapping](https://miorfaridhal.github.io/devsecops-ai-stack-2027/compliance.html) | Each control mapped to the clauses it helps with in NIST SSDF, the EU Cyber Resilience Act, ISO/IEC 27001 and ISO/IEC 42001, with owners and evidence. Filter by framework or clause, and download it as CSV, JSON or Markdown |
| [Sample pipelines](pipeline/) | Six GitHub Actions workflows built on the open-source picks: code scan, container build and sign, AI red-team, DAST, repo hardening, and a release that a person approves. The scans stop on any flaw CISA lists as being exploited right now. Every action and image is pinned. Copy just the ones you need, or call the first five as reusable workflows with one pinned line |
| [Guardrails](guardrails/) | Guardrails you can drop into your own repos: rules, permissions, a pre-action hook and an MCP allowlist for AI coding agents; pre-commit checks for developers; Kyverno and OPA policies for Kubernetes, Terraform and GitHub Actions workflows; a promptfoo red-team config for your LLM app; and runtime guardrails for it in production, with NeMo Guardrails or LLM Guard, including checks on what an agent's tools hand back |
| [Demo](demo/) | A small app that passes every check on `main`, and an [open pull request](https://github.com/miorfaridhal/devsecops-ai-stack-2027/pull/1) that adds real-world security bugs so you can watch Semgrep, OSV-Scanner, Checkov and Kyverno catch each one |
| [Runbooks](runbooks/) | What to do on the day: a compromised CI action, a malicious package, a leaked token, an AI agent incident. Who does what, the first 30 minutes, scope, recovery and the controls that stop it next time |

## The seven layers

| Layer | Its job |
|---|---|
| Govern & identity | Who owns what, and which rules apply |
| Code & AI agents | Catch flaws and leaked keys before merge |
| Supply chain | Only trusted packages and signed builds ship |
| Infra & containers | No risky config or unsigned images in prod |
| Test & DAST | Attack the running app before anyone else does |
| AI & agent security | Keep prompts, agents and models in line |
| Runtime & AI SOC | Spot attacks in production and respond fast |

## How the tools were scored

Each tool gets 1 to 5 on six criteria, weighted and scaled to 100. Finding vulnerabilities counts most (30%), then AI capability (20%), then AI and agent-era risk coverage, and integration and open standards (15% each), then openness and cost, and privacy and self-hosting (10% each). These are my own ratings from public documentation and hands-on use, not a lab benchmark. No vendor sponsored or reviewed them. Run a proof of concept on your own code before you buy anything.

## Glossary

| Term | Meaning |
|---|---|
| **DevSecOps** | Building security into every step of software delivery, instead of checking at the end |
| **SAST / DAST** | Scanning source code for flaws (static) / attacking the running app to find them (dynamic) |
| **SCA** | Software composition analysis: checking the open-source packages you depend on |
| **Reachability** | Working out whether vulnerable code is actually called, so you fix what matters first |
| **Autofix** | A tool or AI that proposes the code change for a finding as a pull request |
| **SBOM / AIBOM** | A parts list of every component in a release; an AIBOM adds models, datasets and prompts |
| **SLSA** | Supply-chain Levels for Software Artifacts: a framework for proving how and where a build was made |
| **Provenance** | A signed record of where a build came from. It shows where a build ran, not that the release was approved |
| **Sigstore / Cosign** | Open-source tools for signing and verifying builds and container images |
| **SHA pinning** | Referencing a CI action by its exact commit hash, which can't be moved, instead of a version tag, which can |
| **OIDC** | A way for CI jobs and agents to get short-lived cloud credentials instead of stored keys |
| **SPIFFE / SPIRE** | An open standard and tool for giving each workload or agent its own verifiable identity |
| **Non-human identity** | Tokens, keys and service accounts used by machines, integrations and agents |
| **MCP** | Model Context Protocol: the standard way AI agents connect to tools and data |
| **Tool poisoning / rug pull** | Hiding instructions in an MCP tool's description, or changing a tool after it was approved |
| **Prompt injection** | Text that tricks an AI model or agent into ignoring its instructions |
| **Slopsquatting** | Registering package names that AI assistants invent, so that installing them pulls in malware |
| **Package cooldown** | A rule that blocks package versions newer than a few days, which stops fresh malicious releases |
| **Red teaming** | Attacking your own system the way a real attacker would, here aimed at AI features |
| **Guardrails** | Limits on what AI can do: filters on prompts and model outputs at runtime, and permissions and checks on what coding agents may run |
| **CNAPP / ASPM** | Cloud-native application protection platform / application security posture management: one view of cloud and code risk |
| **SOC** | Security operations centre: the team and tools that detect and respond to attacks |
| **KEV / EPSS** | CISA's list of vulnerabilities known to be exploited / a score for how likely a vulnerability is to be exploited soon |
| **SSDF** | NIST's Secure Software Development Framework (SP 800-218, and 800-218A for AI) |
| **ISO/IEC 42001** | The international standard for running an AI management system |
| **EU CRA** | The EU Cyber Resilience Act: security rules for products with digital elements sold in the EU |
| **EU AI Act** | The EU law on AI systems, with extra duties for high-risk uses such as hiring or credit scoring |
| **OWASP LLM / Agentic Top 10** | OWASP's lists of the most important risks for LLM applications and for AI agents |
| **MITRE ATT&CK / ATLAS** | Public catalogues of real attacker techniques, for IT systems and for AI systems |
| **Post-quantum cryptography** | Encryption and signatures designed to resist future quantum computers |

## Under the hood

Plain HTML and JavaScript with no build step, served by GitHub Pages. The repo follows its own advice: pinned actions, a security workflow, Renovate with a 7-day cooldown, code owners and a [security policy](SECURITY.md). Every page reads [`data/stack.js`](data/stack.js), so changing a pick or a score there updates the whole site. The 3D scene uses [Three.js](https://threejs.org) r170, included under `assets/vendor/three/`.

## License

Content and code: MIT. Three.js: MIT. Fonts: Outfit and Inter under the SIL Open Font License (see `assets/fonts/`). Product names are trademarks of their owners and are used descriptively.

Disagree with a score? Open an issue with your evidence.
