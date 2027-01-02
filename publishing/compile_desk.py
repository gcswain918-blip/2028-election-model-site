#!/usr/bin/env python3
"""Compile a release bundle into build-time desk.db and static JSON.

Portable: reads only the release folder. No workbook, no m28/, no live Site 42
files, no network. Deterministic: no wall-clock timestamps.

Usage:
  python3 publishing/compile_desk.py <release_folder> <out_dir>
"""
from __future__ import annotations

import argparse
import csv
import hashlib
import json
import sqlite3
import sys
from pathlib import Path

sys.dont_write_bytecode = True

HERE = Path(__file__).resolve().parent
SCHEMA = HERE / "desk_schema.sql"
KNOWN_MAJOR = 1

# Garrett, Dec 27, 2026: keep the historical 2026 Kalshi Senate Brier from the
# published market_scorecard.json. Do not invent a model Brier here.
# brier_market and n stay empty until verify_bundle reads the release.
HISTORICAL_BRIER = {
    "scorecard_id": "kalshi_2026_senate",
    "brier_market": None,
    "brier_model": None,
    "n": None,
    "scope": "2026 Senate graded races (historical scorecard only)",
    "note": (
        "Historical 2026 Kalshi Senate Brier score retained per Garrett's "
        "Dec 27, 2026 decision. Live prices and blend weights are not published."
    ),
}

JSON_ROW_FILES = (
    "topline.json",
    "states.json",
    "races.json",
    "candidates.json",
    "history.json",
    "market_links.json",
    "sources.json",
    "changelog.json",
)
BLOB_FILES = (
    "draws_pres.bin",
    "draws_pres.json",
    "night.json",
    "geo_states.json",
    "geo_counties.json",
    "geo_districts.json",
    "distributions.json",
    "attribution.json",
    "receipts.json",
)


def sha256_bytes(data: bytes) -> str:
    return hashlib.sha256(data).hexdigest()


def sha256_file(path: Path) -> str:
    return sha256_bytes(path.read_bytes())


def canon(obj) -> str:
    return json.dumps(obj, sort_keys=True, separators=(",", ":"), ensure_ascii=False) + "\n"


def load_json(path: Path):
    return json.loads(path.read_text(encoding="utf-8"))


def parse_schema(version: str) -> tuple[int, int, int]:
    parts = str(version).split(".")
    if len(parts) != 3 or not all(p.isdigit() for p in parts):
        raise SystemExit(f"unreadable schema_version {version!r}")
    return int(parts[0]), int(parts[1]), int(parts[2])


def verify_bundle(release: Path) -> dict:
    from bundle import load as load_bundle

    try:
        bundle = load_bundle(release)
    except (ValueError, FileNotFoundError, KeyError) as exc:
        raise SystemExit(str(exc)) from exc
    manifest = bundle.manifest
    listed = {entry["path"] for entry in (manifest.get("files") or [])}
    extra = sorted(
        p.name
        for p in release.iterdir()
        if p.is_file() and p.name != "manifest.json" and p.name not in listed
    )
    if extra:
        if extra == ["single.html"]:
            raise SystemExit(
                "release folder has unlisted single.html. "
                "Remove it, or add single.html to manifest.json with its sha256 and bytes. "
                "Until the bundle publishes that file, Election Night uses the public "
                "root single.html as a runner-only fallback."
            )
        raise SystemExit(f"release folder has files not in manifest: {extra}")
    scorecard = bundle.market_scorecard()
    score = scorecard.get("summary") or {}
    if score.get("brier") is None:
        raise SystemExit("market_scorecard.json summary.brier is required")
    HISTORICAL_BRIER["brier_market"] = score["brier"]
    n = sum(1 for row in scorecard.get("rows") or [] if row.get("kind") == "senate")
    if n < 1:
        raise SystemExit("market_scorecard.json has no Senate rows to grade")
    HISTORICAL_BRIER["n"] = n
    return manifest


def _bool(value):
    if value is None:
        return None
    return 1 if value else 0


def _csv_rows(path: Path) -> list[dict]:
    with path.open(encoding="utf-8", newline="") as fh:
        return list(csv.DictReader(fh))


def build(release: Path, out_dir: Path) -> dict:
    release = release.resolve()
    out_dir = out_dir.resolve()
    out_dir.mkdir(parents=True, exist_ok=True)
    json_dir = out_dir / "desk-json"
    json_dir.mkdir(parents=True, exist_ok=True)
    db_path = out_dir / "desk.db"
    if db_path.exists():
        db_path.unlink()

    manifest = verify_bundle(release)
    con = sqlite3.connect(db_path)
    con.executescript(SCHEMA.read_text(encoding="utf-8"))

    con.execute(
        "INSERT INTO release VALUES (?,?,?,?,?,?,?,?,?,?,?)",
        (
            manifest["schema_version"],
            manifest["model_version"],
            manifest.get("asof"),
            manifest.get("built_at"),
            manifest.get("seed"),
            manifest.get("n_sims"),
            manifest.get("workbook_sha256"),
            manifest.get("engine_sha256"),
            manifest.get("forecast_fp"),
            manifest.get("git_commit"),
            canon(manifest).strip(),
        ),
    )
    for entry in manifest["files"]:
        con.execute(
            "INSERT INTO bundle_files VALUES (?,?,?,?,?)",
            (
                entry["path"],
                entry["bytes"],
                entry["sha256"],
                entry.get("rows"),
                json.dumps(entry.get("source_ids") or []),
            ),
        )

    def rows_of(name: str) -> list:
        path = release / name
        if not path.exists():
            return []
        data = load_json(path)
        if isinstance(data, dict) and "rows" in data:
            return data["rows"]
        if isinstance(data, list):
            return data
        return []

    for row in rows_of("topline.json"):
        con.execute(
            "INSERT INTO topline VALUES (?,?,?,?,?)",
            (
                row["metric"],
                json.dumps(row.get("value")),
                json.dumps(row.get("low")),
                json.dumps(row.get("high")),
                row.get("source_id"),
            ),
        )
    for row in rows_of("states.json"):
        con.execute(
            "INSERT INTO states VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)",
            tuple(
                row.get(k)
                for k in (
                    "race_id",
                    "code",
                    "name",
                    "ev",
                    "region",
                    "margin",
                    "sd",
                    "p_rep",
                    "p_dem",
                    "rating",
                    "lean",
                    "margin_2020",
                    "margin_2024",
                    "tip_share",
                    "source_id",
                )
            ),
        )
    for row in rows_of("races.json"):
        con.execute(
            "INSERT INTO races VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?)",
            (
                row["race_id"],
                row["office"],
                row.get("state"),
                row.get("district"),
                row.get("year"),
                row.get("margin"),
                row.get("sd"),
                row.get("p_rep"),
                row.get("p_dem"),
                row.get("rating"),
                row.get("held_by"),
                _bool(row.get("incumbent_running")),
                _bool(row.get("open_seat")),
                row.get("source_id"),
            ),
        )
    for row in rows_of("candidates.json"):
        con.execute(
            "INSERT INTO candidates VALUES (?,?,?,?,?)",
            (
                row.get("race_id"),
                row.get("name"),
                row.get("party"),
                row.get("status"),
                row.get("source_id"),
            ),
        )
    for i, row in enumerate(rows_of("history.json")):
        con.execute(
            "INSERT INTO history VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)",
            (
                i,
                row.get("date"),
                row.get("version"),
                row.get("label"),
                row.get("env"),
                row.get("p_rep_pres"),
                row.get("med_ev_rep"),
                row.get("tipping"),
                row.get("p_dem_senate"),
                row.get("exp_dem_senate"),
                row.get("p_rep_house"),
                row.get("exp_rep_house"),
                row.get("p_rep_trifecta"),
                row.get("p_dem_trifecta"),
                json.dumps(row.get("states")),
                row.get("fp"),
            ),
        )
    polls_path = release / "polls.csv"
    if polls_path.exists():
        for row in _csv_rows(polls_path):
            con.execute(
                "INSERT INTO polls VALUES (?,?,?,?,?,?,?,?,?,?,?,?)",
                (
                    row.get("poll_id"),
                    row.get("race_id"),
                    row.get("end"),
                    row.get("pollster"),
                    row.get("pollster_canon"),
                    row.get("population"),
                    row.get("sponsor"),
                    int(row["n"]) if row.get("n") else None,
                    float(row["dem"]) if row.get("dem") else None,
                    float(row["rep"]) if row.get("rep") else None,
                    row.get("url"),
                    row.get("source_id"),
                ),
            )
    pollsters_path = release / "pollsters.csv"
    if pollsters_path.exists():
        for row in _csv_rows(pollsters_path):
            con.execute(
                "INSERT INTO pollsters VALUES (?,?,?,?,?,?,?)",
                (
                    row.get("name"),
                    row.get("grade"),
                    row.get("polls_rated"),
                    row.get("weight"),
                    row.get("rank"),
                    row.get("house_effect"),
                    row.get("source_id"),
                ),
            )
    for row in rows_of("market_links.json"):
        con.execute(
            "INSERT INTO market_links VALUES (?,?,?)",
            (row.get("race_id"), row.get("venue"), row["url"]),
        )
    for row in rows_of("sources.json"):
        con.execute(
            "INSERT INTO sources VALUES (?,?,?,?,?,?)",
            (
                row["source_id"],
                row.get("name"),
                row.get("url"),
                row.get("license"),
                1 if row.get("public_ok") else 0,
                row.get("attribution_text"),
            ),
        )
    for row in rows_of("changelog.json"):
        con.execute(
            "INSERT INTO changelog VALUES (?,?,?,?)",
            (row.get("version"), row.get("date"), row.get("kind"), row.get("text")),
        )
    receipts_path = release / "receipts.json"
    if receipts_path.exists():
        receipts = load_json(receipts_path)
        for row in receipts.get("builds") or []:
            con.execute(
                "INSERT INTO receipts_builds VALUES (?,?,?,?,?,?,?,?)",
                (
                    row.get("version"),
                    row.get("date"),
                    row.get("workbook_sha256"),
                    row.get("engine_sha256"),
                    row.get("forecast_fp"),
                    row.get("engine_pD_pres"),
                    row.get("engine_pD_sen"),
                    row.get("engine_pR_house"),
                ),
            )
    if (release / "attribution.json").exists():
        con.execute(
            "INSERT INTO attribution VALUES (?)",
            ((release / "attribution.json").read_text(encoding="utf-8"),),
        )
    if (release / "distributions.json").exists():
        dist = load_json(release / "distributions.json")
        for row in dist.get("rows") or []:
            con.execute(
                "INSERT INTO distributions VALUES (?,?,?)",
                (row.get("office"), row.get("unit"), canon(row).strip()),
            )
    for name in BLOB_FILES:
        path = release / name
        if path.exists():
            con.execute(
                "INSERT INTO blobs VALUES (?,?,?)",
                (name, sha256_file(path), path.stat().st_size),
            )

    con.execute(
        "INSERT INTO historical_scorecards VALUES (?,?,?,?,?,?)",
        (
            HISTORICAL_BRIER["scorecard_id"],
            HISTORICAL_BRIER["brier_market"],
            HISTORICAL_BRIER["brier_model"],
            HISTORICAL_BRIER["n"],
            HISTORICAL_BRIER["scope"],
            HISTORICAL_BRIER["note"],
        ),
    )
    con.commit()

    outputs: dict[str, object] = {}

    def q(sql: str, *args):
        return con.execute(sql, args).fetchall()

    topline_rows = []
    for metric, value, low, high, source_id in q(
        "SELECT metric, value, low, high, source_id FROM topline ORDER BY rowid"
    ):
        topline_rows.append(
            {
                "metric": metric,
                "value": json.loads(value) if value is not None else None,
                "low": json.loads(low) if low is not None else None,
                "high": json.loads(high) if high is not None else None,
                "source_id": source_id,
            }
        )
    outputs["topline.json"] = {"rows": topline_rows}

    state_cols = [
        "race_id",
        "code",
        "name",
        "ev",
        "region",
        "margin",
        "sd",
        "p_rep",
        "p_dem",
        "rating",
        "lean",
        "margin_2020",
        "margin_2024",
        "tip_share",
        "source_id",
    ]
    outputs["states.json"] = {
        "rows": [dict(zip(state_cols, r)) for r in q("SELECT * FROM states ORDER BY rowid")]
    }

    race_rows = []
    for r in q("SELECT * FROM races ORDER BY rowid"):
        race_rows.append(
            {
                "race_id": r[0],
                "office": r[1],
                "state": r[2],
                "district": r[3],
                "year": r[4],
                "margin": r[5],
                "sd": r[6],
                "p_rep": r[7],
                "p_dem": r[8],
                "rating": r[9],
                "held_by": r[10],
                "incumbent_running": None if r[11] is None else bool(r[11]),
                "open_seat": None if r[12] is None else bool(r[12]),
                "source_id": r[13],
            }
        )
    outputs["races.json"] = {"rows": race_rows}

    links = [
        {"race_id": race_id, "venue": venue, "url": url}
        for race_id, venue, url in q(
            "SELECT race_id, venue, url FROM market_links ORDER BY rowid"
        )
    ]
    outputs["market_links.json"] = {
        "schema_version": manifest["schema_version"],
        "model_version": manifest["model_version"],
        "asof": manifest.get("asof"),
        "policy_note": "Outbound market links only. Live prices are not published.",
        "rows": links,
        "historical_2026_scorecard": {
            "brier_market": HISTORICAL_BRIER["brier_market"],
            "n": HISTORICAL_BRIER["n"],
            "scope": HISTORICAL_BRIER["scope"],
            "note": HISTORICAL_BRIER["note"],
        },
    }

    outputs["sources.json"] = {
        "rows": [
            {
                "source_id": r[0],
                "name": r[1],
                "url": r[2],
                "license": r[3],
                "public_ok": bool(r[4]),
                "attribution_text": r[5],
            }
            for r in q("SELECT * FROM sources ORDER BY source_id")
        ]
    }

    # Gas: the v0.19.4 bundle has no AAA rows. Export an EIA-only stub so Gate 2
    # has a stable public file. Verified EIA values can be filled later.
    outputs["gas_eia_only.json"] = {
        "schema_version": manifest["schema_version"],
        "series": [],
        "attribution": None,
        "status": "no_gas_rows_in_bundle",
        "note": (
            "AAA gas prices are not published. EIA weekly retail gasoline may be "
            "added later with the attribution 'Source: U.S. Energy Information Administration.'"
        ),
    }

    outputs["version.json"] = {
        "schema_version": manifest["schema_version"],
        "model_version": manifest["model_version"],
        "asof": manifest.get("asof"),
        "workbook_sha256": manifest.get("workbook_sha256"),
        "engine_sha256": manifest.get("engine_sha256"),
        "forecast_fp": manifest.get("forecast_fp"),
        "git_commit": manifest.get("git_commit"),
        "built_at": manifest.get("built_at"),
        "n_sims": manifest.get("n_sims"),
        "seed": manifest.get("seed"),
    }

    files_sha = {}
    for name in sorted(outputs):
        blob = canon(outputs[name]).encode("utf-8")
        (json_dir / name).write_bytes(blob)
        files_sha[name] = sha256_bytes(blob)

    dump = "\n".join(con.iterdump())
    logical = sha256_bytes(dump.encode("utf-8"))
    desk_manifest = {
        "schema_version": manifest["schema_version"],
        "model_version": manifest["model_version"],
        "algorithm": "sha256",
        "files": dict(sorted(files_sha.items())),
        "desk_db_logical_sha256": logical,
        "release_manifest_sha256": sha256_file(release / "manifest.json"),
        "bundle_files": {e["path"]: e["sha256"] for e in manifest["files"]},
    }
    (json_dir / "manifest.json").write_bytes(canon(desk_manifest).encode("utf-8"))
    con.close()
    return desk_manifest


def main(argv=None) -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("release")
    ap.add_argument("out_dir")
    args = ap.parse_args(argv)
    manifest = build(Path(args.release), Path(args.out_dir))
    print(f"desk.db logical sha256 {manifest['desk_db_logical_sha256']}")
    print(f"compiled {len(manifest['files'])} JSON files")
    return 0


if __name__ == "__main__":
    sys.exit(main())
