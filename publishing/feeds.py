#!/usr/bin/env python3
"""RSS feed and calendar from the published changelog. Does not change model data."""
from __future__ import annotations

import json
from pathlib import Path
from xml.sax.saxutils import escape


def write_feeds(site: Path, release: Path, base_url: str) -> None:
    # Claude's build already writes feed.xml and calendar.ics. Keep those.
    if (site / "feed.xml").is_file() and (site / "calendar.ics").is_file():
        return
    changelog = json.loads((release / "changelog.json").read_text(encoding="utf-8"))
    rows = list(changelog.get("rows") or [])[:40]
    items = []
    for row in rows:
        title = f"{row.get('version', '')}: {row.get('kind', '')} update"
        items.append(
            "<item>"
            f"<title>{escape(title)}</title>"
            f"<link>{escape(base_url.rstrip('/') + '/changelog/')}</link>"
            f"<guid>{escape(str(row.get('version')) + '-' + str(row.get('date')))}</guid>"
            f"<pubDate>{escape(str(row.get('date') or ''))}</pubDate>"
            f"<description>{escape(str(row.get('text') or '')[:500])}</description>"
            "</item>"
        )
    feed = (
        '<?xml version="1.0" encoding="UTF-8"?>\n'
        '<rss version="2.0"><channel>'
        "<title>2028 Election Model: releases</title>"
        f"<link>{escape(base_url.rstrip('/') + '/')}</link>"
        "<description>Published model and site release notes.</description>"
        + "".join(items)
        + "</channel></rss>\n"
    )
    (site / "feed.xml").write_text(feed, encoding="utf-8")

    receipts = {}
    receipts_path = release / "receipts.json"
    if receipts_path.exists():
        receipts = json.loads(receipts_path.read_text(encoding="utf-8"))
    events = []
    for race in (receipts.get("scorecard") or {}).get("races") or []:
        day = str(race.get("election") or "").replace("-", "")
        if len(day) != 8:
            continue
        events.append(
            "BEGIN:VEVENT\n"
            f"UID:{race.get('id')}@2028-election-model\n"
            f"DTSTART;VALUE=DATE:{day}\n"
            f"SUMMARY:{race.get('label')}\n"
            "END:VEVENT"
        )
    cal = (
        "BEGIN:VCALENDAR\nVERSION:2.0\nPRODID:-//2028 Election Model//EN\n"
        + "\n".join(events)
        + "\nEND:VCALENDAR\n"
    )
    (site / "calendar.ics").write_text(cal, encoding="utf-8")
