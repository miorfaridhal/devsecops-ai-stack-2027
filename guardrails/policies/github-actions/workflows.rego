# Conftest rules for GitHub Actions workflows: stop the CI patterns behind the late-2026 attacks,
# where pull requests from forks ran code with the target repo's secrets, and AI bots that read
# issues and pull requests could be talked into using write access.
#
#   conftest test .github/workflows/*.yml -p guardrails/policies/github-actions
#
# "deny" fails the check; "warn" reports without failing.
package main

import rego.v1

# YAML 1.1 parsers (Conftest included) read the key "on" as true, so accept both spellings.
raw_on := input.on if input.on

else := input["true"] if input.true

else := {}

triggers contains t if {
	is_string(raw_on)
	t := raw_on
}

triggers contains t if {
	is_array(raw_on)
	some t in raw_on
}

triggers contains t if {
	is_object(raw_on)
	some t, _ in raw_on
}

# Events an outsider can start, whose jobs still run with the repo's secrets and token.
untrusted := {"pull_request_target", "issue_comment", "issues", "discussion", "discussion_comment", "workflow_run"}

untrusted_triggers := triggers & untrusted

steps contains [name, step] if {
	some name, job in input.jobs
	some step in job.steps
}

# Text of an expression or field, or "" if it isn't set.
text(x) := x if is_string(x)

else := ""

# --- Running a fork's code with your secrets ---------------------------------------------------

head_refs := [
	"github.event.pull_request.head.sha", "github.event.pull_request.head.ref",
	"github.head_ref", "refs/pull/", "github.event.workflow_run.head_sha",
	"github.event.workflow_run.head_branch",
]

deny contains msg if {
	count(triggers & {"pull_request_target", "workflow_run"}) > 0
	some [name, step] in steps
	startswith(text(step.uses), "actions/checkout@")
	ref := text(step["with"].ref)
	some h in head_refs
	contains(ref, h)
	msg := sprintf("job %q checks out the pull request's own code under %v. That runs a fork's code with your secrets and a write token. Use pull_request instead, or never run the checked-out code.", [name, concat(", ", triggers & {"pull_request_target", "workflow_run"})])
}

warn contains msg if {
	"pull_request_target" in triggers
	msg := "this workflow uses pull_request_target. Since December 2026 GitHub blocks it by default in many public repos; prefer pull_request unless you really need the target's secrets."
}

# --- Secrets in jobs an outsider can start -----------------------------------------------------

deny contains msg if {
	count(untrusted_triggers) > 0
	some name, job in input.jobs
	refs := regex.find_n(`secrets\.[A-Za-z0-9_]+`, json.marshal(job), -1)
	some r in refs
	r != "secrets.GITHUB_TOKEN"
	msg := sprintf("job %q uses %s, but it can be started by %v. Anyone who can open an issue or pull request could reach that secret. Move it to a job outsiders can't trigger.", [name, r, concat(", ", untrusted_triggers)])
}

# --- Untrusted text pasted into shell scripts --------------------------------------------------

untrusted_fields := [
	"github.event.issue.title", "github.event.issue.body", "github.event.pull_request.title",
	"github.event.pull_request.body", "github.event.comment.body", "github.event.review.body",
	"github.event.pull_request.head.ref", "github.event.pull_request.head.label", "github.head_ref",
	"github.event.discussion.title", "github.event.discussion.body", "github.event.workflow_run.head_branch",
]

deny contains msg if {
	some [name, step] in steps
	run := text(step.run)
	some f in untrusted_fields
	regex.match(sprintf(`\$\{\{[^}]*%s`, [replace(f, ".", `\.`)]), run)
	msg := sprintf("job %q pastes ${{ %s }} straight into a shell script, so crafted text in it becomes a command. Pass it in through env: and quote it.", [name, f])
}

# --- AI bots that read outside text and can write ----------------------------------------------

agent_actions := [
	"anthropics/claude-code-action", "google-github-actions/run-gemini-cli",
	"openai/codex-action", "github/copilot", "coderabbitai/", "qodo-ai/pr-agent",
]

is_agent(step) if {
	some a in agent_actions
	startswith(text(step.uses), a)
}

perms(job) := job.permissions if job.permissions

else := input.permissions if input.permissions

else := "default"

writes(p) if p == "default"
writes(p) if p == "write-all"

writes(p) if {
	is_object(p)
	some scope in {"contents", "pull-requests", "issues", "actions", "packages", "id-token"}
	p[scope] == "write"
}

gated(job) if contains(text(job["if"]), "author_association")

deny contains msg if {
	count(untrusted_triggers) > 0
	some name, job in input.jobs
	some step in job.steps
	is_agent(step)
	writes(perms(job))
	not gated(job)
	msg := sprintf("job %q runs an AI agent (%s) on %v with write access, and anyone can start it. A prompt hidden in an issue or comment could make it push code or leak data. Give it read-only permissions, or only run it for trusted authors (check author_association in the job's if).", [name, split(text(step.uses), "@")[0], concat(", ", untrusted_triggers)])
}

# --- Token permissions -------------------------------------------------------------------------

warn contains msg if {
	not input.permissions
	msg := "no top-level permissions block, so jobs get the repo's default token permissions. Add permissions: {} and grant each job only what it needs."
}
