# Runbook: leaked token

Reach for this one when a token, API key, password or private key may have been exposed: committed to a repo, pasted into a ticket, chat or AI prompt, printed in a CI log, found on a compromised machine, or read by an AI agent that shouldn't have had it.

**Default severity:** SEV-2. SEV-1 if the token reaches production, customer data or publishing rights, or if there are signs it was used.

## Signals

- A GitHub secret scanning or push protection alert, or a TruffleHog or gitleaks finding
- A provider tells you (cloud providers, GitHub and AI providers scan public code for their keys)
- Unexpected usage or a bill spike on an API key
- The [malicious package](malicious-package.md), [compromised CI action](compromised-ci-action.md) or [AI agent](ai-agent-incident.md) runbook sent you here

## First 30 minutes: revoke, then look

**Revoke or rotate first.** Removing a secret from the code, or even from git history, doesn't un-leak it: copies already exist.

| Token | Revoke | Check for misuse |
|---|---|---|
| GitHub personal access token | Settings → Developer settings → Personal access tokens → revoke. Org owners can also revoke fine-grained tokens for the org | Organisation audit log: filter by the token's user and the time window |
| GitHub App or OAuth app | Regenerate the private key or client secret; revoke installations you don't need | Audit log entries for the app |
| AWS access key | `aws iam update-access-key --user-name USER --access-key-id KEY_ID --status Inactive`, then create a new key and delete the old one | `aws cloudtrail lookup-events --lookup-attributes AttributeKey=AccessKeyId,AttributeValue=KEY_ID --start-time 2026-01-01T00:00:00Z` |
| Other cloud keys | Disable or delete the key in the provider's console or CLI | The provider's audit log for that key |
| AI provider API key | Revoke in the provider console and create a new one | Usage dashboard: unusual models, volumes, times |
| npm or PyPI token | Revoke in your account's token settings | Your packages' publish history (`npm view PACKAGE time --json`) |
| Database password, signing key | Rotate; for signing keys, also revoke the certificate or public key | Database logs; anything signed after the leak |

Then update every place that used the old value (CI secrets, vaults, deployments) and confirm the services still work.

## Scope: what could it do?

- **Permissions:** write down exactly what the token could reach: repos, cloud roles, environments, data.
- **Window:** from the moment it was exposed (commit time, log time, first unexpected use) to the moment you revoked it.
- **Use:** search the audit logs above for every action in that window, especially from unfamiliar IP addresses, user agents or regions.
- **Follow-on access:** did the attacker create anything that outlives the token, such as new keys, users, roles, OAuth apps, webhooks or deploy keys? Remove them.

## Clean up and recover

1. Remove the secret from the code and from history if it's still there (`git filter-repo`), knowing this is hygiene, not containment.
2. Close the secret scanning alert as "revoked".
3. Replace long-lived secrets with short-lived ones where you can: OIDC from CI to cloud, GitHub App tokens instead of personal tokens.

## Evidence to keep

Where and when it leaked · the token's permissions · revocation time · audit log extracts for the window · everything the attacker created and when you removed it.

## Controls that stop this next time

- **Push protection** on every repo, and **gitleaks in pre-commit** ([config](../guardrails/pre-commit/)), so secrets are stopped before they're pushed.
- **TruffleHog in CI** ([sample 01](../pipeline/01-code-scan.yml)) to find verified, live secrets.
- **OIDC instead of stored cloud keys** in CI ([sample 02](../pipeline/02-container-build-sign.yml) signs with no stored key).
- **AI agents never read secrets:** the [agent guardrails](../guardrails/ai-agents/) deny reading `.env` and key files and block secrets being written into code.
- **Short-lived, narrowly scoped tokens** for people, CI and agents, with an owner and an expiry date for each.
