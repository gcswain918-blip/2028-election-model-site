/* Site 41 split loader: fetches the core data, then the app script, then any lazy data the first route needs. */
(function(){
  var APP = "app.b2ff75cb.js", FILES = {"core": "core.json", "us_states": "us_states.json", "us_districts": "us_districts.json", "night": "night.json", "us_counties": "us_counties.json", "mapdraws": "mapdraws.json", "market_links": "market_links.json"};
  var base = new URL('.', document.baseURI || location.href).href;
  var cache = {}, loaded = {core: true, us_states: true};
  function getJSON(name){
    if (cache[name]) return cache[name];
    cache[name] = fetch(base + 'data/' + FILES[name]).then(function(r){ if(!r.ok) throw new Error('HTTP ' + r.status + ' for data/' + FILES[name]); return r.json(); })
      .catch(function(e){ delete cache[name]; throw e; });
    return cache[name];
  }
  function loadScript(src){ return new Promise(function(res, rej){ var s = document.createElement('script'); s.src = src; s.onload = res; s.onerror = function(){ rej(new Error('failed ' + src)); }; document.head.appendChild(s); }); }
  function fail(e){
    var v = document.getElementById('view');
    if (v) v.innerHTML = '<section><div class="card pad"><h2>The forecast could not load</h2><p class="note">' + String(e && e.message || e).replace(/</g, '&lt;') + '. Please reload the page.</p></div></section>';
    console.error(e);
  }
  function currentHash(){ try { return decodeURIComponent(location.hash.slice(1)) || 'home'; } catch (e) { return 'home'; } }
  /* which lazy data a route needs (every other route runs on core + state shapes alone) */
  function needs(h){
    var n = [];
    if (h === 'president' || h === 'benchmarks' || h === 'primaries' || h.indexOf('state-') === 0 || h === 'election-night' || h === 'model-math') n.push('night');
    if (h === 'president' || h === 'primaries' || h.indexOf('state-') === 0 || h === 'election-night') n.push('us_counties');
    if (h === 'house' || h.indexOf('house-') === 0 || h === 'election-night') n.push('us_districts');
    if (h === 'map' || h.indexOf('map-') === 0 || h === 'model-turnout') n.push('mapdraws');
    return n;
  }
  function ensure(h){
    var want = needs(h).filter(function(k){ return !loaded[k]; });
    if (!want.length) return null;
    return Promise.all(want.map(function(k){ return getJSON(k).then(function(j){
      if (k === 'night') NIGHT = j; else if (k === 'us_counties') CGEO = j; else if (k === 'us_districts') DIST = j; else if (k === 'mapdraws') DATA.mapdraws = j;
      loaded[k] = true; }); }));
  }
  window.__siteEnsure = ensure; window.__siteNeeds = needs; window.__siteLoaded = loaded;
  Promise.all([getJSON('core'), getJSON('us_states')]).then(function(r){
    window.__SITE_CORE__ = r[0]; window.__SITE_GEO__ = r[1];
    return loadScript(base + 'assets/' + APP);
  }).then(function(){
        delete window.__SITE_CORE__; delete window.__SITE_GEO__;
    // lazy routing: wait for the route's data before the page's own router draws it
    var seq = 0;
    function go(){
      var my = ++seq, h = currentHash(), p = ensure(h);
      if (!p) { route(); return; }
      p.then(function(){ if (my === seq) route(); }, fail);
    }
    removeEventListener('hashchange', route);
    addEventListener('hashchange', go);
    var first = ensure(currentHash());
    (first || Promise.resolve()).then(function(){ window.__siteStart(); }, fail);
  }).catch(fail);
})();
