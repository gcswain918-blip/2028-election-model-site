/* Restore Site 42 Make a Map share links on the Stage Pick winners control. */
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
      if (/^[A-Z]{2}(?:-\d)?$/.test(code) && (win === "R" || win === "D")) picks.push([code, win]);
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
