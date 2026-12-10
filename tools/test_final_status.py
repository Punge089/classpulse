"""Regression coverage for the Final Delivery handoff recommendations."""

import io
import json
import unittest
from contextlib import redirect_stdout
from unittest.mock import patch

from tools import final_status


def pull_request(state, check_name="test-and-docker", conclusion="SUCCESS"):
    head = "abcdef0123456789"
    return {
        "number": 125,
        "title": "F-13 contract",
        "headRefName": "feature/124-f13-analysis-contract",
        "baseRefName": "sprint-2-staging",
        "state": state,
        "isDraft": False,
        "author": {"login": "Punge089"},
        "headRefOid": head,
        "reviews": [{"author": {"login": "book6349"}, "state": "APPROVED", "commit": {"oid": head}}],
        "statusCheckRollup": [{"name": check_name, "status": "COMPLETED", "conclusion": conclusion}],
        "mergedAt": "2026-12-08T09:00:00Z" if state == "MERGED" else None,
    }


class FinalStatusTest(unittest.TestCase):
    def report_for(self, pr):
        result = io.StringIO()
        responses = ["book6349\n", json.dumps([pr]), json.dumps([])]
        with patch.object(final_status, "gh", side_effect=responses), redirect_stdout(result):
            final_status.main()
        return result.getvalue()

    def test_skipped_required_ci_cannot_unlock_merge(self):
        report = self.report_for(pull_request("OPEN", conclusion="SKIPPED"))
        self.assertNotIn("MERGE PR #125", report)

    def test_neutral_required_ci_cannot_unlock_merge(self):
        report = self.report_for(pull_request("OPEN", conclusion="NEUTRAL"))
        self.assertNotIn("MERGE PR #125", report)

    def test_unrelated_success_cannot_unlock_merge(self):
        report = self.report_for(pull_request("OPEN", check_name="Unrelated check"))
        self.assertNotIn("MERGE PR #125", report)

    def test_closing_contract_without_merge_keeps_f13_blocked(self):
        report = self.report_for(pull_request("CLOSED"))
        self.assertNotIn("DONE (closed)", report)
        self.assertIn("T13 blocked by T06", report)

    def test_required_success_and_current_approval_allow_merge(self):
        report = self.report_for(pull_request("OPEN"))
        self.assertIn("MERGE PR #125", report)

    def test_merged_contract_unlocks_f13(self):
        report = self.report_for(pull_request("MERGED"))
        self.assertIn("CONTINUE T13", report)
        self.assertNotIn("T13 blocked by T06", report)


if __name__ == "__main__":
    unittest.main()
