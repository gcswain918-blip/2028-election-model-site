#!/usr/bin/env python3
"""Four build-failing gates for the Site 43 public output.

Gate 1  URL-only market links (no prices, blend, weights, or live track records).
        The historical 2026 Kalshi Senate Brier 0.1117 is allowed.
Gate 2  AAA gas prices must be gone; any published gas row must be EIA.
Gate 3  University of Michigan series and Cook ratings stay off the public site.
        Also blocks 'Ask the model' and claude.ai/artifact links.
Gate 4  Hash integrity of the release bundle, desk JSON, and publishing manifest.

Gates scan the entire final output, including JSON embedded in HTML and JS.

Exit 0 = all selected gates PASS, 1 = any FAIL.
"""
from __future__ import annotations

import argparse
import hashlib
import json
import re
import sys
from pathlib import Path

sys.dont_write_bytecode = True

TEXT_EXT = {
    ".html",
    ".htm",
    ".js",
    ".css",
    ".xml",
    ".ics",
    ".txt",
    ".json",
    ".csv",
    ".svg",
    ".map",
    ".webmanifest",
}
SKIP_DIR_NAMES = {".git", "__pycache__", "node_modules"}

FORBIDDEN_MARKET_KEYS = {
    "market_sources",
    "blend",
    "market_weight",
    "blend_weight",
    "kalshi_price",
    "kalshi_prices",
    "market_dates",
    "closing_prices",
    "closing_price",
}
ALLOWED_MARKET_URL = re.compile(
    r"^https://(kalshi\.com|polymarket\.com|predictit\.org|www\.predictit\.org)/"
)
MARKET_HOST = re.compile(
    r"https?://[^\s\"'<>]*(?:kalshi|polymarket|predictit)[^\s\"'<>]*", re.I
)
PRICE_READ = re.compile(
    r"Democratic Party \d{1,2}%, Republican Party \d{1,2}%", re.I
)
LIVE_MARKET_PRICE = re.compile(
    r"(?:kalshi|polymarket|predictit).{0,40}?\b\d{1,2}(?:\.\d+)?\s*%", re.I
)
AAA_SENTINELS = {("2026-10", 4.37), ("2026-11", 3.84), ("2026-12", 3.489)}
AAA_PRICES = {4.37, 3.84, 3.489}
UMICH_VALUE = re.compile(
    r"(consumer sentiment \(michigan index\)|univ(?:ersity)?\.? of michigan|"
    r"umich|surveys of consumers|inflation expected over the next year)",
    re.I,
)
COOK_RATING = re.compile(
    r"""["'](?:cook|cook political report)["']\s*:\s*["'][^"']+["']""", re.I
)
ASK_FEATURE = re.compile(
    r"""id=["']ask(?:card|box|q|input)|class=["'][^"']*askcard|>\s*Ask the model\s*<""",
    re.I,
)
EMBEDDED_JSON = re.compile(
    r"<script[^>]*type=[\"']application/json[\"'][^>]*>(.*?)</script>",
    re.I | re.S,
)
DATA_ASSIGN = re.compile(
    r"(?:window\.)?(?:DATA|__SITE_DATA__|SITE_DATA)\s*=\s*(\{.*?\}|\[.*?\])\s*;",
    re.S,
)


def sha256_file(path: Path) -> str:
    return hashlib.sha256(path.read_bytes()).hexdigest()


def walk(obj, path="$"):
    yield path, obj
    if isinstance(obj, dict):
        for key, value in obj.items():
            yield from walk(value, f"{path}.{key}")
    elif isinstance(obj, list):
        for i, value in enumerate(obj):
            yield from walk(value, f"{path}[{i}]")


def iter_files(root: Path):
    if not root or not root.exists():
        return
    for path in sorted(root.rglob("*")):
        if not path.is_file():
            continue
        if any(part in SKIP_DIR_NAMES for part in path.parts):
            continue
        yield path


def read_text(path: Path) -> str | None:
    if path.suffix.lower() not in TEXT_EXT:
        return None
    return path.read_text(encoding="utf-8", errors="replace")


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


def extract_embedded(text: str) -> list:
    found = []
    for match in EMBEDDED_JSON.finditer(text):
        raw = match.group(1).strip()
        if not raw:
            continue
        try:
            found.append(json.loads(raw))
        except json.JSONDecodeError:
            found.append({"__unreadable_embedded__": raw[:80]})
    for match in re.finditer(r"(?:window\.)?(?:DATA|__SITE_DATA__|SITE_DATA)\s*=\s*", text):
        raw = _extract_balanced(text, match.end())
        if not raw:
            continue
        try:
            found.append(json.loads(raw))
        except json.JSONDecodeError:
            found.append({"__unreadable_embedded__": raw[:80]})
    return found


def load_output(site: Path) -> tuple[dict[str, object], list[tuple[Path, str]]]:
    data = {}
    texts = []
    for path in iter_files(site):
        text = read_text(path)
        if text is None:
            continue
        rel = str(path.relative_to(site))
        texts.append((path, text))
        if path.suffix.lower() == ".json":
            try:
                data[rel] = json.loads(text)
            except json.JSONDecodeError as exc:
                data[rel] = {"__unreadable__": str(exc)}
        elif path.suffix.lower() in {".html", ".htm", ".js"}:
            for i, obj in enumerate(extract_embedded(text)):
                data[f"{rel}#embedded[{i}]"] = obj
    return data, texts


def _market_context(path: str) -> bool:
    return bool(re.search(r"market|blend|kalshi|polymarket|predictit", path, re.I))


def gate1(data: dict, texts: list[tuple[Path, str]], site: Path) -> list[str]:
    viol = []
    for fname, obj in data.items():
        for path, node in walk(obj):
            if isinstance(node, dict):
                for key in node:
                    if key in FORBIDDEN_MARKET_KEYS:
                        # Poll Lab LV/RV blend is model methodology, not a market blend.
                        if key == "blend" and ".screens.rows[" in path:
                            continue
                        viol.append(f"{fname}{path[1:]}.{key}: forbidden market key '{key}'")
                    if key in {"price", "prices", "odds"} and _market_context(path + "." + key):
                        viol.append(f"{fname}{path[1:]}.{key}: market price/odds field")
                    if key == "weights" and _market_context(path):
                        viol.append(f"{fname}{path[1:]}.weights: market weights are not published")
                    if key == "track_record" and "historical_2026" not in path:
                        viol.append(f"{fname}{path[1:]}.track_record: market track records are not published")
                if "components" in node and isinstance(node["components"], dict) and "market" in node["components"]:
                    viol.append(f"{fname}{path[1:]}.components.market: forbidden market component")
                if "read" in node and isinstance(node["read"], str) and (
                    PRICE_READ.search(node["read"]) or _market_context(path)
                ):
                    viol.append(f"{fname}{path[1:]}.read: market read string")
            if isinstance(node, str):
                if PRICE_READ.search(node):
                    viol.append(f"{fname}{path[1:]}: live market price string")
                # sources.json records license pages, including Kalshi's terms PDF.
                if not fname.endswith("sources.json"):
                    for url in MARKET_HOST.findall(node):
                        cleaned = url.rstrip(").,;]")
                        if "kalshi-public-docs" in cleaned:
                            continue
                        if not ALLOWED_MARKET_URL.match(cleaned):
                            viol.append(f"{fname}{path[1:]}: non-allowlisted market URL {cleaned}")
        if isinstance(obj, dict):
            rows = None
            if isinstance(obj.get("rows"), list) and "market_links" in fname.replace("\\", "/"):
                rows = obj["rows"]
            if isinstance(obj.get("links"), list):
                rows = obj["links"]
            if isinstance(obj.get("market_links"), list):
                rows = obj["market_links"]
            if rows is not None:
                for i, link in enumerate(rows):
                    if not isinstance(link, dict):
                        viol.append(f"{fname} link[{i}]: not an object")
                        continue
                    keys = set(link)
                    if "url" not in keys or not keys <= {"race_id", "venue", "url", "contest"}:
                        viol.append(
                            f"{fname} link[{i}]: must be URL-only "
                            f"{{race_id|contest, venue?, url}}, got {sorted(keys)}"
                        )
                    elif not ALLOWED_MARKET_URL.match(str(link.get("url", ""))):
                        viol.append(f"{fname} link[{i}]: non-allowlisted URL {link.get('url')}")
            score = obj.get("historical_2026_scorecard")
            if score is not None:
                allowed = {"brier_market", "brier_model", "n", "scope", "note"}
                if not isinstance(score, dict) or not {"brier_market", "n"} <= set(score):
                    viol.append(f"{fname}: historical_2026_scorecard missing brier_market/n")
                elif set(score) - allowed:
                    viol.append(
                        f"{fname}: historical_2026_scorecard extra keys {sorted(set(score) - allowed)}"
                    )
                elif score.get("brier_market") != 0.1117:
                    viol.append(
                        f"{fname}: historical Brier must stay 0.1117, got {score.get('brier_market')}"
                    )
    for path, text in texts:
        rel = path.relative_to(site)
        if PRICE_READ.search(text):
            viol.append(f"{rel}: live market price string")
        if LIVE_MARKET_PRICE.search(text) and path.suffix.lower() in {".html", ".js", ".json"}:
            # Changelog/history prose may mention that prices were removed.
            if "taken off the public site" in text or "links only" in text:
                pass
            elif re.search(r"market_links|kalshi\.com/markets", text) and re.search(
                r'"price"\s*:', text
            ):
                viol.append(f"{rel}: market price field beside a market link")
        for match in re.finditer(r'"(market_sources|market_dates|closing_prices)"\s*:', text):
            viol.append(f"{rel}: forbidden market key '{match.group(1)}'")
        if path.suffix.lower() in {".html", ".js"} and re.search(r">\s*Blended forecast\s*<", text):
            viol.append(f"{rel}: visible 'Blended forecast' label")
    return viol


def _gas_rows(obj):
    if isinstance(obj, dict):
        for key in ("gas", "series"):
            rows = obj.get(key)
            if isinstance(rows, list):
                for i, row in enumerate(rows):
                    if isinstance(row, dict) and ("m" in row or "month" in row) and (
                        "price" in row or "v" in row
                    ):
                        yield f"{key}[{i}]", row


def gate2(data: dict, texts: list[tuple[Path, str]], site: Path) -> list[str]:
    viol = []
    for fname, obj in data.items():
        for path, row in _gas_rows(obj):
            month = row.get("m") or row.get("month")
            provider = row.get("source_provider")
            price = row.get("price", row.get("v"))
            if isinstance(provider, str) and provider.upper() == "AAA":
                viol.append(f"{fname}.{path}: gas row {month} has source_provider='AAA'")
            try:
                rounded = round(float(price), 3) if price is not None else None
            except (TypeError, ValueError):
                rounded = None
            if (month, rounded) in AAA_SENTINELS and provider != "EIA":
                viol.append(
                    f"{fname}.{path}: AAA Oct-Dec 2026 sentinel {month} = {price}"
                )
            elif month in {"2026-10", "2026-11", "2026-12"} and price is not None and provider != "EIA":
                viol.append(f"{fname}.{path}: Oct-Dec 2026 gas row is not verified EIA")
        if isinstance(obj, dict) and isinstance(obj.get("status"), dict):
            for key, value in obj["status"].items():
                if (
                    str(key).lower().startswith("gas price")
                    and isinstance(value, (int, float))
                    and round(float(value), 3) in AAA_PRICES
                ):
                    viol.append(f"{fname}.status['{key}'] publishes an AAA gas price")
        # sources.json documents AAA as public_ok: false. That registry URL is
        # not a published gas price.
        if not fname.endswith("sources.json"):
            for path, node in walk(obj):
                if isinstance(node, str) and "aaa.com" in node.lower():
                    viol.append(f"{fname}{path[1:]}: aaa.com reference")
                if isinstance(node, str) and "gasprices.aaa.com" in node.lower():
                    viol.append(f"{fname}{path[1:]}: AAA gas URL")
    for path, text in texts:
        rel = path.relative_to(site)
        if path.name != "sources.json" and re.search(r"gasprices\.aaa\.com", text, re.I):
            viol.append(f"{rel}: links or loads gasprices.aaa.com")
        if re.search(r"source_provider['\"]?\s*[:=]\s*['\"]AAA['\"]", text):
            viol.append(f"{rel}: AAA source_provider in published text")
        for month, price in (("2026-10", "4.37"), ("2026-11", "3.84"), ("2026-12", "3.489")):
            if month in text and price in text and re.search(r"\bgas\b", text, re.I):
                if "EIA" not in text:
                    viol.append(f"{rel}: AAA sentinel gas price {month} = {price}")
    return viol


def gate3(data: dict, texts: list[tuple[Path, str]], site: Path) -> list[str]:
    viol = []
    sources = None
    for fname, obj in data.items():
        if fname.endswith("sources.json") and isinstance(obj, dict):
            sources = obj
        if fname.endswith("manifest.json"):
            continue
        for path, node in walk(obj):
            if isinstance(node, dict):
                label = str(node.get("k", "") or node.get("metric", "") or node.get("name", ""))
                value = node.get("v", node.get("value"))
                if UMICH_VALUE.search(label) and value is not None:
                    viol.append(f"{fname}{path[1:]}: restricted UMich value published ('{label}' = {value})")
                for key, value in node.items():
                    if key.lower() in {"cook", "cook political report"} and value not in (None, "", []):
                        viol.append(f"{fname}{path[1:]}.{key}: republished Cook rating")
            if isinstance(node, str) and UMICH_VALUE.search(node) and re.search(
                r"\b(51\.5|3\.7)\b", node
            ):
                viol.append(f"{fname}{path[1:]}: UMich figure in published text")
        if isinstance(obj, dict) and isinstance(obj.get("econ"), list):
            for i, row in enumerate(obj["econ"]):
                if not isinstance(row, dict):
                    continue
                label = str(row.get("k", ""))
                if UMICH_VALUE.search(label) and row.get("v") is not None:
                    viol.append(f"{fname}.econ[{i}] '{label}' = {row.get('v')}: UMich row published")
        if isinstance(obj, dict) and isinstance(obj.get("ratings"), dict):
            for race, rating in obj["ratings"].items():
                if isinstance(rating, dict):
                    for key, value in rating.items():
                        if key.lower().startswith("cook"):
                            viol.append(f"{fname}.ratings['{race}'].{key}: Cook rating '{value}'")
    if sources:
        rows = sources.get("rows") or sources.get("sources") or []
        by_id = {r.get("source_id"): r for r in rows if isinstance(r, dict)}
        pollcheck = by_id.get("pollcheck")
        if pollcheck and pollcheck.get("public_ok") and "pollcheck" not in str(
            pollcheck.get("attribution_text") or pollcheck.get("attribution") or ""
        ).lower():
            viol.append("sources.json: PollCheck attribution missing")
        for sid in ("umich", "aaa", "cook"):
            row = by_id.get(sid)
            if row and row.get("public_ok"):
                viol.append(f"sources.json: {sid} is marked public_ok")
    for path, text in texts:
        rel = path.relative_to(site)
        if path.suffix.lower() in {".html", ".js", ".json"}:
            if ASK_FEATURE.search(text) or re.search(r"\.askcard\b|Ask the model:", text):
                viol.append(f"{rel}: 'Ask the model' feature code present")
            if "claude.ai/artifact/" in text:
                viol.append(f"{rel}: links to claude.ai/artifact/")
            if COOK_RATING.search(text) and "changelog" not in str(rel):
                viol.append(f"{rel}: republished Cook rating object")
            if re.search(r"Consumer sentiment \(Michigan index\)", text) and re.search(
                r"\b51\.5\b", text
            ):
                viol.append(f"{rel}: UMich consumer sentiment 51.5 published")
            if re.search(r"Inflation expected over the next year", text) and re.search(
                r"\b3\.7\b", text
            ):
                viol.append(f"{rel}: UMich inflation expectations 3.7 published")
    return viol


def gate4(site: Path, data: dict, db_path: Path | None, release: Path | None) -> list[str]:
    viol = []
    pub = site / "publishing-manifest.json"
    if not pub.is_file():
        viol.append("publishing-manifest.json missing")
    else:
        manifest = json.loads(pub.read_text(encoding="utf-8"))
        files = manifest.get("files") or {}
        for name, want in files.items():
            path = site / name
            if not path.is_file():
                viol.append(f"publishing-manifest lists {name} but the file is missing")
            elif sha256_file(path) != want:
                viol.append(f"{name}: sha256 drift from publishing-manifest.json")
        for path in iter_files(site):
            rel = str(path.relative_to(site)).replace("\\", "/")
            if rel == "publishing-manifest.json":
                continue
            if rel not in files:
                viol.append(f"{rel}: present but not listed in publishing-manifest.json")

    desk_man = None
    for name, obj in data.items():
        if name.endswith("desk/manifest.json") or name.endswith("desk-json/manifest.json"):
            desk_man = obj
            desk_dir = site / Path(name).parent
            break
    else:
        desk_dir = None
    if isinstance(desk_man, dict) and desk_dir:
        for name, want in (desk_man.get("files") or {}).items():
            path = desk_dir / name
            if not path.is_file():
                viol.append(f"desk manifest lists {name} but the file is missing")
            elif sha256_file(path) != want:
                viol.append(f"desk/{name}: sha256 drift from desk manifest")

    if release and release.is_dir():
        man_path = release / "manifest.json"
        if not man_path.is_file():
            viol.append("release manifest.json missing")
        else:
            manifest = json.loads(man_path.read_text(encoding="utf-8"))
            shipped = site / "releases" / manifest["model_version"]
            if not shipped.is_dir():
                viol.append(f"releases/{manifest['model_version']} missing from output")
            else:
                for entry in manifest.get("files") or []:
                    path = shipped / entry["path"]
                    if not path.is_file():
                        viol.append(f"shipped release missing {entry['path']}")
                    elif sha256_file(path) != entry["sha256"]:
                        viol.append(f"shipped release {entry['path']}: hash mismatch")
                if sha256_file(shipped / "manifest.json") != sha256_file(man_path):
                    viol.append("shipped release manifest.json hash mismatch")

    if db_path and db_path.is_file():
        import sqlite3

        con = sqlite3.connect(f"file:{db_path}?mode=ro", uri=True)
        logical = hashlib.sha256("\n".join(con.iterdump()).encode("utf-8")).hexdigest()
        con.close()
        want = None
        if isinstance(desk_man, dict):
            want = desk_man.get("desk_db_logical_sha256")
        if want and logical != want:
            viol.append("desk.db logical hash != desk manifest desk_db_logical_sha256")

    for path, text in ((p, t) for p, t in [] ):
        pass
    for path in iter_files(site):
        if path.name == "index.html" or path.suffix.lower() in {".html", ".js"}:
            text = path.read_text(encoding="utf-8", errors="replace")
            if "window.__SITE_VERSION__" in text:
                match = re.search(r"window\.__SITE_VERSION__\s*=\s*(\{.*?\})\s*;", text, re.S)
                if match and '"site_sha256"' in match.group(1):
                    viol.append(
                        f"{path.relative_to(site)}: embedded __SITE_VERSION__ carries site_sha256"
                    )
    return viol


def run(
    site: Path,
    gates=(1, 2, 3, 4),
    db_path: Path | None = None,
    release: Path | None = None,
) -> dict:
    data, texts = load_output(site)
    result = {}
    if 1 in gates:
        result["gate1_market_links"] = gate1(data, texts, site)
    if 2 in gates:
        result["gate2_gas_aaa_eia"] = gate2(data, texts, site)
    if 3 in gates:
        result["gate3_umich_cook"] = gate3(data, texts, site)
    if 4 in gates:
        result["gate4_hash_integrity"] = gate4(site, data, db_path, release)
    return result


def main(argv=None) -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("--site-dir", required=True)
    ap.add_argument("--db", default=None)
    ap.add_argument("--release", default=None)
    ap.add_argument("--gates", default="1,2,3,4")
    ap.add_argument("--json-out", default=None)
    args = ap.parse_args(argv)
    site = Path(args.site_dir)
    gates = tuple(int(x) for x in args.gates.split(",") if x)
    result = run(
        site,
        gates,
        Path(args.db) if args.db else None,
        Path(args.release) if args.release else None,
    )
    failed = False
    lines = [f"site_dir={site}"]
    for name, viol in result.items():
        failed |= bool(viol)
        lines.append(("PASS" if not viol else "FAIL") + f" {name}: {len(viol)} violation(s)")
        for item in viol[:50]:
            lines.append(f"    - {item}")
    lines.append("OVERALL: " + ("FAIL" if failed else "PASS"))
    print("\n".join(lines))
    if args.json_out:
        Path(args.json_out).write_text(json.dumps(result, indent=1))
    return 1 if failed else 0


if __name__ == "__main__":
    sys.exit(main())
