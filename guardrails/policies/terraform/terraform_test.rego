# Unit tests:  opa test guardrails/policies/terraform -v
package main_test

import rego.v1

import data.main

plan(rc) := {"resource_changes": [rc]}

res(type, after) := {"address": sprintf("%s.this", [type]), "type": type, "change": {"actions": ["create"], "after": after}}

sg(cidr, from, to, proto) := res("aws_security_group", {"ingress": [{"cidr_blocks": [cidr], "from_port": from, "to_port": to, "protocol": proto}]})

test_ssh_open_to_internet_denied if {
	count(main.deny) == 1 with input as plan(sg("0.0.0.0/0", 22, 22, "tcp"))
}

test_rdp_in_port_range_denied if {
	count(main.deny) == 1 with input as plan(sg("0.0.0.0/0", 3000, 4000, "tcp"))
}

test_all_traffic_from_internet_denied if {
	count(main.deny) == 1 with input as plan(sg("0.0.0.0/0", 0, 0, "-1"))
}

test_https_open_to_internet_allowed if {
	count(main.deny) == 0 with input as plan(sg("0.0.0.0/0", 443, 443, "tcp"))
}

test_ssh_from_office_allowed if {
	count(main.deny) == 0 with input as plan(sg("10.0.0.0/8", 22, 22, "tcp"))
}

test_ingress_rule_resource_denied if {
	count(main.deny) == 1 with input as plan(res("aws_vpc_security_group_ingress_rule", {"cidr_ipv4": "0.0.0.0/0", "from_port": 22, "to_port": 22}))
}

test_bucket_public_access_block_partial_denied if {
	after := {"block_public_acls": true, "block_public_policy": false, "ignore_public_acls": true, "restrict_public_buckets": true}
	count(main.deny) == 1 with input as plan(res("aws_s3_bucket_public_access_block", after))
}

test_bucket_public_access_block_full_allowed if {
	after := {"block_public_acls": true, "block_public_policy": true, "ignore_public_acls": true, "restrict_public_buckets": true}
	count(main.deny) == 0 with input as plan(res("aws_s3_bucket_public_access_block", after))
}

test_public_bucket_acl_denied if {
	count(main.deny) == 1 with input as plan(res("aws_s3_bucket_acl", {"acl": "public-read"}))
}

test_public_unencrypted_db_denied_twice if {
	count(main.deny) == 2 with input as plan(res("aws_db_instance", {"publicly_accessible": true, "storage_encrypted": false}))
}

test_private_encrypted_db_allowed if {
	count(main.deny) == 0 with input as plan(res("aws_db_instance", {"publicly_accessible": false, "storage_encrypted": true}))
}

test_admin_iam_policy_denied if {
	doc := json.marshal({"Version": "2012-10-17", "Statement": [{"Effect": "Allow", "Action": "*", "Resource": "*"}]})
	count(main.deny) == 1 with input as plan(res("aws_iam_policy", {"policy": doc}))
}

test_scoped_iam_policy_allowed if {
	doc := json.marshal({"Version": "2012-10-17", "Statement": [{"Effect": "Allow", "Action": ["s3:GetObject"], "Resource": "arn:aws:s3:::my-bucket/*"}]})
	count(main.deny) == 0 with input as plan(res("aws_iam_policy", {"policy": doc}))
}

test_open_ml_notebook_denied_twice if {
	count(main.deny) == 2 with input as plan(res("aws_sagemaker_notebook_instance", {"direct_internet_access": "Enabled", "root_access": "Enabled"}))
}

test_locked_ml_notebook_allowed if {
	count(main.deny) == 0 with input as plan(res("aws_sagemaker_notebook_instance", {"direct_internet_access": "Disabled", "root_access": "Disabled"}))
}

test_missing_owner_tag_warns if {
	count(main.warn) == 1 with input as plan(res("aws_s3_bucket", {"tags": {"team": "web"}, "tags_all": null}))
}

test_owner_tag_present_no_warning if {
	count(main.warn) == 0 with input as plan(res("aws_s3_bucket", {"tags": {"owner": "web-team"}, "tags_all": null}))
}

test_deleted_resources_ignored if {
	rc := {"address": "aws_db_instance.old", "type": "aws_db_instance", "change": {"actions": ["delete"], "after": null}}
	count(main.deny) == 0 with input as plan(rc)
}
