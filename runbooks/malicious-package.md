# Runbook: malicious package

Reach for this one when a dependency you use (directly or indirectly) was found to be malicious: a poisoned release, a typo-squat, a name an AI assistant made up that an attacker then registered, or a self-spreading worm like the 2025–26 Shai-Hulud waves on npm, which stole tokens from developer machines and CI and used them to publish more infected packages.

**Default severity:** SEV-2. SEV-1 if the package ran in CI with publishing secrets or on machines with production access. SEV-3 if it's in a lockfile but never installed.

## Signals

- An advisory, or an alert from Socket, OSV-Scanner, Endor Labs or Dependabot
- New versions of **your own** packages that nobody on the team published
- New repositories in your GitHub account or organisation that nobody created (worms have dumped stolen secrets into public repos)
- Install scripts making network calls; unusual CPU use on developer machines or runners

## First 30 minutes: contain

1. **Stop new installs of the bad versions.** Block them in your registry proxy or package firewall (Socket, Artifactory, Nexus). If you have neither, freeze dependency updates and pause CI jobs that run installs.
2. **Turn off install scripts** while you investigate: `npm config set ignore-scripts true` on CI and developer machines (and `ignore-scripts=true` in `.npmrc`).
3. **Find where it is installed:**

   ```bash
   gh search code "PACKAGE-NAME" --owner YOUR_ORG --filename package-lock.json
   npm ls PACKAGE-NAME --all            # in each affected repo
   osv-scanner scan source -r .         # flags known-malicious versions too
   ```

   If you keep SBOMs (sample 02 creates one per image), search them as well:
   `jq '.components[] | select(.name=="PACKAGE-NAME") | .version' sbom.cdx.json`

4. **Treat every token on an affected machine or runner as stolen.** That includes npm and PyPI tokens, GitHub tokens (including the `gh` CLI login), cloud credentials, SSH keys and AI provider keys. Follow the [leaked token runbook](leaked-token.md).

## Scope: what did it touch?

- **When did it run?** Match install times (CI logs, lockfile commits) against the window the bad version was live.
- **Where?** List every CI run and developer machine that installed it. Machines are often the gap: ask people, don't only read logs.
- **Your packages:** check for versions you didn't publish: `npm view YOUR-PACKAGE time --json`. Check your GitHub account for new repos, new SSH keys and new personal access tokens.
- **Your artifacts:** images and releases built while the bad version was installed are suspect.

## Clean up and recover

1. Pin to a known-good version (or remove the package), delete `node_modules`, regenerate the lockfile and commit it.
2. Rebuild affected images and releases from clean runners and publish them as new versions.
3. If your own package was republished by the attacker: deprecate the bad versions (`npm deprecate YOUR-PACKAGE@VERSION "compromised, do not use"`), ask the registry to remove them, publish a clean version, and tell your users.
4. Reimage developer machines where the package ran, if your policy calls for it or you can't rule out persistence.

## Evidence to keep

Package name, bad versions and their hashes · install times and machines · CI run IDs and logs · lockfile history · the list of rotated tokens with times.

## Controls that stop this next time

- **A 7-day cooldown on new releases** (`minimumReleaseAge` in [Renovate](../renovate.json); pnpm's `minimumReleaseAge`; npm's `--before` in CI): most malicious releases are caught within days.
- **A package firewall or registry proxy** that blocks known-malicious and brand-new packages (Socket, Endor Labs, Artifactory).
- **Install scripts off by default,** allow-listing only the packages that need them.
- **Trusted publishing (OIDC) and two-factor authentication** for your own packages, so a stolen token can't publish.
- **OSV-Scanner on every pull request** ([sample 01](../pipeline/01-code-scan.yml)) and an **SBOM per build** ([sample 02](../pipeline/02-container-build-sign.yml)) so you can answer "where is it?" in minutes.
- **The [`AGENTS.md`](../guardrails/ai-agents/AGENTS.md) dependency rules,** because AI assistants suggest packages that don't exist.
