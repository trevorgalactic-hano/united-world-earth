/* United World Earth — Search Superintelligence (∞⁹).
   Queries the crawler's index (data/search-index.json) entirely on-device.
   No tracking, no external calls except the index itself. */
(function () {
  "use strict";
  var form = document.getElementById("search-form");
  var input = document.getElementById("search-q");
  var status = document.getElementById("search-status");
  var results = document.getElementById("search-results");
  var doors = { google: document.getElementById("door-google"),
                bing: document.getElementById("door-bing"),
                ddg: document.getElementById("door-ddg") };
  var entries = [];

  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function words(q) {
    return q.toLowerCase().split(/[^a-z0-9]+/).filter(function (w) { return w.length >= 2; });
  }
  function count(hay, w) {
    if (!hay) { return 0; }
    var h = hay.toLowerCase(), n = 0, i = 0;
    while ((i = h.indexOf(w, i)) !== -1) { n++; i += w.length; }
    return n;
  }
  function score(e, ws, phrase) {
    var s = 0;
    ws.forEach(function (w) {
      s += count(e.title, w) * 10;
      s += count((e.headings || []).join(" "), w) * 5;
      s += count(e.desc, w) * 3;
      s += count(e.text, w) * 1;
    });
    if (phrase && e.title && e.title.toLowerCase().indexOf(phrase) !== -1) { s += 8; }
    return s;
  }
  function snippet(e, ws) {
    var src = e.desc || e.text || "";
    if (!src) { return ""; }
    var low = src.toLowerCase(), at = -1;
    ws.forEach(function (w) { var i = low.indexOf(w); if (i !== -1 && (at === -1 || i < at)) { at = i; } });
    if (at > 60) { src = "…" + src.slice(at - 50); }
    return src.slice(0, 240) + (src.length > 240 ? "…" : "");
  }
  function setDoors(q) {
    var enc = encodeURIComponent(q);
    if (doors.google) { doors.google.href = "https://www.google.com/search?q=" + enc; }
    if (doors.bing) { doors.bing.href = "https://www.bing.com/search?q=" + enc; }
    if (doors.ddg) { doors.ddg.href = "https://duckduckgo.com/?q=" + enc; }
  }
  function run(q) {
    setDoors(q);
    var ws = words(q);
    if (!ws.length) {
      status.textContent = "Type a word or two and the crawler will bring up what it finds.";
      results.innerHTML = "";
      return;
    }
    var hits = entries.map(function (e) { return { e: e, s: score(e, ws, q.toLowerCase()) }; })
      .filter(function (h) { return h.s > 0; })
      .sort(function (a, b) { return b.s - a.s; })
      .slice(0, 20);
    if (!hits.length) {
      status.textContent = "The crawler found nothing on United World Earth for “" + q + "” — try the doors below to carry the question to the whole internet.";
      results.innerHTML = "";
      return;
    }
    status.textContent = hits.length + (hits.length === 1 ? " result" : " results") + " from United World Earth:";
    results.innerHTML = hits.map(function (h) {
      var e = h.e;
      var tag = e.kind === "story" ? (e.type || "NEWS") + " · Enchanted News Network" : "Page";
      var by = e.byline ? '<p class="byline">' + esc(e.byline) + "</p>" : "";
      return '<article class="sb-card" style="margin-bottom:14px"><p class="sb-kicker"><span class="tag">' +
        esc(tag) + '</span></p><h3 class="sb-headline"><a href="' + esc(e.url) + '">' + esc(e.title) +
        "</a></h3>" + by + "<p>" + esc(snippet(e, ws)) + "</p></article>";
    }).join("");
  }

  fetch("data/search-index.json")
    .then(function (r) { if (!r.ok) { throw new Error("index load failed"); } return r.json(); })
    .then(function (data) {
      entries = (data.pages || []).concat(data.stories || []);
      status.textContent = "The crawler has walked " + (data.pages || []).length + " pages and " +
        (data.stories || []).length + " stories. Ask it anything.";
      var q = new URLSearchParams(window.location.search).get("q");
      if (q) { input.value = q; run(q); }
    })
    .catch(function () {
      status.textContent = "The crawler's index could not be loaded — the doors below still carry your question to the whole internet.";
    });

  if (form) {
    form.addEventListener("submit", function (ev) { ev.preventDefault(); run(input.value.trim()); });
  }
  if (input) {
    input.addEventListener("input", function () { setDoors(input.value.trim()); });
  }
})();
