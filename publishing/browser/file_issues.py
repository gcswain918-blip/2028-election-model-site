#!/usr/bin/env python3
"""File deduplicated GitHub issues for browser-test failures.

OFF by default. Set PUBLISHING_FILE_ISSUES=1 to enable. Screenshots are
attached as issue comments when the gh CLI can upload them; otherwise the
issue body names the local screenshot path.

This script is not run during the Site 43 publishing task.
"""
from __future__ import annotations

import hashlib
import json
import os
import subprocess
import sys
from pathlib import Path


def fingerprint(item: dict) -> str:
    raw = f"{item.get('viewport')}|{item.get('path')}|{item.get('error')}"
    return hashlib.sha256(raw.encode("utf-8")).hexdigest()[:12]


def existing_titles(repo: str) -> set[str]:
    proc = subprocess.run(
        ["gh", "issue", "list", "--repo", repo, "--state", "open", "--limit", "200", "--json", "title"],
        capture_output=True,
        text=True,
    )
    if proc.returncode != 0:
        return set()
    return {row["title"] for row in json.loads(proc.stdout or "[]")}


def main() -> int:
    if os.environ.get("PUBLISHING_FILE_ISSUES") != "1":
        print("issue filing is off (PUBLISHING_FILE_ISSUES!=1)")
        return 0
    report = json.loads(Path(sys.argv[1]).read_text(encoding="utf-8"))
    repo = os.environ.get("PUBLISHING_ISSUE_REPO", "gcswain918-blip/2028-election-model-site")
    titles = existing_titles(repo)
    for item in report.get("failures") or []:
        fp = fingerprint(item)
        title = f"[site43-browser] {fp} {item.get('viewport')} {item.get('path')}"
        if title in titles:
            print(f"skip duplicate {title}")
            continue
        body = (
            f"Viewport: {item.get('viewport')}\n"
            f"Path: {item.get('path')}\n"
            f"Error: {item.get('error')}\n"
            f"Screenshot: {item.get('screenshot')}\n"
        )
        subprocess.run(
            ["gh", "issue", "create", "--repo", repo, "--title", title, "--body", body],
            check=False,
        )
    return 0


if __name__ == "__main__":
    sys.exit(main())
