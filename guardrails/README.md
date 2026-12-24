# Guardrails

Guardrails from the [2027 stack](https://miorfaridhal.github.io/devsecops-ai-stack-2027/) that you can drop into your own repos. The [sample pipelines](../pipeline/) check your code and builds. These files catch problems earlier, keep AI agents in bounds, test how your AI features stand up to an attack, and guard them once they're live.

| Folder | What's in it | Use it with |
|---|---|---|
| [`ai-agents/`](ai-agents/) | Rules, permissions, a pre-action hook and an MCP allowlist for AI coding agents | Claude Code, Copilot, Cursor, Codex |
| [`pre-commit/`](pre-commit/) | Secrets, insecure code, risky infrastructure config and unsafe workflows, checked on the developer's machine before each commit | [pre-commit](https://pre-commit.com), alongside [`pipeline/01-code-scan.yml`](../pipeline/01-code-scan.yml) |
| [`policies/`](policies/) | Kyverno policies for Kubernetes (pinned, signed, hardened workloads), OPA rules for Terraform plans and for GitHub Actions workflows, each with tests | Kyverno 1.20, Conftest / OPA |
| [`ai-redteam/`](ai-redteam/) | A promptfoo red-team config covering prompt injection, data leaks, tool misuse and more | [`pipeline/03-ai-redteam.yml`](../pipeline/03-ai-redteam.yml) |
| [`llm-runtime/`](llm-runtime/) | Runtime guardrails for LLM apps in production: a NeMo Guardrails config and an LLM Guard wrapper that check every prompt and reply for jailbreaks, leaked secrets, personal data and unsafe output, plus a config that checks what an agent's tools hand back before the model reads it, each with tests | NeMo Guardrails 0.25, LLM Guard 0.3 |
