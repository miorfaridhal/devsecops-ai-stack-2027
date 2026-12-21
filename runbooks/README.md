# Incident runbooks

What to do on the day, for the four incidents the [threat watch](https://miorfaridhal.github.io/devsecops-ai-stack-2027/#watch) says are most likely for teams using AI in 2026–27. Each runbook is written so that someone who has never handled the incident can follow it under pressure.

| Runbook | Use it when | Threats it answers |
|---|---|---|
| [Compromised CI action](compromised-ci-action.md) | A GitHub Action (or other CI plugin) you use was hijacked or a tag was moved | Hijacked action tags, CI secret theft |
| [Malicious package](malicious-package.md) | A dependency was poisoned, or a self-spreading worm hit npm or PyPI | Package worms, hallucinated package names, poisoned releases |
| [Leaked token](leaked-token.md) | A token, key or password was exposed, by a person, a tool or an AI agent | Stolen tokens, secrets in code, over-scoped agent tokens |
| [AI agent incident](ai-agent-incident.md) | An AI agent did something it shouldn't: followed injected instructions, used a tool beyond its job, or an MCP server turned malicious | Prompt injection, tool misuse, poisoned MCP servers |

## Rules for every incident

1. **Contain first, investigate second.** Revoke, block or pause before you look for the cause. A stolen token is still being used while you read logs.
2. **One incident lead.** One person decides and keeps the timeline. Everyone else reports to them.
3. **Write everything down, with times in UTC.** What you saw, what you did, who did it. This is your evidence and your report.
4. **Keep evidence before you clean up.** Download workflow logs, save audit logs, record hashes and versions. Deleting a run or a tag deletes evidence.
5. **Assume it spread.** If a secret was reachable, treat it as stolen. If one repo used the package, check all of them.
6. **Say what you know, when you know it.** Short updates on a fixed schedule beat a perfect report later.

## Roles

| Role | Does |
|---|---|
| Incident lead | Runs the response, keeps the timeline, decides when it's over |
| Platform / CI owner | Pauses pipelines, rotates CI secrets, checks runners |
| Security | Scopes the impact, reviews logs, decides on reporting |
| Service owner | Judges business impact, approves restarts and rollbacks |
| Communications | Updates staff, customers and, if needed, authorities |

## Severity

| Level | Meaning | Response |
|---|---|---|
| SEV-1 | Secrets or customer data probably exposed, or production changed by an attacker | Start now, around the clock, leadership informed within the hour |
| SEV-2 | A compromise reached CI or developer machines, no sign yet of data or production impact | Start now, during working hours plus on-call |
| SEV-3 | A vulnerable or malicious component is present but no sign it ran | Fix within days, track as normal work |

## Reporting deadlines

- **EU Cyber Resilience Act:** since 11 September 2026, makers of products with digital elements sold in the EU must report an actively exploited vulnerability or a severe incident affecting their product: an early warning within **24 hours**, a notification within **72 hours** and a final report later. Check with your legal team whether your product is in scope.
- **Personal data (GDPR and similar laws):** breaches usually need reporting to the regulator within **72 hours**.
- Check your contracts and sector rules too: many set shorter deadlines.

## After every incident

Hold a blameless review within two weeks. For each cause, add or tighten a control from the [stack](https://miorfaridhal.github.io/devsecops-ai-stack-2027/) and give it an owner and a check, the same way every control in the stack has one. Each runbook ends with the controls that would have stopped or shortened that incident.
