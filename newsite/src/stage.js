/* The Stage: one map for the whole forecast. Lenses: President, Senate, Governors, House. A time slider replays every
   published forecast (President). "Pick winners" filters the 4,000 simulated elections (always labelled a scenario). */
(async function(){
const $ = s => document.querySelector(s);
const [S, geo] = await Promise.all([M.json('stage.json'), M.json('geo_states.json')]);
const st = Object.fromEntries(S.states.map(x => [x.code, x]));
const T = S.topline;
let lens = 'president', tIdx = S.history.length - 1, picking = false, locks = {}, selected = null, districts = null;
const ui = {map: $('#map'), hero: $('#hero'), races: $('#races'), sel: $('#sel'), whatif: $('#whatif'), time: $('#time'), when: $('#when'),
  pick: $('#pick'), field: $('#field'), fieldNote: $('#field-note'), legend: $('#legend')};
ui.legend.innerHTML = M.legend();
const map = M.map(ui.map, geo, {hover: onHover, click: onClick});

// ---------------------------------------------------------------- what each lens shows for a state or seat
function presP(code) {                 // chance Republicans win the state, on the slider's date
  const s = st[code]; if (!s) return null;
  if (tIdx === S.history.length - 1) return s.p_rep;
  const m = S.history[tIdx].states[S.codes.indexOf(code)];
  return m == null ? null : M.Phi(m / (s.sd || 6));
}
function presM(code) { const s = st[code]; if (!s) return null; return tIdx === S.history.length - 1 ? s.margin : S.history[tIdx].states[S.codes.indexOf(code)]; }
const raceOf = code => lens === 'senate' ? S.races.senate[code] : lens === 'governor' ? S.races.governor[code] : null;
function info(code) {
  if (lens === 'president') { const s = st[code]; if (!s) return null; const p = presP(code);
    return {name: s.name, p, m: presM(code), extra: `${s.ev} electoral votes`, href: `state/${code}/`}; }
  if (lens === 'house') { const h = S.races.house[code]; if (!h) return null;
    return {name: code.replace('-AL', ' at-large').replace('-', ' District '), p: h.p_rep, m: h.margin, extra: h.held_by ? `Held by ${h.held_by === 'R' ? 'Republicans' : 'Democrats'}` : '', href: `house/${code}/`}; }
  const r = raceOf(code), s = st[code]; if (!s) return null;
  if (!r) return {name: s.name, p: null, extra: lens === 'senate' ? 'No Senate race' : 'No governor race', none: true};
  const who = r.cands && r.cands.length ? r.cands.map(c => `${c.name} (${c.party})`).join(' vs. ') : '';
  return {name: `${s.name}${r.year === 2027 ? ' (Nov 2027)' : ''}`, p: r.p_rep, m: r.margin, extra: who || (r.held_by ? `Held by ${r.held_by === 'R' ? 'Republicans' : 'Democrats'}` : ''), href: `${lens}/${code}/`};
}
function tipHtml(i) {
  if (!i) return null; if (i.none) return `<b>${M.esc(i.name)}</b>${i.extra}`;
  const L = M.leader(i.p);
  return `<b>${M.esc(i.name)}</b>${L.party} ${M.pct(L.p)} · ${M.margin(i.m)}<br>${M.esc(i.extra)}`;
}

// ---------------------------------------------------------------- painting
function paint() {
  if (lens === 'house') { map.districts(districts, code => { const h = S.races.house[code]; return {fill: M.fill(h && h.p_rep), label: code}; }); return; }
  map.districts(null);
  map.paint(code => {
    const i = info(code), p = i ? i.p : null;
    return {fill: M.fill(p), inv: p != null && !M.darkText(p), lock: locks[code], label: i ? `${i.name}: ${i.none ? i.extra : M.leader(p).party + ' ' + M.pct(M.leader(p).p)}` : code};
  });
  map.select(selected);
}

// ---------------------------------------------------------------- the panel
function hist(values0, counts0, mark, color) {   // seat distribution as bars, with the control line
  let values = values0, counts = counts0;
  if (values0.length > 120) { const g = 5; values = []; counts = [];   // group into 5-vote bins, aligned so the control line starts a bin
    const off = ((mark - values0[0]) % g + g) % g;
    for (let i = 0; i < values0.length; i++) { const v = values0[i], b = Math.floor((v - values0[0] - off) / g);
      const key = values0[0] + off + b * g; if (!values.length || values[values.length - 1] !== key) { values.push(key); counts.push(0); } counts[counts.length - 1] += counts0[i]; } }
  const n = counts.reduce((a, b) => a + b, 0), max = Math.max(...counts), W = 600, H = 120, w = W / values.length;
  let bars = ''; values.forEach((v, i) => { if (!counts[i]) return; const h = H * counts[i] / max;
    bars += `<rect x="${(i * w).toFixed(1)}" y="${(H - h).toFixed(1)}" width="${Math.max(1, w - .6).toFixed(1)}" height="${h.toFixed(1)}" fill="${color(v)}"/>`; });
  const mi = values.findIndex(v => v >= mark), mx = (mi < 0 ? values.length : mi) * w;
  return `<svg viewBox="0 0 ${W} ${H + 18}" class="range-plot" role="img" aria-label="Distribution over ${n} simulations">${bars}
    <line x1="${mx}" x2="${mx}" y1="0" y2="${H}" stroke="var(--ink)" stroke-dasharray="3 3"/><text x="${mx + 4}" y="12" font-size="11" fill="var(--muted)">${mark} to win</text>
    <text x="0" y="${H + 14}" font-size="11" fill="var(--muted)">${values[0]}</text><text x="${W}" y="${H + 14}" font-size="11" fill="var(--muted)" text-anchor="end">${values[values.length - 1]}</text></svg>`;
}
const pctile = (values, counts, q) => { const n = counts.reduce((a, b) => a + b, 0); let c = 0; for (let i = 0; i < values.length; i++) { c += counts[i]; if (c >= q * n) return values[i]; } return values[values.length - 1]; };

function mkt(id) {   // outbound link only: this site never shows market prices
  const m = (S.markets || []).find(x => x.race_id === id); if (!m) return '';
  const g = S.market_grade, grade = g ? ` In 2026 its closing favourites scored a Brier of ${g.brier === 0.1117 ? '0.1117' : g.brier} on ten Senate races, by <a href="${M.link('methodology/')}">our grading</a>.` : '';
  return `<p class="small" style="margin-top:var(--s3)">Prediction market: <a href="${M.esc(m.url)}" target="_blank" rel="noopener">${m.venue === 'kalshi' ? 'Kalshi' : M.esc(m.venue)}</a> (link only; prices are not shown here).${grade}</p>`;
}
function hero() {
  const h = S.history[tIdx], latest = tIdx === S.history.length - 1;
  const when = latest ? `Forecast as of ${M.date(S.asof)}` : `Forecast of ${M.date(h.date)} (${M.esc(h.label)})`;
  if (lens === 'president') {
    if (picking && Object.keys(locks).length) return;                 // the what-if owns the headline
    const pR = latest ? T.p_rep_pres : h.p_rep_pres, pD = latest ? T.p_dem_pres : 1 - h.p_rep_pres - (T.p_tie_pres || 0);
    const L = M.leader(pR), d = S.dist.president, med = latest ? T.med_ev_rep : h.med_ev_rep;
    ui.hero.innerHTML = `<p class="small">${when}</p>
      <p class="hero-line">${L.party} win the White House in ${Math.round(100 * L.p)} of 100 simulated elections</p>
      ${M.oddsBar(pD, pR)}
      <div class="kpis"><div class="kpi"><b>${538 - med}–${med}</b><span>Typical electoral vote, D–R</span></div>
        <div class="kpi"><b>${st[T.tipping_state] ? st[T.tipping_state].name : T.tipping_state}</b><span>Most likely tipping-point state</span></div></div>
      ${latest ? `<h3 style="margin-top:var(--s5)">Republican electoral votes, ${d.n.toLocaleString()} simulations</h3>
      ${hist(d.values, d.counts, 270, v => v >= 270 ? 'var(--r)' : v === 269 ? 'var(--tu)' : 'var(--d)')}
      <p class="small">Middle 80%: ${pctile(d.values, d.counts, .1)} to ${pctile(d.values, d.counts, .9)} Republican electoral votes.</p>` : ''}${mkt('2028-PRES-US')}`;
  } else if (lens === 'senate') {
    const d = S.dist.senate;
    ui.hero.innerHTML = `<p class="small">Forecast as of ${M.date(S.asof)}</p>
      <p class="hero-line">Democrats win the Senate in ${Math.round(100 * T.p_dem_senate)} of 100 simulated elections</p>
      ${M.oddsBar(T.p_dem_senate, 1 - T.p_dem_senate)}
      <div class="kpis"><div class="kpi"><b>${T.exp_dem_senate.toFixed(1)}</b><span>Average Democratic seats (51 for control; the vice president breaks a 50-50 tie)</span></div>
        <div class="kpi"><b>${Object.keys(S.races.senate).length}</b><span>Seats on the ballot, including Minnesota's Nov 2027 special</span></div></div>
      ${d ? `<h3 style="margin-top:var(--s5)">Democratic Senate seats</h3>${hist(d.values, d.counts, 51, v => v >= 51 ? 'var(--d)' : v === 50 ? 'var(--tu)' : 'var(--r)')}` : ''}${mkt('2028-SEN-US')}`;
  } else if (lens === 'governor') {
    const g = Object.values(S.races.governor), dFav = g.filter(r => r.p_rep < .5).length;
    ui.hero.innerHTML = `<p class="small">Forecast as of ${M.date(S.asof)}</p>
      <p class="hero-line">${g.length} governor races: Democrats favored in ${dFav}, Republicans in ${g.length - dFav}</p>
      <p class="small">Kentucky, Mississippi and Louisiana vote in 2027 (Louisiana's primary is Oct 9, its runoff Nov 20); the rest in November 2028.</p>`;
  } else {
    const d = S.dist.house;
    ui.hero.innerHTML = `<p class="small">Forecast as of ${M.date(S.asof)}</p>
      <p class="hero-line">${T.p_rep_house >= .5 ? 'Republicans' : 'Democrats'} win the House in ${Math.round(100 * Math.max(T.p_rep_house, 1 - T.p_rep_house))} of 100 simulated elections</p>
      ${M.oddsBar(1 - T.p_rep_house, T.p_rep_house)}
      <div class="kpis"><div class="kpi"><b>${(435 - T.exp_rep_house).toFixed(0)}–${T.exp_rep_house.toFixed(0)}</b><span>Average seats, D–R (218 for control)</span></div>
        <div class="kpi"><b>${M.pct(T.p_dem_trifecta)}</b><span>Democrats win the White House, Senate and House</span></div></div>
      ${d ? `<h3 style="margin-top:var(--s5)">Republican House seats</h3>${hist(d.values, d.counts, 218, v => v >= 218 ? 'var(--r)' : 'var(--d)')}` : ''}
      <p class="small">Totals include maps that may be redrawn before 2028 (Wisconsin, Indiana, Maryland and others), drawn at their odds; the district map shows today's lines.</p>${mkt('2028-HOU-US')}`;
  }
}

function raceList() {
  let rows;
  if (lens === 'president') rows = S.states.map(s => ({code: s.code, name: s.name, p: s.p_rep, href: `state/${s.code}/`, sub: `${s.ev} EV`}));
  else if (lens === 'house') rows = Object.entries(S.races.house).map(([c, h]) => ({code: c, name: c, p: h.p_rep, href: `house/${c}/`}));
  else rows = Object.entries(lens === 'senate' ? S.races.senate : S.races.governor).map(([c, r]) => ({code: c, name: (st[c] ? st[c].name : c) + (r.year === 2027 ? ' (2027)' : ''), p: r.p_rep, href: `${lens}/${c}/`}));
  rows.sort((a, b) => Math.abs(a.p - .5) - Math.abs(b.p - .5));
  const title = {president: 'Closest states', senate: 'Closest Senate races', governor: 'Closest governor races', house: 'Closest House seats'}[lens];
  ui.races.innerHTML = `<h2>${title}</h2><ul class="races">` + rows.slice(0, lens === 'governor' ? 14 : 12).map(r => { const L = M.leader(r.p);
    return `<li><a href="${M.link(r.href)}">${M.esc(r.name)}${r.sub ? ` <span class="small">&nbsp;${r.sub}</span>` : ''}</a>${M.chip(r.p)}
      <span class="bar-mini" aria-hidden="true"><i style="width:${100 * (1 - r.p)}%"></i></span><span class="pr ${L.cls === 'd' ? '' : ''}" style="color:var(--${L.cls}-ink)">${L.cls.toUpperCase()} ${M.pct(L.p)}</span></li>`; }).join('') + '</ul>' +
    `<p class="small" style="margin-top:var(--s3)">Every race has its own page: tap a state on the map or a race above.</p>`;
}

function showSel(code) {
  selected = code; map.select(code);
  const i = info(code); if (!i) { ui.sel.hidden = true; return; }
  ui.sel.hidden = false;
  if (i.none) { ui.sel.innerHTML = `<h2>${M.esc(i.name)}</h2><p class="small">${i.extra} in this cycle.</p><a href="${M.link(`state/${code}/`)}">${M.esc(i.name)} forecast page</a>`; return; }
  const L = M.leader(i.p);
  ui.sel.innerHTML = `<h2>${M.esc(i.name)}</h2>${M.chip(i.p)} <span class="small">${M.esc(i.extra)}</span>
    ${M.oddsBar(1 - i.p, i.p)}<p>Projected margin: <b>${M.margin(i.m)}</b>.</p><a class="btn" href="${M.link(i.href)}">Open the ${M.esc(i.name)} page</a>`;
}

// ---------------------------------------------------------------- pick winners: the 4,000 simulated elections
let D = null;
async function whatIf() {
  if (!D) { ui.fieldNote.textContent = 'Loading the 4,000 simulated elections…'; D = await M.draws(); }
  const lockIx = Object.entries(locks).map(([c, w]) => [D.codes.indexOf(c), w]).filter(([j]) => j >= 0);
  const ev = new Int16Array(D.n), keep = new Uint8Array(D.n); let kept = 0, rWins = 0, ties = 0; const evs = [];
  for (let i = 0; i < D.n; i++) { let e = 0, ok = 1;
    for (let j = 0; j < D.k; j++) { const m = D.at(i, j); if (m > 0) e += D.ev[j]; }
    for (const [j, w] of lockIx) { const m = D.at(i, j); if ((w === 'R') !== (m > 0)) { ok = 0; break; } }
    ev[i] = e; keep[i] = ok; if (ok) { kept++; evs.push(e); if (e >= 270) rWins++; else if (e === 269) ties++; } }
  drawField(ev, keep);
  const any = lockIx.length > 0;
  if (!any) { ui.fieldNote.innerHTML = `Each dot is one simulated election, placed by Republican electoral votes. Tap <b>Pick winners</b>, then tap states to require a winner (tap again to switch, a third time to clear).`; hero(); return; }
  if (!kept) { ui.hero.innerHTML = `<span class="scenario">SCENARIO</span><p class="hero-line">None of the 4,000 simulated elections has that combination</p><p class="small">Clear a state or two to see the closest futures.</p>`; ui.fieldNote.textContent = 'No matching simulations.'; return; }
  evs.sort((a, b) => a - b); const pR = rWins / kept, pD = (kept - rWins - ties) / kept, med = evs[Math.floor(kept / 2)];
  const names = Object.entries(locks).map(([c, w]) => `${st[c].name} ${w === 'R' ? 'Republican' : 'Democratic'}`).join(', ');
  ui.hero.innerHTML = `<span class="scenario">SCENARIO</span><p class="small" style="margin-top:var(--s2)">If ${M.esc(names)}</p>
    <p class="hero-line">${pR >= pD ? 'Republicans' : 'Democrats'} win the White House in ${Math.round(100 * Math.max(pR, pD))} of 100 matching simulations</p>
    ${M.oddsBar(pD, pR)}<div class="kpis"><div class="kpi"><b>${538 - med}–${med}</b><span>Typical electoral vote, D–R</span></div>
    <div class="kpi"><b>${kept.toLocaleString()}</b><span>of 4,000 simulated elections match (${M.pct(kept / D.n)})</span></div></div>
    <button class="btn ghost" id="clear" type="button" style="margin-top:var(--s3)">Clear the scenario</button>`;
  $('#clear').onclick = () => { locks = {}; paint(); whatIf(); };
  ui.fieldNote.textContent = `${kept.toLocaleString()} matching simulations stay bright; the rest fade.`;
}
function drawField(ev, keep) {
  const c = ui.field, dpr = Math.min(2, devicePixelRatio || 1), W = c.clientWidth || 600, H = Math.round(W * .46);
  c.width = W * dpr; c.height = H * dpr; c.style.height = H + 'px'; const g = c.getContext('2d'); g.scale(dpr, dpr);
  const B = 6, nb = Math.ceil(539 / B), cols = Array.from({length: nb}, () => []);
  for (let i = 0; i < ev.length; i++) cols[Math.floor(ev[i] / B)].push(i);
  const maxN = Math.max(...cols.map(x => x.length)), colW = W / nb, per = 3, r = Math.max(.9, Math.min(colW / per / 2 * .9, (H - 22) / Math.ceil(maxN / per) / 2 * .92));
  const css = getComputedStyle(document.documentElement), cD = css.getPropertyValue('--d').trim(), cR = css.getPropertyValue('--r').trim(), cT = css.getPropertyValue('--faint').trim();
  cols.forEach((ix, b) => ix.forEach((i, k) => { const x = b * colW + colW / 2 + (k % per - (per - 1) / 2) * r * 2.1, y = H - 16 - r - Math.floor(k / per) * r * 2.1;
    g.globalAlpha = keep[i] ? .9 : .12; g.fillStyle = ev[i] >= 270 ? cR : ev[i] === 269 ? cT : cD; g.beginPath(); g.arc(x, y, r, 0, 6.2832); g.fill(); }));
  g.globalAlpha = 1; const x270 = 270 / 538 * W; g.strokeStyle = css.getPropertyValue('--ink').trim(); g.setLineDash([3, 3]); g.beginPath(); g.moveTo(x270, 0); g.lineTo(x270, H - 14); g.stroke(); g.setLineDash([]);
  g.fillStyle = css.getPropertyValue('--muted').trim(); g.font = '11px ' + css.getPropertyValue('--sans'); g.fillText('270', x270 + 4, 11);
  g.fillText('0 R electoral votes', 0, H - 2); g.textAlign = 'right'; g.fillText('538', W, H - 2);
}

// ---------------------------------------------------------------- events
function onHover(code, e) { M.tip(tipHtml(info(code)), e); }
function onClick(code) {
  if (lens === 'president' && picking) { if (!st[code]) return; locks[code] = locks[code] === undefined ? (st[code].p_rep >= .5 ? 'R' : 'D') : locks[code] === 'R' && st[code].p_rep >= .5 ? 'D' : locks[code] === 'D' && st[code].p_rep < .5 ? 'R' : undefined;
    if (locks[code] === undefined) delete locks[code]; paint(); whatIf(); return; }
  showSel(code);
  if (matchMedia('(max-width: 839px)').matches) ui.sel.scrollIntoView({behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'nearest'});
}
document.querySelectorAll('#lens button').forEach(b => b.addEventListener('click', async () => {
  lens = b.dataset.lens; document.querySelectorAll('#lens button').forEach(x => x.setAttribute('aria-pressed', x === b));
  try { history.replaceState(null, '', lens === 'president' ? location.pathname : '#' + lens); } catch (e) {}
  if (lens === 'house' && !districts) { ui.hero.innerHTML = '<p class="small">Loading 435 districts…</p>'; districts = (await M.json('geo_districts.json')).seats; }
  ui.time.disabled = lens !== 'president'; ui.pick.hidden = lens !== 'president'; ui.whatif.hidden = lens !== 'president';
  if (lens !== 'president') { tIdx = S.history.length - 1; ui.time.value = tIdx; picking = false; ui.pick.setAttribute('aria-pressed', 'false'); locks = {}; }
  ui.when.textContent = lens === 'president' ? whenText() : 'Time slider: President only for now';
  selected = null; ui.sel.hidden = true; paint(); hero(); raceList();
}));
const whenText = () => tIdx === S.history.length - 1 ? `Today: ${S.version}` : `${M.date(S.history[tIdx].date)}: ${S.history[tIdx].label}`;
ui.time.max = S.history.length - 1; ui.time.value = tIdx;
ui.time.addEventListener('input', () => { tIdx = +ui.time.value; ui.when.textContent = whenText(); if (picking) { picking = false; locks = {}; ui.pick.setAttribute('aria-pressed', 'false'); } paint(); hero(); });
ui.pick.addEventListener('click', () => { picking = !picking; ui.pick.setAttribute('aria-pressed', picking); if (!picking) { locks = {}; paint(); }
  if (tIdx !== S.history.length - 1) { tIdx = S.history.length - 1; ui.time.value = tIdx; ui.when.textContent = whenText(); paint(); } whatIf(); });

// start: honour #senate / #governor / #house links
ui.when.textContent = whenText(); paint(); hero(); raceList();
const want = location.hash.slice(1); if (['senate', 'governor', 'house'].includes(want)) document.querySelector(`#lens [data-lens="${want}"]`).click();
const io = new IntersectionObserver(es => { if (es.some(e => e.isIntersecting)) { io.disconnect(); whatIf(); } }); io.observe(ui.field);
addEventListener('resize', () => { if (D) whatIf(); });
})();
