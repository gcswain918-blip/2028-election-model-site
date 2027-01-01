#!/usr/bin/env python3
"""Validate the GitHub Actions workflow YAML."""
from __future__ import annotations

import unittest
from pathlib import Path

import yaml

ROOT = Path(__file__).resolve().parents[2]
WORKFLOWS = [
    ROOT / ".github" / "workflows" / "site43-publish.yml",
    ROOT / "publishing" / "workflows" / "site-pages.yml",
]


class WorkflowYaml(unittest.TestCase):
    def test_yaml_loads_and_has_required_jobs(self):
        for path in WORKFLOWS:
            self.assertTrue(path.is_file(), path)
            data = yaml.safe_load(path.read_text(encoding="utf-8"))
            self.assertIn("jobs", data, path)
            self.assertIn("build", data["jobs"], path)
            text = path.read_text(encoding="utf-8")
            self.assertIn("upload-pages-artifact", text)
            self.assertIn("deploy-pages", text)
            self.assertIn("workflow_dispatch", text)
            self.assertIn("prebuilt", text)
            # Private-repo workflow must not deploy the live site.
            if path.name == "site43-publish.yml":
                deploy = data["jobs"].get("deploy") or {}
                cond = str(deploy.get("if", ""))
                self.assertIn("2028-election-model-site", cond)
                self.assertIn("SITE43_CUTOVER", cond)


if __name__ == "__main__":
    unittest.main(verbosity=2)
