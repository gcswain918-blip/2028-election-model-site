#!/usr/bin/env python3
"""Site 42 address map. Hash routes need client-side handling on GitHub Pages."""
from __future__ import annotations

import json
import re
from pathlib import Path

# Site 42 presidential primary candidate pages. Site 43 has no candidate pages;
# the presidential Stage is the closest remaining content.
CANDIDATE_SLUGS = (
    "harris",
    "buttigieg",
    "newsom",
    "ossoff",
    "el-sayed",
    "kelly",
    "shapiro",
    "khanna",
    "beshear",
    "pritzker",
    "moore",
    "warnock",
    "emanuel",
    "vance",
    "rubio",
    "desantis",
    "trump-jr",
    "rfk-jr",
    "cruz",
    "paul",
    "christie",
)

# Site 42 search used these labels, including the special-election notes.
SITE42_SENATE_LABELS = {
    "tennessee": "TN",
    "tennessee (special, 2028)": "TN",
    "minnesota": "MN",
    "minnesota (special, nov 2027)": "MN",
}

# Static Site 42 hashes -> Site 43 paths (no leading slash; empty = home).
STATIC_HASHES = {
    "": "",
    "home": "",
    "overview": "",
    "president": "",
    "presidency": "",
    "benchmarks": "",
    "paths": "",
    "senate": "#senate",
    "congress": "#senate",
    "house": "#house",
    "governors": "#governor",
    "governor": "#governor",
    "election-night": "night/",
    "map": "forecast/",
    "why-it-moved": "moved/",
    "changelog": "notes/",
    "releases": "notes/",
    "site-releases": "notes/",
    "record": "notes/",
    "archive": "receipts/",
    "model": "methodology/",
    "model-how": "methodology/",
    "how-it-works": "methodology/",
    "model-math": "methodology/",
    "math": "methodology/",
    "model-scoreboard": "methodology/",
    "pundits": "methodology/",
    "model-evidence": "methodology/",
    "evidence": "methodology/",
    "model-engine": "methodology/",
    "engine": "methodology/",
    "model-turnout": "methodology/",
    "turnout": "methodology/",
    "model-watch": "methodology/",
    "watch": "methodology/",
    "model-next": "methodology/",
    "next": "methodology/",
    "polls": "polls/",
    "briefing": "notes/",
    "primaries": "methodology/",
}

# Path-style leftovers Site 42 never used, plus old aliases.
STATIC_PATHS = {
    "index.html": "",
    "home": "",
    "president": "",
    "election-night": "night/",
    "election-night.html": "night/",
    "your-forecast": "forecast/",
    "why-it-moved": "moved/",
    "changelog": "notes/",
}


def house_code(raw: str) -> str:
    """Published district code, unpadded, matching newsite/build.py (PA-7, AK-AL)."""
    return raw.upper()


def _name_keys(name: str) -> list[str]:
    raw = re.sub(r"\s+", " ", name.strip().lower())
    keys = [raw, raw.replace(" ", "-")]
    base = re.sub(r"\s*\(.*\)\s*$", "", raw).strip()
    if base:
        keys.extend([base, base.replace(" ", "-")])
    out = []
    for key in keys:
        if key and key not in out:
            out.append(key)
    return out


def build_map(release: Path) -> dict:
    races = json.loads((release / "races.json").read_text(encoding="utf-8"))["rows"]
    states = json.loads((release / "states.json").read_text(encoding="utf-8"))["rows"]
    names = {row["code"]: row["name"] for row in states}
    hashes = dict(STATIC_HASHES)
    for row in states:
        hashes[f"state-{row['code'].lower()}"] = f"state/{row['code']}/"
        for key in _name_keys(row["name"]):
            hashes[f"state-{key}"] = f"state/{row['code']}/"
    gov_year = {}
    senate_states = set()
    gov_states = set()
    for row in races:
        office = row["office"]
        state = (row.get("state") or "").lower()
        if office == "senate":
            hashes[f"senate-{state}"] = f"senate/{row['state']}/"
            senate_states.add(row["state"])
            label = names.get(row["state"]) or row["state"]
            for key in _name_keys(label):
                hashes[f"senate-{key}"] = f"senate/{row['state']}/"
        elif office == "governor":
            year = row.get("year")
            hashes[f"gov-{state}-{year}"] = f"governor/{row['state']}/"
            gov_states.add(row["state"])
            label = names.get(row["state"]) or row["state"]
            for key in _name_keys(label):
                hashes[f"gov-{key}"] = f"governor/{row['state']}/"
            # Site 42 used #gov-ky with no year. Prefer the 2027 race when both exist.
            prev = gov_year.get(state)
            if prev is None or year < prev:
                gov_year[state] = year
                hashes[f"gov-{state}"] = f"governor/{row['state']}/"
        elif office == "house":
            district = row.get("district") or ""
            slug = house_code(district)
            hashes[f"house-{district.lower()}"] = f"house/{slug}/"
            hashes[f"house-{slug.lower()}"] = f"house/{slug}/"
            # Site 42 dropped leading zeros: #house-pa-7. Also accept padded PA-07.
            if "-" in district:
                st, dist = district.split("-", 1)
                if dist.isdigit():
                    hashes[f"house-{st.lower()}-{int(dist)}"] = f"house/{slug}/"
                    hashes[f"house-{st.lower()}-{int(dist):02d}"] = f"house/{slug}/"
    for label, code in SITE42_SENATE_LABELS.items():
        if code in senate_states:
            hashes[f"senate-{label}"] = f"senate/{code}/"
            hashes[f"senate-{label.replace(' ', '-')}"] = f"senate/{code}/"
    for slug in CANDIDATE_SLUGS:
        hashes[f"candidate-{slug}"] = ""
    return {
        "hashes": hashes,
        "paths": STATIC_PATHS,
        "map_prefix": "forecast/",
        "map_share": "stage",
        "candidate_prefix": "",
    }


def _page_exists(site: Path, dest: str) -> bool:
    if dest == "" or (dest and dest.startswith("#")):
        return (site / "index.html").is_file()
    path = site / dest
    return (path / "index.html").is_file() or path.is_file()


def adapt_to_site(mapping: dict, site: Path) -> dict:
    """Point redirects at pages the current build actually wrote.

    Claude's newsite uses night/, forecast/, moved/, notes/, governor/KY/,
    house/PA-7/. The fixture still uses the older publishing paths. Prefer
    whichever page exists.
    """
    fallbacks = {
        "night/": ["night/", "election-night/"],
        "forecast/": ["forecast/", "your-forecast/"],
        "moved/": ["moved/", "why-it-moved/"],
        "notes/": ["notes/", "changelog/"],
        "election-night/": ["night/", "election-night/"],
        "your-forecast/": ["forecast/", "your-forecast/"],
        "why-it-moved/": ["moved/", "why-it-moved/"],
        "changelog/": ["notes/", "changelog/"],
        "polls/": ["polls/", "#polls", ""],
        "governors/": ["governors/", ""],
    }

    def resolve(dest: str) -> str:
        if _page_exists(site, dest):
            return dest
        for alt in fallbacks.get(dest, []):
            if _page_exists(site, alt):
                return alt
        # governor/KY-2027/ -> governor/KY/, or the reverse for the fixture
        parts = dest.strip("/").split("/")
        if len(parts) == 2 and parts[0] == "governor":
            state = parts[1].split("-")[0]
            alt = f"governor/{state}/"
            if _page_exists(site, alt):
                return alt
            gov_dir = site / "governor"
            if gov_dir.is_dir():
                for child in sorted(gov_dir.glob(state + "-*")):
                    if (child / "index.html").is_file():
                        return f"governor/{child.name}/"
        # house/PA-07/ <-> house/PA-7/
        if len(parts) == 2 and parts[0] == "house" and "-" in parts[1]:
            st, dist = parts[1].split("-", 1)
            if dist.isdigit():
                for alt in (f"house/{st}-{int(dist)}/", f"house/{st}-{int(dist):02d}/"):
                    if _page_exists(site, alt):
                        return alt
        return dest

    hashes = {k: resolve(v) for k, v in mapping["hashes"].items()}
    paths = {k: resolve(v) for k, v in mapping["paths"].items()}
    out = dict(mapping)
    out["hashes"] = hashes
    out["paths"] = paths
    out["map_prefix"] = resolve(mapping.get("map_prefix") or "forecast/")
    home = (site / "index.html").read_text(encoding="utf-8") if (site / "index.html").is_file() else ""
    out["map_share"] = "stage" if 'id="pick"' in home else "forecast"
    out["candidate_prefix"] = resolve(mapping.get("candidate_prefix") or "")
    if hashes.get("polls") in ("", None) and 'id="polls"' in home:
        hashes["polls"] = "#polls"
        out["hashes"] = hashes
    return out


def write_redirects_js(site: Path, mapping: dict, base_path: str) -> None:
    assets = site / "assets"
    assets.mkdir(parents=True, exist_ok=True)
    payload = json.dumps(mapping, separators=(",", ":"), sort_keys=True)
    js = f"""/* Site 42 hash and path redirects. Generated by publishing/redirects.py. */
(function () {{
  var MAP = {payload};
  var BASE = {json.dumps(base_path.rstrip("/"))};
  function normalizeHash(raw) {{
    var h = decodeURIComponent(String(raw || "").replace(/^#/, "")).toLowerCase();
    h = h.replace(/\\+/g, " ").replace(/\\s+/g, " ").trim();
    return h;
  }}
  function lookupHash(h) {{
    if (!h) return null;
    if (Object.prototype.hasOwnProperty.call(MAP.hashes, h)) return MAP.hashes[h];
    var hyphen = h.replace(/ /g, "-");
    if (Object.prototype.hasOwnProperty.call(MAP.hashes, hyphen)) return MAP.hashes[hyphen];
    var stripped = h.replace(/\\s*\\(.*\\)\\s*$/, "").trim();
    if (stripped && stripped !== h) {{
      if (Object.prototype.hasOwnProperty.call(MAP.hashes, stripped)) return MAP.hashes[stripped];
      var strippedHyphen = stripped.replace(/ /g, "-");
      if (Object.prototype.hasOwnProperty.call(MAP.hashes, strippedHyphen)) return MAP.hashes[strippedHyphen];
    }}
    return null;
  }}
  function homeUrl(hash) {{
    return (BASE || "") + "/" + (hash ? "#" + hash : "");
  }}
  function onHome() {{
    var p = location.pathname || "/";
    if (BASE && p.indexOf(BASE) === 0) p = p.slice(BASE.length) || "/";
    p = p.replace(/index\\.html$/, "");
    return p === "/" || p === "";
  }}
  function destForHash(raw) {{
    var h = normalizeHash(raw);
    if (!h) return null;
    var mapped = lookupHash(h);
    if (mapped !== null) return mapped;
    if (h.indexOf("map-") === 0 && h.length > 4) {{
      if (MAP.map_share === "stage") return {{stay: true, hash: h}};
      return MAP.map_prefix;
    }}
    if (h.indexOf("candidate-") === 0) return MAP.candidate_prefix;
    return null;
  }}
  function destForPath(pathname) {{
    var p = pathname || "/";
    if (BASE && p.indexOf(BASE) === 0) p = p.slice(BASE.length) || "/";
    p = p.replace(/^\\/+/, "").replace(/\\/+$/, "");
    if (Object.prototype.hasOwnProperty.call(MAP.paths, p)) return MAP.paths[p];
    return null;
  }}
  function normPath(pathname) {{
    var p = pathname || "/";
    if (BASE && p.indexOf(BASE) === 0) p = p.slice(BASE.length) || "/";
    p = p.replace(/index\\.html$/, "");
    if (p.charAt(0) !== "/") p = "/" + p;
    if (p.length > 1 && p.charAt(p.length - 1) !== "/") p += "/";
    return p;
  }}
  function go(dest) {{
    var url;
    if (dest && dest.charAt(0) === "#") {{
      url = (BASE || "") + "/" + dest;
      if (location.pathname + location.search + location.hash !== url) {{
        location.replace(url);
      }}
      return;
    }}
    url = (BASE || "") + "/" + dest;
    var destPath = dest ? "/" + dest : "/";
    if (normPath(location.pathname) === normPath(destPath)) return;
    if (location.pathname + location.search + location.hash !== url) {{
      location.replace(url);
    }}
  }}
  function applyHash() {{
    var hashDest = destForHash(location.hash);
    if (hashDest && hashDest.stay) {{
      if (!onHome()) location.replace(homeUrl(hashDest.hash));
      return true;
    }}
    if (hashDest !== null && location.hash) {{
      go(hashDest);
      return true;
    }}
    return false;
  }}
  if (!applyHash()) {{
    var pathDest = destForPath(location.pathname);
    if (pathDest !== null) go(pathDest);
  }}
  addEventListener("hashchange", applyHash);
}})();
"""
    (assets / "redirects.js").write_text(js, encoding="utf-8")
    (assets / "redirects.json").write_text(
        json.dumps(mapping, indent=2, sort_keys=True) + "\n", encoding="utf-8"
    )


def inject_script(site: Path, base_path: str) -> None:
    tag = f'<script src="{base_path.rstrip("/")}/assets/redirects.js"></script>'
    picks = f'<script src="{base_path.rstrip("/")}/assets/map-picks.js" defer></script>'
    for html in site.rglob("*.html"):
        text = html.read_text(encoding="utf-8")
        changed = False
        if "assets/redirects.js" not in text:
            if "</head>" in text:
                text = text.replace("</head>", tag + "\n</head>", 1)
            else:
                text = tag + text
            changed = True
        if html.name == "index.html" and html.parent == site and "assets/map-picks.js" not in text:
            if "</body>" in text:
                text = text.replace("</body>", picks + "\n</body>", 1)
            else:
                text = text + picks
            changed = True
        if changed:
            html.write_text(text, encoding="utf-8")


def write_map_picks_js(site: Path) -> None:
    assets = site / "assets"
    assets.mkdir(parents=True, exist_ok=True)
    js = """/* Restore Site 42 Make a Map share links on the Stage Pick winners control. */
(function () {
  function currentHash() {
    return decodeURIComponent(String(location.hash || "").replace(/^#/, "")).toLowerCase();
  }
  function picksFromHash(h) {
    if (h.indexOf("map-") !== 0 || h.length <= 4) return null;
    var parts = h.slice(4).split("-");
    var picks = [];
    for (var i = 0; i + 1 < parts.length; i += 2) {
      var code = parts[i].toUpperCase();
      var win = parts[i + 1].toUpperCase();
      if (/^[A-Z]{2}(?:-\\d)?$/.test(code) && (win === "R" || win === "D")) picks.push([code, win]);
    }
    return picks.length ? picks : null;
  }
  function apply() {
    var picks = picksFromHash(currentHash());
    if (!picks) return true;
    var pick = document.getElementById("pick");
    var map = document.getElementById("map");
    if (!pick || !map || !map.querySelector("path[data-code]")) return false;
    if (pick.getAttribute("aria-pressed") !== "true") pick.click();
    picks.forEach(function (pair) {
      var path = map.querySelector('path[data-code="' + pair[0] + '"]');
      if (!path) return;
      for (var n = 0; n < 3; n++) {
        if (path.classList.contains("locked-" + pair[1])) return;
        path.dispatchEvent(new MouseEvent("click", {bubbles: true, cancelable: true, view: window}));
      }
    });
    return picks.every(function (pair) {
      var path = map.querySelector('path[data-code="' + pair[0] + '"]');
      return path && path.classList.contains("locked-" + pair[1]);
    });
  }
  var tries = 0;
  function tick() {
    if (apply() || tries++ > 50) return;
    setTimeout(tick, 100);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", tick);
  else tick();
  addEventListener("hashchange", function () { tries = 0; tick(); });
})();
"""
    (assets / "map-picks.js").write_text(js, encoding="utf-8")
