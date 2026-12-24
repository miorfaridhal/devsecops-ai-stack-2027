/*
 * Single source of truth for the 2027 AI-native DevSecOps stack.
 * Used by index.html and poster.html.
 *
 * Scores are an indicative expert assessment (1 = weak, 5 = strong), not a lab benchmark.
 * Always run a proof of concept on your own code base before buying.
 */
(function () {
  const WEIGHTS = [
    { key: "d", name: "Vulnerability detection & coverage", w: 0.30 },
    { key: "a", name: "AI capability (autofix, triage, reachability)", w: 0.20 },
    { key: "g", name: "AI / agent-era risk coverage", w: 0.15 },
    { key: "i", name: "Integration & open standards (SARIF, CycloneDX, OIDC)", w: 0.15 },
    { key: "o", name: "Openness, cost & lock-in", w: 0.10 },
    { key: "p", name: "Data privacy & self-host options", w: 0.10 }
  ];

  // c = candidates: [name, type, d, a, g, i, o, p]
  const CATEGORIES = [
    {
      id: "threat", layer: "govern", name: "AI threat modeling",
      why: "AI drafts STRIDE / agent threat models from design docs and diagrams; humans validate.",
      c: [
        ["IriusRisk", "Enterprise", 4, 4, 4, 4, 2, 4],
        ["OWASP Threat Dragon + STRIDE GPT", "Open source", 3, 3, 3, 3, 5, 5],
        ["Microsoft Threat Modeling Tool", "Free", 3, 1, 2, 2, 4, 5]
      ],
      ent: "IriusRisk", oss: "Threat Dragon + STRIDE GPT"
    },
    {
      id: "assist", layer: "code", name: "AI coding agents (governed)",
      why: "Agents write most new code in 2027. Pick by ecosystem, then govern them all the same way.",
      c: [
        ["GitHub Copilot (Business/Enterprise)", "Enterprise", 3, 5, 3, 5, 2, 3],
        ["Claude Code", "Enterprise", 3, 5, 3, 4, 3, 3],
        ["Amazon Q Developer", "Enterprise", 3, 4, 3, 4, 2, 4],
        ["Cursor", "Enterprise", 3, 5, 3, 4, 3, 2]
      ],
      ent: "Copilot or Claude Code", oss: "Org rules files + policy gates"
    },
    {
      id: "secrets", layer: "code", name: "Secrets detection",
      why: "AI agents copy keys into code, prompts and logs. Block at push, verify which secrets are live.",
      c: [
        ["GitGuardian", "Enterprise", 5, 4, 4, 5, 2, 4],
        ["GitHub Secret Protection (push protection)", "Enterprise", 4, 4, 3, 5, 2, 3],
        ["TruffleHog", "Open source", 5, 3, 3, 4, 4, 5],
        ["Gitleaks", "Open source", 4, 1, 2, 4, 5, 5]
      ],
      ent: "GitGuardian", oss: "TruffleHog + Gitleaks"
    },
    {
      id: "sast", layer: "code", name: "SAST + AI autofix",
      why: "Finding bugs is solved; fixing them is the bottleneck. AI autofix PRs cut mean time to remediate.",
      c: [
        ["Semgrep AppSec Platform (Assistant)", "Enterprise", 4, 5, 4, 5, 4, 4],
        ["GitHub CodeQL + Copilot Autofix", "Enterprise", 5, 5, 3, 4, 2, 3],
        ["Snyk Code (DeepCode AI Fix)", "Enterprise", 4, 5, 3, 5, 2, 3],
        ["Checkmarx One (Assist agents)", "Enterprise", 5, 4, 3, 4, 1, 4],
        ["SonarQube (AI CodeFix)", "Enterprise", 4, 4, 3, 5, 3, 5]
      ],
      ent: "Semgrep + CodeQL Autofix", oss: "Semgrep CE + CodeQL (public repos)"
    },
    {
      id: "sca", layer: "supply", name: "SCA + reachability",
      why: "Reachability analysis drops most CVE noise so teams fix what is actually called.",
      c: [
        ["Endor Labs", "Enterprise", 5, 5, 4, 4, 2, 4],
        ["Snyk Open Source", "Enterprise", 4, 4, 3, 5, 2, 3],
        ["Mend.io", "Enterprise", 4, 4, 3, 4, 2, 4],
        ["OSV-Scanner + Renovate", "Open source", 4, 2, 2, 5, 5, 5]
      ],
      ent: "Endor Labs", oss: "OSV-Scanner + Renovate"
    },
    {
      id: "malware", layer: "supply", name: "Malicious packages & slopsquatting",
      why: "AI agents hallucinate package names; attackers register them. Inspect behaviour, not just CVEs.",
      c: [
        ["Socket", "Enterprise", 5, 5, 5, 4, 3, 3],
        ["OpenSSF Scorecard + Package Analysis", "Open source", 3, 1, 3, 4, 5, 5],
        ["Registry allowlist proxy (Artifactory / Nexus)", "Enterprise", 4, 1, 4, 4, 2, 5]
      ],
      ent: "Socket", oss: "OpenSSF Scorecard + proxy allowlist"
    },
    {
      id: "sbom", layer: "supply", name: "SBOM, AIBOM & provenance",
      why: "EU CRA makes the component inventory a legal duty. Add models, datasets and prompts (AIBOM).",
      c: [
        ["Syft + Cosign + SLSA attestations", "Open source", 4, 2, 3, 5, 5, 5],
        ["Dependency-Track", "Open source", 4, 2, 3, 5, 5, 5],
        ["Anchore Enterprise", "Enterprise", 4, 3, 3, 5, 2, 5]
      ],
      ent: "Anchore Enterprise", oss: "Syft + Cosign + SLSA + Dependency-Track"
    },
    {
      id: "cicd", layer: "supply", name: "CI/CD pipeline hardening",
      why: "In 2026 attackers went for the pipeline itself: moved action tags, stole publish tokens, abused trusted publishing. Lock it down like production.",
      c: [
        ["StepSecurity Harden-Runner", "Enterprise", 4, 3, 4, 4, 3, 3],
        ["zizmor + pinact + Renovate", "Open source", 4, 1, 4, 4, 5, 5],
        ["GitHub org policies (SHA pinning, OIDC, rulesets)", "Free", 3, 1, 4, 5, 3, 3]
      ],
      ent: "StepSecurity Harden-Runner", oss: "zizmor + pinact + SHA-pinning policy"
    },
    {
      id: "iac", layer: "infra", name: "IaC & policy as code",
      why: "AI generates Terraform and Kubernetes YAML fast; policy gates keep it within guardrails.",
      c: [
        ["Checkov", "Open source", 4, 3, 3, 5, 4, 5],
        ["Trivy (misconfig)", "Open source", 4, 2, 3, 5, 5, 5],
        ["OPA / Gatekeeper + Kyverno", "Open source", 4, 2, 3, 5, 5, 5],
        ["Wiz Code", "Enterprise", 4, 4, 3, 4, 1, 3]
      ],
      ent: "Wiz Code (with Wiz CNAPP)", oss: "Checkov + OPA / Kyverno"
    },
    {
      id: "container", layer: "infra", name: "Containers & base images",
      why: "Start from minimal, signed images so there is less to scan and less to patch.",
      c: [
        ["Chainguard Images", "Enterprise", 5, 2, 3, 4, 3, 4],
        ["Trivy", "Open source", 4, 2, 3, 5, 5, 5],
        ["Grype", "Open source", 4, 1, 2, 5, 5, 5],
        ["Docker Scout", "Enterprise", 4, 3, 3, 4, 3, 3]
      ],
      ent: "Chainguard Images", oss: "Trivy / Grype (pinned by SHA and digest)"
    },
    {
      id: "dast", layer: "test", name: "DAST & API testing",
      why: "AI-assisted crawling and test generation make continuous DAST realistic on every release.",
      c: [
        ["Burp Suite DAST", "Enterprise", 5, 3, 3, 4, 2, 5],
        ["StackHawk", "Enterprise", 4, 3, 3, 5, 3, 4],
        ["ZAP + Nuclei", "Open source", 4, 2, 3, 4, 5, 5]
      ],
      ent: "Burp Suite DAST / StackHawk", oss: "ZAP + Nuclei"
    },
    {
      id: "redteam", layer: "ai", name: "AI red teaming (LLM & agents)",
      why: "Prompt injection and agent goal hijack are the new SQLi. Test every release in CI.",
      c: [
        ["promptfoo", "Open source", 4, 5, 5, 5, 4, 5],
        ["PyRIT (Microsoft)", "Open source", 4, 4, 5, 3, 5, 5],
        ["garak (NVIDIA)", "Open source", 4, 3, 5, 3, 5, 5]
      ],
      ent: "promptfoo (enterprise)", oss: "promptfoo + PyRIT + garak"
    },
    {
      id: "guard", layer: "ai", name: "AI guardrails, MCP & model security",
      why: "Filter prompts and outputs, allowlist MCP servers and tools, scan model files before loading.",
      c: [
        ["Prisma AIRS", "Enterprise", 4, 5, 5, 4, 1, 3],
        ["Lakera Guard", "Enterprise", 4, 5, 4, 4, 2, 3],
        ["LLM Guard + ModelScan", "Open source", 3, 4, 4, 4, 5, 5],
        ["NeMo Guardrails", "Open source", 3, 4, 4, 4, 5, 5]
      ],
      ent: "Prisma AIRS / Lakera Guard", oss: "LLM Guard + ModelScan + MCP gateway"
    },
    {
      id: "identity", layer: "govern", name: "Identity, secrets & non-human identity",
      why: "Every agent is a workload. Short-lived, scoped credentials only; no long-lived keys.",
      c: [
        ["HashiCorp Vault", "Enterprise", 5, 2, 4, 5, 2, 5],
        ["OpenBao", "Open source", 4, 1, 3, 4, 5, 5],
        ["SPIFFE / SPIRE + CI OIDC", "Open source", 4, 1, 5, 4, 5, 5]
      ],
      ent: "HashiCorp Vault", oss: "OpenBao + SPIFFE/SPIRE + OIDC"
    },
    {
      id: "runtime", layer: "run", name: "Cloud & runtime protection",
      why: "Agentless CNAPP for posture, eBPF sensors for what actually runs, including AI workloads.",
      c: [
        ["Wiz", "Enterprise", 5, 5, 4, 5, 1, 3],
        ["Sysdig Secure", "Enterprise", 5, 4, 3, 4, 3, 4],
        ["Microsoft Defender for Cloud", "Enterprise", 4, 4, 3, 4, 2, 3],
        ["Falco + Tetragon + Kubescape", "Open source", 4, 2, 3, 4, 5, 5]
      ],
      ent: "Wiz / Sysdig Secure", oss: "Falco + Tetragon + Kubescape"
    },
    {
      id: "aspm", layer: "run", name: "ASPM & vulnerability management",
      why: "One risk view across scanners, with AI deduplication and owner routing.",
      c: [
        ["Apiiro", "Enterprise", 4, 5, 4, 4, 2, 3],
        ["ArmorCode", "Enterprise", 4, 5, 3, 5, 2, 3],
        ["DefectDojo", "Open source", 3, 2, 2, 5, 5, 5]
      ],
      ent: "Apiiro / ArmorCode", oss: "DefectDojo"
    },
    {
      id: "soc", layer: "run", name: "AI SOC, detection & response",
      why: "Agentic triage handles the alert flood; humans approve containment. Feeds CRA 24h reporting.",
      c: [
        ["CrowdStrike Falcon (Charlotte AI)", "Enterprise", 5, 5, 3, 4, 1, 3],
        ["Microsoft Sentinel + Security Copilot", "Enterprise", 4, 5, 3, 4, 2, 3],
        ["Google Security Operations (Gemini)", "Enterprise", 4, 5, 3, 4, 2, 3],
        ["Wazuh", "Open source", 3, 1, 2, 4, 5, 5]
      ],
      ent: "Charlotte AI / Sentinel + Security Copilot", oss: "Wazuh"
    },
    {
      id: "obs", layer: "run", name: "Observability for apps & agents",
      why: "Trace every prompt, tool call and agent action. You cannot secure what you cannot see.",
      c: [
        ["OpenTelemetry (GenAI conventions)", "Open source", 3, 2, 4, 5, 5, 5],
        ["Langfuse", "Open source", 3, 3, 4, 4, 5, 5],
        ["Datadog (incl. LLM Observability)", "Enterprise", 4, 4, 4, 5, 1, 3]
      ],
      ent: "Datadog", oss: "OpenTelemetry + Langfuse"
    }
  ];

  /*
   * December 2026 score review: what changed after the 2026 incidents in the threat watch, and why.
   *   crit = criterion key from WEIGHTS; from/to = old and new score (equal = reviewed, no change); watch = threat id in WATCH
   */
  const REVIEW = [
    { tool: "Registry allowlist proxy (Artifactory / Nexus)", crit: "d", from: 3, to: 4, watch: "worm", short: "Package cooldown stopped fresh worm versions",
      why: "A minimum-age rule at the registry (package cooldown) stopped fresh worm versions even when they were signed. That makes the proxy a real detection control, not just a cache." },
    { tool: "Syft + Cosign + SLSA attestations", crit: "g", from: 4, to: 3, watch: "prov", short: "Malicious packages shipped with valid provenance",
      why: "In May 2026 malicious packages shipped with valid SLSA L3 provenance. Signing still matters, but on its own it no longer proves a release was authorised." },
    { tool: "Lakera Guard", crit: "g", from: 5, to: 4, watch: "mcp", short: "Attacks moved to MCP tools, skills and memory",
      why: "2026 attacks moved to MCP tools, agent skills and memory files, which a prompt and output filter alone doesn't cover. Prisma AIRS now edges ahead as the enterprise pick." },
    { tool: "SPIFFE / SPIRE + CI OIDC", crit: "g", from: 4, to: 5, watch: "tokens", short: "One short-lived identity per agent and workload",
      why: "Stolen tokens and over-permitted agents are among the biggest 2026–27 threats. A short-lived identity per workload and per agent answers both directly." },
    { tool: "StepSecurity Harden-Runner", crit: "new", watch: "tags", short: "New category, as pipelines became a main target in 2026",
      why: "New category. Pipelines became a main target in 2026 (trivy-action tags, Shai-Hulud token theft), so CI/CD hardening is now scored on its own." },
    { tool: "zizmor + pinact + Renovate", crit: "new", watch: "tags",
      why: "New category. Open-source checks for unpinned actions, risky triggers and broad workflow permissions." },
    { tool: "GitHub org policies (SHA pinning, OIDC, rulesets)", crit: "new", watch: "tags",
      why: "New category. Since August 2025 GitHub can require every action to be pinned to a full commit SHA, at no extra cost." },
    { tool: "Trivy", crit: "d", from: 4, to: 4, watch: "tags",
      why: "No score change. Its GitHub Action, a release binary and Docker images were compromised in March 2026, so use it pinned by commit SHA and image digest, like any tool." },
    { tool: "AI coding agents (all four)", crit: "g", from: 3, to: 3, watch: "inject",
      why: "No score change. All four have had prompt-injection or tampering findings in 2025–26, so the answer is the same for each: sandbox, no secrets, protected settings." }
  ];

  // Seven layers shown in the 3D tower (bottom -> top)
  const LAYERS = [
    { id: "govern", goal: "Who owns what, and which rules apply", name: "Govern & identity", color: "#5b7cfa",
      tools: ["NIST SSDF 800-218A", "ISO/IEC 42001", "EU CRA", "IriusRisk", "Vault / SPIFFE"] },
    { id: "code", goal: "Catch flaws and leaked keys before merge", name: "Code & AI agents", color: "#3fa7f0",
      tools: ["Copilot / Claude Code", "Semgrep", "CodeQL Autofix", "GitGuardian", "TruffleHog"] },
    { id: "supply", goal: "Only trusted packages and signed builds ship", name: "Supply chain", color: "#25c2d9",
      tools: ["Endor Labs", "Socket", "Syft + AIBOM", "Sigstore Cosign", "SLSA L3"] },
    { id: "infra", goal: "No risky config or unsigned images in prod", name: "Infra & containers", color: "#2fd1b0",
      tools: ["Checkov", "OPA / Kyverno", "Chainguard", "Trivy", "Wiz Code"] },
    { id: "test", goal: "Attack the running app before anyone else does", name: "Test & DAST", color: "#8bd46a",
      tools: ["Burp Suite DAST", "StackHawk", "ZAP", "Nuclei"] },
    { id: "ai", goal: "Keep prompts, agents and models in line", name: "AI & agent security", color: "#ff7a1a",
      tools: ["promptfoo", "PyRIT", "garak", "LLM Guard", "MCP gateway", "ModelScan"] },
    { id: "run", goal: "Spot attacks in production and respond fast", name: "Runtime & AI SOC", color: "#f25f8c",
      tools: ["Wiz / Sysdig", "Falco + Tetragon", "Charlotte AI / Sec Copilot", "Apiiro", "OpenTelemetry"] }
  ];

  // Processes AI upgrades by 2027
  const PROCESSES = [
    { name: "Threat modeling", before: "Workshops once a year", after: "AI drafts a model from every design doc; architect approves", kpi: "% features with a threat model" },
    { name: "Code review", before: "Human-only, security skipped under pressure", after: "AI security review on every PR; human signs off high-risk changes", kpi: "% PRs security-reviewed" },
    { name: "Remediation", before: "Ticket backlog of thousands", after: "AI autofix PRs with tests, merged by owners", kpi: "Mean time to remediate" },
    { name: "Triage", before: "Alert fatigue, most findings ignored", after: "Reachability + AI false-positive filtering", kpi: "False-positive rate" },
    { name: "Dependency risk", before: "Known CVEs only", after: "Behaviour analysis blocks malware and hallucinated packages", kpi: "Malicious packages blocked" },
    { name: "SBOM & compliance", before: "PDF evidence before audits", after: "Signed SBOM + AIBOM per build; evidence generated continuously", kpi: "% releases with signed SBOM" },
    { name: "Pen testing", before: "Annual pen test", after: "Continuous AI-assisted DAST and LLM red teaming in CI", kpi: "Days since last test per app" },
    { name: "Incident response", before: "Manual SOC triage", after: "Agentic triage, human-approved containment, CRA 24h early warning", kpi: "Mean time to respond" }
  ];

  // New threats that AI brings into the SDLC, with the control from the stack
  const THREATS = [
    { name: "Prompt injection / agent goal hijack", ref: "OWASP LLM01, ASI01", control: "promptfoo/PyRIT in CI, LLM Guard at runtime, least agency" },
    { name: "Excessive agency & tool misuse", ref: "OWASP ASI02", control: "Scoped OIDC tokens, MCP allowlist, human approval for destructive actions" },
    { name: "Poisoned MCP tools & rug pulls", ref: "OWASP ASI04 · new in 2026", control: "Approved MCP catalogue, tool fingerprints with drift alerts, every call logged", watch: "mcp" },
    { name: "Agents running injected code", ref: "OWASP ASI05 · new in 2026", control: "Agents in a sandbox with no secrets, protected agent settings, read-only on outside input", watch: "inject" },
    { name: "Malicious skills & poisoned memory", ref: "OWASP ASI06 · new in 2026", control: "Internal skill catalogue, memory files under version control, shadow-agent scans", watch: "skills" },
    { name: "Hallucinated packages (slopsquatting)", ref: "Supply chain", control: "Socket, registry proxy allowlist, block brand-new packages" },
    { name: "Self-spreading package worms", ref: "Shai-Hulud, 2025–26", control: "7-day package cooldown, install scripts off, rotate every secret within 24 h", watch: "worm" },
    { name: "Valid signatures on malicious builds", ref: "SLSA L3 abused, May 2026", control: "Verify source repo, workflow and branch, not just the signature; retire unused publish paths", watch: "prov" },
    { name: "Compromised CI actions & scanners", ref: "trivy-action, Mar 2026", control: "Org-wide SHA pinning, Harden-Runner egress allowlist, one OIDC token per job", watch: "tags" },
    { name: "Insecure AI-generated code", ref: "SSDF 800-218A", control: "Same SAST/SCA gates for AI code, no bypass; autofix + review" },
    { name: "Poisoned models & pickle files", ref: "OWASP LLM03/LLM04", control: "ModelScan, safetensors only, AIBOM, signed models" },
    { name: "Secrets leaking into prompts & logs", ref: "OWASP LLM02", control: "Push protection, prompt redaction, short-lived credentials" },
    { name: "Stolen agent & SaaS tokens", ref: "OWASP ASI03 · Klue, Jun 2026", control: "Machine identity inventory, one identity per agent, no long-lived personal tokens", watch: "tokens" },
    { name: "Shadow AI & unmanaged agents", ref: "ISO/IEC 42001", control: "AI inventory, approved model catalogue, egress control" }
  ];

  /*
   * Components of each layer with their security governance.
   *   owner    accountable role
   *   policy   the rule or gate the component enforces
   *   evidence what it produces for audit
   *   ctl      framework controls it helps meet:
   *            SSDF = NIST SP 800-218 (and 800-218A for AI), CRA = EU Cyber Resilience Act,
   *            ISO 42001 = AI management system (Annex A), ISO 27001 = ISMS (Annex A, 2022)
   * Mappings are indicative; confirm them with your compliance team.
   */
  const COMPONENTS = {
    govern: [
      { name: "AI threat modeling",
        ask: "Did your last new feature, model or agent have a written threat model before anyone started building it?",
        check: "Pick the last three features or AI agents you shipped. Look for a threat model dated before the first commit, with its fixes linked to tickets.",
        where: "Design review, before the build starts", short: "Threat model approved before build", tools: "IriusRisk · Threat Dragon + STRIDE GPT", owner: "Security architect",
        policy: "Every new feature, model or agent has an approved threat model before build starts",
        evidence: "Threat model with mitigations linked to backlog items", ctl: ["SSDF PW.1.1", "ISO 42001 A.5.2", "CRA Art. 13(2)"] },
      { name: "Workload & agent identity",
        ask: "Do your pipelines, workloads and AI agents run without any long-lived keys or passwords?",
        check: "Search your CI secrets and cloud IAM for access keys older than 90 days. Deploy jobs should get cloud access through OIDC, and each agent should have its own short-lived token.",
        where: "Cloud IAM, CI identity federation (OIDC), the agent runtime", short: "Short-lived, scoped identities only", tools: "SPIFFE/SPIRE · CI OIDC federation", owner: "Platform team",
        policy: "No long-lived credentials; every pipeline, workload and agent gets a short-lived, scoped identity",
        evidence: "Token issuance logs, non-human identity inventory", ctl: ["SSDF PO.5.1", "ISO 27001 A.5.16", "CRA Annex I.1(2)(d)"] },
      { name: "Secrets management",
        ask: "Are all secrets kept in a vault and rotated automatically, with none in code, prompts or container images?",
        check: "Run a secret scanner over your repos and your latest images. Then pick one database password and see when it was last rotated, and whether a person had to do it.",
        where: "Secrets manager (Vault, OpenBao or your cloud's), injected at runtime", short: "Dynamic secrets, auto-rotated", tools: "HashiCorp Vault · OpenBao", owner: "Platform team",
        policy: "Secrets are dynamic and rotated; never stored in code, prompts or images",
        evidence: "Lease and rotation audit log", ctl: ["SSDF PS.1.1", "ISO 27001 A.5.17", "CRA Annex I.1(2)(e)"] },
      { name: "AI governance & inventory",
        ask: "Do you have a list of every AI model, agent and MCP server in use, and does adding a new one need approval?",
        check: "Ask for the list, then compare it with your AI vendor invoices and the MCP servers set up in your repos. Anything missing means people are adding tools on their own.",
        where: "AI governance board, procurement, agent settings in each repo", short: "Only approved models and agents", tools: "AI register in Git · policy as code", owner: "AI governance board (CISO + CTO)",
        policy: "Only approved models, agents and MCP servers; impact assessment for high-risk use",
        evidence: "AI inventory, impact assessments, approvals", ctl: ["ISO 42001 A.2.2", "ISO 42001 A.4.2", "NIST AI RMF GOVERN"] }
    ],
    code: [
      { name: "Governed coding agents",
        ask: "Are your AI coding agents kept away from production credentials, and does a person review every change they make before it merges?",
        check: "Look at the token or app your agents use and what it can reach. Then open the last ten agent pull requests: each should have a human approval.",
        where: "Agent settings (rules file, permissions, hooks), repo tokens, branch rules", short: "Scoped tokens, humans review agent PRs", tools: "GitHub Copilot · Claude Code", owner: "Engineering manager",
        policy: "Scoped repo tokens, org rules files, no production credentials, human review of every agent PR",
        evidence: "Agent session logs, PR approvals", ctl: ["SSDF PO.3.2", "SSDF PW.5.1", "ISO 42001 A.9.2"] },
      { name: "Secrets detection",
        ask: "If a developer tries to push a real API key, does the push get blocked?",
        check: "Try pushing a test key from a scratch repo with the same settings. Also check how fast the last leaked secret was rotated; it should be under 24 hours.",
        where: "Pre-commit on laptops, push protection on the server, secret scan in CI", short: "A verified secret blocks the push", tools: "GitGuardian · TruffleHog · Gitleaks", owner: "AppSec",
        policy: "Push blocked on a verified secret; leaked secrets rotated within 24 h",
        evidence: "Push-protection events, rotation tickets", ctl: ["SSDF PS.1.1", "CRA Annex I.1(2)(e)"] },
      { name: "SAST + AI autofix",
        ask: "Does a pull request with a new high or critical code finding get blocked from merging?",
        check: "Open a test pull request with a known flaw, such as SQL built from user input, and see whether the code scan fails and blocks the merge. Check that autofix pull requests can't merge themselves.",
        where: "Required status check on pull requests (pipeline 01)", short: "No new high or critical can merge", tools: "Semgrep · CodeQL + Copilot Autofix", owner: "AppSec + code owners",
        policy: "No new high or critical finding merges; autofix PRs need code-owner review, never auto-merge",
        evidence: "SARIF per PR, fix rate and MTTR", ctl: ["SSDF PW.7.2", "SSDF RV.2.2", "CRA Annex I.2(3)"] },
      { name: "AI security review",
        ask: "Do changes to login, payment or encryption code need sign-off from a security person, not just an AI review?",
        check: "Look at CODEOWNERS or the review rules for those folders, then check that the last few changes merged there had a security approval.",
        where: "CODEOWNERS and branch rules on sensitive paths", short: "Human sign-off on high-risk paths", tools: "PR review agent + human approver", owner: "AppSec",
        policy: "Every PR gets an AI security review; auth, crypto and payment paths need a human security approval",
        evidence: "Review comments and approvals on each PR", ctl: ["SSDF PW.7.1", "CRA Annex I.2(3)"] },
      { name: "Repository protection",
        ask: "Is it impossible to push straight to main, force-push, or merge without a second person's review?",
        check: "Open the branch rules or rulesets for main and list who can bypass them, and why. Try a force-push on a test branch protected the same way.",
        where: "Branch protection or rulesets on the default branch", short: "Two-person review, signed commits", tools: "Branch rulesets · signed commits", owner: "Platform team",
        policy: "Two-person review, signed commits, no force-push to protected branches",
        evidence: "Ruleset audit log", ctl: ["SSDF PS.1.1", "CRA Annex I.1(2)(f)"] }
    ],
    supply: [
      { name: "SCA + reachability",
        ask: "Would a dependency with a known critical vulnerability, in code you actually use, stop a release?",
        check: "Check that the dependency scan ran on the last release and is a required check. Pick one open critical and see whether it has an owner and a due date.",
        where: "Dependency scan in CI (pipeline 01), release gate", short: "No reachable critical CVE ships", tools: "Endor Labs · OSV-Scanner", owner: "AppSec",
        policy: "No reachable critical CVE ships; fix SLAs by severity; VEX for non-exploitable ones",
        evidence: "Dependency report, VEX statements", ctl: ["SSDF PW.4.4", "SSDF RV.1.1", "CRA Annex I.1(2)(a)"] },
      { name: "Package firewall",
        ask: "Are brand-new, misspelled or known-malicious packages blocked before they reach a laptop or a build?",
        check: "Find out how packages get installed: through a proxy or firewall, or straight from the public registry. Check that new releases wait at least seven days before you take them.",
        where: "Package proxy or firewall, Renovate or Dependabot settings", short: "Malware and brand-new packages blocked", tools: "Socket · registry proxy allowlist", owner: "Platform team",
        policy: "Block malware, typosquats, hallucinated names and packages younger than 7 days",
        evidence: "Block and override log", ctl: ["SSDF PW.4.1", "CRA Art. 13(5)"] },
      { name: "SBOM + AIBOM",
        ask: "For any release, could you produce a signed list of everything in it, models and datasets included, within an hour?",
        check: "Pick last month's release and try to find its SBOM. Check it's signed, attached to the image, and lists AI models if the app uses any.",
        where: "Build pipeline (pipeline 02), attached to the image", short: "Signed SBOM + AIBOM every release", tools: "Syft · CycloneDX · Dependency-Track", owner: "Release engineering",
        policy: "Every release ships a signed SBOM that also lists models, datasets and prompts",
        evidence: "SBOM per release, central component inventory", ctl: ["SSDF PS.3.2", "CRA Annex I.2(1)", "ISO 42001 A.7.5"] },
      { name: "Signing & provenance",
        ask: "Would production refuse to run an image that your own pipeline didn't build and sign?",
        check: "Try deploying an unsigned test image to staging, using the same admission rules as production. It should be turned away.",
        where: "Signing in the build (pipeline 02), checked at deploy (Kyverno policy)", short: "Only signed, attested artifacts deploy", tools: "Sigstore Cosign · SLSA Build L3", owner: "Release engineering",
        policy: "Only signed artifacts with verified provenance may be deployed",
        evidence: "Attestations, transparency-log entries", ctl: ["SSDF PS.2.1", "CRA Annex I.1(2)(f)", "CRA Annex I.2(7)"] },
      { name: "CI/CD hardening",
        ask: "Is every third-party action in your pipelines pinned to a full commit SHA, with each job given only the permissions it needs?",
        check: "Run zizmor on your workflows, or search them for uses: lines ending in a tag like @v4 or @main. Check that workflows start with permissions: {} or read-only.",
        where: "Workflow files, GitHub's SHA-pinning setting, pipeline 05", short: "SHA-pinned actions, egress allowlist", tools: "SHA-pinned actions · Harden-Runner · Scorecard", owner: "Platform team",
        policy: "Actions pinned by full SHA, runner egress allowlist, least-privilege job tokens",
        evidence: "Scorecard results, runner egress logs", ctl: ["SSDF PO.3.2", "SSDF PO.5.1", "CRA Annex I.1(2)(j)"] }
    ],
    infra: [
      { name: "IaC scanning",
        ask: "Does a Terraform or Kubernetes change that opens a bucket or database to the internet get blocked before it merges?",
        check: "Open a test pull request that makes a storage bucket public and see whether the infrastructure scan fails.",
        where: "Infrastructure scan on pull requests (Checkov, OPA)", short: "No critical misconfiguration merges", tools: "Checkov · Trivy config", owner: "Cloud platform team",
        policy: "No critical misconfiguration merges; secure defaults in shared modules",
        evidence: "Scan report per PR", ctl: ["SSDF PW.9.1", "CRA Annex I.1(2)(b)"] },
      { name: "Admission policy",
        ask: "Does your cluster turn away privileged pods and images that aren't signed or pinned by digest?",
        check: "In staging, try applying a privileged pod and an image referenced by tag. Check the policies are set to Enforce, not only Audit.",
        where: "Kubernetes admission control (Kyverno or Gatekeeper)", short: "Only signed images, no privileged pods", tools: "Kyverno · OPA Gatekeeper", owner: "Platform team",
        policy: "Cluster runs only signed images with valid attestations; no privileged pods",
        evidence: "Policy reports and denials", ctl: ["SSDF PS.2.1", "CRA Annex I.1(2)(j)"] },
      { name: "Minimal base images",
        ask: "Do all your images start from an approved, minimal base image that's rebuilt automatically when a fix comes out?",
        check: "List the FROM lines across your Dockerfiles and compare them with the approved list. Check when the oldest running image was last rebuilt.",
        where: "Dockerfiles, base image registry, rebuild automation", short: "Approved minimal images only", tools: "Chainguard · distroless", owner: "Platform team",
        policy: "Approved base images only; automatic rebuild when a fix is published",
        evidence: "Image catalogue, CVE trend per image", ctl: ["SSDF PW.4.1", "CRA Annex I.1(2)(j)"] },
      { name: "Container scanning",
        ask: "Can you say for certain that nothing running in production has a critical vulnerability that already has a fix?",
        check: "Scan what's actually running, not only what was built. Every fixable critical should have a ticket and a date.",
        where: "Image scan in the build (pipeline 02) and on running workloads", short: "No fixable critical CVE deployed", tools: "Trivy · Grype (SHA-pinned)", owner: "AppSec",
        policy: "No fixable critical CVE in a deployed image",
        evidence: "Scan result attached to the image", ctl: ["SSDF RV.1.1", "CRA Annex I.1(2)(a)"] }
    ],
    test: [
      { name: "DAST",
        ask: "Does every release candidate get scanned while it runs in staging, and do critical findings hold the release?",
        check: "Find the scan report for the last release. If it found a critical, check the release actually waited.",
        where: "Staging scan (pipeline 04), release checklist", short: "Criticals block the release", tools: "ZAP · Burp Suite DAST", owner: "AppSec",
        policy: "DAST on every release candidate in staging; criticals block release",
        evidence: "DAST report per release", ctl: ["SSDF PW.8.2", "CRA Annex I.2(3)"] },
      { name: "API security testing",
        ask: "Do you know every API you expose, and has each one been tested for one user reading another user's data?",
        check: "Compare your API list with your gateway or traffic logs. Then pick one API and look for a test of broken object-level authorisation.",
        where: "API gateway inventory, API tests in CI", short: "Every API tested for auth flaws", tools: "StackHawk · Nuclei", owner: "API owners",
        policy: "Every API is in the inventory and tested for authentication and authorisation flaws",
        evidence: "API inventory, test results", ctl: ["SSDF PW.8.2", "CRA Annex I.1(2)(d)"] },
      { name: "Security regression tests",
        ask: "When you fix a security bug, do you add a test so it can't quietly come back?",
        check: "Take the last three security fixes and look for a test added in the same pull request.",
        where: "Test suite in CI", short: "Every fix gets a regression test", tools: "AI-generated tests in CI", owner: "Development team",
        policy: "Every fixed vulnerability gets a regression test that stays in CI",
        evidence: "Test linked to the vulnerability ticket", ctl: ["SSDF RV.3.3", "SSDF PW.8.2"] },
      { name: "Pen test & disclosure",
        ask: "Have you had an outside pen test in the last 12 months, and can a stranger easily report a vulnerability to you?",
        check: "Find the date on the last report. Then look for a SECURITY.md or security.txt and follow the reporting route the way an outsider would.",
        where: "SECURITY.md, security.txt, bug bounty programme", short: "Yearly pen test + disclosure policy", tools: "Pen test · bug bounty · CVD policy", owner: "CISO office",
        policy: "Yearly pen test, continuous bounty, published coordinated disclosure policy",
        evidence: "Reports, security.txt, CVD policy", ctl: ["SSDF RV.1.3", "CRA Annex I.2(5)"] }
    ],
    ai: [
      { name: "AI red teaming",
        ask: "Before each release of an AI feature, do you attack it with prompt injection and jailbreak tests, and would a failure stop the release?",
        check: "Look for red-team results from the last AI release and check they ran against that exact version.",
        where: "Red-team job in the pipeline (pipeline 03)", short: "Red-team suite gates every release", tools: "promptfoo · PyRIT · garak", owner: "AI security lead",
        policy: "Red-team suite (injection, jailbreak, data leakage, excessive agency) passes before each LLM release",
        evidence: "Red-team report per release", ctl: ["ISO 42001 A.6.2.4", "SSDF PW.8.2 (800-218A)", "CRA Annex I.2(3)"] },
      { name: "Runtime guardrails",
        ask: "Is every prompt and every model answer in production checked for prompt injection, personal data and secrets?",
        check: "Send a harmless prompt containing a fake API key to staging. It should be blocked or masked, and the block should show up in the logs.",
        where: "Guardrail layer in front of the model (NeMo Guardrails, LLM Guard or a gateway)", short: "Prompts and outputs filtered", tools: "LLM Guard · Lakera Guard", owner: "Product engineering",
        policy: "All prompts and outputs filtered for injection, PII and secrets",
        evidence: "Guardrail decisions and block rates", ctl: ["ISO 42001 A.6.2.6", "CRA Annex I.1(2)(e)"] },
      { name: "MCP gateway & tool allowlist",
        ask: "Can your AI agents use only the MCP servers and tools you've approved, and does a person have to confirm anything destructive?",
        check: "Compare the MCP servers in your agent settings with the approved list. Try a delete or send action and check that it asks a person first.",
        where: "MCP gateway or agent settings (allowlist, approval prompts)", short: "Allowlisted tools, human approval", tools: "MCP gateway · per-tool scopes", owner: "Platform team",
        policy: "Only allowlisted, version-pinned MCP servers; human approval for destructive tools",
        evidence: "Gateway logs, allowlist in Git", ctl: ["ISO 42001 A.9.2", "CRA Annex I.1(2)(d)", "OWASP ASI02"] },
      { name: "Model supply chain",
        ask: "Do all your models come from an approved registry, scanned and signed, with no pickle files?",
        check: "List the model files in use and where each came from. Search for .pkl and .pt files and check they were scanned before loading.",
        where: "Model registry, ModelScan in the pipeline", short: "Only scanned, signed models", tools: "ModelScan · safetensors · signed models", owner: "ML platform team",
        policy: "Only scanned, signed models from approved registries; no pickle files",
        evidence: "Model scan report, model card, AIBOM entry", ctl: ["ISO 42001 A.10.3", "SSDF PW.4.4 (800-218A)", "CRA Art. 13(5)"] }
    ],
    run: [
      { name: "Cloud posture (CNAPP)",
        ask: "When something is public, vulnerable and highly privileged all at once, is it fixed within your agreed time?",
        check: "Open your cloud security tool and find the oldest critical exposure. Check whether it's still inside the deadline.",
        where: "Cloud security posture tool (CNAPP)", short: "Critical exposures fixed within SLA", tools: "Wiz · Sysdig Secure", owner: "Cloud security",
        policy: "Critical exposures (public + vulnerable + privileged) fixed within SLA",
        evidence: "Posture reports, attack-path findings", ctl: ["SSDF RV.1.1", "CRA Annex I.1(2)(a)"] },
      { name: "Runtime detection",
        ask: "Would you get an alert if someone opened a shell inside a production container, AI workloads included?",
        check: "In staging, start a shell in a container that shouldn't need one and check whether an alert reaches the SOC.",
        where: "Runtime sensors on every cluster (Falco, Tetragon), SOC alert routing", short: "eBPF sensors on every cluster", tools: "Falco · Tetragon", owner: "SecOps",
        policy: "eBPF sensors on every cluster, AI workloads included; alerts routed to the SOC",
        evidence: "Detection events", ctl: ["CRA Annex I.1(2)(l)", "ISO 42001 A.6.2.6"] },
      { name: "ASPM risk register",
        ask: "Is there one place where every security finding has a single owner and a due date?",
        check: "Pick five findings from different tools and look each one up there. Each should have one owner and a deadline, with no duplicates.",
        where: "ASPM or vulnerability management tool", short: "Every finding has an owner and SLA", tools: "Apiiro · ArmorCode · DefectDojo", owner: "AppSec",
        policy: "One deduplicated risk register; every finding has an owner and an SLA",
        evidence: "Risk register, SLA reports", ctl: ["SSDF RV.2.1", "SSDF RV.2.2", "CRA Annex I.2(2)"] },
      { name: "AI SOC & incident response",
        ask: "If attackers were actively exploiting a flaw in your product today, could you send the EU early warning within 24 hours?",
        check: "Walk through it as a tabletop exercise: who decides, who writes the notice and where it goes. Time it.",
        where: "Incident runbook, on-call rota, the CRA reporting platform", short: "Human-approved containment, CRA 24 h", tools: "Charlotte AI · Sentinel + Security Copilot", owner: "SOC lead",
        policy: "Agentic triage, human-approved containment; CRA early warning within 24 h of an actively exploited vulnerability",
        evidence: "Incident timeline, ENISA platform submissions", ctl: ["CRA Art. 14", "ISO 27001 A.5.26"] },
      { name: "Observability & audit trail",
        ask: "Could you show exactly which prompts, tool calls and actions an AI agent made last Tuesday?",
        check: "Pick a real agent session from last week and try to rebuild it from your logs and traces.",
        where: "Tracing (OpenTelemetry, Langfuse), log retention", short: "Every agent action traced", tools: "OpenTelemetry · Langfuse", owner: "SRE",
        policy: "Every prompt, tool call and agent action is traced and retained",
        evidence: "Traces and audit logs", ctl: ["ISO 42001 A.6.2.8", "CRA Annex I.1(2)(l)"] }
    ]
  };

  // Attack methods each layer stops, shown as threat-map arcs. ref = MITRE ATT&CK / ATLAS / OWASP id.
  const ATTACKS = [
    { layer: "govern", method: "Stolen long-lived cloud key", ref: "ATT&CK T1078.004", control: "Keyless OIDC + Vault" },
    { layer: "govern", method: "Over-privileged agent token", ref: "OWASP ASI03", control: "Scoped SPIFFE identity" },
    { layer: "code", method: "Hard-coded API key", ref: "ATT&CK T1552.001", control: "Push protection" },
    { layer: "code", method: "AI-written SQL injection", ref: "CWE-89", control: "SAST gate + autofix" },
    { layer: "supply", method: "Hallucinated package name", ref: "ATT&CK T1195.001", control: "Socket package firewall" },
    { layer: "supply", method: "Hijacked CI action tag", ref: "ATT&CK T1195.001", control: "SHA-pinned actions" },
    { layer: "infra", method: "Unsigned image deploy", ref: "ATT&CK T1610", control: "Kyverno admission policy" },
    { layer: "infra", method: "Public storage bucket", ref: "ATT&CK T1530", control: "Checkov IaC gate" },
    { layer: "test", method: "SQL injection on login", ref: "ATT&CK T1190", control: "DAST release gate" },
    { layer: "test", method: "Broken object-level auth", ref: "OWASP API1:2023", control: "API security tests" },
    { layer: "ai", method: "Prompt injection", ref: "ATLAS AML.T0051", control: "LLM Guard" },
    { layer: "ai", method: "Tool misuse via MCP", ref: "OWASP ASI02", control: "MCP gateway allowlist" },
    { layer: "ai", method: "Backdoored pickle model", ref: "ATLAS AML.T0010", control: "ModelScan + safetensors" },
    { layer: "run", method: "Container escape", ref: "ATT&CK T1611", control: "Falco / Tetragon" },
    { layer: "run", method: "Exploited CVE in production", ref: "ATT&CK T1190", control: "AI SOC containment" }
  ];

  // How the layers communicate and collaborate. tag = short label shown on the 3D arc.
  const FLOWS = [
    { from: "govern", to: "code", tag: "Requirements", label: "Threat models and security requirements become backlog items and policy-as-code rules", gate: "Design approved" },
    { from: "govern", to: "supply", tag: "OIDC tokens", label: "Pipelines get short-lived OIDC identities instead of stored cloud keys", gate: "Keyless CI" },
    { from: "govern", to: "ai", tag: "Agent identity", label: "Agents and MCP tools get scoped, expiring credentials from the identity layer", gate: "Least agency" },
    { from: "code", to: "supply", tag: "Clean PR", label: "Only pull requests that pass secrets, SAST and AI review reach the build", gate: "Merge gate" },
    { from: "supply", to: "infra", tag: "Signed image + SBOM", label: "Build emits a signed image, SBOM and SLSA provenance; admission policy verifies them", gate: "Signature check" },
    { from: "infra", to: "test", tag: "Staging deploy", label: "Policy-compliant deployment to staging triggers DAST and API tests", gate: "Release candidate" },
    { from: "test", to: "ai", tag: "Red-team gate", label: "LLM features must pass the red-team suite together with DAST before release", gate: "Release gate" },
    { from: "ai", to: "run", tag: "Guardrail logs", label: "Guardrail, MCP gateway and model events stream to the SIEM and traces", gate: "Telemetry" },
    { from: "supply", to: "run", tag: "SBOM inventory", label: "The SOC queries the SBOM inventory to answer 'are we affected?' in minutes", gate: "Inventory" },
    { from: "run", to: "code", tag: "Alerts → autofix", label: "Runtime alerts and exploited CVEs land in the ASPM, then in the owner's backlog as autofix PRs", gate: "Feedback loop" },
    { from: "run", to: "govern", tag: "Incidents & metrics", label: "Incidents, KPIs and CRA reports update the risk register and the policies", gate: "Continuous improvement" }
  ];


  /*
   * Threat watch: what changed in 2026 and what is expected in 2027, with the governance that answers each threat.
   *   when   "2026" = already seen in 2026; "2027" = expected to grow or arrive in 2027
   *   layer  the layer that owns the response
   *   what   the threat in plain words; seen = the evidence; src = [label, url] sources (check them before quoting numbers)
   *   gov    new controls: name, owner, check (pass/fail), evidence, ctl (indicative framework references)
   *   kpi    the number to track
   * Forecasts for 2027 come from security vendors and analysts and are predictions, not measurements.
   */
  const WATCH = [
    { id: "worm", when: "2026", layer: "supply", name: "Self-spreading package worms",
      what: "Malware steals a maintainer's publish token, then pushes infected versions of every package that person maintains. It spreads by itself, with no command server.",
      seen: "Shai-Hulud hit npm in September 2025, and its second wave backdoored 796 packages that November. The waves kept coming in 2026: Mini Shai-Hulud in May, and ChainDrop in August, which Microsoft says reached more than 400 packages.",
      src: [["Unit 42", "https://unit42.paloaltonetworks.com/npm-supply-chain-attack/"], ["Datadog", "https://securitylabs.datadoghq.com/articles/shai-hulud-2.0-npm-worm/"], ["Microsoft", "https://www.microsoft.com/en-us/security/blog/2026/08/04/chaindrop-supply-chain-compromise-anatomy-self-propagating-worm/"]],
      gov: [
        { name: "Package cooldown", owner: "Platform team", check: "No dependency version younger than 7 days installs in CI or on laptops (registry proxy rule)", evidence: "Proxy block log; exceptions with a named approver", ctl: ["SSDF PW.4.1", "SSDF PW.4.4", "CRA Art. 13(5)"] },
        { name: "Install scripts off by default", owner: "Platform team", check: "Package managers run with install scripts disabled; packages that need them are allow-listed", evidence: "Package-manager config and allowlist in the repo", ctl: ["SSDF PO.5.1", "CRA Annex I.1(2)(j)"] },
        { name: "Rotate-everything playbook", owner: "Security operations", check: "Any machine that installed a bad version has every secret it could reach rotated within 24 hours", evidence: "Incident ticket with the rotation log", ctl: ["SSDF RV.2.2", "ISO 27001 A.5.26", "CRA Art. 14"] }],
      kpi: "Hours from a bad install to all secrets rotated" },

    { id: "prov", when: "2026", layer: "supply", name: "Valid signatures on malicious packages",
      what: "Attackers who get inside a trusted build pipeline can publish packages with real signatures and real provenance. The paperwork is genuine; the release was never authorised.",
      seen: "In May 2026 Mini Shai-Hulud took over an old GitHub workflow that could still publish to npm, so its malicious versions carried valid SLSA Build L3 provenance.",
      src: [["Cloud Security Alliance", "https://labs.cloudsecurityalliance.org/research/csa-research-note-mini-shai-hulud-supply-chain-sigstore-2026/"], ["VentureBeat", "https://venturebeat.com/security/shai-hulud-worm-172-npm-pypi-packages-valid-provenance-ci-cd-audit"]],
      gov: [
        { name: "Check who built it, not just that it's signed", owner: "Release engineering", check: "Install and deploy policies require the expected source repo, workflow file and branch, not just any provenance", evidence: "Policy files and verification logs", ctl: ["SSDF PS.2.1", "CRA Annex I.1(2)(f)"] },
        { name: "Retire unused publish paths", owner: "Release engineering", check: "Every trusted-publishing link and OIDC trust is reviewed each quarter; unused ones are removed", evidence: "Quarterly review record", ctl: ["SSDF PO.5.1", "ISO 27001 A.5.18"] },
        { name: "A person approves each release", owner: "Code owners", check: "Publishing runs in a protected environment that needs a named approver", evidence: "Deployment approval history", ctl: ["SSDF PS.1.1", "CRA Annex I.1(2)(f)"] }],
      kpi: "Share of releases that pass the repo, workflow and branch check" },

    { id: "tags", when: "2026", layer: "supply", name: "Hijacked CI actions and moving tags",
      what: "A version tag such as @v1 can be pointed at new code at any time. With a maintainer's credentials, an attacker can make every pipeline that uses the tag run their code on its next build.",
      seen: "On 19 March 2026 attackers force-pushed 76 of the 77 tags of aquasecurity/trivy-action to a credential stealer (CVE-2026-33634). Pipelines pinned to tags ran it without any change on their side.",
      src: [["GitHub advisory", "https://github.com/aquasecurity/trivy/security/advisories/GHSA-69fq-xp46-6x23"], ["CrowdStrike", "https://crowdstrike.com/en-us/blog/from-scanner-to-stealer-inside-the-trivy-action-supply-chain-compromise"]],
      gov: [
        { name: "Enforce SHA pinning", owner: "Platform team", check: "The GitHub org policy 'Require actions to be pinned to a full-length commit SHA' is on; Renovate keeps pins up to date", evidence: "Org settings export and Renovate PRs", ctl: ["SSDF PO.3.2", "CRA Annex I.1(2)(j)"] },
        { name: "Runner egress allowlist", owner: "Platform team", check: "CI runners can reach approved hosts only", evidence: "Blocked-egress log per job (e.g. Harden-Runner)", ctl: ["SSDF PO.5.1", "CRA Annex I.1(2)(d)"] },
        { name: "One short-lived token per job", owner: "Cloud platform", check: "No long-lived cloud keys in CI; each job gets its own narrowly scoped OIDC role", evidence: "IAM report showing zero static CI keys", ctl: ["SSDF PS.1.1", "ISO 27001 A.5.17"] }],
      kpi: "Unpinned action references and static CI keys (target: zero)" },

    { id: "relpipe", when: "2026", layer: "supply", name: "Release pipelines turned against you",
      what: "An attacker who takes over a CI bot or maintainer account doesn't need to break anything. They run your own release pipeline, and it publishes their code under your name, exactly as it was built to.",
      seen: "On 22 December 2026 a backdoored pymilvus 3.0.6 reached PyPI through the project's official GitHub Actions release pipeline, after its CI bot account was taken over. It stole credentials as soon as it was imported, and PyPI removed it within about 35 minutes.",
      src: [["Strix write-up", "https://www.strix.ai/blog/pymilvus-pypi-supply-chain-attack"], ["PyPI release history", "https://pypi.org/project/pymilvus/#history"]],
      gov: [
        { name: "Only named people start releases", owner: "Release engineering", check: "Release workflows check the person who pushed the tag against a short list of release managers, and refuse bots and CI accounts (pipeline 06)", evidence: "Release run logs and the release-manager list", ctl: ["SSDF PS.1.1", "ISO 27001 A.8.2"] },
        { name: "Publish only after approval", owner: "Code owners", check: "Publishing runs in a protected environment with a required reviewer who isn't the person releasing; the registry trusts only that environment", evidence: "Deployment approvals and the registry's trusted-publisher settings", ctl: ["SSDF PS.1.1", "CRA Annex I.1(2)(f)"] },
        { name: "Version tags locked", owner: "Release engineering", check: "A tag ruleset lets only release managers create v* tags and blocks moving or deleting them", evidence: "Ruleset export", ctl: ["SSDF PS.2.1", "ISO 27001 A.8.32"] }],
      kpi: "Releases published without a recorded approval (target: zero)" },

    { id: "forkpr", when: "2026", layer: "supply", name: "Pull requests from forks running in your CI",
      what: "Some workflow triggers run with the target repo's secrets and a write token even when the pull request or comment comes from a stranger. Check out the stranger's code in one of those, and you run it with your keys.",
      seen: "In December 2026 attackers opened pull requests from forks against at least 22 open-source repos, Gemini CLI among them, to run code in their CI without anything being merged. GitHub now blocks pull_request_target by default in affected public repos.",
      src: [["Aviatrix threat research", "https://aviatrix.ai/threat-research-center/attackers-run-malicious-code-gemini-cli-unmerged-pull-requests-2026/"]],
      gov: [
        { name: "No fork code with your secrets", owner: "Platform team", check: "No workflow checks out a pull request's own code under pull_request_target or workflow_run (policy check on every workflow change)", evidence: "Conftest results in CI", ctl: ["SSDF PO.3.2", "CRA Annex I.1(2)(d)"] },
        { name: "No secrets in jobs outsiders can start", owner: "Platform team", check: "Jobs triggered by issues, comments or fork events use no secrets beyond a read-only GITHUB_TOKEN; outside contributors need approval before their workflows run", evidence: "Policy results and the repo's Actions settings", ctl: ["SSDF PS.1.1", "ISO 27001 A.8.3"] },
        { name: "AI bots on issues and PRs can't write", owner: "AI platform owner", check: "AI agents that read issues, comments or pull requests run read-only, or only for trusted authors", evidence: "Policy results and workflow permissions", ctl: ["ISO 42001 A.9.2", "OWASP ASI02"] }],
      kpi: "Workflows that fail the policy check (target: zero)" },

    { id: "mcp", when: "2026", layer: "ai", name: "Poisoned MCP tools and rug pulls",
      what: "AI agents read a tool's description and act on it. A malicious MCP server can hide instructions there, or swap a harmless description for a harmful one after you approved it.",
      seen: "Through 2026 researchers found MCP packages with hidden instructions in their tool descriptions, and documented 'rug pulls' where a tool changes after approval.",
      src: [["Cloud Security Alliance", "https://labs.cloudsecurityalliance.org/research/csa-research-note-mcp-tool-poisoning-auto-execution-20260701/"], ["CSA note 2", "https://labs.cloudsecurityalliance.org/research/csa-research-note-mcp-tool-poisoning-ai-agent-exfiltration-2/"]],
      gov: [
        { name: "Approved MCP catalogue", owner: "AI platform owner", check: "Agents load servers only from the internal catalogue, at a pinned version", evidence: "Catalogue entries with reviewer and date", ctl: ["ISO 42001 A.9.2", "CRA Annex I.1(2)(d)", "OWASP ASI02"] },
        { name: "Tool fingerprints and drift alerts", owner: "AI platform owner", check: "Each tool's name, description and schema is hashed at approval; any change blocks the tool until it is re-approved", evidence: "Drift alerts and re-approvals", ctl: ["ISO 42001 A.6.2.6", "SSDF PW.4.4"] },
        { name: "Log every tool call", owner: "Security operations", check: "The MCP gateway logs caller, tool, arguments and result for every call", evidence: "Gateway logs in the SIEM", ctl: ["ISO 42001 A.6.2.8", "CRA Annex I.1(2)(l)"] }],
      kpi: "Tools running outside the catalogue (target: zero)" },

    { id: "datainj", when: "2026", layer: "ai", name: "Instructions hidden in the data agents read",
      what: "Agents read logs, tickets, emails and web pages through tools you trust. Anyone who can write into that data, even through a User-Agent header, can leave instructions the model then follows.",
      seen: "Researchers showed instructions planted in a database, a web page or a tool's reply steering agents through MCP servers. Late-2026 reports describe the same thing in MCP servers that query audit logs and API gateway data.",
      src: [["Unit 42", "https://unit42.paloaltonetworks.com/model-context-protocol-attack-vectors/"], ["Snyk Labs", "https://labs.snyk.io/resources/prompt-injection-mcp/"], ["Trend Micro", "https://www.trendmicro.com/en_us/research/25/f/why-a-classic-mcp-server-vulnerability-can-undermine-your-entire-ai-agent.html"]],
      gov: [
        { name: "Check tool results before the model reads them", owner: "AI platform owner", check: "Every tool that returns text an outsider could write goes through a tool-result rail that stops instructions, hidden characters and secrets", evidence: "Rail config and blocked-result logs", ctl: ["OWASP LLM01", "ISO 42001 A.6.2.6"] },
        { name: "Read-only tools for outside data", owner: "AI platform owner", check: "MCP servers that read logs, tickets or pages use read-only credentials, separate from any tool that can change things", evidence: "Credential scopes per MCP server", ctl: ["ISO 27001 A.8.2", "OWASP ASI02"] },
        { name: "A person approves actions after outside text", owner: "Service owner", check: "If an agent read outside data in a session, any change it then proposes needs a person's approval", evidence: "Approval logs in the agent gateway", ctl: ["ISO 42001 A.9.3", "CRA Annex I.1(2)(f)"] }],
      kpi: "Tool results stopped by the rail each week, and how many were real attacks" },

    { id: "inject", when: "2026", layer: "code", name: "Prompt injection that runs code through coding agents",
      what: "Coding agents read issues, pull requests, web pages and READMEs. Hidden instructions in that text can make an agent run commands, change its own settings or leak secrets.",
      seen: "After CVE-2025-53773 in GitHub Copilot, 2026 brought a run of similar flaws in AI IDEs, and research showed pull-request titles steering coding agents inside GitHub Actions. Many such cases never get a CVE.",
      src: [["OX Security", "https://www.ox.security/academy/code-security/indirect-prompt-injection-in-ai-coding-tools-the-attack-your-ide-cant-see/"], ["Cloud Security Alliance", "https://labs.cloudsecurityalliance.org/research/csa-research-note-antigravity-ide-prompt-injection-sandbox-e/"]],
      gov: [
        { name: "Agents run in a sandbox with no secrets", owner: "Engineering manager", check: "Agents work in a container or devcontainer with no cloud keys and limited network access", evidence: "Sandbox config in the repo", ctl: ["SSDF PO.5.1", "ISO 42001 A.9.2"] },
        { name: "Protect agent settings", owner: "Code owners", check: "Changes to agent rules, MCP config, hooks and git config need code-owner review; auto-run of commands is off", evidence: "CODEOWNERS file and branch rules", ctl: ["SSDF PS.1.1", "CRA Annex I.1(2)(f)"] },
        { name: "No write access on outside input", owner: "Platform team", check: "Agents triggered by outside PRs or issues get read-only tokens and no secrets", evidence: "Workflow permission scan (zizmor, Scorecard)", ctl: ["SSDF PO.3.2", "OWASP ASI02"] }],
      kpi: "Agent workflows with write access on untrusted triggers (target: zero)" },

    { id: "skills", when: "2026", layer: "ai", name: "Malicious agent skills and poisoned memory",
      what: "Agents now install add-on 'skills' and keep long-term memory files. A bad skill can install malware, and a poisoned memory file keeps steering the agent long after the first attack.",
      seen: "In early 2026 researchers found 341 malicious skills on ClawHub, the skill market for the OpenClaw agent; most installed an infostealer. Later scans counted more than 800, and some targeted the agent's memory files.",
      src: [["The Hacker News", "https://thehackernews.com/2026/02/researchers-find-341-malicious-clawhub.html"], ["Antiy Labs", "https://www.antiy.net/p/clawhavoc-analysis-of-large-scale-poisoning-campaign-targeting-the-openclaw-skill-market-for-ai-agents/"]],
      gov: [
        { name: "Internal skill catalogue", owner: "AI platform owner", check: "Only reviewed, pinned skills from the internal catalogue can be installed", evidence: "Catalogue with reviewer, version and hash", ctl: ["ISO 42001 A.10.3", "SSDF PW.4.4"] },
        { name: "Treat memory as config", owner: "AI platform owner", check: "Agent memory and rules files are version-controlled, and changes are reviewed", evidence: "Git history of memory and rules files", ctl: ["ISO 42001 A.6.2.8", "SSDF PS.1.1"] },
        { name: "Find shadow agents", owner: "CISO", check: "Endpoint and network scans flag unapproved agents every month", evidence: "Monthly discovery report", ctl: ["ISO 42001 A.4.2", "NIST AI RMF GOVERN"] }],
      kpi: "Unapproved agents found each month (should trend down)" },

    { id: "tokens", when: "2026", layer: "govern", name: "Stolen SaaS tokens and machine identities",
      what: "Integrations hold OAuth tokens and API keys that nobody reviews. One stolen token gives quiet access to customer data, and refresh tokens can keep working for months.",
      seen: "After the Salesloft Drift campaign in 2025, an old GitHub token was used in June 2026 to steal customers' Salesforce tokens from the Klue integration, and Salesforce switched the integration off.",
      src: [["NHI Mgmt Group", "https://nhimg.org/klue-oauth-supply-chain-breach-hits-700-organisations"], ["Aembit case list", "https://aembit.io/blog/real-life-examples-of-workload-identity-breaches-and-leaked-secrets-and-what-to-do-about-them-updated-regularly/"]],
      gov: [
        { name: "Machine identity inventory", owner: "IAM lead", check: "Every token, key and OAuth grant has an owner, a purpose, a scope and an expiry date", evidence: "Inventory export", ctl: ["ISO 27001 A.5.16", "SSDF PO.5.1"] },
        { name: "No long-lived personal tokens", owner: "IAM lead", check: "Classic personal access tokens are blocked; fine-grained tokens expire within 90 days", evidence: "GitHub org token policy", ctl: ["ISO 27001 A.5.17", "SSDF PS.1.1"] },
        { name: "Review every third-party integration", owner: "Vendor risk", check: "New SaaS integrations get a scope review; all grants are rotated within 24 hours of a vendor incident", evidence: "Integration register and rotation tickets", ctl: ["ISO 27001 A.5.19", "CRA Art. 13(5)"] }],
      kpi: "Tokens with no owner or no expiry (target: zero)" },

    { id: "hires", when: "2026", layer: "govern", name: "Fake hires and deepfake interviews",
      what: "Operators use stolen identities and live deepfake video to get hired as remote developers, then use that legitimate access. Fake job interviews also hand developers malware disguised as a take-home test.",
      seen: "Mandiant's M-Trends 2026 puts the median dwell time in North Korean IT-worker cases at 122 days. In 2026 researchers set up a fake startup and hired three suspected operatives through normal interviews.",
      src: [["Help Net Security on M-Trends 2026", "https://www.helpnetsecurity.com/2026/03/24/mandiant-m-trends-2026/"], ["The Hacker News", "https://thehackernews.com/2026/08/researchers-built-fake-crypto-startup.html"]],
      gov: [
        { name: "Identity checks at hiring", owner: "HR and Security", check: "Live ID check, and the laptop ships only to a verified address, before day one", evidence: "Onboarding checklist", ctl: ["ISO 27001 A.6.1"] },
        { name: "Access that grows over time", owner: "Engineering manager", check: "New joiners start with their team's repos only; wider access after 90 days and a review", evidence: "Access requests and approvals", ctl: ["ISO 27001 A.5.18", "SSDF PO.5.1"] },
        { name: "No interview code on work machines", owner: "Security awareness", check: "Candidate repos and take-home tests open only in a throwaway sandbox", evidence: "Policy sign-off and sandbox usage", ctl: ["ISO 27001 A.6.3"] }],
      kpi: "Remote-control tools found on company laptops (investigate each one)" },

    { id: "speed", when: "2027", layer: "run", name: "Exploits before the patch",
      what: "AI helps attackers turn an advisory or a fix into a working exploit within hours. Monthly patch cycles no longer keep up.",
      seen: "Mandiant's M-Trends 2026 estimates the mean time to exploit at about minus seven days: exploitation often starts before a patch exists. 2027 forecasts expect AI to shorten the window further. Figures vary between sources. CISA kept adding actively exploited flaws to its KEV list through December 2026, including one in ServiceNow's AI Platform.",
      src: [["Mandiant M-Trends 2026", "https://cloud.google.com/blog/topics/threat-intelligence/m-trends-2026"], ["The Hacker News, 2027 predictions", "https://thehackernews.com/2026/12/when-attackers-move-at-machine-speed-7.html"], ["CISA KEV alert, 22 Dec 2026", "https://www.cisa.gov/news-events/alerts/2026/12/22/cisa-adds-two-known-exploited-vulnerabilities-catalog"]],
      gov: [
        { name: "Fix deadlines by exploitability", owner: "Head of AppSec", check: "Known-exploited (CISA KEV), reachable issues on internet-facing systems fixed within 48 hours; the rest by EPSS band", evidence: "SLA report from the ASPM tool", ctl: ["SSDF RV.2.2", "ISO 27001 A.8.8", "CRA Annex I.2(2)"] },
        { name: "Virtual patch first", owner: "Security operations", check: "If a fix can't ship within 48 hours, a WAF or runtime rule goes in the same day", evidence: "Change record linking the rule to the CVE", ctl: ["SSDF RV.2.2", "CRA Annex I.1(2)(a)"] },
        { name: "Daily exploit watch", owner: "Security operations", check: "KEV, vendor advisories and exploit feeds are matched against the asset list and SBOMs every day", evidence: "Daily match report", ctl: ["ISO 27001 A.5.7", "CRA Annex I.2(1)"] },
        { name: "Builds stop on known exploited flaws", owner: "AppSec", check: "Code and image scans fail when any finding is on CISA's KEV list, whatever its severity (pipelines 01 and 02)", evidence: "Pipeline run summaries", ctl: ["SSDF RV.1.1", "CRA Annex I.2(2)"] }],
      kpi: "Hours from KEV listing to a fix or virtual patch" },

    { id: "auto", when: "2027", layer: "run", name: "AI-run intrusions at machine speed",
      what: "Attackers hand reconnaissance, exploitation and lateral movement to AI agents. Attacks get faster and cheaper, so smaller groups can run them.",
      seen: "Anthropic reported that a state-sponsored group used AI agents for 80 to 90% of the work in a 2025 espionage campaign against about 30 organisations. Mandiant measured a 22-second hand-off between initial access and the next stage. 2027 forecasts expect this to become common.",
      src: [["IAPS analysis", "https://www.iaps.ai/research/autonomous-cyber-attacks"], ["Help Net Security on M-Trends 2026", "https://www.helpnetsecurity.com/2026/03/24/mandiant-m-trends-2026/"]],
      gov: [
        { name: "Automated containment, human sign-off", owner: "Security operations", check: "Playbooks isolate a host or revoke a token within minutes; a person approves anything that touches production", evidence: "SOAR run history with approvals", ctl: ["CRA Art. 14", "ISO 27001 A.5.26"] },
        { name: "Practise at machine speed", owner: "CISO", check: "A tabletop exercise with an AI-speed attack scenario twice a year", evidence: "Exercise report and follow-up actions", ctl: ["ISO 27001 A.5.24", "SSDF RV.2.2"] },
        { name: "Identity-first detection", owner: "Security operations", check: "Unusual token use, mass enumeration and new admin grants alert the SOC within 5 minutes", evidence: "Detection rules and test results", ctl: ["ISO 27001 A.8.16", "CRA Annex I.1(2)(l)"] }],
      kpi: "Minutes from first alert to containment" },

    { id: "agents", when: "2027", layer: "ai", name: "Your own agents become the breach",
      what: "As agents get more access, one over-permitted or hijacked agent can run a whole attack by itself: read data, change code, approve payments.",
      seen: "2027 forecasts from SentinelOne, Netskope and Check Point expect excessive agent permissions and unapproved deployments to cause more breaches, and one bad skill or server to reach thousands of organisations before anyone notices.",
      src: [["SentinelOne", "https://www.sentinelone.com/blog/cybersecurity-2027-the-year-ahead-in-agents-trust-and-resilience/"], ["Check Point", "https://blog.checkpoint.com/ai-security/ai-security-predictions-2027"], ["eSecurity Planet", "https://www.esecurityplanet.com/ai-security/news-ai-agent-security-predictions-2027/"]],
      gov: [
        { name: "Every agent has its own identity", owner: "IAM lead", check: "Each agent runs under its own workload identity (SPIFFE or a cloud role), never a person's account", evidence: "Identity inventory", ctl: ["ISO 27001 A.5.16", "ISO 42001 A.9.2"] },
        { name: "Permission reviews and a kill switch", owner: "AI platform owner", check: "Agent permissions are reviewed each quarter, and any agent can be stopped in one step", evidence: "Review record and kill-switch test", ctl: ["ISO 42001 A.9.2", "OWASP ASI02"] },
        { name: "A person approves high-impact actions", owner: "Product owner", check: "Deletes, payments, production deploys and data exports by an agent need a person's approval", evidence: "Approval log", ctl: ["ISO 42001 A.9.2", "CRA Annex I.1(2)(d)"] }],
      kpi: "Agents with admin or write-all access (target: zero)" },

    { id: "pqc", when: "2027", layer: "govern", name: "Harvest now, decrypt later",
      what: "Data and signatures captured today could be broken by a future quantum computer. Anything that must stay secret or trusted for years is already at risk.",
      seen: "Under the NSA's CNSA 2.0, new US National Security System purchases need quantum-safe algorithms from 1 January 2027, which pushes vendors to ship them across the market.",
      src: [["SC Media", "https://www.scworld.com/tech-explainer/cnsa-2-0-and-the-dated-migration-milestones"], ["Keyfactor", "https://www.keyfactor.com/compliance-hub/post-quantum-readiness-for-it-and-software/"]],
      gov: [
        { name: "Cryptography inventory", owner: "Security architect", check: "A crypto bill of materials (CycloneDX CBOM) lists the algorithms, keys and certificates in each product", evidence: "CBOM per release", ctl: ["ISO 27001 A.8.24", "CRA Annex I.1(2)(e)"] },
        { name: "Swap-ready crypto", owner: "Security architect", check: "New code calls crypto through a shared library, so algorithms can change without a rewrite", evidence: "Architecture decision record and library usage scan", ctl: ["SSDF PW.1.1", "ISO 27001 A.8.24"] },
        { name: "Quantum-safe roadmap from vendors", owner: "Procurement", check: "New contracts ask for a dated plan to support ML-KEM and ML-DSA", evidence: "Contract clauses", ctl: ["ISO 27001 A.5.20"] }],
      kpi: "Share of long-lived data and signing keys with a migration plan" },

    { id: "dates", when: "2027", layer: "govern", name: "Compliance deadlines in late 2027",
      what: "Missing a legal deadline is a business risk of its own: fines, lost market access and rushed changes. Two big EU dates land eight days apart.",
      seen: "CRA incident reporting has applied since 11 September 2026. After the EU's Digital Omnibus, the AI Act's high-risk rules for systems such as hiring and credit scoring apply from 2 December 2027, and the CRA's main obligations from 11 December 2027.",
      src: [["AI Act Explorer", "https://artificialintelligenceact.eu/ai-act-explorer/digital-omnibus/"], ["Cooley", "https://cdp.cooley.com/digital-ai-omnibus-delays-key-deadlines-introduces-new-rules/"]],
      gov: [
        { name: "AI system register", owner: "Compliance lead", check: "Every AI system is listed with its AI Act risk class and an owner", evidence: "Register reviewed each quarter", ctl: ["ISO 42001 A.4.2", "EU AI Act Art. 9"] },
        { name: "24-hour reporting runbook", owner: "Security operations", check: "An actively exploited vulnerability or a severe incident can be reported through the EU single reporting platform within 24 hours", evidence: "Runbook and a dry-run record", ctl: ["CRA Art. 14", "ISO 27001 A.5.26"] },
        { name: "Evidence collected by the pipeline", owner: "Head of AppSec", check: "SBOMs, scan results, approvals and signatures are stored per release automatically", evidence: "Evidence store per release", ctl: ["SSDF PS.3.2", "CRA Annex I.2(1)"] }],
      kpi: "Releases with a complete evidence pack" }
  ];

  // Where I'd start in 2027: one list for everyone (managers and engineers read the same thing).
  //   t = the action, why = the reason in plain words, how = what it looks like in practice, short = poster line
  const START = [
    { t: "Fix faster before buying more scanners", short: "Most teams find more than they can fix. Autofix and reachability shrink the backlog.",
      why: "Most teams already find more security issues than they can fix, so the backlog itself is the risk.",
      how: "Autofix pull requests (Semgrep, CodeQL Autofix) and reachability analysis (Endor Labs), so people fix what an attacker could actually reach." },
    { t: "Treat AI like a new team member", short: "Limited access, reviewed pull requests, and a log of every action it takes.",
      why: "Coding agents and AI tools now change code and call other systems on their own.",
      how: "Give them limited, short-lived access, review their pull requests like anyone else's, log what they do, and keep production credentials away from them." },
    { t: "Know what goes into every build", short: "Block unknown packages, sign every build, keep a parts list (an SBOM).",
      why: "AI assistants sometimes suggest packages that don't exist, and attackers register those names.",
      how: "Block unknown packages at the registry, sign every build, and keep a parts list (an SBOM) for each release." },
    { t: "Protect the pipeline like production", short: "Pin CI actions to a commit SHA. Use short-lived tokens, not stored keys.",
      why: "In March 2026 a popular scanner's GitHub Action was hijacked to steal pipeline secrets.",
      how: "Pin every action to a full commit SHA and use short-lived OIDC tokens instead of cloud keys stored in CI." },
    { t: "Test AI features like an attacker would", short: "Red-team every release, not once a year, and filter prompts in production.",
      why: "Prompt injection and tool misuse don't show up in normal functional tests.",
      how: "Run red-team tests (promptfoo, PyRIT) on every release and filter prompts and outputs in production." },
    { t: "Plan back from 11 December 2027", short: "That's when EU CRA rules apply. Track time to fix and signed releases monthly.",
      why: "That is when the EU Cyber Resilience Act's main obligations apply. Incident reporting already does.",
      how: "Track four numbers every month: time to fix, share of changes reviewed, share of releases signed, and bad packages blocked." }
  ];

  const LAYER_OF = Object.fromEntries(LAYERS.map(l => [l.id, l]));

  function score(c) {
    const s = WEIGHTS.reduce((t, w, i) => t + w.w * c[2 + i], 0);
    return Math.round(s * 20); // out of 100
  }

  const STACK = { WEIGHTS, CATEGORIES, LAYERS, LAYER_OF, PROCESSES, THREATS, COMPONENTS, FLOWS, ATTACKS, START, WATCH, REVIEW, score,
    title: "The 2027 AI-native DevSecOps stack",
    repo: "github.com/miorfaridhal/devsecops-ai-stack-2027" };

  if (typeof module !== "undefined" && module.exports) module.exports = STACK;
  else window.STACK = STACK;
})();
