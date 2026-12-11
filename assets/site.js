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
  if (toggle && nav) {
    toggle.addEventListener("click", flip);
  }
  if (brand && nav) {
    /* Trevor's rule (Dec 11, 2026): clicking the corner logo opens the
       animated accordion drop menu of everything on the website.
       Home stays one tap away as the menu's first item. */
    brand.setAttribute("role", "button");
    brand.setAttribute("aria-expanded", "false");
    brand.setAttribute("aria-controls", "main-nav");
    brand.addEventListener("click", function (ev) { ev.preventDefault(); flip(); });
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
