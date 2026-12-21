# Runbook: AI agent incident

Reach for this one when an AI agent (a coding agent, a CI agent or an AI feature in your product) did something it shouldn't have: followed instructions hidden in an issue, document or web page; used a tool beyond its job; read or sent data it shouldn't; or an MCP server it uses changed its tools or descriptions to something malicious.

**Default severity:** SEV-2. SEV-1 if the agent touched secrets, customer data or production, or pushed code that shipped.

## Signals

- The [agent hook](../guardrails/ai-agents/.claude/hooks/guard.sh) or permission rules blocked a risky command, especially more than once
- Pull requests, commits or comments from an agent that nobody asked for
- An agent calling tools, hosts or files unrelated to its task
- An MCP server update you didn't plan, or tool descriptions that changed
- Text in an issue, pull request, document or page that addresses "the AI" or "the assistant" with instructions

## First 30 minutes: contain

1. **Stop the agent.** End running sessions, disable agent workflows (`gh workflow disable WORKFLOW_FILE.yml --repo YOUR_ORG/REPO`) and pause scheduled agent jobs.
2. **Revoke its access.** Rotate every token the agent had (GitHub, cloud, MCP servers, AI provider). Follow the [leaked token runbook](leaked-token.md). Assume anything the agent could read was read.
3. **Cut off the MCP server** if one is involved: remove it from `.mcp.json` and from `enabledMcpjsonServers`, and block it in your organisation's managed settings so no one re-enables it.
4. **Freeze what it produced.** Don't merge the agent's open pull requests; label them, and protect branches it pushed to.

## Scope: what did it do?

- **The trigger.** Find the content that steered it: the issue, comment, document, web page, file or tool description. Save a copy before anyone edits it.
- **Its actions.** Collect the agent's transcript or logs, every tool call, every command blocked or allowed, and every file it read or changed. In Claude Code, the session transcript records each tool call; in CI, keep the workflow logs.
- **Its output.** List every pull request, commit, comment, message and deployment it made in the window:

  ```bash
  gh search prs --owner YOUR_ORG --author "app/YOUR-AGENT-APP" --created ">=2026-12-01"
  gh search commits --owner YOUR_ORG --author-email AGENT_EMAIL --committer-date ">=2026-12-01"
  ```

- **Data out.** Check outbound requests (Harden-Runner, proxy or firewall logs) and any place the agent could post: issues, chats, web requests.
- **Did it ship?** Check whether any of its changes reached `main`, a release or production.

## Clean up and recover

1. Revert unwanted changes and close the agent's pull requests from the window.
2. Remove or neutralise the injected content (and report it if it's on a third-party site or package).
3. Pin MCP servers to a reviewed version and image digest ([example](../guardrails/ai-agents/.mcp.json)); re-enable only after review.
4. Restart the agent with a fresh, narrower token and tighter permissions, and watch its first runs.

## Evidence to keep

The injected content · agent transcripts and tool-call logs · hook and permission block logs · the list of pull requests and commits · token revocation times · MCP server versions before and after.

## Controls that stop this next time

- **Agent guardrails** ([`guardrails/ai-agents/`](../guardrails/ai-agents/)): rules that treat content as data, permissions that deny secrets and risky commands, a hook that checks every command, and an MCP allowlist.
- **A red-team test for this exact attack.** Add the injected text as a test case in your [promptfoo config](../guardrails/ai-redteam/promptfooconfig.yaml), so [sample 03](../pipeline/03-ai-redteam.yml) fails if the agent or AI feature falls for it again.
- **People approve what agents propose:** branch protection and code owners on `main`, and on agent and CI settings.
- **Least privilege:** read-only tokens unless writing is the job; separate tokens per agent; short expiry.
- **Logs you can search:** keep agent transcripts and tool-call logs as long as your other audit logs.
