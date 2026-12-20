#!/usr/bin/env bash
# Claude Code PreToolUse hook: blocks risky shell commands and secrets written into files.
#
# Claude Code sends the tool call as JSON on stdin. Exit 2 blocks the call and shows the
# message on stderr to the agent, so it can try a safer way. Exit 0 lets it through.
# Needs: bash and jq.
#
# This is a safety net, not a sandbox: a determined agent could find a command it doesn't
# catch. Keep the deny rules in settings.json, review agent pull requests, and run agents
# with short-lived, narrowly scoped tokens.

set -euo pipefail

input=$(cat)
tool=$(jq -r '.tool_name // empty' <<<"$input")

block() {
  echo "Blocked by guardrail: $1" >&2
  exit 2
}

case "$tool" in
  Bash)
    cmd=$(jq -r '.tool_input.command // empty' <<<"$input")
    # Piping a download straight into a shell
    grep -Eqi '(curl|wget)[^|;&]*\|[[:space:]]*(sudo[[:space:]]+)?(ba|z|k)?sh\b' <<<"$cmd" \
      && block "piping a download into a shell. Download, read, then run."
    # Rewriting shared history
    grep -Eq 'git[[:space:]]+push[^;&|]*(--force\b|--force-with-lease|[[:space:]]-f\b|[[:space:]]\+[^[:space:]]+)' <<<"$cmd" \
      && block "force-push. Open a pull request instead."
    # Skipping hooks and signing
    grep -Eq 'git[[:space:]]+(commit|push)[^;&|]*--no-verify' <<<"$cmd" \
      && block "--no-verify skips the checks this repo relies on."
    # Deleting from the root or home directory
    grep -Eq 'rm[[:space:]]+-[a-zA-Z]*r[a-zA-Z]*[[:space:]]+(-[a-zA-Z]+[[:space:]]+)*(/|~|\$HOME)([[:space:]]|$)' <<<"$cmd" \
      && block "recursive delete of / or the home directory."
    # Reading secrets files or dumping the environment
    grep -Eq '(cat|less|more|head|tail|bat|cp|scp|base64|xxd)[[:space:]][^;&|]*(\.env(\.[a-z]+)?\b|id_rsa|id_ed25519|\.pem\b|\.aws/credentials|\.npmrc|\.netrc)' <<<"$cmd" \
      && block "reading a secrets file. Ask a person for the value you need."
    grep -Eq '(^|[;&|[:space:]])(printenv|env)([[:space:]]*$|[[:space:]]*[|>])' <<<"$cmd" \
      && block "dumping environment variables, which often hold tokens."
    # Publishing and changing who can see things
    grep -Eq '(npm|pnpm|yarn)[[:space:]]+publish|gh[[:space:]]+repo[[:space:]]+(delete|edit[^;&|]*--visibility)|gh[[:space:]]+secret[[:space:]]+(set|delete)' <<<"$cmd" \
      && block "publishing, deleting a repo, changing visibility or secrets needs a person."
    ;;
  Write|Edit|MultiEdit)
    path=$(jq -r '.tool_input.file_path // empty' <<<"$input")
    text=$(jq -r '[.tool_input.content, .tool_input.new_string, (.tool_input.edits // [] | .[].new_string)] | map(select(. != null)) | join("\n")' <<<"$input")
    # Secrets files themselves
    grep -Eq '(^|/)(\.env(\.[a-z]+)?|id_rsa|id_ed25519|[^/]*\.pem)$' <<<"$path" \
      && [[ ! "$path" =~ \.env\.example$ ]] \
      && block "writing to a secrets file ($path). Use .env.example with placeholder values."
    # Common secret formats
    grep -Eq 'AKIA[0-9A-Z]{16}|ASIA[0-9A-Z]{16}' <<<"$text" && block "this looks like an AWS access key."
    grep -Eq 'gh[pousr]_[A-Za-z0-9]{36,}|github_pat_[A-Za-z0-9_]{60,}' <<<"$text" && block "this looks like a GitHub token."
    grep -Eq 'sk-(ant-|proj-)?[A-Za-z0-9_-]{32,}' <<<"$text" && block "this looks like an AI provider API key."
    grep -Eq 'xox[baprs]-[A-Za-z0-9-]{10,}' <<<"$text" && block "this looks like a Slack token."
    grep -Eq -- '-----BEGIN ([A-Z]+ )?PRIVATE KEY-----' <<<"$text" && block "this looks like a private key."
    # Agent and CI settings: allowed, but flag them for a person
    grep -Eq '(^|/)(\.github/workflows/|\.claude/|\.mcp\.json$|CLAUDE\.md$|AGENTS\.md$|\.cursor/)' <<<"$path" \
      && echo "Guardrail note: $path changes agent or CI behaviour. Mention it in the pull request so a code owner reviews it." >&2
    ;;
esac

exit 0
