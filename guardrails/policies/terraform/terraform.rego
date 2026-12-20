# Conftest rules for Terraform plans: block risky cloud config before "terraform apply".
#
#   terraform plan -out=tfplan && terraform show -json tfplan > plan.json
#   conftest test plan.json -p guardrails/policies/terraform
#
# "deny" fails the check; "warn" reports without failing. Written for AWS; the same pattern
# works for other providers by changing the resource types and attribute names.
package main

import rego.v1

# Resources being created or updated in this plan
changes contains rc if {
	some rc in input.resource_changes
	some action in rc.change.actions
	action in {"create", "update"}
}

admin_ports := {22, 3389}

# --- Network: no SSH or RDP open to the internet -------------------------------------------

deny contains msg if {
	some rc in changes
	rc.type == "aws_security_group"
	some rule in rc.change.after.ingress
	"0.0.0.0/0" in rule.cidr_blocks
	some port in admin_ports
	rule.from_port <= port
	port <= rule.to_port
	msg := sprintf("%s opens port %d to the internet. Use a VPN, bastion or SSM Session Manager.", [rc.address, port])
}

deny contains msg if {
	some rc in changes
	rc.type == "aws_security_group"
	some rule in rc.change.after.ingress
	"0.0.0.0/0" in rule.cidr_blocks
	rule.protocol == "-1"
	msg := sprintf("%s allows all traffic from the internet. Open only the ports the service needs.", [rc.address])
}

deny contains msg if {
	some rc in changes
	rc.type == "aws_vpc_security_group_ingress_rule"
	rc.change.after.cidr_ipv4 == "0.0.0.0/0"
	some port in admin_ports
	rc.change.after.from_port <= port
	port <= rc.change.after.to_port
	msg := sprintf("%s opens port %d to the internet. Use a VPN, bastion or SSM Session Manager.", [rc.address, port])
}

# --- Storage: no public buckets, no public or unencrypted databases ------------------------

public_access_flags := ["block_public_acls", "block_public_policy", "ignore_public_acls", "restrict_public_buckets"]

deny contains msg if {
	some rc in changes
	rc.type == "aws_s3_bucket_public_access_block"
	some flag in public_access_flags
	rc.change.after[flag] != true
	msg := sprintf("%s must set %s = true.", [rc.address, flag])
}

deny contains msg if {
	some rc in changes
	rc.type == "aws_s3_bucket_acl"
	rc.change.after.acl in {"public-read", "public-read-write", "authenticated-read"}
	msg := sprintf("%s makes the bucket readable outside your account (acl = %s).", [rc.address, rc.change.after.acl])
}

deny contains msg if {
	some rc in changes
	rc.type in {"aws_db_instance", "aws_rds_cluster_instance"}
	rc.change.after.publicly_accessible == true
	msg := sprintf("%s must not be publicly accessible.", [rc.address])
}

deny contains msg if {
	some rc in changes
	rc.type in {"aws_db_instance", "aws_rds_cluster"}
	rc.change.after.storage_encrypted != true
	msg := sprintf("%s must set storage_encrypted = true.", [rc.address])
}

# --- Identity: no "allow everything" IAM policies -----------------------------------------

as_list(x) := x if is_array(x)

as_list(x) := [x] if not is_array(x)

deny contains msg if {
	some rc in changes
	rc.type in {"aws_iam_policy", "aws_iam_role_policy", "aws_iam_user_policy", "aws_iam_group_policy"}
	doc := json.unmarshal(rc.change.after.policy)
	some stmt in as_list(doc.Statement)
	stmt.Effect == "Allow"
	"*" in as_list(stmt.Action)
	"*" in as_list(stmt.Resource)
	msg := sprintf("%s allows every action on every resource. Grant only the actions this role needs.", [rc.address])
}

# --- AI workloads: no direct internet or root on ML notebooks -----------------------------

deny contains msg if {
	some rc in changes
	rc.type == "aws_sagemaker_notebook_instance"
	rc.change.after.direct_internet_access != "Disabled"
	msg := sprintf("%s must set direct_internet_access = \"Disabled\" and reach the internet through your VPC.", [rc.address])
}

deny contains msg if {
	some rc in changes
	rc.type == "aws_sagemaker_notebook_instance"
	rc.change.after.root_access != "Disabled"
	msg := sprintf("%s must set root_access = \"Disabled\".", [rc.address])
}

# --- Governance: every taggable resource has a named owner --------------------------------

has_owner(after) if after.tags.owner

has_owner(after) if after.tags_all.owner

warn contains msg if {
	some rc in changes
	"tags" in object.keys(rc.change.after)
	not has_owner(rc.change.after)
	msg := sprintf("%s has no \"owner\" tag. Every resource needs a named owner.", [rc.address])
}
