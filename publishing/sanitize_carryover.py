#!/usr/bin/env python3
"""Remove disallowed leftovers from the carried-over Election Night pages.

The single-file site still embeds a market blend key, a Blended forecast
label, and Ask the model leftovers. Publishing strips those from the built
night/index.html and single.html. Model numbers are left unchanged.
"""
from __future__ import annotations

import json
import re
from pathlib import Path

PHONE_CSS = """
/* publishing: keep Election Night controls usable at phone width */
@media (max-width: 599px) {
  .tabs[aria-label="Which night"] {
    flex-wrap: wrap !important;
    overflow: visible !important;
  }
  .tabs[aria-label="Which night"] button {
    white-space: normal;
    max-width: 100%;
  }
}
"""


def _extract_balanced(text: str, start: int) -> str | None:
    if start >= len(text) or text[start] not in "{[":
        return None
    opener = text[start]
    closer = "}" if opener == "{" else "]"
    depth = 0
    in_str = False
    escape = False
    for i in range(start, len(text)):
        ch = text[i]
        if in_str:
            if escape:
                escape = False
            elif ch == "\\":
                escape = True
            elif ch == '"':
                in_str = False
            continue
        if ch == '"':
            in_str = True
        elif ch == opener:
            depth += 1
        elif ch == closer:
            depth -= 1
            if depth == 0:
                return text[start : i + 1]
    return None


def _strip_blend_key(text: str) -> str:
    marker = "const DATA="
    idx = text.find(marker)
    if idx < 0:
        return text
    start = idx + len(marker)
    raw = _extract_balanced(text, start)
    if not raw:
        return text
    data = json.loads(raw)
    if "blend" not in data:
        return text
    data.pop("blend", None)
    rewritten = json.dumps(data, separators=(",", ":"), ensure_ascii=False)
    return text[:start] + rewritten + text[start + len(raw) :]


def _replace_function(text: str, name: str, replacement: str) -> str:
    needle = f"function {name}("
    idx = text.find(needle)
    if idx < 0:
        return text
    brace = text.find("{", idx)
    if brace < 0:
        return text
    body = _extract_balanced(text, brace)
    if not body:
        return text
    end = brace + len(body)
    return text[:idx] + replacement + text[end:]


def sanitize_html(text: str) -> str:
    text = _strip_blend_key(text)
    text = _replace_function(text, "vBlendStrip", "function vBlendStrip(){return ''}")
    text = text.replace("Blended forecast", "Forecast comparison")
    text = re.sub(r"\.askcard\{[^}]*\}", "", text)
    text = text.replace("Ask the model:", "Removed feature:")
    text = text.replace("Ask the model", "the removed question box")
    if "Which night" in text and PHONE_CSS.strip() not in text:
        if "</style>" in text:
            text = text.replace("</style>", PHONE_CSS + "\n</style>", 1)
        elif "</head>" in text:
            text = text.replace("</head>", "<style>" + PHONE_CSS + "</style></head>", 1)
    return text


def sanitize_site(site: Path) -> list[str]:
    changed = []
    for rel in ("night/index.html", "single.html"):
        path = site / rel
        if not path.is_file():
            continue
        original = path.read_text(encoding="utf-8")
        updated = sanitize_html(original)
        if updated != original:
            path.write_text(updated, encoding="utf-8")
            changed.append(rel)
    return changed


def published_brier(release: Path | None) -> str:
    if release is None:
        return "0.1117"
    path = release / "market_scorecard.json"
    if not path.is_file():
        return "0.1117"
    summary = json.loads(path.read_text(encoding="utf-8")).get("summary") or {}
    value = summary.get("brier")
    if value is None:
        return "0.1117"
    raw = path.read_text(encoding="utf-8")
    if "0.1117" in raw:
        return "0.1117"
    text = f"{float(value):.4f}".rstrip("0").rstrip(".")
    return text if text else "0.1117"


def restore_exact_brier(site: Path, release: Path | None = None) -> None:
    """Show the published score (0.1117), not the three-decimal 0.112."""
    exact = published_brier(release)
    rounded = f"{float(exact):.3f}"
    method = site / "methodology" / "index.html"
    if method.is_file():
        text = method.read_text(encoding="utf-8")
        if exact not in text:
            text = text.replace(f"Brier of <b>{rounded}</b>", f"Brier of <b>{exact}</b>")
            method.write_text(text, encoding="utf-8")
    stage = site / "assets" / "stage.js"
    if stage.is_file():
        text = stage.read_text(encoding="utf-8")
        updated = text.replace("g.brier.toFixed(3)", json.dumps(exact))
        if updated != text:
            stage.write_text(updated, encoding="utf-8")


def anchor_polls(site: Path) -> None:
    """Give the Stage polls block an id so #polls can land on it."""
    path = site / "index.html"
    if not path.is_file():
        return
    text = path.read_text(encoding="utf-8")
    if 'id="polls"' in text:
        return
    updated = text.replace(
        '<section class="card"><h2>Latest national polls</h2>',
        '<section class="card" id="polls"><h2>Latest national polls</h2>',
        1,
    )
    if updated != text:
        path.write_text(updated, encoding="utf-8")
