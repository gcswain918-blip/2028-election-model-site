#!/usr/bin/env python3
"""FIXTURE stand-in for newsite/build.py. Not Claude's Site 43.

Usage (same interface as the real build):
  python3 publishing/fixtures/newsite/build.py <release_folder> <out_folder>
"""
from __future__ import annotations

import html
import json
import shutil
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
PUBLISHING = HERE.parents[1]
FONTS = PUBLISHING / "assets" / "fonts"
BASE = "/2028-election-model-site"


def load(release: Path, name: str):
    return json.loads((release / name).read_text(encoding="utf-8"))


def pct(x) -> str:
    if x is None:
        return "—"
    return f"{float(x) * 100:.1f}%"


def margin(x) -> str:
    if x is None:
        return "—"
    v = float(x)
    side = "R" if v > 0 else "D" if v < 0 else "even"
    return f"{side}+{abs(v):.1f}" if side != "even" else "even"


def house_slug(district: str) -> str:
    district = district.upper()
    if district.endswith("-AL"):
        return district
    state, dist = district.split("-", 1)
    if dist.isdigit():
        return f"{state}-{int(dist):02d}"
    return district


def page(title: str, body: str, extra_head: str = "") -> str:
    return f"""<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>{html.escape(title)} · 2028 Election Model</title>
<link rel="alternate" type="application/rss+xml" title="2028 Election Model: releases" href="{BASE}/feed.xml">
<link rel="preload" href="{BASE}/assets/fonts/PublicSans-normal-latin.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="{BASE}/assets/fonts/BigShouldersDisplay-normal-latin.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="{BASE}/assets/site.css">
{extra_head}
</head>
<body>
<a class="skip" href="#main">Skip to the page content</a>
<div class="fixture-banner" role="note">FIXTURE site for the publishing pipeline. This is not Claude's Site 43. Numbers come from the release bundle only.</div>
<div class="s42fresh" role="note" aria-label="Forecast freshness" id="freshness"></div>
<header class="top">
  <a class="brand" href="{BASE}/">Garrett's Election Desk</a>
  <nav aria-label="Sections">
    <a href="{BASE}/">Stage</a>
    <a href="{BASE}/election-night/">Election Night</a>
    <a href="{BASE}/your-forecast/">Your forecast</a>
    <a href="{BASE}/receipts/">Receipts</a>
    <a href="{BASE}/methodology/">Methodology</a>
    <a href="{BASE}/changelog/">Changelog</a>
    <button type="button" id="search-open" aria-haspopup="dialog">Search</button>
  </nav>
</header>
<main id="main">{body}</main>
<footer>
  <p class="privacy">No trackers, no cookies, self-hosted fonts. Market pages open on Kalshi; prices are not shown here.</p>
  <p>FIXTURE build · Site 43 publishing pipeline</p>
</footer>
<dialog id="search" aria-label="Search the site">
  <form method="dialog"><input id="search-q" type="search" placeholder="Search pages, states, races" aria-label="Search pages, states, races"><button value="close">Esc</button></form>
  <ul id="search-hits"></ul>
</dialog>
<script src="{BASE}/assets/fixture.js" defer></script>
</body>
</html>
"""


def write(path: Path, text: str) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(text, encoding="utf-8")


def css() -> str:
    return """
@font-face{font-family:"Public Sans";src:url("fonts/PublicSans-normal-latin.woff2") format("woff2");font-weight:400;font-style:normal;font-display:swap}
@font-face{font-family:"Public Sans";src:url("fonts/PublicSans-italic-latin.woff2") format("woff2");font-weight:400;font-style:italic;font-display:swap}
@font-face{font-family:"Big Shoulders Display";src:url("fonts/BigShouldersDisplay-normal-latin.woff2") format("woff2");font-weight:700;font-style:normal;font-display:swap}
:root{--s-8:8px;--s-16:16px;--s-24:24px;--ink:#f4f6fc;--navy:#0f1838;--gold:#ffcc4d;--muted:#b4bed6}
*{box-sizing:border-box}
body{margin:0;background:var(--navy);color:var(--ink);font:16px/1.45 "Public Sans",system-ui,sans-serif}
a{color:var(--gold)}
.skip{position:absolute;left:-999px}
.skip:focus{left:8px;top:8px;background:#000;padding:8px}
.fixture-banner{background:#3a2a00;color:var(--gold);padding:8px 16px;font-size:14px}
.s42fresh{display:flex;flex-wrap:wrap;gap:12px;padding:8px 16px;background:#162044;font-size:14px}
.top{display:flex;flex-wrap:wrap;gap:16px;align-items:center;justify-content:space-between;padding:16px;position:sticky;top:0;background:#0f1838ee}
.brand{font-family:"Big Shoulders Display",sans-serif;font-size:28px;text-decoration:none;color:var(--ink)}
nav{display:flex;flex-wrap:wrap;gap:12px;align-items:center}
nav a,nav button{min-height:44px;display:inline-flex;align-items:center;padding:0 8px;background:none;border:0;color:var(--gold);font:inherit;cursor:pointer}
main{padding:24px 16px 48px;max-width:1200px;margin:0 auto}
h1,h2{font-family:"Big Shoulders Display",sans-serif;font-weight:700}
.card{background:#162044;border-radius:12px;padding:16px;margin:16px 0}
.lenses button{min-height:44px;margin:0 8px 8px 0}
table{width:100%;border-collapse:collapse}
td,th{padding:8px;text-align:left;border-bottom:1px solid #2a365c}
.tip{color:var(--muted)}
footer{padding:24px 16px;color:var(--muted)}
dialog{border:0;border-radius:12px;padding:16px;background:#162044;color:var(--ink);width:min(32rem,92vw)}
@media (max-width:599px){main{padding:16px 12px 40px} .brand{font-size:22px}}
"""


def js() -> str:
    return f"""
(async function () {{
  const BASE = {json.dumps(BASE)};
  const ver = await fetch(BASE + "/data/desk/version.json").then(r => r.json()).catch(() => null);
  const fresh = document.getElementById("freshness");
  if (fresh && ver) {{
    fresh.innerHTML = "<span><b>Model " + ver.model_version + "</b></span><span>As of <b>" + ver.asof + "</b></span><span>FIXTURE</span>";
  }}
  const dlg = document.getElementById("search");
  const open = document.getElementById("search-open");
  const q = document.getElementById("search-q");
  const hits = document.getElementById("search-hits");
  let index = [];
  try {{ index = await fetch(BASE + "/assets/search-index.json").then(r => r.json()); }} catch (e) {{}}
  function draw() {{
    const needle = (q.value || "").toLowerCase();
    const rows = index.filter(x => !needle || x.label.toLowerCase().includes(needle) || (x.kw || "").includes(needle)).slice(0, 12);
    hits.innerHTML = rows.map(x => '<li><a href="' + x.href + '">' + x.label + "</a></li>").join("");
  }}
  if (open && dlg) {{
    open.addEventListener("click", () => {{ dlg.showModal(); draw(); q.focus(); }});
    q.addEventListener("input", draw);
    document.addEventListener("keydown", (e) => {{
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {{ e.preventDefault(); dlg.showModal(); draw(); q.focus(); }}
    }});
  }}
  document.querySelectorAll("[data-lens]").forEach(btn => {{
    btn.addEventListener("click", () => {{
      document.querySelectorAll("[data-lens]").forEach(b => b.setAttribute("aria-pressed", "false"));
      btn.setAttribute("aria-pressed", "true");
      const lens = btn.getAttribute("data-lens");
      document.querySelectorAll("[data-lens-panel]").forEach(p => {{
        p.hidden = p.getAttribute("data-lens-panel") !== lens;
      }});
    }});
  }});
  const slider = document.getElementById("time-slider");
  if (slider) {{
    slider.addEventListener("input", () => {{
      const label = document.getElementById("time-label");
      const rows = JSON.parse(slider.getAttribute("data-history") || "[]");
      const row = rows[Number(slider.value)];
      if (label && row) label.textContent = row.date + " · " + row.label;
    }});
  }}
  document.querySelectorAll("[data-whatif]").forEach(btn => {{
    btn.addEventListener("click", () => {{
      const out = document.getElementById("whatif-out");
      if (out) out.textContent = "Scenario (not a forecast): " + btn.getAttribute("data-whatif") + " required.";
    }});
  }});
}})();
"""


def build(release: Path, out: Path) -> None:
    release = release.resolve()
    out = out.resolve()
    if out.exists():
        shutil.rmtree(out)
    out.mkdir(parents=True)

    manifest = load(release, "manifest.json")
    topline = {r["metric"]: r["value"] for r in load(release, "topline.json")["rows"]}
    states = load(release, "states.json")["rows"]
    races = load(release, "races.json")["rows"]
    history = load(release, "history.json")["rows"]
    changelog = load(release, "changelog.json")["rows"]
    receipts = load(release, "receipts.json")
    attrib = load(release, "attribution.json")
    markets = load(release, "market_links.json")["rows"]
    names = {s["code"]: s["name"].replace(" (statewide)", "") for s in states}

    assets = out / "assets"
    assets.mkdir()
    (assets / "site.css").write_text(css(), encoding="utf-8")
    (assets / "fixture.js").write_text(js(), encoding="utf-8")
    font_dest = assets / "fonts"
    shutil.copytree(FONTS, font_dest)

    search = [
        {"label": "Stage", "href": f"{BASE}/", "kw": "home forecast"},
        {"label": "Election Night", "href": f"{BASE}/election-night/", "kw": "night simulator"},
        {"label": "Your forecast", "href": f"{BASE}/your-forecast/", "kw": "scenario map"},
        {"label": "Receipts", "href": f"{BASE}/receipts/", "kw": "hash fingerprint"},
        {"label": "Why it moved", "href": f"{BASE}/why-it-moved/", "kw": "attribution"},
        {"label": "Changelog", "href": f"{BASE}/changelog/", "kw": "releases"},
        {"label": "Methodology", "href": f"{BASE}/methodology/", "kw": "how it works"},
    ]

    tipping = topline.get("tipping_state")
    tip_name = names.get(tipping, tipping)
    hist_json = html.escape(json.dumps([{"date": h["date"], "label": h["label"]} for h in history]))
    home = f"""
<h1>The Stage</h1>
<p class="tip">Tipping-point state: <b>{html.escape(str(tip_name))}</b> most often casts the deciding vote in the simulations. Two ways to name the tipping state: the 270th electoral vote, and the state that most often tips the winner.</p>
<div class="card">
  <p>Democrat wins the presidency: <b>{pct(topline.get("p_dem_pres"))}</b> · Republican: <b>{pct(topline.get("p_rep_pres"))}</b></p>
  <p>Senate, Democrats control: <b>{pct(topline.get("p_dem_senate"))}</b> · House, Republicans win: <b>{pct(topline.get("p_rep_house"))}</b></p>
</div>
<div class="lenses" role="group" aria-label="Map view">
  <button type="button" data-lens="president" aria-pressed="true">President</button>
  <button type="button" data-lens="senate" aria-pressed="false">Senate</button>
  <button type="button" data-lens="governor" aria-pressed="false">Governor</button>
  <button type="button" data-lens="house" aria-pressed="false">House</button>
</div>
<div class="card" data-lens-panel="president">
  <h2>President</h2>
  <table><thead><tr><th>State</th><th>Margin</th><th>R win</th><th>What-if</th></tr></thead><tbody>
  {''.join(f'<tr><td><a href="{BASE}/state/{s["code"]}/">{html.escape(s["name"])}</a></td><td>{margin(s["margin"])}</td><td>{pct(s["p_rep"])}</td><td><button type="button" data-whatif="{s["code"]}">Require {s["code"]}</button></td></tr>' for s in states if "-" not in s["code"])}
  </tbody></table>
  <p id="whatif-out" class="tip">Click a state to try a scenario. Scenarios are labeled as scenarios, never as the forecast.</p>
</div>
<div class="card" data-lens-panel="senate" hidden>
  <h2>Senate</h2>
  <ul>{''.join(f'<li><a href="{BASE}/senate/{r["state"]}/">{html.escape(names.get(r["state"], r["state"]))} Senate</a> · {pct(r["p_rep"])} R</li>' for r in races if r["office"]=="senate")}</ul>
</div>
<div class="card" data-lens-panel="governor" hidden>
  <h2>Governor</h2>
  <ul>{''.join(f'<li><a href="{BASE}/governor/{r["state"]}-{r["year"]}/">{html.escape(names.get(r["state"], r["state"]))} {r["year"]}</a> · {pct(r["p_rep"])} R</li>' for r in races if r["office"]=="governor")}</ul>
</div>
<div class="card" data-lens-panel="house" hidden>
  <h2>House</h2>
  <p><a href="{BASE}/house/">All 435 seats</a></p>
</div>
<div class="card">
  <label for="time-slider">Time slider</label>
  <input id="time-slider" type="range" min="0" max="{max(len(history)-1,0)}" value="{max(len(history)-1,0)}" data-history="{hist_json}">
  <p id="time-label">{html.escape(history[-1]["date"] + " · " + history[-1]["label"]) if history else ""}</p>
</div>
<div class="card">
  <h2>Betting markets</h2>
  <p>Market prices are not shown. Each link opens that market on Kalshi.</p>
  <ul>{''.join(f'<li><a href="{html.escape(m["url"])}" rel="noopener noreferrer">{html.escape(m["race_id"])}</a></li>' for m in markets)}</ul>
  <p>Historical 2026 Kalshi Senate Brier score: 0.1117</p>
</div>
"""
    write(out / "index.html", page("The Stage", home))

    for s in states:
        search.append({"label": s["name"], "href": f"{BASE}/state/{s['code']}/", "kw": s["code"].lower()})
        body = f"""
<h1>{html.escape(s["name"])}</h1>
<p>{html.escape(s["name"])} presidential forecast 2028</p>
<div class="card">
  <p>Margin {margin(s["margin"])} · Republican win {pct(s["p_rep"])} · Democrat win {pct(s["p_dem"])}</p>
  <p>Rating {html.escape(str(s.get("rating") or ""))} · Electoral votes {s.get("ev")}</p>
  <p class="tip">Tipping share {pct(s.get("tip_share"))}</p>
</div>
"""
        write(out / "state" / s["code"] / "index.html", page(f"{s['name']} presidential forecast 2028", body))

    senate_index = ["<h1>Senate</h1><ul>"]
    for r in races:
        if r["office"] != "senate":
            continue
        name = names.get(r["state"], r["state"])
        search.append({"label": f"Senate: {name}", "href": f"{BASE}/senate/{r['state']}/", "kw": r["state"].lower()})
        senate_index.append(f'<li><a href="{BASE}/senate/{r["state"]}/">{html.escape(name)} Senate forecast 2028</a></li>')
        body = f"""
<h1>{html.escape(name)} Senate forecast 2028</h1>
<div class="card"><p>Margin {margin(r["margin"])} · Republican win {pct(r["p_rep"])} · {html.escape(str(r.get("rating") or ""))}</p></div>
"""
        write(out / "senate" / r["state"] / "index.html", page(f"{name} Senate forecast 2028", body))
    senate_index.append("</ul>")
    write(out / "senate" / "index.html", page("Senate", "".join(senate_index)))

    gov_index = ["<h1>Governors</h1><ul>"]
    for r in races:
        if r["office"] != "governor":
            continue
        name = names.get(r["state"], r["state"])
        slug = f"{r['state']}-{r['year']}"
        search.append({"label": f"Governor: {name} ({r['year']})", "href": f"{BASE}/governor/{slug}/", "kw": r["state"].lower()})
        gov_index.append(f'<li><a href="{BASE}/governor/{slug}/">{html.escape(name)} governor {r["year"]}</a></li>')
        body = f"""
<h1>{html.escape(name)} governor forecast {r["year"]}</h1>
<div class="card"><p>Margin {margin(r["margin"])} · Republican win {pct(r["p_rep"])} · {html.escape(str(r.get("rating") or ""))}</p></div>
"""
        write(out / "governor" / slug / "index.html", page(f"{name} governor forecast {r['year']}", body))
    gov_index.append("</ul>")
    write(out / "governors" / "index.html", page("Governors", "".join(gov_index)))

    house_index = ["<h1>House</h1><ul>"]
    for r in races:
        if r["office"] != "house":
            continue
        slug = house_slug(r["district"])
        search.append({"label": f"House: {slug}", "href": f"{BASE}/house/{slug}/", "kw": slug.lower()})
        house_index.append(f'<li><a href="{BASE}/house/{slug}/">{html.escape(slug)}</a></li>')
        body = f"""
<h1>House {html.escape(slug)} forecast 2028</h1>
<div class="card"><p>Margin {margin(r["margin"])} · Republican win {pct(r["p_rep"])} · {html.escape(str(r.get("rating") or ""))}</p></div>
"""
        write(out / "house" / slug / "index.html", page(f"House {slug} forecast 2028", body))
    house_index.append("</ul>")
    write(out / "house" / "index.html", page("House", "".join(house_index)))

    write(
        out / "election-night" / "index.html",
        page(
            "Election Night",
            "<h1>Election Night</h1><div class='card'><p>Simulated 2028 nights, your scenario, the 2027 preview, and the 2020 and 2024 replays belong here. The fixture keeps the route and the published night data path <code>releases/"
            + html.escape(manifest["model_version"])
            + "/night.json</code>.</p></div>",
        ),
    )
    write(
        out / "your-forecast" / "index.html",
        page(
            "Your forecast",
            "<h1>Your forecast</h1><div class='card'><p>In-browser scenarios. Every result on this page is labeled <b>scenario</b>, never forecast.</p><p><a href='"
            + BASE
            + "/your-forecast/#approval=-10'>Shareable scenario link</a></p></div>",
        ),
    )
    builds = "".join(
        f"<tr><td>{html.escape(b['version'])}</td><td>{html.escape(b['date'])}</td><td><code>{html.escape(b['forecast_fp'][:12])}</code></td></tr>"
        for b in receipts.get("builds") or []
    )
    write(
        out / "receipts" / "index.html",
        page(
            "Receipts",
            f"<h1>The Receipts</h1><div class='card'><p>Every published forecast, with its fingerprint. Check it yourself against <a href='{BASE}/releases/{html.escape(manifest['model_version'])}/manifest.json'>the release manifest</a>.</p><table><thead><tr><th>Version</th><th>Date</th><th>Fingerprint</th></tr></thead><tbody>{builds}</tbody></table></div>",
        ),
    )
    steps = "".join(
        f"<li>{html.escape(s['step'])}: presidency {s.get('p_dem_pres')}, Senate {s.get('p_dem_senate')}, House {s.get('p_rep_house')}</li>"
        for s in attrib.get("steps") or []
    )
    write(
        out / "why-it-moved" / "index.html",
        page(
            "Why it moved",
            f"<h1>Why it moved</h1><div class='card'><p>From {html.escape(str(attrib.get('prev_version')))} to {html.escape(str(attrib.get('version')))}.</p><ul>{steps}</ul></div>",
        ),
    )
    cl_items = "".join(
        f"<article class='card'><h2>{html.escape(r['version'])}</h2><p>{html.escape(r['date'])} · {html.escape(r['kind'])}</p><p>{html.escape(r['text'])}</p></article>"
        for r in changelog[:20]
    )
    write(out / "changelog" / "index.html", page("Changelog", "<h1>Changelog</h1>" + cl_items))
    write(
        out / "methodology" / "index.html",
        page(
            "Methodology",
            "<h1>Methodology</h1><div class='card'><p>The site reads the published release bundle and nothing else. No number is typed in by hand.</p></div>",
        ),
    )
    write(
        out / "polls" / "index.html",
        page("Polls", "<h1>Polls</h1><div class='card'><p>Polls from the release bundle, each with its stored link.</p></div>"),
    )
    for name, title in (("needle", "Needle embed"), ("race", "Race card embed"), ("senate", "Senate seats embed")):
        write(
            out / "embeds" / f"{name}.html",
            page(title, f"<h1>{html.escape(title)}</h1><p>Model {html.escape(manifest['model_version'])} · {html.escape(manifest['asof'])}</p>"),
        )

    # Single-file fallback: home numbers in one HTML file.
    write(
        out / "site-single.html",
        page(
            "Single-file fallback",
            f"<h1>Single-file fallback</h1><div class='card'><p>Democrat wins the presidency: {pct(topline.get('p_dem_pres'))}</p><p>Model {html.escape(manifest['model_version'])}</p></div>",
        ),
    )

    (assets / "search-index.json").write_text(json.dumps(search, indent=1) + "\n", encoding="utf-8")
    (out / "FIXTURE.txt").write_text(
        "This site was built by publishing/fixtures/newsite/build.py, a labeled stand-in.\n"
        "It is not Claude's Site 43.\n",
        encoding="utf-8",
    )


def main(argv=None) -> int:
    argv = list(sys.argv[1:] if argv is None else argv)
    if len(argv) != 2:
        print("usage: build.py <release_folder> <out_folder>", file=sys.stderr)
        return 2
    build(Path(argv[0]), Path(argv[1]))
    print(f"FIXTURE site written to {argv[1]}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
