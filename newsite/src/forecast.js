/* Your forecast: re-run the 4,000 simulated elections in the browser with your own national and regional shifts and
   your own amount of uncertainty. Always labelled "your scenario". Settings live in the address (?nat=2&unc=80&South=-1). */
(async function(){
const $ = s => document.querySelector(s);
const [S, geo, D] = await Promise.all([M.json('stage.json'), M.json('geo_states.json'), M.draws()]);
const st = Object.fromEntries(S.states.map(x => [x.code, x]));
const regions = [...new Set(S.states.map(s => s.region))].sort();
const rid = r => 'r-' + r.replace(/[^A-Za-z0-9]+/g, '-');
const mean = D.codes.map(c => st[c] ? st[c].margin : 0), reg = D.codes.map(c => st[c] ? st[c].region : '');
// draw-level average margin per state (the scenario scales spread around it)
const dm = new Float64Array(D.k); for (let i = 0; i < D.n; i++) for (let j = 0; j < D.k; j++) dm[j] += D.at(i, j) / D.n;
$('#regions').innerHTML = regions.map(r => `<label class="field" for="${rid(r)}">${M.esc(r)} <output id="${rid(r)}-o"></output></label><input id="${rid(r)}" data-region="${M.esc(r)}" type="range" min="-6" max="6" step=".5" value="0">`).join('') +
  '<p class="small">Extra shift for one region on top of the national one (Republican positive).</p>';
$('#flegend').innerHTML = M.legend();
const map = M.map($('#fmap'), geo, {hover: (c, e) => { const p = last.pR[c]; if (p == null) return; const L = M.leader(p); M.tip(`<b>${M.esc(st[c].name)}</b>${L.party} ${M.pct(L.p)} in your scenario<br>Forecast: ${M.leader(st[c].p_rep).party} ${M.pct(M.leader(st[c].p_rep).p)}`, e); },
  click: c => { if (st[c]) location.href = M.link(`state/${c}/`); }});
let last = {pR: {}};
const P = new URLSearchParams(location.search);
const inputs = [...document.querySelectorAll('input[type=range]')];
inputs.forEach(el => { const key = el.dataset.region || el.id; if (P.has(key)) el.value = P.get(key); el.addEventListener('input', run); });
function fmtShift(v) { v = +v; return v === 0 ? 'none' : (v > 0 ? 'R+' : 'D+') + Math.abs(v).toFixed(1); }
function run() {
  const nat = +$('#nat').value, unc = +$('#unc').value / 100, rs = Object.fromEntries(regions.map(r => [r, +document.getElementById(rid(r)).value]));
  $('#nat-o').textContent = fmtShift(nat); $('#unc-o').textContent = Math.round(unc * 100) + '%'; regions.forEach(r => document.getElementById(rid(r) + '-o').textContent = fmtShift(rs[r]));
  const win = new Float64Array(D.k); let rW = 0, tie = 0; const evs = new Int16Array(D.n);
  for (let i = 0; i < D.n; i++) { let ev = 0;
    for (let j = 0; j < D.k; j++) { const m = dm[j] + (D.at(i, j) - dm[j]) * unc + nat + (rs[reg[j]] || 0); if (m > 0) { ev += D.ev[j]; win[j]++; } }
    evs[i] = ev; if (ev >= 270) rW++; else if (ev === 269) tie++; }
  const pR = rW / D.n, pD = (D.n - rW - tie) / D.n, sorted = Array.from(evs).sort((a, b) => a - b), med = sorted[D.n >> 1];
  last.pR = Object.fromEntries(D.codes.map((c, j) => [c, win[j] / D.n]));
  map.paint(c => { const p = last.pR[c]; return {fill: M.fill(p), inv: p != null && !M.darkText(p), label: st[c] ? `${st[c].name} ${M.pct(p)} Republican` : c}; });
  const changed = nat !== 0 || unc !== 1 || regions.some(r => rs[r] !== 0);
  const flips = D.codes.filter(c => st[c] && (last.pR[c] >= .5) !== (st[c].p_rep >= .5)).map(c => st[c].name);
  $('#fhero').innerHTML = `<span class="scenario">YOUR SCENARIO</span>
    <p class="hero-line" style="margin-top:var(--s2)">${pR >= pD ? 'Republicans' : 'Democrats'} win the White House in ${Math.round(100 * Math.max(pR, pD))} of 100 simulations</p>
    ${M.oddsBar(pD, pR)}<div class="kpis"><div class="kpi"><b>${538 - med}–${med}</b><span>Typical electoral vote, D–R</span></div>
    <div class="kpi"><b>${M.pct(S.topline.p_dem_pres)}</b><span>Democrats in the actual forecast</span></div></div>
    <p class="small" style="margin-top:var(--s3)">${changed ? (flips.length ? `States whose favorite flips from the forecast: ${flips.map(M.esc).join(', ')}.` : 'No state changes favorite from the forecast.') : 'These are the forecast\'s own settings. Move a slider to make it yours.'}</p>`;
  const q = new URLSearchParams(); if (nat) q.set('nat', nat); if (unc !== 1) q.set('unc', Math.round(unc * 100)); regions.forEach(r => { if (rs[r]) q.set(r, rs[r]); });
  try { history.replaceState(null, '', location.pathname + (q.toString() ? '?' + q : '')); } catch (e) {}
}
$('#reset').addEventListener('click', () => { inputs.forEach(el => el.value = el.id === 'unc' ? 100 : 0); run(); });
$('#share').addEventListener('click', async () => { try { await navigator.clipboard.writeText(location.href); $('#share-out').textContent = 'Link copied.'; }
  catch (e) { $('#share-out').textContent = 'Copy this address: ' + location.href; } });
run();
})();
