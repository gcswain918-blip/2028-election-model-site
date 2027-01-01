/* Shared code for every page: data loading, formatting, the partisan scale, the map, the tooltip, the 4,000 maps.
   Every page sets <body data-root="../../"> (the way back to the site root), so the site works under any folder. */
(function(){
const M = window.M = {};
M.root = document.body.dataset.root || './';
// a link to a page folder (state/PA/); on hosts that don't serve folders the build sets data-explicit and links name index.html
M.link = u => { const ex = document.body.dataset.explicit; if (ex) { const h = u.match(/^house\/([A-Z]{2}-(?:\d+|AL))\/$/); if (h) return M.root + 'house/index.html#' + h[1]; }
  return M.root + (ex && (u === '' || u.endsWith('/')) ? u + 'index.html' : u); };
const cache = {};
M.json = name => cache[name] || (cache[name] = fetch(M.root + 'data/' + name).then(r => { if (!r.ok) throw new Error(name + ' ' + r.status); return r.json(); }));
M.esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

// ---- numbers
M.pct = (p, opt = {}) => { if (p == null || isNaN(p)) return '–'; const x = 100 * p;
  if (x > 99 && x < 100) return '>99%'; if (x < 1 && x > 0) return '<1%'; return (opt.dp ? x.toFixed(opt.dp) : Math.round(x)) + '%'; };
M.margin = m => m == null || isNaN(m) ? '–' : Math.abs(m) < 0.05 ? 'Even' : (m > 0 ? 'R+' : 'D+') + Math.abs(m).toFixed(1);
M.date = s => { const d = new Date(s + 'T12:00:00'); return d.toLocaleDateString('en-US', {month: 'short', day: 'numeric', year: 'numeric'}); };

// ---- the partisan scale: seven steps by the chance Republicans win (two hues, a neutral middle)
M.bins = [
  {k:'D3', lo:0,    hi:.05, label:'Safe D'},   {k:'D2', lo:.05, hi:.2,  label:'Likely D'}, {k:'D1', lo:.2, hi:.4, label:'Lean D'},
  {k:'TU', lo:.4,   hi:.6,  label:'Toss-up'},  {k:'R1', lo:.6,  hi:.8,  label:'Lean R'},   {k:'R2', lo:.8, hi:.95, label:'Likely R'},
  {k:'R3', lo:.95,  hi:1.01, label:'Safe R'}];
M.bin = pR => M.bins.find(b => pR >= b.lo && pR < b.hi) || M.bins[6];
M.fill = pR => pR == null ? 'var(--none)' : `var(--${M.bin(pR).k.toLowerCase()})`;
M.darkText = pR => pR != null && pR >= .2 && pR < .8;
M.chip = pR => `<span class="chip ${M.bin(pR).k}">${M.bin(pR).label}</span>`;
M.leader = (pR) => pR >= .5 ? {party: 'Republicans', p: pR, cls: 'r'} : {party: 'Democrats', p: 1 - pR, cls: 'd'};
M.legend = () => '<div class="legend" aria-hidden="true">' + M.bins.map(b => `<span><i style="background:var(--${b.k.toLowerCase()})"></i>${b.label}</span>`).join('') + '</div>';
M.oddsBar = (pD, pR, labels = true) => {
  const t = Math.max(0, 1 - pD - pR);
  return (labels ? `<div class="odds-legend"><span class="d">Democrats ${M.pct(pD)}</span><span class="r">Republicans ${M.pct(pR)}</span></div>` : '') +
    `<div class="odds" role="img" aria-label="Democrats ${M.pct(pD)}, Republicans ${M.pct(pR)}"><i class="d" style="width:${100*pD}%"></i><i class="t" style="width:${100*t}%"></i><i class="r" style="width:${100*pR}%"></i></div>`;
};
// standard normal CDF (Abramowitz-Stegun), for turning a margin and its spread into a chance
M.Phi = x => { const t = 1 / (1 + .2316419 * Math.abs(x)), d = .3989423 * Math.exp(-x * x / 2),
  q = d * t * (.3193815 + t * (-.3565638 + t * (1.781478 + t * (-1.821256 + t * 1.330274)))); return x > 0 ? 1 - q : q; };

// ---- tooltip (pointer devices only; taps select instead)
let tip;
M.tip = (html, e) => { if (!tip) { tip = document.createElement('div'); tip.className = 'tip'; tip.setAttribute('role', 'status'); document.body.appendChild(tip); }
  if (!html) { tip.hidden = true; return; } tip.hidden = false; tip.innerHTML = html;
  const w = tip.offsetWidth, h = tip.offsetHeight; let x = e.clientX + 14, y = e.clientY + 14;
  if (x + w > innerWidth - 8) x = e.clientX - w - 14; if (y + h > innerHeight - 8) y = e.clientY - h - 14; tip.style.left = x + 'px'; tip.style.top = y + 'px'; };

// ---- the map. geo = {vb:[x,y,w,h], states:{AL:{d,c}}}; returns paint/select controls
M.map = (svg, geo, opts = {}) => {
  svg.setAttribute('viewBox', geo.vb.join(' '));
  svg.classList.add('map');
  const NS = 'http://www.w3.org/2000/svg', paths = {}, labels = {};
  const gS = document.createElementNS(NS, 'g'), gD = document.createElementNS(NS, 'g'), gO = document.createElementNS(NS, 'g'), gL = document.createElementNS(NS, 'g');
  svg.append(gD, gS, gO, gL);
  for (const [code, s] of Object.entries(geo.states)) {
    const p = document.createElementNS(NS, 'path'); p.setAttribute('d', s.d); p.classList.add('st'); p.dataset.code = code;
    p.setAttribute('tabindex', '0'); p.setAttribute('role', 'button'); gS.appendChild(p); paths[code] = p;
    if (s.c && (s.a == null || s.a > 900)) { const t = document.createElementNS(NS, 'text'); t.setAttribute('x', s.c[0]); t.setAttribute('y', s.c[1] + 3); t.textContent = code; gL.appendChild(t); labels[code] = t; }
  }
  const ctl = {svg, paths, labels, gD, gO, mode: 'states'};
  const fire = (fn, e, el) => { const code = el && el.dataset && el.dataset.code; if (code && fn) fn(code, e); };
  svg.addEventListener('pointermove', e => { if (e.pointerType === 'mouse') fire(opts.hover, e, e.target); });
  svg.addEventListener('pointerleave', () => M.tip(null));
  svg.addEventListener('click', e => fire(opts.click, e, e.target));
  svg.addEventListener('keydown', e => { if ((e.key === 'Enter' || e.key === ' ') && e.target.dataset.code) { e.preventDefault(); fire(opts.click, e, e.target); } });
  ctl.paint = fn => { for (const [code, p] of Object.entries(paths)) { const v = fn(code); p.style.fill = v.fill; p.setAttribute('aria-label', v.label || code);
      p.classList.toggle('locked-D', v.lock === 'D'); p.classList.toggle('locked-R', v.lock === 'R');
      if (labels[code]) labels[code].classList.toggle('inv', !!v.inv); } };
  ctl.select = code => { for (const [c, p] of Object.entries(paths)) p.classList.toggle('sel', c === code); };
  // House mode: district shapes under the state outlines; states stop taking clicks
  ctl.districts = (shapes, fn) => {
    gD.innerHTML = ''; gO.innerHTML = '';
    if (!shapes) { gS.style.display = ''; gL.style.display = ''; ctl.mode = 'states'; return; }
    gS.style.display = 'none'; gL.style.display = 'none'; ctl.mode = 'districts';
    for (const [code, d] of Object.entries(shapes)) { const p = document.createElementNS(NS, 'path'); p.setAttribute('d', d); p.classList.add('st'); p.dataset.code = code;
      const v = fn(code); p.style.fill = v.fill; p.setAttribute('aria-label', v.label || code); gD.appendChild(p); }
    for (const s of Object.values(geo.states)) { const o = document.createElementNS(NS, 'path'); o.setAttribute('d', s.d); o.classList.add('outline'); gO.appendChild(o); }
  };
  return ctl;
};

// ---- the 4,000 simulated maps (int8 half points, Republican margin positive)
M.draws = async () => {
  if (M._draws) return M._draws;
  const [meta, buf] = await Promise.all([M.json('draws_pres.json'), fetch(M.root + 'data/draws_pres.bin').then(r => r.arrayBuffer())]);
  const a = new Int8Array(buf), n = meta.n, k = meta.codes.length;
  return (M._draws = {n, k, codes: meta.codes, ev: meta.ev, scale: meta.scale, at: (i, j) => a[i * k + j] * meta.scale});
};

// theme toggle (light / dark / follow the system), remembered per browser when storage allows
M.theme = () => { let t = null; try { t = localStorage.getItem('theme'); } catch (e) {}
  if (t) document.documentElement.dataset.theme = t;
  const b = document.getElementById('theme'); if (!b) return;
  b.addEventListener('click', () => { const cur = document.documentElement.dataset.theme || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
    const nx = cur === 'dark' ? 'light' : 'dark'; document.documentElement.dataset.theme = nx; try { localStorage.setItem('theme', nx); } catch (e) {} }); };
M.theme();
})();
