# Runbook: compromised CI action

Reach for this one when an advisory, a vendor or your own monitoring says a GitHub Action (or another CI plugin) you use was hijacked: a maintainer account was taken over, or tags were moved to point at malicious code. In March 2026, attackers force-pushed 76 of 77 tags of `aquasecurity/trivy-action` so that pipelines using a tag ran code that stole CI secrets.

**Default severity:** SEV-2. Raise it to SEV-1 if any affected run had production or publishing secrets.

## Signals

- A GitHub security advisory or vendor notice for an action you use
- Harden-Runner shows a workflow calling hosts it never called before
- New, unexpected outbound traffic from runners; secrets used from unfamiliar IP addresses
- Releases, packages or tags you didn't publish

## First 30 minutes: contain

1. **Block the action for the whole organisation.** Settings → Actions → General → allow only selected actions, and leave this one off the list. This stops new runs even in repos you haven't found yet.
2. **Pause workflows that use it,** starting with ones that deploy or publish:

   ```bash
   gh search code "OWNER/ACTION-NAME" --owner YOUR_ORG --extension yml
   gh workflow disable WORKFLOW_FILE.yml --repo YOUR_ORG/REPO
   ```

3. **Find every run in the exposure window** (from the first malicious version to the block):

   ```bash
   gh run list --repo YOUR_ORG/REPO --created ">=2026-03-19" --limit 200 \
     --json databaseId,workflowName,headBranch,event,createdAt,conclusion
   ```

4. **Rotate every secret those runs could read:** repository, environment and organisation secrets used by those workflows, plus anything the job could reach through OIDC (cloud roles), registries, npm or PyPI tokens, and SSH or deploy keys. Rotate first; you can check for misuse afterwards.

## Scope: what did it touch?

- **Logs:** download logs of every affected run before they expire: `gh run view RUN_ID --log --repo YOUR_ORG/REPO > run-RUN_ID.log`.
- **Pinned or not:** repos that pinned the action to a full commit SHA from before the attack did not run the malicious code. List which ones did and didn't.
- **Network:** in Harden-Runner insights, look for calls to hosts outside the normal set during the window.
- **Cloud:** search your cloud audit logs (for example AWS CloudTrail) for activity by the roles those workflows assume, during and after the window.
- **Persistence:** look for anything the attacker could have added with the stolen access:

  ```bash
  gh api repos/YOUR_ORG/REPO/hooks          # webhooks
  gh api repos/YOUR_ORG/REPO/keys           # deploy keys
  gh api repos/YOUR_ORG/REPO/releases       # releases
  git log --since=2026-03-19 --all -- .github/workflows/   # workflow changes
  ```

- **Published artifacts:** any package, image or release built by an affected run is suspect. Compare digests with your SBOMs and attestations, and pull anything you can't vouch for.

## Clean up and recover

1. Re-pin the action to a full commit SHA that the maintainer or advisory confirms is clean, or replace it.
2. Re-run builds from clean runners and republish anything suspect, with new versions.
3. Re-enable workflows one at a time, publishing ones last, watching Harden-Runner egress.
4. Keep the organisation allowlist; it is now a control, not an emergency measure.

## Evidence to keep

Affected run IDs and logs · the malicious commit SHA and tag history · Harden-Runner reports · the list of rotated secrets with times · cloud audit log extracts.

## Controls that stop this next time

- **Pin every action to a full commit SHA** and turn on GitHub's "require actions to be pinned to a full-length commit SHA" policy. Every [sample pipeline](../pipeline/) does this.
- **Renovate with a 7-day cooldown** ([`renovate.json`](../renovate.json)): updates arrive after the community has had time to spot a bad release.
- **Harden-Runner** in `block` mode with an egress allowlist for jobs that hold secrets.
- **zizmor** in CI ([sample 05](../pipeline/05-repo-hardening.yml)) and pre-commit ([config](../guardrails/pre-commit/)) to catch unpinned actions and broad permissions.
- **`permissions: {}` by default and OIDC instead of stored cloud keys,** so a hijacked step has little to steal.
