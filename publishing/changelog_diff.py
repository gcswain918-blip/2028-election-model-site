#!/usr/bin/env python3
"""Compute 'what moved and why' from two release bundles.

Uses only published numbers. Writes data/what-moved.json for the site.
"""
from __future__ import annotations

import json
from pathlib import Path

from bundle import find_previous, load


HEADLINE = (
    ("p_dem_pres", "Democratic chance of the presidency"),
    ("p_rep_pres", "Republican chance of the presidency"),
    ("p_dem_senate", "Democratic chance of the Senate"),
    ("p_rep_house", "Republican chance of the House"),
    ("exp_dem_senate", "Expected Democratic Senate seats"),
    ("exp_rep_house", "Expected Republican House seats"),
    ("med_ev_rep", "Median Republican electoral votes"),
    ("tipping_state", "Tipping-point state"),
)


def _delta(a, b):
    if isinstance(a, (int, float)) and isinstance(b, (int, float)):
        return b - a
    return None


def diff(current_dir: Path, previous_dir: Path | None = None) -> dict:
    cur = load(current_dir)
    prev_path = Path(previous_dir) if previous_dir else find_previous(Path(current_dir))
    prev = load(prev_path) if prev_path else None
    ct, pt = cur.topline(), (prev.topline() if prev else {})
    headlines = []
    for key, label in HEADLINE:
        if key not in ct:
            continue
        row = {"metric": key, "label": label, "now": ct[key]}
        if prev and key in pt:
            row["was"] = pt[key]
            d = _delta(pt[key], ct[key])
            if d is not None:
                row["delta"] = d
        headlines.append(row)

    movers = []
    if prev:
        prev_states = {s["code"]: s for s in prev.states()}
        for s in cur.states():
            old = prev_states.get(s["code"])
            if not old:
                continue
            dm = (s.get("margin") or 0) - (old.get("margin") or 0)
            dp = (s.get("p_rep") or 0) - (old.get("p_rep") or 0)
            if abs(dm) < 0.05 and abs(dp) < 0.002:
                continue
            movers.append(
                {
                    "code": s["code"],
                    "name": s["name"],
                    "margin_was": old.get("margin"),
                    "margin_now": s.get("margin"),
                    "margin_delta": dm,
                    "p_rep_was": old.get("p_rep"),
                    "p_rep_now": s.get("p_rep"),
                    "p_rep_delta": dp,
                }
            )
        movers.sort(key=lambda r: abs(r["margin_delta"]), reverse=True)

    why = []
    attr = cur.attribution()
    for step in attr.get("steps") or []:
        why.append(
            {
                "step": step.get("step"),
                "p_dem_pres": step.get("p_dem_pres"),
                "p_dem_senate": step.get("p_dem_senate"),
                "p_rep_house": step.get("p_rep_house"),
            }
        )
    payload = {
        "version": cur.version,
        "asof": cur.asof,
        "prev_version": prev.version if prev else None,
        "headlines": headlines,
        "movers": movers[:12],
        "steps": why,
        "source": "Computed from the published release bundles only.",
    }
    payload["reader"] = reader_copy(payload)
    return payload


def _pct(value) -> str:
    return f"{100 * float(value):.1f}%"


def _pts(delta) -> str:
    pts = 100 * float(delta)
    if abs(pts) < 0.05:
        return "unchanged"
    direction = "up" if pts > 0 else "down"
    return f"{direction} {abs(pts):.1f} points"


def reader_copy(payload: dict) -> dict:
    """Plain-English summary built only from published headline numbers."""
    prev = payload.get("prev_version") or "the previous release"
    version = payload.get("version") or "this release"
    sentences = []
    by_metric = {row["metric"]: row for row in payload.get("headlines") or []}

    def chance(metric, label):
        row = by_metric.get(metric)
        if not row or "was" not in row:
            return
        if row.get("delta") is None or abs(float(row["delta"])) < 0.0005:
            sentences.append(f"{label} is unchanged at {_pct(row['now'])}.")
        else:
            sentences.append(
                f"{label} moved from {_pct(row['was'])} to {_pct(row['now'])} "
                f"({_pts(row['delta'])})."
            )

    chance("p_dem_pres", "The Democratic chance of winning the presidency")
    chance("p_dem_senate", "The Democratic chance of winning the Senate")
    chance("p_rep_house", "The Republican chance of winning the House")

    seats = by_metric.get("exp_rep_house")
    if seats and "was" in seats and seats.get("delta") is not None:
        if abs(float(seats["delta"])) < 0.05:
            sentences.append(
                f"Expected Republican House seats are unchanged at {float(seats['now']):.1f}."
            )
        else:
            sentences.append(
                f"Expected Republican House seats moved from {float(seats['was']):.1f} "
                f"to {float(seats['now']):.1f}."
            )

    tip = by_metric.get("tipping_state")
    if tip and tip.get("now"):
        if tip.get("was") and tip["was"] != tip["now"]:
            sentences.append(
                f"The tipping-point state moved from {tip['was']} to {tip['now']}."
            )
        else:
            sentences.append(f"The tipping-point state is still {tip['now']}.")

    movers = payload.get("movers") or []
    if movers:
        top = movers[0]
        sentences.append(
            f"The largest published state-margin move is {top['name']}, "
            f"from {top['margin_was']:+.1f} to {top['margin_now']:+.1f} "
            f"(Republican-positive points)."
        )
    else:
        sentences.append("No state margin moved by 0.05 points or more.")

    step_bits = []
    labels = {
        "Settings and model changes": "model settings",
        "National environment": "the national environment",
        "Race-by-race changes": "race-by-race updates",
    }
    for step in payload.get("steps") or []:
        name = labels.get(step.get("step") or "", None)
        if not name:
            continue
        house = step.get("p_rep_house")
        if house is None:
            continue
        if abs(float(house)) < 0.0005:
            step_bits.append(f"{name} did not change the House chance")
        else:
            step_bits.append(
                f"{name} moved the Republican House chance by {100 * float(house):+.1f} points"
            )
    if step_bits:
        sentences.append("In the published step-by-step breakdown, " + "; ".join(step_bits) + ".")

    lead = f"From {prev} to {version}, here is what the published numbers show."
    return {
        "lead": lead,
        "sentences": sentences,
        "text": lead + " " + " ".join(sentences),
    }


def write(current_dir: Path, out_json: Path, previous_dir: Path | None = None) -> dict:
    payload = diff(current_dir, previous_dir)
    out_json.parent.mkdir(parents=True, exist_ok=True)
    out_json.write_text(json.dumps(payload, indent=1) + "\n", encoding="utf-8")
    return payload
