/* United World Earth — shared behaviour: logo accordion drop menu + footer year.
   No tracking, no cookies, no external calls. */
(function () {
  "use strict";
  var toggle = document.querySelector(".nav-toggle");
  var nav = document.querySelector(".main-nav");
  var brand = document.querySelector(".brand");
  function setOpen(open) {
    if (!nav) { return; }
    nav.classList.toggle("open", open);
    if (toggle) { toggle.setAttribute("aria-expanded", open ? "true" : "false"); }
    if (brand) { brand.setAttribute("aria-expanded", open ? "true" : "false"); }
  }
  function flip() { if (nav) { setOpen(!nav.classList.contains("open")); } }
  var header = document.querySelector(".site-header");
  if (header && nav) {
    /* Trevor's rule (Dec 11, 2026): clicking the top of the website — the
       whole header — opens the drop menu. Menu links still navigate;
       Home stays one tap away as the menu's first item. */
    if (brand) {
      brand.setAttribute("role", "button");
      brand.setAttribute("aria-expanded", "false");
      brand.setAttribute("aria-controls", "main-nav");
    }
    header.addEventListener("click", function (ev) {
      var t = ev.target;
      var inNavLink = t.closest ? t.closest(".main-nav a") : null;
      if (inNavLink) { return; }
      if (t.closest && t.closest("#menu-member")) { return; }
      if (t.closest && t.closest(".nav-acc-btn")) { return; }
      if (t.closest && t.closest("a.brand")) { ev.preventDefault(); }
      flip();
    });
  }
  /* Trevor, Dec 11, 2026: the time rides at the top of the screen. */
  var headerIn = document.querySelector(".header-in");
  if (headerIn && !headerIn.querySelector(".header-clock")) {
    var clock = document.createElement("span");
    clock.className = "header-clock";
    clock.setAttribute("aria-label", "Current time");
    var toggleBtn = headerIn.querySelector(".nav-toggle");
    headerIn.insertBefore(clock, toggleBtn || null);
    var tick = function () {
      try { clock.textContent = new Date().toLocaleTimeString([], { hour: "numeric", minute: "2-digit" }); } catch (e) {}
    };
    tick();
    setInterval(tick, 20000);
  }
  document.addEventListener("keydown", function (ev) {
    if (ev.key === "Escape") { setOpen(false); }
  });
  document.addEventListener("click", function (ev) {
    if (!nav || !nav.classList.contains("open")) { return; }
    var header = document.querySelector(".site-header");
    if (header && !header.contains(ev.target)) { setOpen(false); }
  });
  var year = document.getElementById("footer-year");
  if (year) {
    year.textContent = String(new Date().getFullYear());
  }
})();

/* ---------- Light / Dark reading theme (Trevor, Dec 11, 2026) ----------
   Black on white, or white on black. The choice is remembered on this
   device only; ?theme=light or ?theme=dark previews a side. */
(function () {
  "use strict";
  function stored() { try { return localStorage.getItem("uwe-theme"); } catch (e) { return null; } }
  function save(v) { try { localStorage.setItem("uwe-theme", v); } catch (e) {}
  }
  var q = /[?&]theme=(light|dark)/.exec(window.location.search || "");
  var theme = q ? q[1] : (stored() || "dark");
  function apply() {
    if (document.body) { document.body.classList.toggle("uwe-light", theme === "light"); }
  }
  apply();
  document.addEventListener("DOMContentLoaded", function () {
    apply();
    /* Trevor, Dec 11, 2026: the light/dark switch lives at the bottom of
       the website — a moon for dark, a circle for light. */
    var host = document.querySelector(".site-footer") || document.querySelector("footer");
    if (!host || host.querySelector(".theme-toggle")) { return; }
    var row = document.createElement("div");
    row.className = "theme-row";
    host.appendChild(row);
    var b = document.createElement("button");
    b.type = "button";
    b.className = "theme-toggle";
    function label() {
      b.textContent = theme === "light" ? "\u263E Dark" : "\u25EF Light";
      b.setAttribute("aria-label", "Switch to " + (theme === "light" ? "dark" : "light") + " mode — black on white, or white on black");
    }
    label();
    b.addEventListener("click", function () {
      theme = theme === "light" ? "dark" : "light";
      save(theme); apply(); label();
    });
    row.appendChild(b);
  });
})();

/* Menu accordion groups (Trevor, Dec 12, 2026): tapping a group header
   folds its doors away or brings them back; the menu itself stays open. */
(function () {
  "use strict";
  var nav = document.querySelector(".main-nav");
  if (!nav) { return; }
  var btns = nav.querySelectorAll(".nav-acc-btn");
  Array.prototype.forEach.call(btns, function (btn) {
    btn.addEventListener("click", function (ev) {
      ev.stopPropagation();
      var closed = nav.classList.toggle("closed-" + btn.getAttribute("data-acc"));
      btn.setAttribute("aria-expanded", closed ? "false" : "true");
    });
  });
})();

/* The Paper dateline (Dec 13, 2026): the edition line under the masthead
   carries the reader's own day, set the way a newspaper sets it. */
(function () {
  "use strict";
  var el = document.querySelector(".pd-date");
  if (!el) { return; }
  try {
    el.textContent = new Date().toLocaleDateString([], {
      weekday: "long", month: "long", day: "numeric", year: "numeric"
    }).toUpperCase();
  } catch (e) {}
})();
