/* On every page: site-wide search, the freshness check, and redirects from Site 42's hash addresses. */
(function(){
const root = M.root;
// ---- Site 42 used hash addresses (#president, #senate, #state-PA ...). Browsers never send those to the server, so the
// redirect runs here, on the home page, the first thing a visitor's old link loads.
if (/(^|\/)(index\.html)?$/.test(location.pathname) || location.pathname.endsWith('/')) {
  const h = decodeURIComponent(location.hash.slice(1));
  const map = {home: '', president: '', senate: '#senate', house: '#house', governors: '#governor', governor: '#governor',
    'election-night': 'night/', night: 'night/', 'make-a-map': 'forecast/', map: 'forecast/', scoreboard: 'receipts/',
    receipts: 'receipts/', changelog: 'notes/', releases: 'notes/', site: 'notes/', methodology: 'methodology/', about: 'methodology/', 'why-it-moved': 'moved/', moved: 'moved/'};
  let to = null;
  const m = h.match(/^(?:state|st)[-/:]([A-Z]{2}(?:-\d)?)$/i), s = h.match(/^senate[-/:]([A-Z]{2})$/i), g = h.match(/^gov(?:ernor)?[-/:]([A-Z]{2})$/i), hs = h.match(/^house[-/:]([A-Z]{2}-(?:\d+|AL))$/i);
  if (m) to = `state/${m[1].toUpperCase()}/`; else if (s) to = `senate/${s[1].toUpperCase()}/`; else if (g) to = `governor/${g[1].toUpperCase()}/`;
  else if (hs) to = `house/${hs[1].toUpperCase()}/`; else if (h in map && map[h] && !map[h].startsWith('#')) to = map[h];
  if (to) location.replace(M.link(to));
}

// ---- freshness: if a newer release has been published since this page was built, say so
fetch(root + 'version.json', {cache: 'no-store'}).then(r => r.ok ? r.json() : null).then(v => {
  if (!v || v.model_version === document.body.dataset.version) return;
  const el = document.getElementById('fresh-new'); if (!el) return;
  el.hidden = false; el.innerHTML = `A newer forecast is out (${M.esc(v.model_version)}). <a href="${location.pathname}">Reload</a>`;
}).catch(() => {});

// ---- search: every state, race, House seat and candidate
const q = document.getElementById('q'), out = document.getElementById('q-res');
if (!q) return;
let idx = null, act = -1, hits = [];
const norm = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
const show = () => { out.hidden = !hits.length; q.setAttribute('aria-expanded', String(!!hits.length));
  out.innerHTML = hits.map((h, i) => `<li role="option" id="q-${i}" aria-selected="${i === act}"><a href="${M.link(h.u)}">${M.esc(h.t)}</a></li>`).join(''); };
const load = () => idx ? Promise.resolve() : M.json('search.json').then(d => { idx = d.map(x => ({...x, n: norm(x.t + ' ' + x.k)})); });
q.addEventListener('focus', load);
q.addEventListener('input', async () => { await load(); const v = norm(q.value.trim()); act = -1;
  if (v.length < 2) { hits = []; show(); return; }
  const words = v.split(/\s+/);
  hits = idx.filter(x => words.every(w => x.n.includes(w))).sort((a, b) => (a.n.indexOf(words[0]) - b.n.indexOf(words[0])) || a.t.length - b.t.length).slice(0, 8); show(); });
q.addEventListener('keydown', e => {
  if (e.key === 'ArrowDown') { act = Math.min(hits.length - 1, act + 1); show(); e.preventDefault(); }
  else if (e.key === 'ArrowUp') { act = Math.max(0, act - 1); show(); e.preventDefault(); }
  else if (e.key === 'Enter' && hits.length) { location.href = M.link(hits[Math.max(0, act)].u); }
  else if (e.key === 'Escape') { hits = []; show(); } });
document.addEventListener('click', e => { if (!e.target.closest('.search')) { hits = []; show(); } });
})();
