#!/usr/bin/env python3
"""Single adapter for a published release bundle.

Every site and publishing reader goes through this module. Charlie can change
the on-disk layout in a later model-fix PR; only this file should need to
learn the new shape. The expected format is documented in BUNDLE_FORMAT.md.

The adapter:
  * reads one release/<version>/ folder and nothing else from the model
  * checks manifest hashes
  * refuses an unknown schema major
  * returns market data as outbound URLs only
"""
from __future__ import annotations

import csv
import hashlib
import json
from pathlib import Path

KNOWN_MAJOR = 1

JSON_FILES = (
    "manifest.json",
    "topline.json",
    "states.json",
    "races.json",
    "candidates.json",
    "distributions.json",
    "history.json",
    "attribution.json",
    "changelog.json",
    "market_links.json",
    "market_scorecard.json",
    "receipts.json",
    "sources.json",
    "draws_pres.json",
    "night.json",
    "geo_states.json",
    "geo_counties.json",
    "geo_districts.json",
)
CSV_FILES = ("polls.csv", "pollsters.csv")
BIN_FILES = ("draws_pres.bin",)


def sha256_file(path: Path) -> str:
    return hashlib.sha256(path.read_bytes()).hexdigest()


def parse_schema(version: str) -> tuple[int, int, int]:
    parts = str(version).split(".")
    if len(parts) != 3 or not all(p.isdigit() for p in parts):
        raise ValueError(f"unreadable schema_version {version!r}")
    return int(parts[0]), int(parts[1]), int(parts[2])


def _rows(obj):
    if isinstance(obj, dict) and isinstance(obj.get("rows"), list):
        return obj["rows"]
    if isinstance(obj, list):
        return obj
    return []


class Bundle:
    """A verified release bundle."""

    def __init__(self, folder: Path):
        self.folder = Path(folder).resolve()
        if not self.folder.is_dir():
            raise FileNotFoundError(f"release folder missing: {self.folder}")
        self.manifest = self._load_json("manifest.json")
        major, _, _ = parse_schema(self.manifest.get("schema_version", ""))
        if major != KNOWN_MAJOR:
            raise ValueError(
                f"unknown schema major {major} in {self.folder}; "
                f"this adapter accepts major {KNOWN_MAJOR}"
            )
        self.verify_hashes()
        self.version = self.manifest["model_version"]
        self.asof = str(self.manifest.get("asof") or "")[:10]
        self.schema_version = self.manifest["schema_version"]

    def path(self, name: str) -> Path:
        return self.folder / name

    def exists(self, name: str) -> bool:
        return self.path(name).is_file()

    def _load_json(self, name: str):
        path = self.path(name)
        if not path.is_file():
            raise FileNotFoundError(f"{self.folder.name} is missing {name}")
        return json.loads(path.read_text(encoding="utf-8"))

    def json(self, name: str, default=None):
        path = self.path(name)
        if not path.is_file():
            if default is not None:
                return default
            raise FileNotFoundError(f"{self.folder.name} is missing {name}")
        return json.loads(path.read_text(encoding="utf-8"))

    def rows(self, name: str) -> list:
        return list(_rows(self.json(name, default={"rows": []})))

    def csv_rows(self, name: str) -> list[dict]:
        path = self.path(name)
        if not path.is_file():
            return []
        with path.open(newline="", encoding="utf-8") as fh:
            return list(csv.DictReader(fh))

    def topline(self) -> dict:
        return {r["metric"]: r["value"] for r in self.rows("topline.json")}

    def states(self) -> list[dict]:
        return self.rows("states.json")

    def races(self) -> list[dict]:
        return self.rows("races.json")

    def history(self) -> list[dict]:
        return self.rows("history.json")

    def changelog(self) -> list[dict]:
        return self.rows("changelog.json")

    def polls(self) -> list[dict]:
        return self.csv_rows("polls.csv")

    def market_links(self) -> list[dict]:
        """Outbound URLs only. Any numeric market field is dropped."""
        raw = self.json("market_links.json", default={"rows": []})
        out = []
        for row in _rows(raw):
            if not isinstance(row, dict):
                continue
            url = str(row.get("url") or "")
            if not url.startswith("https://"):
                continue
            item = {"race_id": row.get("race_id") or row.get("contest"), "url": url}
            if row.get("venue"):
                item["venue"] = row["venue"]
            if row.get("contest") and "race_id" not in row:
                item["contest"] = row["contest"]
            out.append(item)
        return out

    def market_scorecard(self) -> dict:
        if not self.exists("market_scorecard.json"):
            return {}
        data = self.json("market_scorecard.json")
        return data if isinstance(data, dict) else {}

    def receipts(self) -> dict:
        if not self.exists("receipts.json"):
            return {}
        data = self.json("receipts.json")
        return data if isinstance(data, dict) else {}

    def attribution(self) -> dict:
        if not self.exists("attribution.json"):
            return {}
        data = self.json("attribution.json")
        return data if isinstance(data, dict) else {}

    def _receipts_summary(self) -> dict:
        rec = self.receipts()
        summary = (rec.get("scorecard") or {}).get("summary") or {}
        return summary if isinstance(summary, dict) else {}

    def published_model_brier_2026(self):
        """Overall 2026 model Brier, only if this bundle published it."""
        summary = self._receipts_summary()
        if summary.get("brier_2026") is not None:
            return summary["brier_2026"]
        top = self.topline()
        for key in ("brier_2026", "model_brier_2026"):
            if top.get(key) is not None:
                return top[key]
        return None

    def published_model_brier_2026_n(self):
        """Race count published next to the overall 2026 model Brier, if present."""
        return self._receipts_summary().get("brier_2026_n")

    def published_model_brier_2026_senate(self):
        """Senate-only 2026 model Brier, the like-for-like figure beside Kalshi."""
        summary = self._receipts_summary()
        if summary.get("brier_2026_senate") is not None:
            return summary["brier_2026_senate"]
        return None

    def published_model_brier_2026_senate_n(self):
        """Senate race count published next to the Senate-only 2026 model Brier."""
        return self._receipts_summary().get("brier_2026_senate_n")

    def verify_hashes(self) -> None:
        files = self.manifest.get("files") or []
        if not files:
            raise ValueError(f"{self.folder}: manifest lists no files")
        for entry in files:
            name = entry.get("path") or entry.get("name")
            path = self.path(name)
            if not path.is_file():
                raise ValueError(f"{self.folder}: missing {name}")
            got = sha256_file(path)
            want = entry.get("sha256")
            if want and got != want:
                raise ValueError(f"{self.folder}: hash mismatch for {name}")
            if entry.get("bytes") is not None and path.stat().st_size != entry["bytes"]:
                raise ValueError(f"{self.folder}: byte count mismatch for {name}")


def load(folder) -> Bundle:
    return Bundle(Path(folder))


def find_previous(release_folder: Path) -> Path | None:
    """Sibling release folder with the previous model version, if present."""
    release_folder = Path(release_folder).resolve()
    parent = release_folder.parent
    current = load(release_folder)
    attr_prev = (current.attribution() or {}).get("prev_version")
    if attr_prev:
        cand = parent / attr_prev
        if cand.is_dir() and (cand / "manifest.json").is_file():
            return cand
    versions = []
    for child in parent.iterdir():
        if child.is_dir() and (child / "manifest.json").is_file() and child != release_folder:
            try:
                versions.append((load(child).version, child))
            except (ValueError, FileNotFoundError, KeyError):
                continue
    versions.sort()
    earlier = [p for v, p in versions if v < current.version]
    return earlier[-1] if earlier else None
