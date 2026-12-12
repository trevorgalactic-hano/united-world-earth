/* The Positive Wire — brought front and center by the Super Intelligence
   Web Crawler (legal & safe: publishers' own feeds, headlines + brief
   summaries only, credited and linked). Renders into #uwe-wire. */
(function () {
  "use strict";
  var box = document.getElementById("uwe-wire");
  if (!box) { return; }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  var n = parseInt(box.getAttribute("data-count") || "6", 10);
  fetch("/data/wire.json", { cache: "no-cache" }).then(function (r) { return r.json(); }).then(function (d) {
    var list = (d && d.stories) || [];
    if (!list.length) { box.hidden = true; return; }
    var h = '<h2 style="margin-top:0">The Positive Wire</h2>'
      + '<p class="small">Brought front and center by the <strong>Super Intelligence Web Crawler</strong> — legal and safe: it reads only the feeds publishers offer the world, keeps the headline and a brief summary, credits every source, and links you to the story at its home. Screened clean, and positive on purpose.</p>';
    list.slice(0, n).forEach(function (s) {
      h += '<article style="border-top:1px solid rgba(127,127,127,.35);padding:12px 0">'
        + '<h3 style="margin:0 0 4px;font-size:19px"><a href="' + esc(s.url) + '" target="_blank" rel="noopener">' + esc(s.title) + '</a></h3>'
        + '<p class="small" style="margin:0 0 4px">' + esc(s.source) + (s.category ? ' · ' + esc(s.category) : '') + '</p>'
        + (s.summary ? '<p style="margin:0">' + esc(s.summary) + '</p>' : '')
        + '</article>';
    });
    box.innerHTML = h;
  }).catch(function () { box.hidden = true; });
})();
