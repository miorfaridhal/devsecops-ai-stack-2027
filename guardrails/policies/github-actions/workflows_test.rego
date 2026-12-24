# Unit tests:  opa test guardrails/policies/github-actions -v
package main_test

import rego.v1

import data.main

checkout(ref) := {"uses": "actions/checkout@11d5960a326750d5838078e36cf38b85af677262", "with": {"ref": ref}}

wf(on, jobs) := {"true": on, "permissions": {}, "jobs": jobs}

agent := {"uses": "anthropics/claude-code-action@0000000000000000000000000000000000000000"}

test_prt_checkout_of_head_denied if {
	count(main.deny) == 1 with input as wf({"pull_request_target": null}, {"t": {"steps": [checkout("${{ github.event.pull_request.head.sha }}")]}})
}

test_workflow_run_checkout_of_head_denied if {
	count(main.deny) == 1 with input as wf({"workflow_run": {}}, {"t": {"steps": [checkout("${{ github.event.workflow_run.head_sha }}")]}})
}

test_prt_without_head_checkout_only_warns if {
	count(main.deny) == 0 with input as wf({"pull_request_target": null}, {"t": {"steps": [{"run": "echo hi"}]}})
	count(main.warn) == 1 with input as wf({"pull_request_target": null}, {"t": {"steps": [{"run": "echo hi"}]}})
}

test_pull_request_checkout_allowed if {
	count(main.deny) == 0 with input as wf({"pull_request": null}, {"t": {"steps": [checkout("${{ github.head_ref }}")]}})
}

test_secret_in_untrusted_job_denied if {
	count(main.deny) == 1 with input as wf(["issues"], {"t": {"steps": [{"run": "x", "env": {"T": "${{ secrets.DEPLOY_KEY }}"}}]}})
}

test_github_token_in_untrusted_job_allowed if {
	count(main.deny) == 0 with input as wf(["issues"], {"t": {"steps": [{"run": "x", "env": {"T": "${{ secrets.GITHUB_TOKEN }}"}}]}})
}

test_secret_on_push_allowed if {
	count(main.deny) == 0 with input as wf("push", {"t": {"steps": [{"run": "x", "env": {"T": "${{ secrets.DEPLOY_KEY }}"}}]}})
}

test_untrusted_text_in_run_denied if {
	count(main.deny) == 1 with input as wf("pull_request", {"t": {"steps": [{"run": "echo ${{ github.event.pull_request.title }}"}]}})
}

test_untrusted_text_via_env_allowed if {
	count(main.deny) == 0 with input as wf("pull_request", {"t": {"steps": [{"run": "echo \"$TITLE\"", "env": {"TITLE": "${{ github.event.pull_request.title }}"}}]}})
}

test_agent_with_write_on_comments_denied if {
	count(main.deny) == 1 with input as wf(["issue_comment"], {"t": {"permissions": {"contents": "write"}, "steps": [agent]}})
}

test_agent_with_default_permissions_denied if {
	count(main.deny) == 1 with input as {"true": ["issues"], "jobs": {"t": {"steps": [agent]}}}
}

test_agent_read_only_allowed if {
	count(main.deny) == 0 with input as wf(["issue_comment"], {"t": {"permissions": {"contents": "read"}, "steps": [agent]}})
}

test_agent_gated_by_author_allowed if {
	count(main.deny) == 0 with input as wf(["issue_comment"], {"t": {"if": "contains(fromJSON('[\"OWNER\",\"MEMBER\"]'), github.event.comment.author_association)", "permissions": {"contents": "write"}, "steps": [agent]}})
}

test_missing_permissions_warns if {
	count(main.warn) == 1 with input as {"true": "push", "jobs": {"t": {"steps": [{"run": "x"}]}}}
}

test_on_key_spelled_on_also_read if {
	count(main.deny) == 1 with input as {"on": {"pull_request_target": null}, "permissions": {}, "jobs": {"t": {"steps": [checkout("refs/pull/1/merge")]}}}
}
