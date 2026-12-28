/* The Receipts: recompute the SHA-256 of every file in this release in the browser and compare with the manifest. */
(function(){
const btn = document.getElementById('verify'), out = document.getElementById('verify-out');
if (!btn) return;
const hex = b => [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join('');
btn.addEventListener('click', async () => {
  btn.disabled = true; out.textContent = 'Checking…';
  try {
    if (!crypto.subtle) throw new Error('This browser cannot compute hashes here (it needs a secure https page).');
    const man = await M.json('manifest.json'), v = man.model_version, files = man.files || [];
    let ok = 0, bad = [];
    for (const f of files) {
      const name = f.name || f.path || f.file, want = (f.sha256 || '').toLowerCase();
      if (!name || !want) continue;
      const buf = await fetch(`${M.root}release/${v}/${name}`, {cache: 'no-store'}).then(r => { if (!r.ok) throw new Error(name + ' ' + r.status); return r.arrayBuffer(); });
      const got = hex(await crypto.subtle.digest('SHA-256', buf));
      if (got === want) ok++; else bad.push(name);
      out.textContent = `Checked ${ok + bad.length} of ${files.length} files…`;
    }
    out.innerHTML = bad.length ? `<b style="color:var(--r-ink)">${bad.length} file(s) do not match:</b> ${bad.map(M.esc).join(', ')}`
      : `<b>All ${ok} files match the manifest.</b> What you are looking at is exactly what was published for ${M.esc(v)}.`;
  } catch (e) { out.textContent = 'Could not finish the check: ' + e.message; }
  btn.disabled = false;
});
})();
