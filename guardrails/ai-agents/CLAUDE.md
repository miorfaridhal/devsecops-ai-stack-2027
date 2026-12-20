# Claude Code

@AGENTS.md

Guardrails in this repo that Claude Code enforces, on top of the rules above:

- `.claude/settings.json` denies reading secrets files, `curl`/`wget`, `sudo`, publishing and force-pushes. It asks before `git push`, installs, Docker, Kubernetes and Terraform changes, and edits to CI or agent settings.
- `.claude/hooks/guard.sh` runs before every shell command and file edit. It blocks piping downloads into a shell, force-pushes, `--no-verify`, dumping environment variables and secrets written into files. If it blocks you, find a safer way or ask.
- `.mcp.json` lists the only MCP server allowed: GitHub, read-only, limited to repos, issues and pull requests.
