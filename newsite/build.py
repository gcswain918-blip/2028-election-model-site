"""Build the public site from one release bundle.

    python newsite/build.py <release folder> <out folder> [--base-url URL] [--site-release "Site 43"] [--single-file PATH]

Everything on the site comes from the release bundle (schema 1.2.0): nothing is typed in by hand, nothing calls a
server at run time, and the output is plain HTML, CSS and JS that works under any folder (all links are relative, so
https://<user>.github.io/2028-election-model-site/ works as well as a local file server).

Pages written:
  index.html                   The Stage: one map with President / Senate / Governors / House lenses, a time slider over
                               every published forecast, "Pick winners" over the 4,000 simulated elections, the road
                               to 270 with the tipping-point caption, closest races, the latest polls
  state/<ST>/                  56 presidential units (states, DC, Maine and Nebraska districts)
  senate/<ST>/, governor/<ST>/ every Senate and governor race (2027 and 2028)
  house/<ST-N>/                all 435 House seats
  forecast/                    Your forecast: scenarios run in the browser over the 4,000 simulated elections
  moved/                       Why it moved: every release's change in the headline odds, with what changed
  receipts/                    every published forecast with its fingerprint, the file hashes (checked in the
                               browser) and the scorecard
  notes/                       release notes: model changelog and site releases
  methodology/                 how the model works, sources and licences, privacy
  embed/                       widgets for Substack (presidency, Senate, House, any race)
  night/                       Election Night (the single-file site, carried over as is) when --single-file is given;
                               single.html is the same file as the single-file fallback
  feed.xml, calendar.ics       RSS of releases; election dates
  data/, release/              the files the pages read; release/ is the bundle exactly as published (for the hash check)
Donald's workflow adds share images (each page's <head> has a <!-- share-tags --> marker), sitemap, robots, 404 and
the Site 42 redirects after this runs.
"""
import argparse, csv, datetime as dt, hashlib, html, json, math, os, re, shutil, struct, sys

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(os.path.dirname(HERE), 'publishing'))
from bundle import find_previous, load as load_bundle  # noqa: E402
from changelog_diff import diff as moved_diff  # noqa: E402

ap = argparse.ArgumentParser()
ap.add_argument('release'); ap.add_argument('out')
ap.add_argument('--base-url', default='https://gcswain918-blip.github.io/2028-election-model-site/')
ap.add_argument('--site-release', default='Site 45 (staging)')
ap.add_argument('--single-file', default=None, help='the single-file site (Election Night and the fallback)')
ap.add_argument('--explicit-index', action='store_true', help='links name index.html (for hosts that do not serve folders)')
ap.add_argument('--previous-release', default=None, help='previous release folder for the what-moved changelog')
ap.add_argument('--staging', action='store_true', help='mark every page noindex')
A = ap.parse_args()
R, OUT, BASE = A.release.rstrip('/'), A.out.rstrip('/'), A.base_url.rstrip('/') + '/'
BUNDLE = load_bundle(R)

def J(name): return BUNDLE.json(name)
def rows(name): return BUNDLE.rows(name)
E = html.escape
man = BUNDLE.manifest
VERSION, ASOF = BUNDLE.version, BUNDLE.asof
T = BUNDLE.topline()
STATES = BUNDLE.states(); ST = {s['code']: s for s in STATES}
RACES = BUNDLE.races(); CANDS = rows('candidates.json'); HIST = BUNDLE.history()
DIST = {r['office']: r for r in rows('distributions.json')}
CHANGES = BUNDLE.changelog(); ATTR = BUNDLE.attribution(); REC = BUNDLE.receipts()
MKT = {'rows': BUNDLE.market_links()}
MSC = BUNDLE.market_scorecard()
POLLS = BUNDLE.polls()
GEO = J('geo_states.json'); GEOD = J('geo_districts.json')
PREV = A.previous_release or (str(find_previous(R)) if find_previous(R) else None)
MOVED = moved_diff(R, PREV) if PREV else moved_diff(R, None)
MODEL_BRIER_2026 = BUNDLE.published_model_brier_2026()
MODEL_BRIER_2026_N = BUNDLE.published_model_brier_2026_n()
MODEL_BRIER_2026_SENATE = BUNDLE.published_model_brier_2026_senate()
MODEL_BRIER_2026_SENATE_N = BUNDLE.published_model_brier_2026_senate_n()

def published_score(value):
    """Print a bundle number as published, without adding digits."""
    if isinstance(value, bool) or value is None:
        return None
    if isinstance(value, int):
        return str(value)
    if isinstance(value, float):
        return json.dumps(value)
    return str(value)
NAMES = {s['code']: s['name'] for s in STATES if len(s['code']) == 2}
ELECTION = dt.date(2028, 11, 7)
DAYS = (ELECTION - dt.date.fromisoformat(ASOF)).days

# ---------------------------------------------------------------- helpers
def pct(p):
    if p is None: return '–'
    x = 100 * p
    return '>99%' if 99 < x < 100 else '<1%' if 0 < x < 1 else f'{round(x)}%'
def mg(m):
    if m is None: return '–'
    return 'Even' if abs(m) < .05 else f"{'R' if m > 0 else 'D'}+{abs(m):.1f}"
BINS = [('D3', .05, 'Safe D'), ('D2', .2, 'Likely D'), ('D1', .4, 'Lean D'), ('TU', .6, 'Toss-up'), ('R1', .8, 'Lean R'), ('R2', .95, 'Likely R'), ('R3', 1.01, 'Safe R')]
def binof(pR): return next(b for b in BINS if pR < b[1])
def chip(pR): k, _, lab = binof(pR); return f'<span class="chip {k}">{lab}</span>'
def leader(pR): return ('Republicans', pR, 'r') if pR >= .5 else ('Democrats', 1 - pR, 'd')
def odds(pD, pR, labels=True):
    t = max(0, 1 - pD - pR)
    lab = f'<div class="odds-legend"><span class="d">Democrats {pct(pD)}</span><span class="r">Republicans {pct(pR)}</span></div>' if labels else ''
    return lab + f'<div class="odds" role="img" aria-label="Democrats {pct(pD)}, Republicans {pct(pR)}"><i class="d" style="width:{100*pD:.2f}%"></i><i class="t" style="width:{100*t:.2f}%"></i><i class="r" style="width:{100*pR:.2f}%"></i></div>'
def fdate(s): d = dt.date.fromisoformat(str(s)[:10]); return d.strftime('%b %-d, %Y')
def ordinal(n): return f"{n}{'th' if 11 <= n % 100 <= 13 else {1: 'st', 2: 'nd', 3: 'rd'}.get(n % 10, 'th')}"
def dist_name(code):
    st, d = code.split('-')
    return f"{NAMES.get(st, st)} at-large" if d == 'AL' else f"{NAMES.get(st, st)}'s {ordinal(int(d))} District"
def wr(path, text):
    p = os.path.join(OUT, path); os.makedirs(os.path.dirname(p), exist_ok=True); open(p, 'w').write(text)
def ver(path):  # cache-busting: short content hash
    return hashlib.sha256(open(path, 'rb').read()).hexdigest()[:8]

# ---------------------------------------------------------------- assets
if os.path.exists(OUT): shutil.rmtree(OUT)
os.makedirs(os.path.join(OUT, 'assets', 'fonts'))
for f in os.listdir(os.path.join(HERE, 'fonts')): shutil.copy(os.path.join(HERE, 'fonts', f), os.path.join(OUT, 'assets', 'fonts', f))
FONTFACE = ''.join(
    f"@font-face{{font-family:'{fam}';font-style:{sty};font-weight:{w};font-display:swap;src:url(fonts/{fn}) format('woff2')}}"
    for fam, sty, w, fn in [('Big Shoulders Display', 'normal', '600 900', 'BigShouldersDisplay-normal-latin.woff2'),
                            ('Public Sans', 'normal', '400 800', 'PublicSans-normal-latin.woff2'), ('Public Sans', 'italic', '400', 'PublicSans-italic-latin.woff2')])
open(os.path.join(OUT, 'assets', 'site.css'), 'w').write(FONTFACE + '\n' + open(os.path.join(HERE, 'src', 'site.css')).read())
open(os.path.join(OUT, 'favicon.svg'), 'w').write('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><rect width="32" height="32" rx="6" fill="#141414"/><rect y="29" width="32" height="3" fill="#b0892e"/><text x="16" y="21" text-anchor="middle" font-family="Georgia,serif" font-size="13" font-weight="700" fill="#f7f3ea">28</text></svg>\n')
for f in os.listdir(os.path.join(HERE, 'src')):
    if f.endswith('.js'): shutil.copy(os.path.join(HERE, 'src', f), os.path.join(OUT, 'assets', f))
V = {f: ver(os.path.join(OUT, 'assets', f)) for f in os.listdir(os.path.join(OUT, 'assets')) if f.endswith(('.css', '.js'))}

# ---------------------------------------------------------------- data files the pages read
os.makedirs(os.path.join(OUT, 'data'))
def dj(name, obj): json.dump(obj, open(os.path.join(OUT, 'data', name), 'w'), separators=(',', ':'))
# the map: all paths share one coordinate box; find it from the numbers in the paths
nums = [float(x) for s in GEO.values() for x in re.findall(r'-?\d+\.?\d*', s['d'])]
xs, ys = nums[0::2], nums[1::2]
pad = 4
VB = [round(min(xs) - pad, 1), round(min(ys) - pad, 1), round(max(xs) - min(xs) + 2 * pad, 1), round(max(ys) - min(ys) + 2 * pad, 1)]
dj('geo_states.json', dict(vb=VB, states={k: dict(d=v['d'], c=json.loads(v['c']) if isinstance(v['c'], str) else v['c'], a=float(v['a'])) for k, v in GEO.items()}))
dj('geo_districts.json', dict(seats=GEOD['seats']))
for f in ('draws_pres.bin', 'draws_pres.json', 'receipts.json', 'manifest.json'): shutil.copy(os.path.join(R, f), os.path.join(OUT, 'data', f))
shutil.copytree(R, os.path.join(OUT, 'release', VERSION))      # the bundle exactly as published (hash check, downloads)

by_state = {}
for r in RACES: by_state.setdefault((r['office'], r['state']), []).append(r)
cands = {}
for c in CANDS: cands.setdefault(c['race_id'], []).append(c)
def rmini(r): return dict(p_rep=r['p_rep'], margin=r['margin'], sd=r['sd'], rating=r['rating'], held_by=r['held_by'], year=r['year'],
                          cands=[dict(name=c['name'], party=c['party']) for c in cands.get(r['race_id'], []) if c['status'] in ('incumbent', 'candidate', 'declared', 'nominee')][:4])
senate = {}; gov = {}; house = {}
for r in RACES:
    if r['office'] == 'senate': senate[r['state']] = rmini(r)   # one Senate race per state this cycle (MN's is Nov 2027)
    elif r['office'] == 'governor': gov[r['state']] = rmini(r)
    elif r['office'] == 'house': house[r['district']] = dict(p_rep=r['p_rep'], margin=r['margin'], rating=r['rating'], held_by=r['held_by'])
dist = {k: dict(values=json.loads(v['values']) if isinstance(v['values'], str) else v['values'],
                counts=json.loads(v['counts']) if isinstance(v['counts'], str) else v['counts'], n=int(v['n'])) for k, v in DIST.items()}
stage = dict(version=VERSION, asof=ASOF, topline=T, codes=[s['code'] for s in STATES],
             states=[{k: s[k] for k in ('code', 'name', 'ev', 'region', 'margin', 'sd', 'p_rep', 'rating', 'margin_2024', 'tip_share')} for s in STATES],
             races=dict(senate=senate, governor=gov, house=house),
             history=[{k: h[k] for k in ('date', 'label', 'p_rep_pres', 'med_ev_rep', 'p_dem_senate', 'p_rep_house', 'states')} for h in HIST],
             dist=dist, market_grade=(MSC.get('summary') or None), markets=[r for r in (MKT.get('rows', []) if isinstance(MKT, dict) else []) if r.get('url', '').startswith('https://')])
dj('stage.json', stage)
search = [dict(t=s['name'] + (' (president)' if len(s['code']) == 2 else ''), u=f"state/{s['code']}/", k=f"{s['code']} {s['name']} president") for s in STATES]
search += [dict(t=f"{NAMES[st]} Senate{' (Nov 2027)' if r['year'] == 2027 else ''}", u=f'senate/{st}/', k=f'{st} {NAMES[st]} senate') for st, r in senate.items()]
search += [dict(t=f"{NAMES[st]} governor{' (2027)' if r['year'] == 2027 else ''}", u=f'governor/{st}/', k=f'{st} {NAMES[st]} governor') for st, r in gov.items()]
search += [dict(t=f"{c}: {dist_name(c)}", u=f'house/{c}/', k=f"{c} {c.replace('-', ' ')} {dist_name(c)} house") for c in house]
search += [dict(t=f"{c['name']} ({c['party']}), {c['race_id'].split('-')[1].title()} {c['race_id'].split('-')[2]}", u=('senate/' if '-SEN-' in c['race_id'] else 'governor/' if '-GOV-' in c['race_id'] else 'house/') + c['race_id'].split('-', 2)[2] + '/',
                k=c['name']) for c in CANDS if '-PRES-' not in c['race_id']]
dj('search.json', search)
dj('what-moved.json', MOVED)
json.dump(dict(model_version=VERSION, asof=ASOF, site_release=A.site_release, built=dt.datetime.now(dt.timezone.utc).strftime('%Y-%m-%dT%H:%MZ')),
          open(os.path.join(OUT, 'version.json'), 'w'))

# ---------------------------------------------------------------- the page shell
NAV = [('', 'Forecast'), ('#senate', 'Senate'), ('#house', 'House'), ('#governor', 'Governors'), ('night/', 'Election Night'),
       ('forecast/', 'Your forecast'), ('moved/', 'Why it moved'), ('receipts/', 'Receipts'), ('methodology/', 'Methodology')]
def page(path, title, desc, body, current='', scripts=(), canonical=None, head_extra=''):
    depth = path.count('/')
    root = '../' * depth if depth else './'
    nav = ''.join(f'<a href="{root}{h if not h.startswith("#") else "index.html" + h}"{" aria-current=\"page\"" if current == lab else ""}>{lab}</a>' for h, lab in NAV)
    url = BASE + (path[:-len('index.html')] if path.endswith('index.html') else path)
    js = ''.join(f'<script src="{root}assets/{s}?v={V[s]}" defer></script>' for s in ('core.js', 'site.js') + tuple(scripts))
    robots = '<meta name="robots" content="noindex,nofollow">' if A.staging else ''
    banner = '<div class="staging-banner" role="status">Staging preview — not the live forecast. These pages are marked noindex.</div>' if A.staging else ''
    return f'''<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>{E(title)}</title><meta name="description" content="{E(desc)}"><link rel="canonical" href="{E(canonical or url)}">{robots}
<meta property="og:title" content="{E(title)}"><meta property="og:description" content="{E(desc)}"><meta property="og:url" content="{E(url)}"><meta property="og:type" content="website">
<!-- share-tags -->
<meta name="theme-color" content="#141414"><link rel="icon" href="{root}favicon.svg" type="image/svg+xml"><link rel="icon" href="{root}favicon.ico" sizes="32x32"><link rel="alternate" type="application/rss+xml" title="2028 Election Model: releases" href="{root}feed.xml">
<link rel="preload" href="{root}assets/fonts/BigShouldersDisplay-normal-latin.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="{root}assets/fonts/PublicSans-normal-latin.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="{root}assets/site.css?v={V['site.css']}">{head_extra}
</head><body data-root="{root}" data-version="{E(VERSION)}"{' data-explicit="1"' if A.explicit_index else ''}>
<a class="skip" href="#main">Skip to the content</a>
{banner}
<header class="top"><div class="top-in"><a class="brand" href="{root}"><span class="kicker">Garrett Swain</span><span class="word"><span class="l-long">2028 Election Model</span><span class="l-short">2028 Model</span></span></a>
<nav class="nav" aria-label="Sections">{nav}</nav></div></header>
<div class="fresh" role="note"><div class="wrap fresh-in"><span>Forecast updated <b>{fdate(ASOF)}</b> · model {E(VERSION)} · <b>{DAYS}</b> days to Election Day</span>
<span id="fresh-new" hidden></span>
<form class="search" role="search" onsubmit="return false"><label class="sr" for="q">Search races, states and candidates</label>
<input id="q" type="search" placeholder="Search a state, race or candidate" autocomplete="off" aria-controls="q-res" aria-expanded="false"><ul id="q-res" class="q-res" role="listbox" hidden></ul></form></div></div>
<main id="main" tabindex="-1"><div class="wrap">{body}</div></main>
<footer class="foot"><div class="wrap">
<p><b style="color:var(--band-fg)">2028 Election Model · Garrett Swain.</b> A nonpartisan forecast from 40,000 simulated elections, rebuilt from each model release and never edited by hand.
Every number on this site comes from the release bundle for {E(VERSION)} (<a href="{root}receipts/">fingerprints and hashes</a>). Margins are Republican minus Democrat.</p>
<p><b style="color:var(--band-fg)">Privacy.</b> No trackers, no cookies, self-hosted fonts; your light/dark choice stays in your browser. Embedded Substack posts load only when you choose to open one.</p>
<p><a href="{root}notes/">Release notes</a> · <a href="{root}methodology/">Methodology and track record</a> · <a href="{root}embed/">Embeds</a> · <a href="{root}feed.xml">RSS</a> · <a href="{root}calendar.ics">Election calendar</a> · <a href="{root}single.html">Single-file version</a> · <button class="linkish" id="theme" type="button">Light / dark</button></p>
<p>{E(A.site_release)} · built from model {E(VERSION)} (fingerprint {E((REC.get('builds') or [{}])[-1].get('forecast_fp', man['forecast_fp'])[:12])}).</p>
</div></footer>{js}
</body></html>'''

# ---------------------------------------------------------------- small SVG pieces drawn at build time
def range_plot(m, sd, label='Projected margin'):
    """The margin with its 80% range on a D-R axis."""
    if m is None: return ''
    sd = sd or 6.0
    lo, hi = m - 1.2816 * sd, m + 1.2816 * sd
    span = max(20, math.ceil(max(abs(lo), abs(hi)) / 10) * 10)
    W, H = 600, 86
    X = lambda v: 20 + (v + span) / (2 * span) * (W - 40)
    ticks = ''.join(f'<line x1="{X(t):.1f}" x2="{X(t):.1f}" y1="30" y2="54" stroke="var(--line)"/><text x="{X(t):.1f}" y="74" font-size="12" text-anchor="middle" fill="var(--muted)">{mg(t) if t else "Even"}</text>'
                    for t in range(-span, span + 1, span // 2))
    col = 'var(--r)' if m > 0 else 'var(--d)'
    return (f'<svg class="range-plot" viewBox="0 0 {W} {H}" role="img" aria-label="{label} {mg(m)}, 80% range {mg(lo)} to {mg(hi)}">'
            f'<rect x="{X(-span):.1f}" y="38" width="{X(0)-X(-span):.1f}" height="8" fill="var(--d1)" opacity=".45"/><rect x="{X(0):.1f}" y="38" width="{X(span)-X(0):.1f}" height="8" fill="var(--r1)" opacity=".45"/>'
            f'{ticks}<rect x="{X(lo):.1f}" y="34" width="{max(2, X(hi)-X(lo)):.1f}" height="16" rx="8" fill="{col}" opacity=".28"/>'
            f'<circle cx="{X(m):.1f}" cy="42" r="8" fill="{col}" stroke="var(--surface)" stroke-width="2"/>'
            f'<text x="{X(m):.1f}" y="20" font-size="14" font-weight="700" text-anchor="middle" fill="var(--ink)">{mg(m)}</text></svg>'
            f'<p class="small">{label} {mg(m)}; in 80% of simulations the result lands between {mg(lo)} and {mg(hi)}.</p>')

def spark(values, dates, title):
    """How a state's projected margin moved across published forecasts."""
    pts = [(i, v) for i, v in enumerate(values) if v is not None]
    if len(pts) < 2: return ''
    W, H, P = 600, 150, 28
    lo, hi = min(v for _, v in pts + [(0, 0)]) - 2, max(v for _, v in pts + [(0, 0)]) + 2
    X = lambda i: P + i / (len(values) - 1) * (W - 2 * P); Y = lambda v: 10 + (hi - v) / (hi - lo) * (H - 40)
    path = 'M' + 'L'.join(f'{X(i):.1f},{Y(v):.1f}' for i, v in pts)
    last = pts[-1][1]; col = 'var(--r)' if last > 0 else 'var(--d)'
    return (f'<svg class="range-plot" viewBox="0 0 {W} {H}" role="img" aria-label="{E(title)}"><line x1="{P}" x2="{W-P}" y1="{Y(0):.1f}" y2="{Y(0):.1f}" stroke="var(--line)" stroke-dasharray="4 4"/>'
            f'<text x="{P}" y="{Y(0)-4:.1f}" font-size="11" fill="var(--muted)">Even</text><path d="{path}" fill="none" stroke="{col}" stroke-width="2.5"/>'
            f'<circle cx="{X(pts[-1][0]):.1f}" cy="{Y(last):.1f}" r="4.5" fill="{col}"/><text x="{W-P}" y="{Y(last)-8:.1f}" font-size="12" font-weight="700" text-anchor="end" fill="var(--ink)">{mg(last)}</text>'
            f'<text x="{P}" y="{H-6}" font-size="11" fill="var(--muted)">{fdate(dates[0])}</text><text x="{W-P}" y="{H-6}" font-size="11" text-anchor="end" fill="var(--muted)">{fdate(dates[-1])}</text></svg>')

def locator(st=None, district=None):
    """The state (or district) highlighted on its own, cropped to its box."""
    if district and district in GEOD['seats']:
        d = GEOD['seats'][district]; box = GEOD['box'].get(district.split('-')[0])
        outline = GEO.get(district.split('-')[0], {}).get('d', '')
        if not box: return ''
        x0, y0, x1, y1 = box; w, h = x1 - x0, y1 - y0; padb = max(w, h) * .06
        return (f'<svg class="map" viewBox="{x0-padb:.1f} {y0-padb:.1f} {w+2*padb:.1f} {h+2*padb:.1f}" role="img" aria-label="Map of {E(dist_name(district))}">'
                f'<path d="{outline}" style="fill:var(--none)"/><path d="{d}" style="fill:var(--gold)"/></svg>')
    if st and st in GEO:
        nums = [float(x) for x in re.findall(r'-?\d+\.?\d*', GEO[st]['d'])]; xs, ys = nums[0::2], nums[1::2]
        x0, y0, x1, y1 = min(xs), min(ys), max(xs), max(ys); padb = max(x1 - x0, y1 - y0) * .06
        w, h = x1 - x0, y1 - y0; padb = max(w, h) * .35 + 10
        # the state with its neighbours, cropped around it
        return (f'<svg class="map" viewBox="{x0-padb:.1f} {y0-padb:.1f} {w+2*padb:.1f} {h+2*padb:.1f}" role="img" aria-label="Map of {E(NAMES.get(st, st))}">' +
                ''.join(f'<path d="{v["d"]}" style="fill:{"var(--gold)" if k == st else "var(--none)"}"/>' for k, v in GEO.items()) + '</svg>')
    return ''

def poll_table(race_id):
    ps = [p for p in POLLS if p['race_id'] == race_id]
    if not ps: return '<p class="small">No polls of this race are in the ledger yet. Until there are, the forecast runs on the state\'s lean and the national environment.</p>'
    rows_ = ''.join(f'<tr><td class="nw">{fdate(p["end"])}</td><td>{E(p["pollster"])}{" (" + E(p["sponsor"]) + ")" if p["sponsor"] else ""}</td><td>{E(p["population"] or "")}</td>'
                    f'<td class="n">{E(str(p["n"] or "–"))}</td><td class="n" style="color:var(--d-ink)">{float(p["dem"]):.0f}</td><td class="n" style="color:var(--r-ink)">{float(p["rep"]):.0f}</td>'
                    f'<td class="n">{mg(float(p["rep"]) - float(p["dem"]))}</td><td>{f"""<a href="{E(p["url"])}" rel="noopener" target="_blank">Source</a>""" if p["url"] else "<span class=small>No link stored</span>"}</td></tr>'
                    for p in sorted(ps, key=lambda p: p['end'], reverse=True))
    return f'<div class="tbl-wrap"><table><thead><tr><th>Ended</th><th>Pollster</th><th>Voters</th><th class="n">Sample</th><th class="n">Dem</th><th class="n">Rep</th><th class="n">Margin</th><th>Link</th></tr></thead><tbody>{rows_}</tbody></table></div>'

def cand_list(race_id):
    cs = cands.get(race_id, [])
    if not cs: return '<p class="small">No candidates entered yet.</p>'
    return ''.join(f'<div class="cand"><span class="dot" style="background:var(--{"d" if c["party"] == "D" else "r" if c["party"] == "R" else "faint"})"></span><b>{E(c["name"])}</b>'
                   f'<span class="small">{E(c["party"])} · {E(c["status"])}</span></div>' for c in cs)

def mkt_link(key):
    links = MKT.get('rows') if isinstance(MKT, dict) else None
    if not links: return ''
    hit = [l for l in links if l.get('race_id') == key or l.get('key') == key]
    return ''.join(f'<p class="small">Prediction market: <a href="{E(l["url"])}" rel="noopener" target="_blank">{E(l.get("label") or l.get("venue") or "open market")}</a> (link only; this site does not show market prices).</p>' for l in hit)

# ---------------------------------------------------------------- race pages
def race_page(path, title, h1, desc, crumbs, pR, m, sd, facts, sections, loc):
    pD = 1 - pR
    L = leader(pR)
    body = f'''<nav class="crumbs" aria-label="Breadcrumb">{crumbs}</nav>
<div class="race-hero"><div><h1>{E(h1)}</h1><p class="lede" style="margin-top:var(--s3)">{L[0]} win in <b>{round(100*L[1])}</b> of 100 simulated elections. {chip(pR)}</p>
{odds(pD, pR)}{range_plot(m, sd)}</div><div class="locator">{loc}</div></div>
<div class="facts" style="margin-block:var(--s5)">{facts}</div>
<div class="grid">{sections}</div>'''
    wr(path, page(path, title, desc, body))

def fact(label, value): return '' if value in (None, '–', '', 'None') else f'<div class="kpi"><b>{value}</b><span>{label}</span></div>'
n_pages = 0
order = sorted(STATES, key=lambda s: s['margin'])
rank = {s['code']: i + 1 for i, s in enumerate(sorted(STATES, key=lambda s: -s['margin']))}
for i, s in enumerate(STATES):
    code = s['code']; st2 = code.split('-')[0]; path = f'state/{code}/index.html'
    others = []
    for off, lab in (('senate', 'Senate'), ('governor', 'Governor')):
        for r in by_state.get((off, st2), []):
            others.append(f'<li><a href="../../{off}/{st2}/">{NAMES.get(st2, st2)} {lab}{" (Nov 2027)" if r["year"] == 2027 else ""}</a>{chip(r["p_rep"])}<span class="pr" style="color:var(--{leader(r["p_rep"])[2]}-ink)">{leader(r["p_rep"])[2].upper()} {pct(leader(r["p_rep"])[1])}</span></li>')
    hs = sorted((r for r in by_state.get(('house', st2), [])), key=lambda r: int(r['district'].split('-')[1]) if r['district'].split('-')[1] != 'AL' else 0)
    others += [f'<li><a href="../../house/{r["district"]}/">{dist_name(r["district"])}</a>{chip(r["p_rep"])}<span class="pr" style="color:var(--{leader(r["p_rep"])[2]}-ink)">{leader(r["p_rep"])[2].upper()} {pct(leader(r["p_rep"])[1])}</span></li>' for r in hs] if len(code) == 2 else []
    hist_vals = [h['states'][i] for h in HIST]
    facts = (fact('Electoral votes', s['ev']) + fact('Projected margin', mg(s['margin'])) + fact('2024 result', mg(s.get('margin_2024'))) +
             fact('Lean vs. the country', mg(s.get('lean'))) + fact('Rank, most Republican', f"{ordinal(rank[code])} of 56") +
             fact('Chance it decides the election', pct(s.get('tip_share') or 0)))
    sections = f'''<section class="card span-8"><h2>How the forecast moved</h2>{spark(hist_vals, [h['date'] for h in HIST], s['name'] + ' projected margin by forecast')}
<p class="small">Each point is one published forecast; see <a href="../../moved/">Why it moved</a> for what changed in each release.</p></section>
<section class="card span-4"><h2>Other races here</h2>{('<ul class="races">' + ''.join(others) + '</ul>') if others else '<p class="small">No other races on this page.</p>'}</section>
<section class="card span-12"><h2>Presidential polls of {E(s['name'])}</h2>{poll_table(s['race_id'])}{mkt_link(s['race_id'])}</section>'''
    race_page(path, f"{s['name']} presidential forecast 2028 | 2028 Election Model", f"{s['name']} 2028 presidential forecast",
              f"{s['name']}: who wins its electoral votes in 2028, from 40,000 simulated elections.",
              f'<a href="../../">Forecast</a> › President › {E(s["name"])}', s['p_rep'], s['margin'], s['sd'], facts, sections, locator(st2))
    n_pages += 1

for off, lab in (('senate', 'Senate'), ('governor', 'Governor')):
    for r in [x for x in RACES if x['office'] == off]:
        st2 = r['state']; path = f'{off}/{st2}/index.html'; nm = NAMES.get(st2, st2)
        yr = ' (Nov 2, 2027)' if r['year'] == 2027 and st2 != 'LA' else ' (Oct 9 primary, Nov 20 runoff, 2027)' if r['year'] == 2027 else ''
        held = {'R': 'Republicans', 'D': 'Democrats', 'I': 'an independent'}.get(r['held_by'] or '', '–')
        facts = (fact('Projected margin', mg(r['margin'])) + fact('Held by', held) +
                 fact('Incumbent running', 'Yes' if r['incumbent_running'] else 'No' if r['incumbent_running'] is False else '–') +
                 fact('Election', str(r['year'])) + fact('Presidential lean', mg(ST[st2]['lean']) if st2 in ST else '–'))
        ctl = (f'<p>Democrats win the Senate in <b>{round(100*T["p_dem_senate"])}</b> of 100 simulated elections (average {T["exp_dem_senate"]:.1f} seats).</p>' if off == 'senate' else '')
        sections = f'''<section class="card span-8"><h2>Candidates</h2>{cand_list(r['race_id'])}</section>
<section class="card span-4"><h2>What's at stake</h2>{ctl}<p class="small">{nm} voted {mg(ST[st2]['margin_2024']) if st2 in ST else '–'} for president in 2024. <a href="../../state/{st2}/">{nm} presidential forecast</a>.</p></section>
<section class="card span-12"><h2>Polls</h2>{poll_table(r['race_id'])}{mkt_link(r['race_id'])}</section>'''
        race_page(path, f"{nm} {lab.lower()} forecast {r['year']} | 2028 Election Model", f"{nm} {lab}{yr}",
                  f"{nm} {lab.lower()} race {r['year']}: odds and projected margin from 40,000 simulated elections.",
                  f'<a href="../../">Forecast</a> › <a href="../../index.html#{off}">{lab}</a> › {E(nm)}', r['p_rep'], r['margin'], r['sd'], facts, sections, locator(st2))
        n_pages += 1

HOUSE_ONE = []
for r in [x for x in RACES if x['office'] == 'house']:
    code = r['district']; st2 = code.split('-')[0]; path = f'house/{code}/index.html'
    held = {'R': 'Republicans', 'D': 'Democrats'}.get(r['held_by'] or '', '–')
    facts = (fact('Projected margin', mg(r['margin'])) + fact('Held by', held) + fact('Open seat', 'Yes' if r['open_seat'] else 'No' if r['open_seat'] is False else '–') +
             fact('State', NAMES.get(st2, st2)))
    sections = f'''<section class="card span-8"><h2>Candidates</h2>{cand_list(r['race_id'])}</section>
<section class="card span-4"><h2>The House</h2><p>{'Republicans' if T['p_rep_house'] >= .5 else 'Democrats'} win the House in <b>{round(100*max(T['p_rep_house'],1-T['p_rep_house']))}</b> of 100 simulated elections (average {435-T['exp_rep_house']:.0f}–{T['exp_rep_house']:.0f}, D–R).</p>
<p class="small">The district map shows the lines used in 2026; maps that may be redrawn before 2028 count in the House totals at their odds.</p></section>
<section class="card span-12"><h2>Polls</h2>{poll_table(r['race_id'])}</section>'''
    if A.explicit_index:      # preview hosts cap the file count: every seat goes into one page, opened by #CODE
        HOUSE_ONE.append((code, f'{dist_name(code)} ({code})', r, facts, sections, locator(district=code))); n_pages += 1; continue
    race_page(path, f"{code} House forecast 2028 | 2028 Election Model", f"{dist_name(code)} ({code})",
              f"{dist_name(code)}: 2028 House forecast from 40,000 simulated elections.",
              f'<a href="../../">Forecast</a> › <a href="../../index.html#house">House</a> › <a href="../../state/{st2}/">{E(NAMES.get(st2, st2))}</a> › {code}',
              r['p_rep'], r['margin'], r['sd'], facts, sections, locator(district=code))
    n_pages += 1

if HOUSE_ONE:
    secs = ''.join(f'''<article id="{c}" class="seat" hidden><nav class="crumbs"><a href="../index.html">Forecast</a> › <a href="../index.html#house">House</a> › {c}</nav>
<div class="race-hero"><div><h1>{E(h1)}</h1><p class="lede" style="margin-top:var(--s3)">{leader(r['p_rep'])[0]} win in <b>{round(100*leader(r['p_rep'])[1])}</b> of 100 simulated elections. {chip(r['p_rep'])}</p>
{odds(1-r['p_rep'], r['p_rep'])}{range_plot(r['margin'], r['sd'])}</div><div class="locator">{loc}</div></div><div class="facts" style="margin-block:var(--s5)">{facts}</div><div class="grid">{secs_}</div></article>'''
                   for c, h1, r, facts, secs_, loc in HOUSE_ONE)
    js = '<script>function seat(){var h=location.hash.slice(1),a=document.getElementById(h)||document.querySelector(".seat");document.querySelectorAll(".seat").forEach(function(x){x.hidden=x!==a});document.title=(a.querySelector("h1").textContent)+" | 2028 Election Model";scrollTo(0,0)}addEventListener("hashchange",seat);seat()</script>'
    wr('house/index.html', page('house/index.html', 'House forecast 2028 | 2028 Election Model', 'Every House seat.', secs + js))

# ---------------------------------------------------------------- the Stage (home)
pR, pD = T['p_rep_pres'], T['p_dem_pres']
# the road to 270: states from most Democratic to most Republican, width by electoral votes, the 270th vote marked
road = sorted(STATES, key=lambda s: s['margin']); acc = 0; seg = ''; tip270 = None
for s in road:
    w = 100 * s['ev'] / 538
    seg += f'<a href="state/{s["code"]}/" style="flex:{s["ev"]};background:var(--{binof(s["p_rep"])[0].lower()})" title="{E(s["name"])} {mg(s["margin"])}, {s["ev"]} EV"><span class="sr">{E(s["name"])} {mg(s["margin"])}</span></a>'
    if tip270 is None and acc + s['ev'] >= 270: tip270 = s
    acc += s['ev']
tip_name = NAMES.get(T['tipping_state'], T['tipping_state'])
road_html = f'''<section class="card" aria-labelledby="road-h"><h2 id="road-h">The road to 270</h2>
<div class="road">{seg}</div><div class="road-axis small"><span>Most Democratic</span><span>270</span><span>Most Republican</span></div>
<p class="small" style="margin-top:var(--s3)">States from most Democratic to most Republican, each as wide as its electoral votes. Counting from the
Democratic side, the 270th electoral vote falls in <b>{E(tip270['name'])}</b> on today's margins. That is not quite the same thing as the headline
tipping point, <b>{E(tip_name)}</b>, the state that most often casts the deciding vote across the 40,000 simulations: a state can sit at the
270th vote on the averages while another decides more of the close outcomes.</p></section>'''
nat_polls = [p for p in POLLS if p['race_id'] == '2028-PRES-US']
polls_html = f'<section class="card"><h2>Latest national polls</h2>{poll_table("2028-PRES-US") if nat_polls else "<p class=small>No national polls yet.</p>"}</section>'
gov_races = [r for r in RACES if r['office'] == 'governor']
gov_d = sum(1 for r in gov_races if r['p_rep'] < .5)
def dial(oid, label, p_dem, sub):
    p_dem = 0 if p_dem is None else p_dem
    circ = 2 * math.pi * 42
    dash = circ * max(0, min(1, p_dem))
    return (f'<article class="dial" id="{oid}"><svg viewBox="0 0 112 112" role="img" aria-label="{E(label)}: Democrats {pct(p_dem)}">'
            f'<circle cx="56" cy="56" r="42" fill="none" stroke="var(--r)" stroke-width="10"/>'
            f'<circle cx="56" cy="56" r="42" fill="none" stroke="var(--d)" stroke-width="10" stroke-dasharray="{dash:.2f} {circ:.2f}" transform="rotate(-90 56 56)"/>'
            f'<text x="56" y="60" text-anchor="middle" font-size="18" font-weight="800" fill="currentColor">{pct(p_dem)}</text></svg>'
            f'<div class="who">{E(label)}</div><div class="lab">Democrats</div><div class="sub">{E(sub)}</div></article>')
def gov_tile():
    # Governors are separate races, not one chamber: a count, not a chance, so no ring (Claude, Jan 1, 2027).
    n27 = sum(1 for r in gov_races if '-2027-' in r['race_id'] or r['race_id'].startswith('2027'))
    return (f'<article class="dial dial-count" id="dial-gov"><div class="count" aria-label="Democrats favoured in {gov_d} of {len(gov_races)} governor races">'
            f'<b>{gov_d}</b><span>of {len(gov_races)}</span></div><div class="who">Governors</div><div class="lab">Democrats favoured</div>'
            f'<div class="sub">{len(gov_races)} races{f", {n27} in 2027" if n27 else ""}</div></article>')
house_r = round(T['exp_rep_house'])
dials = ('<section class="dials" aria-label="Headline odds">'
         + dial('dial-pres', 'President', T['p_dem_pres'], f'{538-int(T["med_ev_rep"])}–{int(T["med_ev_rep"])} typical EV, D–R')
         + dial('dial-sen', 'Senate', T['p_dem_senate'], f'{T["exp_dem_senate"]:.1f} Democratic seats expected')
         + dial('dial-house', 'House', 1 - T['p_rep_house'], f'{435-house_r}–{house_r} seats, D–R')
         + gov_tile()
         + '</section>')
mkt_rows = ''.join(
    f'<tr><td>{E({"2028-PRES-US":"Presidency","2028-SEN-US":"Senate control","2028-HOU-US":"House control"}.get(l.get("race_id"), l.get("race_id") or ""))}</td>'
    f'<td class="n">{pct(T["p_dem_pres"] if l.get("race_id")=="2028-PRES-US" else T["p_dem_senate"] if l.get("race_id")=="2028-SEN-US" else (1-T["p_rep_house"]) if l.get("race_id")=="2028-HOU-US" else None)}</td>'
    f'<td><a href="{E(l["url"])}" rel="noopener" target="_blank">Open on {E((l.get("venue") or "market").title())}</a></td></tr>'
    for l in MKT.get('rows', []))
kalshi = f'''<section class="card" id="markets"><h2>Compare with the markets</h2>
<p class="small">This site publishes the model's own odds. Prediction-market pages are linked so you can compare them yourself. No market prices, blends or per-race market numbers are stored or shown here.</p>
<div class="tbl-wrap"><table><thead><tr><th>Contest</th><th class="n">Model, Democrats</th><th>Market page</th></tr></thead><tbody>{mkt_rows}</tbody></table></div>
<p class="small" style="margin-top:var(--s3)">Our 2026 grade of Kalshi's closing Senate favourites is on the <a href="methodology/">methodology</a> page.</p></section>'''
moved_home = ''
if MOVED.get('prev_version'):
    bits = []
    for h in MOVED.get('headlines') or []:
        if h.get('delta') is None or not isinstance(h.get('now'), (int, float)): continue
        if h['metric'] in ('p_dem_pres', 'p_dem_senate', 'p_rep_house'):
            bits.append(f"{E(h['label'])}: {100*h['was']:.1f}% → {100*h['now']:.1f}% ({h['delta']*100:+.1f} pts)")
    reader = (MOVED.get("reader") or {}).get("text") or "Headline chances are unchanged from the previous published release."
    moved_home = f'''<section class="card" id="what-moved"><h2>What moved since {E(MOVED["prev_version"])}</h2>
<p>{E(' '.join([x for x in re.split(r'(?<=[.!?])\s+', reader) if not x.startswith('From ')][:3]))}</p>
<p class="small"><a href="moved/">Everything that moved, and why</a>.</p></section>'''
home = f'''<header class="mast"><p class="kicker">Garrett Swain · nonpartisan forecast</p>
<h1>The 2028 forecast</h1>
<p class="lede">President, Senate, House and governors, from {int(man.get("n_sims") or 40000):,} simulated elections. Every figure is taken from the published release bundle.</p></header>
{dials}
<div class="stage">
<div class="stage-map"><div class="card">
<div class="lens-row"><div class="seg" id="lens" role="group" aria-label="Which races the map shows">
<button type="button" data-lens="president" aria-pressed="true">President</button><button type="button" data-lens="senate" aria-pressed="false">Senate</button>
<button type="button" data-lens="governor" aria-pressed="false"><span class="l-long">Governors</span><span class="l-short">Gov.</span></button><button type="button" data-lens="house" aria-pressed="false">House</button></div>
<button class="btn ghost" id="pick" type="button" aria-pressed="false" title="Tap states to require a winner"><span class="l-long">Pick winners</span><span class="l-short">Pick</span></button></div>
<svg id="map" role="group" aria-label="Map of the forecast"></svg>
<div class="slider-row"><label class="sr" for="time">Forecast date</label><input id="time" type="range" min="0" step="1"><span class="when" id="when"></span></div>
<div id="legend"></div></div></div>
<div class="stack">
<section class="card" id="hero" aria-live="polite"><p class="small">Forecast as of {fdate(ASOF)}</p>
<p class="hero-line">{leader(pR)[0]} win the White House in {round(100*leader(pR)[1])} of 100 simulated elections</p>{odds(pD, pR)}</section>
<section class="card" id="sel" hidden aria-live="polite"></section>
<section class="card" id="whatif"><h2>4,000 Novembers</h2><canvas id="field" class="field-canvas" aria-label="Each dot is one simulated election placed by Republican electoral votes" role="img"></canvas>
<p class="small" id="field-note" style="margin-top:var(--s2)"></p></section>
{road_html}
<section class="card" id="races"></section>
{kalshi}
{polls_html}
</div></div>
{moved_home}'''
wr('index.html', page('index.html', '2028 Election Model: presidential, Senate, House and governor forecast',
                      f"Forecast of the 2028 elections from 40,000 simulated elections: {leader(pR)[0]} {pct(leader(pR)[1])} to win the presidency, Democrats {pct(T['p_dem_senate'])} for the Senate, {'Republicans' if T['p_rep_house']>=.5 else 'Democrats'} {pct(max(T['p_rep_house'],1-T['p_rep_house']))} for the House.",
                      home, current='Forecast', scripts=('stage.js',)))

# ---------------------------------------------------------------- Why it moved
moved_rows = ''
for prev, h in zip(HIST[:-1], HIST[1:]):
    d1 = (prev['p_rep_pres'] - h['p_rep_pres']) * 100; d2 = (h['p_dem_senate'] - prev['p_dem_senate']) * 100; d3 = (h['p_rep_house'] - prev['p_rep_house']) * 100
    arrow = lambda v, good: '<span class="small">no change</span>' if abs(v) < .05 else f'<b style="color:var(--{good if v > 0 else ("r" if good == "d" else "d")}-ink)">{"+" if v > 0 else "−"}{abs(v):.1f}</b>'
    vtag = h['label'].split(':')[0]
    note = next((c['text'] for c in CHANGES if c['version'] == vtag and c['kind'] == 'model'), '')
    moved_rows = f'''<tr><td>{fdate(h['date'])}</td><td><b>{E(h['label'])}</b>{f'<details class="small"><summary>What changed</summary>{E(note)}</details>' if note else ''}</td>
<td class="n">{100*(1-h['p_rep_pres']):.0f}% {arrow(d1, 'd')}</td><td class="n">{100*h['p_dem_senate']:.0f}% {arrow(d2, 'd')}</td><td class="n">{100*h['p_rep_house']:.0f}% {arrow(d3, 'r')}</td></tr>''' + moved_rows
steps = ''.join(f'<tr><td>{E(s["step"])}</td><td class="n">{100*s.get("p_dem_pres",0):+.1f}</td><td class="n">{100*s.get("p_dem_senate",0):+.1f}</td><td class="n">{100*s.get("p_rep_house",0):+.1f}</td></tr>' for s in ATTR.get('steps', []))
mover_rows = ''.join(
    f'<tr><td>{E(m["name"])}</td><td class="n">{mg(m["margin_was"])}</td><td class="n">{mg(m["margin_now"])}</td><td class="n">{m["margin_delta"]:+.1f}</td></tr>'
    for m in (MOVED.get('movers') or []))
head_rows = ''.join(
    f'<tr><td>{E(h["label"])}</td><td class="n">{h["was"] if "was" in h else "–"}</td><td class="n">{h["now"]}</td>'
    f'<td class="n">{("" if h.get("delta") is None else f"{h["delta"]:+.4g}")}</td></tr>'
    for h in (MOVED.get('headlines') or []))
moved = f'''<h1>Why it moved</h1><p class="lede" style="margin-block:var(--s3) var(--s5)">What changed from {E(MOVED.get("prev_version") or "the previous release")} to {E(VERSION)}, computed from the two published bundles. Every published forecast is listed below.</p>
<div class="stack"><section class="card"><h2>Headline numbers</h2>
<div class="tbl-wrap"><table><thead><tr><th>Metric</th><th class="n">Previous</th><th class="n">This release</th><th class="n">Change</th></tr></thead><tbody>{head_rows}</tbody></table></div>
<p style="margin-top:var(--s3)">{E((MOVED.get("reader") or {}).get("text") or "")}</p></section>
<section class="card"><h2>Largest state-margin moves</h2>
<div class="tbl-wrap"><table><thead><tr><th>State</th><th class="n">Previous</th><th class="n">Now</th><th class="n">Change</th></tr></thead><tbody>{mover_rows or '<tr><td colspan="4" class="small">No state margin moved by 0.05 points or more.</td></tr>'}</tbody></table></div></section>
<section class="card"><h2>Latest release, step by step</h2><p class="small">From {E(ATTR.get('prev_version',''))} to {E(ATTR.get('version',''))}: the change in each chance, adding one kind of change at a time.</p>
<div class="tbl-wrap"><table><thead><tr><th>Step</th><th class="n">Dem presidency</th><th class="n">Dem Senate</th><th class="n">Rep House</th></tr></thead><tbody>{steps}</tbody></table></div></section>
<section class="card"><h2>Every release</h2><div class="tbl-wrap"><table><thead><tr><th>Date</th><th>Release</th><th class="n">Dem presidency</th><th class="n">Dem Senate</th><th class="n">Rep House</th></tr></thead><tbody>{moved_rows}</tbody></table></div></section></div>'''
wr('moved/index.html', page('moved/index.html', 'Why it moved | 2028 Election Model', 'How each release changed the forecast, and why.', moved, current='Why it moved'))

# ---------------------------------------------------------------- Receipts
brow = ''.join(f'<tr><td>{E(b["version"])}</td><td>{fdate(b["date"]) if b.get("date") else "–"}</td><td class="n">{pct(b.get("engine_pD_pres"))}</td><td class="n">{pct(b.get("engine_pD_sen"))}</td><td class="n">{pct(b.get("engine_pR_house"))}</td><td><code title="{E(b.get("forecast_fp") or "")}">{E((b.get("forecast_fp") or "")[:16])}</code></td></tr>'
               for b in reversed(REC.get('builds', [])))
sc = REC.get('scorecard', {})
calls = sc.get('calls') or []
races_sc = sc.get('races') or []
def lead_txt(c): return f"{'R' if c['pR'] >= .5 else 'D'} {pct(max(c['pR'], 1 - c['pR']))}"
crow = ''
for rc in races_sc:
    cs = [c for c in calls if c.get('race') == rc['id']]
    if not cs: continue
    trend = ' → '.join(lead_txt(c) for c in cs[-4:])
    crow += (f'<tr><td><b>{E(rc["label"])}</b><div class="small">{fdate(rc["election"])}</div></td><td>{lead_txt(cs[-1])} <span class="small">({E(cs[-1]["version"])})</span></td>'
             f'<td class="small">{E(trend)}</td><td class="n">{len(cs)}</td><td><code title="{E(cs[-1]["sha256"])}">{E(cs[-1]["sha256"][:12])}</code></td><td>Not yet decided</td></tr>')
allcalls = ''.join(f'<tr><td>{E(c["race"])}</td><td>{E(c["version"])}</td><td>{fdate(c["registered"])}</td><td class="n">{pct(c["pR"])}</td><td class="n">{mg(c.get("margin_R"))}</td><td><code>{E(c["sha256"][:16])}</code></td></tr>' for c in reversed(calls))
receipts = f'''<h1>The Receipts</h1><p class="lede" style="margin-block:var(--s3) var(--s5)">Every forecast this model has published, each with a fingerprint, so anyone can check that a past forecast was not edited after the fact. Races are graded here once they're decided; the first are Kentucky, Mississippi and Minnesota on Nov 2, 2027.</p>
<div class="stack"><section class="card"><h2>Check this release yourself</h2><p>The release bundle lists the SHA-256 hash of every file it shipped. This button downloads each file from this site and recomputes its hash in your browser.</p>
<button class="btn" id="verify" type="button">Check the {E(VERSION)} files</button><div id="verify-out" class="small" style="margin-top:var(--s3)" aria-live="polite"></div>
<p class="small" style="margin-top:var(--s3)">Forecast fingerprint for {E(VERSION)}: <code>{E(man["forecast_fp"])}</code>. It covers: {E(", ".join(REC.get("fp_keys", [])) or "the headline numbers")}. {E(REC.get("how_to_check",""))}</p></section>
<section class="card"><h2>Every published forecast</h2><div class="tbl-wrap"><table><thead><tr><th>Version</th><th>Published</th><th class="n">Dem presidency</th><th class="n">Dem Senate</th><th class="n">Rep House</th><th>Fingerprint</th></tr></thead><tbody>{brow}</tbody></table></div></section>
<section class="card"><h2>Scorecard</h2><p class="small">Each build registers one call per graded race: its chance that each party wins and its margin, with the version and date, written once and never changed. Its fingerprint is the SHA-256 of the call, so anyone holding one can check it was not edited. Once a race is decided it is graded by Brier score (0 is perfect, 0.25 is a coin flip) and log score.</p>
<div class="tbl-wrap"><table><thead><tr><th>Race</th><th>Latest call</th><th>Last four calls</th><th class="n">Calls</th><th>Latest fingerprint</th><th>Result</th></tr></thead><tbody>{crow or '<tr><td colspan="6" class="small">No registered calls yet.</td></tr>'}</tbody></table></div>
<details style="margin-top:var(--s4)"><summary><b>Every registered call ({len(calls)})</b></summary><div class="tbl-wrap"><table><thead><tr><th>Race</th><th>Version</th><th>Registered</th><th class="n">Chance (R)</th><th class="n">Margin</th><th>Fingerprint</th></tr></thead><tbody>{allcalls}</tbody></table></div></details></section></div>'''
wr('receipts/index.html', page('receipts/index.html', 'The Receipts | 2028 Election Model', 'Every published forecast with its fingerprint, and the scorecard.', receipts, current='Receipts', scripts=('receipts.js',)))

# ---------------------------------------------------------------- Your forecast
forecast = f'''<h1>Your forecast</h1><p class="lede" style="margin-block:var(--s3) var(--s5)">Move the sliders and the 4,000 simulated elections re-run in your browser. Whatever you set here is <span class="scenario">YOUR SCENARIO</span>, not the forecast. The link in your address bar keeps your settings, so you can share it.</p>
<div class="stage"><div class="stage-map"><div class="card"><svg id="fmap" role="img" aria-label="Map of your scenario"></svg><div id="flegend"></div></div></div>
<div class="stack"><section class="card" id="fhero" aria-live="polite"></section>
<section class="card"><h2>Settings</h2>
<label class="field" for="nat">National environment shift <output id="nat-o"></output></label><input id="nat" type="range" min="-8" max="8" step=".5" value="0">
<p class="small">Moves every state toward one party, in points of margin. Positive helps Republicans.</p>
<div id="regions"></div>
<label class="field" for="unc">Uncertainty <output id="unc-o"></output></label><input id="unc" type="range" min="50" max="150" step="5" value="100">
<p class="small">100% is the model's own spread; lower it to see a world where the polls are right, raise it for a wilder year.</p>
<div style="display:flex;gap:var(--s2);flex-wrap:wrap;margin-top:var(--s3)"><button class="btn ghost" id="reset" type="button">Back to the forecast</button><button class="btn" id="share" type="button">Copy the link</button></div>
<p class="small" id="share-out" aria-live="polite"></p></section></div></div>'''
wr('forecast/index.html', page('forecast/index.html', 'Your forecast | 2028 Election Model', 'Build your own 2028 scenario from the 4,000 simulated elections.', forecast, current='Your forecast', scripts=('forecast.js',)))

# ---------------------------------------------------------------- release notes
def notes_rows(kind): return ''.join(f'<li><b>{E(c["version"])}</b> <span class="small">{fdate(c["date"])}</span><p>{E(c["text"])}</p></li>' for c in CHANGES if c['kind'] == kind)
notes = f'''<h1>Release notes</h1><p class="lede" style="margin-block:var(--s3) var(--s5)">Every model version and every site release, newest first. Model changes only arrive with a new version; data updates never change the model's settings.</p>
<div class="grid"><section class="card span-6"><h2>Model</h2><ul class="notes">{notes_rows('model')}</ul></section><section class="card span-6"><h2>Site</h2><ul class="notes">{notes_rows('site')}</ul></section></div>'''
wr('notes/index.html', page('notes/index.html', 'Release notes | 2028 Election Model', 'Every model version and site release.', notes))

# ---------------------------------------------------------------- methodology
srcs = J('sources.json'); srcrows = srcs.get('rows', srcs.get('sources', [])) if isinstance(srcs, dict) else srcs
srclist = ''.join(f'<tr><td>{E(str(s.get("name") or s.get("id")))}</td><td>{E(str(s.get("license") or ""))}</td><td>{"Yes" if s.get("public_ok") else "No"}</td></tr>' for s in srcrows if isinstance(s, dict))
msc_html = ''
if MSC.get('summary'):
    _rows = ''.join(f'<tr><td>{E(r["race"])}</td><td>{E(r["winner"])}</td><td>{"Called it" if r["called"] else "<b style=\"color:var(--r-ink)\">Missed</b>"}</td></tr>' for r in MSC['rows'])
    _sum = MSC['summary']; _nc = sum(r['called'] for r in MSC['rows'] if r['kind'] == 'senate'); _ns = sum(1 for r in MSC['rows'] if r['kind'] == 'senate')
    _brier = _sum["brier"]
    _brier_txt = f'{_brier:.4f}'   # from market_scorecard.json; the gates check the published value
    msc_html = f'''<section class="card span-8"><h2>How the markets did in 2026</h2>
<p>We graded Kalshi's closing favourites against the 2026 results. On {_ns} Senate races that grade is a Brier of <b>{_brier_txt}</b>
(0 is perfect, 0.25 is a coin flip), calling {_nc} of {_ns}. This is our grade; the prices themselves are not shown on this site.</p>
<div class="tbl-wrap"><table><thead><tr><th>Race</th><th>Winner</th><th>Closing favourite</th></tr></thead><tbody>{_rows}</tbody></table></div></section>'''
kalshi_brier = (MSC.get('summary') or {}).get('brier')
kalshi_n = sum(1 for r in (MSC.get('rows') or []) if r.get('kind') == 'senate') or None
senate_txt = published_score(MODEL_BRIER_2026_SENATE)
overall_txt = published_score(MODEL_BRIER_2026)
track_bits = []
miss_scores = []
if overall_txt is not None:
    overall_n = f' across {int(MODEL_BRIER_2026_N)} races overall' if MODEL_BRIER_2026_N else ' overall'
    miss_scores.append(f'<b>{overall_txt}</b>{overall_n}')
if senate_txt is not None:
    senate_n = f' across {int(MODEL_BRIER_2026_SENATE_N)} Senate races' if MODEL_BRIER_2026_SENATE_N else ' for Senate races'
    miss_scores.append(f'<b>{senate_txt}</b>{senate_n}')
miss_html = '2026 was a miss.'
if miss_scores:
    miss_html += ' Brier: ' + ' and '.join(miss_scores) + '.'
if senate_txt is not None and kalshi_brier is not None:
    model_n = f' on {int(MODEL_BRIER_2026_SENATE_N)} Senate races' if MODEL_BRIER_2026_SENATE_N else ''
    market_n = f' on {kalshi_n} Senate races' if kalshi_n else ''
    track_bits.append(
        '<h3>2026 Senate races (different race sets)</h3>'
        f'<ul><li>Model: Brier of <b>{senate_txt}</b>{model_n}</li>'
        f'<li>Kalshi\'s closing favourites: Brier of <b>{kalshi_brier:.4f}</b>{market_n}</li></ul>'
        '<p>Lower is better; 0 is perfect and 0.25 is a coin flip.</p>'
    )
elif kalshi_brier is not None:
    track_bits.append(
        f'<p>Our published grade of Kalshi\'s 2026 Senate closing favourites is a Brier of <b>{kalshi_brier:.4f}</b>. '
        f'That is the market\'s score, not the model\'s.</p>'
    )
track_2026 = ''.join(track_bits)
method = f'''<h1>How the forecast works</h1><p class="lede" style="margin-block:var(--s3) var(--s5)">A plain-English guide to the model behind every number on this site, and the public track record.</p>
<div class="grid"><article class="card span-8 prose">
<h2>Track record</h2>
<p>{miss_html}</p>
{track_2026}
<p>Receipts for later races start with Kentucky, Mississippi and Minnesota on Nov 2, 2027.</p>
<h2>40,000 simulated elections</h2><p>The model starts from each state's lean relative to the country and a national environment built from polls and, this far out, a fundamentals prior (the president's net approval and economic growth). It then simulates the 2028 elections 40,000 times. In each one, the national result can miss, regions can miss together, states that resemble each other (by education, region and the Hispanic vote) miss together, and each state and race has its own surprise. Since December 2026 those state surprises have fatter tails than a bell curve, because real poll misses do: a 2016-style miss in one state is inside the range rather than outside it.</p>
<h2>One simulated America per draw</h2><p>Each simulation decides the presidency, every Senate seat, every governor race and all 435 House seats together, so the site can show joint outcomes (how often one party wins the White House but loses the House) and Election Night can replay any one of them whole. Minnesota's Senate special (Nov 2, 2027) and the 2027 governor races are drawn with their own, smaller national surprise because they come a year earlier.</p>
<h2>Polls</h2><p>Every poll lives in a versioned ledger with its source link. The averages weight polls by recency, sample size and the pollster's record, and correct for partisan sponsors. A joint state-and-national poll aggregator runs alongside in test mode; it enters the forecast only if it beats the current method on past elections.</p>
<h2>House maps</h2><p>The House totals include maps that may be redrawn before 2028, each drawn at its odds (Likely 70%, Possible 35%, Unlikely 10%). District pages show the lines used in 2026.</p>
<h2>Election Night</h2><p>The needle conditions on how states move together across the simulations: a state's count updates every state still waiting. A race is called only after its last polls close, at 99.5% or more with a quarter of the expected vote counted. Replays of 2020 and 2024 made no wrong calls.</p>
<h2>What changes and when</h2><p>Model changes arrive only as new versions, each tested against past elections (2026, presidential cycles 2000-2024, Senate 2016-2022) before it goes in; data updates never change the settings. The method freezes on June 30, 2028. Every release is on <a href="../notes/">Release notes</a> and every forecast on <a href="../receipts/">the Receipts</a>.</p>
<h2>Privacy</h2><p>No trackers, no cookies, self-hosted fonts. Your light/dark choice stays in your browser. Embedded Substack posts load only when you choose to open one.</p>
</article>
{msc_html}<aside class="card span-4"><h2>Sources and licences</h2><p class="small">Every public number passes a licence check before release. Prediction markets appear only as outbound links; this site never shows their prices.</p>
<div class="tbl-wrap"><table><thead><tr><th>Source</th><th>Licence</th><th>Public</th></tr></thead><tbody>{srclist}</tbody></table></div></aside></div>'''
wr('methodology/index.html', page('methodology/index.html', 'How the forecast works | 2028 Election Model', 'How the 2028 Election Model works: simulations, polls, House maps, Election Night and sources.', method, current='Methodology'))

# ---------------------------------------------------------------- embeds (for Substack)
def embed_page(path, title, inner):
    robots = '<meta name="robots" content="noindex,nofollow">' if A.staging else ''
    return f'''<!doctype html><html lang="en"><head><meta charset="utf-8">{robots}<meta name="viewport" content="width=device-width,initial-scale=1"><title>{E(title)}</title>
<link rel="icon" href="../favicon.svg" type="image/svg+xml"><link rel="stylesheet" href="../assets/site.css?v={V['site.css']}"><style>body{{background:var(--surface);margin:0}}.emb{{padding:var(--s4);max-width:640px;margin:0 auto}}.emb a.src{{font-size:var(--t-xs);color:var(--muted)}}</style></head>
<body data-root="../"><div class="emb">{inner}<p style="margin-top:var(--s3)"><a class="src" href="../" target="_blank" rel="noopener">2028 Election Model · {E(VERSION)} · {fdate(ASOF)}</a></p></div></body></html>'''
wr('embed/president.html', embed_page('embed/president.html', 'Who wins the presidency', f'<h2 style="font-size:var(--t-2xl)">Who wins the presidency</h2>{odds(pD, pR)}<p class="small">Typical electoral vote {538-int(T["med_ev_rep"])}–{int(T["med_ev_rep"])} (D–R).</p>'))
wr('embed/senate.html', embed_page('embed/senate.html', 'Who controls the Senate', f'<h2 style="font-size:var(--t-2xl)">Who controls the Senate</h2>{odds(T["p_dem_senate"], 1-T["p_dem_senate"])}<p class="small">Average {T["exp_dem_senate"]:.1f} Democratic seats.</p>'))
wr('embed/house.html', embed_page('embed/house.html', 'Who controls the House', f'<h2 style="font-size:var(--t-2xl)">Who controls the House</h2>{odds(1-T["p_rep_house"], T["p_rep_house"])}<p class="small">Average {435-T["exp_rep_house"]:.0f}–{T["exp_rep_house"]:.0f} (D–R).</p>'))
def embed_snip(f, lab):
    url = f'{BASE}embed/{f}'
    iframe = f'<iframe src="{url}" title="{lab}" width="100%" height="220" style="border:0" loading="lazy"></iframe>'
    return (f'<li><b>{lab}</b> · <a href="{f}">preview</a>'
            f'<p class="small">Paste this address on its own line in Substack:</p><textarea class="embed-code" readonly>{E(url)}</textarea>'
            f'<p class="small">Or copy this iframe:</p><textarea class="embed-code" readonly>{E(iframe)}</textarea></li>')
emb_list = ''.join(embed_snip(f, lab) for f, lab in (('president.html', 'Presidency'), ('senate.html', 'Senate control'), ('house.html', 'House control')))
embed_index = f'''<h1>Embeds</h1><p class="lede" style="margin-block:var(--s3) var(--s5)">Copy-ready widgets for Substack. Each shows the current release and links back here. Nothing is posted from this site.</p>
<section class="card"><ul class="notes">{emb_list}</ul><p class="small">Every race page also works as a link card: paste any race's address and Substack shows its title and odds.</p></section>'''
wr('embed/index.html', page('embed/index.html', 'Embeds | 2028 Election Model', 'Widgets for Substack and other sites.', embed_index))

# ---------------------------------------------------------------- Election Night and the single-file fallback
if A.single_file and os.path.exists(A.single_file):
    sf = open(A.single_file).read()
    # the single-file site was made for the Claude page: share links point at this page instead, and no Claude link remains
    sf = sf.replace("'https://claude.ai/artifact/N1WMz13w3Fn76UpnYQdwCV#'", "(location.href.split('#')[0]+'#')")
    sf = re.sub(r"https://claude\.ai/artifact/[A-Za-z0-9]+", "", sf).replace("(claude.ai's ask-Claude capability)", "")
    banner = ('<div style="background:#f2b705;color:#111;font:600 14px/1.4 system-ui,sans-serif;padding:8px 16px;text-align:center">'
              'Election Night, carried over from the full single-file site. <a href="../" style="color:#111">Back to the forecast</a></div>')
    night = sf.replace('<body>', '<body>' + banner, 1) if '<body>' in sf else banner + sf
    night = night.replace('</head>', '<script>if(!location.hash)history.replaceState(null,"","#election-night")</script></head>', 1) if '</head>' in night else '<script>if(!location.hash)location.hash="election-night"</script>' + night
    if A.staging:
        night = night.replace('<head>', '<head><meta name="robots" content="noindex,nofollow">', 1) if '<head>' in night else '<meta name="robots" content="noindex,nofollow">' + night
        sf = sf.replace('<head>', '<head><meta name="robots" content="noindex,nofollow">', 1) if '<head>' in sf else sf
    wr('night/index.html', night)
    wr('single.html', sf)
else:
    wr('night/index.html', page('night/index.html', 'Election Night | 2028 Election Model', 'Election Night simulator.',
                                '<h1>Election Night</h1><p class="lede">Election Night ships with the single-file site; this build was made without it.</p>', current='Election Night'))

# ---------------------------------------------------------------- feeds
items = ''.join(f'''<item><title>{E(c["version"])}: {"model release" if c["kind"] == "model" else "site update"}</title><link>{E(BASE)}notes/</link>
<guid isPermaLink="false">{E(c["kind"])}-{E(c["version"])}</guid><pubDate>{dt.datetime.combine(dt.date.fromisoformat(c["date"][:10]), dt.time(12)).strftime("%a, %d %b %Y %H:%M:%S +0000")}</pubDate>
<description>{E(c["text"][:600])}</description></item>''' for c in CHANGES[:40])
wr('feed.xml', f'''<?xml version="1.0" encoding="utf-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom"><channel><title>2028 Election Model</title><link>{E(BASE)}</link>
<atom:link href="{E(BASE)}feed.xml" rel="self" type="application/rss+xml"/><description>Model releases and site updates from the 2028 Election Model.</description><language>en-us</language>
<lastBuildDate>{dt.datetime.combine(dt.date.fromisoformat(ASOF), dt.time(12)).strftime("%a, %d %b %Y %H:%M:%S +0000")}</lastBuildDate>{items}</channel></rss>''')
EVENTS = [('ky-gov-2027', '2027-11-02', 'Kentucky and Mississippi governors; Minnesota Senate special'), ('la-gov-primary-2027', '2027-10-09', 'Louisiana governor primary'),
          ('la-gov-runoff-2027', '2027-11-20', 'Louisiana governor runoff'), ('freeze-2028', '2028-06-30', 'Model methodology freeze'),
          ('election-day-2028', '2028-11-07', 'Election Day 2028: president, Senate, House and governors')]
ics = 'BEGIN:VCALENDAR\r\nVERSION:2.0\r\nPRODID:-//2028 Election Model//Site calendar//EN\r\nCALSCALE:GREGORIAN\r\nMETHOD:PUBLISH\r\nX-WR-CALNAME:2028 Election Model: election dates\r\n'
for uid, d, s in EVENTS:
    d0 = dt.date.fromisoformat(d)
    ics += f'BEGIN:VEVENT\r\nUID:{uid}@2028-election-model-site\r\nDTSTAMP:{ASOF.replace("-", "")}T000000Z\r\nDTSTART;VALUE=DATE:{d0:%Y%m%d}\r\nDTEND;VALUE=DATE:{d0 + dt.timedelta(days=1):%Y%m%d}\r\nSUMMARY:{s.replace(",", chr(92) + ",")}\r\nURL:{BASE}\r\nTRANSP:TRANSPARENT\r\nEND:VEVENT\r\n'
open(os.path.join(OUT, 'calendar.ics'), 'w', newline='').write(ics + 'END:VCALENDAR\r\n')

if A.explicit_index:   # rewrite folder links (href="state/PA/", href="../../") to name index.html
    for d, _, fs in os.walk(OUT):
        for f in fs:
            if not f.endswith('.html') or d.endswith(os.path.join('release', VERSION)): continue
            fp = os.path.join(d, f); t = open(fp).read()
            t2 = re.sub(r'href="((?!https?:|mailto:|#)[^"#?]*/)(#[^"]*)?"', lambda m: f'href="{m.group(1)}index.html{m.group(2) or ""}"', t)
            t2 = t2.replace('href="./"', 'href="./index.html"')
            t2 = re.sub(r'href="((?:\.\./)*)house/([A-Z]{2}-(?:\d+|AL))/index\.html"', r'href="\1house/index.html#\2"', t2)
            if t2 != t: open(fp, 'w').write(t2)
total = sum(os.path.getsize(os.path.join(d, f)) for d, _, fs in os.walk(OUT) for f in fs)
print(f'built {OUT}: {n_pages} race pages, model {VERSION}, {total/1e6:.1f} MB')
