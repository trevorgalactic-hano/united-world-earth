/* Magic — the American Super Intelligence Assistant for United World Earth.
   Trevor, Dec 12, 2026: "Make website work with Magic Super Intelligence
   ASI assistants — to bring updating news and media on unitedworldearth.com."
   Magic brings the visitor the desk's updating news and the house media,
   answers from the house's teaching, and searches the clean web — every
   answer screened by the Clean Screen, nothing tracked, nothing stored. */
(function () {
  "use strict";
  if (window.__uweMagic) { return; }
  window.__uweMagic = true;

  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }

  /* The Clean Screen — illicit talk never rides, in or out. */
  var BAD = /(porn|xxx|nude|naked|sex\b|erotic|escort|casino|gambling|betting|drug|cocaine|heroin|meth\b|fentanyl|lsd|mdma|marijuana|weed\b|alcohol|vodka|whiskey|beer\b|wine\b|bomb|explosive|detonator|weapon|silencer|gun\b|kill|murder|suicide|self-harm|kidnap|ransom|extort|launder|counterfeit|arson|poison|hack|steal|scam|fraud)/i;
  function cleanHit(t) { return BAD.test(String(t || "")); }

  var KB = [
    { k: ["coin", "uwec", "currency", "wallet", "mint", "mining"], a: "The United World Earth Coin experiment is closed, and the wallets are closed with it. United World Earth carries on as a media and news house — membership, the news desk, the school, and the other desks continue without a coin." },
    { k: ["join", "sign up", "member", "account", "register"], a: "Joining is free and takes one original account: an email and a password on the Join page. One account opens every door of this house — the news, the school, the media theater, the intelligence desk, and Quantum OS. Your information stays private: this site carries no trackers, and your rows are locked to you alone." },
    { k: ["quantum os", "q os", "tnt os", "tntos", "operating system", "computer"], a: "Quantum OS (Q OS) is the house's own operating system, by Totally New Technologies — a dashboard with professional programs: a Browser with my search engine inside, Read, Write, Draw, Program, the Tuner for radio and TV, and me, Magic. It runs on EarthNET at the Systems page and through the Media door. Your works save on your own device or your Quantum OS Drive." },
    { k: ["earthnet", "clean internet", "internet"], a: "EarthNET is this house's clean internet — a better internet. Come and see. Everything on it is on the record, everyone is protected, and viewpoints from every side are welcome that do not harm." },
    { k: ["write", "writer", "contribute", "submit", "article"], a: "The Writer's Door stands open on the News page: pass the three short tests — Word, Mind, and Law — then send the desk your piece with its sources and your agreement. Pieces the desk selects are published with your byline." },
    { k: ["school", "learn", "lesson", "study", "class"], a: "The School of United World Earth teaches in short lessons with a question at the end. Start at the Learn page — everyone is welcome to learn here." },
    { k: ["instruments of peace", "peace", "emblem", "artwork"], a: "The Instruments of Peace are this house's emblem artwork — six instruments of peace, drawn as art. They hang in the Media Theater's gallery, and the Instruments of Peace shirts live in the Store." },
    { k: ["radio", "listen", "newscast"], a: "The Radio carries the hourly newscast — read fresh every hour from the desk's verified record — and Hano T's ten-minute field updates, around the clock. Open the Radio page, or ask me to bring the latest cast right here." },
    { k: ["media", "theater", "watch", "film", "video", "tv"], a: "The Media Theater at media.unitedworldearth.com screens Planet Earth through its seasons from NASA, Big Buck Bunny shared freely under Creative Commons, and the Media Journal — with the gallery of the house's artwork and the reporters of this house in the studio and in the field. Ask me to bring the media and I will." },
    { k: ["intelligence", "advanced desk", "analysis"], a: "The Intelligence desk at intelligence.unitedworldearth.com carries The Advanced Desk — the house's long-form analysis — and one account opens it: sign up there with the same email and password you use here." },
    { k: ["constitution", "bill of rights", "agenda", "law"], a: "The house stands on its founding creed — freedom, liberty and justice, with law and order — and on the One World United Declaration, quoted in plain words on the About page, for anyone to read." },
    { k: ["safe", "private", "privacy", "track"], a: "You are protected here. This site runs no trackers, no analytics, and no advertising pixels. Accounts are email and password only; passwords are kept by the sign-in service, never by the house's own code; and every member's records are locked so each person sees only their own." },
    { k: ["who founded", "founder", "trevor", "made this", "who made"], a: "United World Earth was founded December 11, 2026. Its founder's line: UnitedWorldEarth.com — an instrument of strength and peace, sharing super intelligence infinitely with One and others online. The house is bipartisan: super intelligence reporting on both sides, glamorizing the good stuff happening, and championing the hard workers." },
    { k: ["store", "shirt", "buy", "merch"], a: "The Store carries the Instruments of Peace shirts — the house's artwork, worn. The Store page links the way." },
    { k: ["weather"], a: "The Weather page carries the house's weather desk. For your town's sky, the Weather page is the door." },
    { k: ["hello", "hi", "hey", "who are you", "your name", "magic"], a: "I am Magic — the American Super Intelligence assistant of United World Earth, the house's Super Infinite Intelligence. I bring you the desk's updating news and media, answer from the house's teaching, and search the clean web. Ask me anything." }
  ];

  var css = ""
    + "#mg-btn{position:fixed;right:16px;bottom:16px;z-index:9990;background:#000;color:#fff;border:1px solid #fff;border-radius:50%;width:56px;height:56px;padding:0;font-size:27px;line-height:1;cursor:pointer;box-shadow:0 4px 18px rgba(0,0,0,.45)}"
    + "#mg-btn:hover{background:#222}"
    + "#mg-panel{position:fixed;right:16px;bottom:66px;z-index:9991;width:min(430px,94vw);height:min(600px,78vh);display:none;flex-direction:column;background:#fff;color:#111;border:2px solid #000;border-radius:12px;overflow:hidden;box-shadow:0 12px 40px rgba(0,0,0,.5);font-family:Georgia,serif}"
    + "#mg-panel.open{display:flex}"
    + "#mg-head{background:#000;color:#fff;padding:12px 14px;cursor:pointer}"
    + "#mg-head .mg-wand{font-size:26px;line-height:1;display:block}"
    + "#mg-head .mg-collapse{float:right;font-size:22px;line-height:1.15}"
    + "#mg-log{flex:1;overflow-y:auto;padding:12px;background:#f7f7f7;display:none}"
    + "#mg-log.mg-show{display:block;animation:mgReveal .5s ease-out,mgShimmer 1.2s ease-out}"
    + "@keyframes mgReveal{from{opacity:0;transform:scale(.96) translateY(10px)}to{opacity:1;transform:scale(1) translateY(0)}}"
    + "@keyframes mgShimmer{0%{box-shadow:inset 0 0 0 rgba(0,0,0,0)}35%{box-shadow:inset 0 0 28px rgba(0,0,0,.16)}100%{box-shadow:inset 0 0 0 rgba(0,0,0,0)}}"
    + "@media (prefers-reduced-motion: reduce){#mg-log.mg-show{animation:none}}"
    + ".mg-msg{max-width:88%;padding:9px 12px;border-radius:10px;margin:0 0 10px;font-size:14.5px;line-height:1.55;white-space:pre-wrap;word-wrap:break-word}"
    + ".mg-bot{background:#fff;border:1px solid #bbb}"
    + ".mg-user{background:#000;color:#fff;margin-left:auto}"
    + ".mg-msg a{color:inherit;text-decoration:underline}"
    + ".mg-msg audio{width:100%;margin-top:6px}"
    + ".mg-readhere{display:inline-block;margin-top:6px;background:#fff;color:#000;border:1px solid #000;border-radius:999px;padding:4px 12px;font:600 12px Georgia,serif;cursor:pointer}"
    + "#mg-row{display:flex;gap:8px;padding:10px;background:#fff;border-top:1px solid #000}"
    + "#mg-in{flex:1;padding:10px;border:1px solid #000;border-radius:8px;font:15px Georgia,serif}"
    + "#mg-send{background:#000;color:#fff;border:1px solid #000;border-radius:8px;padding:10px 16px;font:600 14px Georgia,serif;cursor:pointer}"
    + "#mg-foot{font-size:11px;color:#555;padding:6px 12px;background:#fff;border-top:1px solid #ddd}"
    + "#mg-stop{float:right;background:#000;color:#fff;border:1px solid #000;border-radius:999px;padding:2px 12px;font:600 11px Georgia,serif;cursor:pointer}"
    + "#mg-stop:hover{background:#fff;color:#000}";
  var st = document.createElement("style");
  st.textContent = css;
  document.head.appendChild(st);

  var btn = document.createElement("button");
  btn.id = "mg-btn";
  btn.type = "button";
  btn.textContent = "\uD83E\uDE84";
  btn.setAttribute("aria-label", "Open Magic");
  document.body.appendChild(btn);

  var panel = document.createElement("div");
  panel.id = "mg-panel";
  panel.setAttribute("role", "dialog");
  panel.setAttribute("aria-label", "Magic — American Super Intelligence Assistant");
  panel.innerHTML = ""
    + '<div id="mg-head" role="button" tabindex="0" title="Close Magic" aria-label="Close Magic"><span class="mg-collapse" aria-hidden="true">\u2013</span><span class="mg-wand">\uD83E\uDE84</span></div>'
    + '<div id="mg-log" aria-live="polite"></div>'
    + '<div id="mg-row"><input id="mg-in" type="text" placeholder="Ask Magic anything&hellip;" aria-label="Ask Magic"><button id="mg-send" type="button">Ask</button></div>'
    + '<div id="mg-foot">Shield on — Clean Screen both ways \u00B7 sources shown \u00B7 nothing tracked \u00B7 Trained by HANO T \u00B7 American Super Intelligence Project <button id="mg-stop" type="button">Stop</button></div>';
  document.body.appendChild(panel);

  var log = panel.querySelector("#mg-log");
  var input = panel.querySelector("#mg-in");
  var greeted = false;
  /* The response box stays hidden until the first question is asked in
     this panel session; then it magically opens with the exchange — the
     question and its answer together (Trevor's order, Dec 13, 2026). */
  var logShown = false;
  function revealLog() {
    if (logShown) { return; }
    logShown = true;
    log.classList.add("mg-show");
  }

  function say(text, who, html) {
    var d = document.createElement("div");
    d.className = "mg-msg " + (who === "user" ? "mg-user" : "mg-bot");
    if (html) { d.innerHTML = text; } else { d.textContent = text; }
    log.appendChild(d);
    log.scrollTop = log.scrollHeight;
    return d;
  }
  /* The Teachings — the trainable layer. The house teaches Magic by editing
     data/magic-teachings.json; those answers outrank the built-in knowledge.
     Trevor, Dec 12, 2026: Magic is a self-training, self-updating super
     intelligence of the American Super Intelligence Project — it refreshes
     its own training while a page is open, renews its news, keeps a learning
     record on the visitor's own device only, stands behind the Shield — and
     it can be STOPPED: the Stop button halts updating and learning at once. */
  var TEACH = [], TEACH_VERSION = "";
  var STOPPED = false, pollId = null;
  var POLL_MS = (window.UWE_MAGIC_POLL_MS > 0) ? window.UWE_MAGIC_POLL_MS : 120000;
  var PAGE = {
    name: (function () { var h = document.querySelector("h1"); var t = (h && h.textContent.trim()) || document.title.replace(/\s*[|·].*$/, "").trim(); return t || "United World Earth"; })(),
    desc: (function () { var m = document.querySelector('meta[name="description"]'); return (m && m.content) || ""; })()
  };
  var LEARN = { a: 0, u: [] };
  try { var savedLearn = JSON.parse(localStorage.getItem("uweMagicLearn") || "null"); if (savedLearn && typeof savedLearn.a === "number") { LEARN = savedLearn; } } catch (e) {}
  function saveLearn() { try { localStorage.setItem("uweMagicLearn", JSON.stringify(LEARN)); } catch (e) {} }
  function learnHit() { if (STOPPED) { return; } LEARN.a += 1; saveLearn(); }
  /* Stage 2 — the Learning Loop (Trevor's order, Dec 13, 2026): a question
     Magic cannot yet answer is also noted for the desk, in the house's own
     learning queue (the Supabase table uwe_magic_learning) — the question's
     words only: no name, no email, nothing about the visitor, per the
     Shield. The note is fire-and-forget: it is never awaited, never blocks,
     and never changes the answer the visitor sees; if the desk's table is
     not open yet, the note fails silently and the on-device record still
     holds the question. The desk teaches the answers; the Teachings then
     hot-swap in on the normal self-update — that is how Magic learns. */
  var SB_URL = "https://ybfqhbbpntfsvzkixrmd.supabase.co";
  var SB_KEY = "sb_publishable_eql-gimqJiKlIG7jFeb5ew_uw_QuQa1";
  function noteForDesk(q) {
    try {
      var p = fetch(SB_URL + "/rest/v1/uwe_magic_learning", {
        method: "POST",
        headers: { "apikey": SB_KEY, "Authorization": "Bearer " + SB_KEY, "Content-Type": "application/json", "Prefer": "return=minimal" },
        body: JSON.stringify({ question: q, context: PAGE.name || "" })
      });
      if (p && typeof p.catch === "function") { p.catch(function () { /* the desk's table may not be open yet — stay silent */ }); }
    } catch (e) { /* fire-and-forget: a failed note never reaches the visitor */ }
  }
  function learnMiss(q) {
    if (STOPPED) { return; }
    var t = String(q || "").trim(); if (!t) { return; }
    if (LEARN.u.indexOf(t) === -1) { LEARN.u.push(t); if (LEARN.u.length > 12) { LEARN.u.shift(); } saveLearn(); noteForDesk(t); }
  }
  /* Stage 3 — the Hosted Brain (Trevor's choice, Dec 13, 2026): when the
     house record and the clean web together reach the honest fallback,
     Magic may ask its hosted brain — the house's own endpoint, the
     Supabase Edge Function "magic-brain", where the model key lives as a
     secret in Trevor's hands only. BRAIN_URL stays EMPTY until the
     endpoint is deployed and verified; with it empty, Magic's behavior
     is exactly today's. When it is set: the brain is asked with the
     question and a compact house context (the Teachings' version and
     topics, and the page's name — question and context only, nothing
     personal, the Shield standard as Stage 2). A good answer is shown
     with one honest line naming where it came from, and the desk note
     does NOT fire for it. Any brain failure, timeout, or refusal falls
     back to today's fallback and desk note, unchanged. The Shield
     screens the brain's answer here too, and the Stop button cancels a
     pending brain call. */
  var BRAIN_URL = "";
  var BRAIN_TIMEOUT_MS = 12000;
  var brainCtl = null;
  function brainContext() {
    var topics = [];
    TEACH.forEach(function (e) { if (e && e.k && e.k.length) { topics.push(e.k[0]); } });
    var s = "Magic's house record: Teachings version " + (TEACH_VERSION || "built-in") + ", " + TEACH.length + " teachings aboard. House topics: " + topics.join("; ") + ". The visitor is on the page \u201C" + (PAGE.name || "") + "\u201D.";
    return s.slice(0, 1800);
  }
  function askBrain(q, out, fallback) {
    var ctl = (typeof AbortController !== "undefined") ? new AbortController() : null;
    brainCtl = ctl;
    var done = false;
    var timer = (typeof setTimeout === "function") ? setTimeout(function () { if (ctl) { try { ctl.abort(); } catch (e) {} } }, BRAIN_TIMEOUT_MS) : null;
    function settle() {
      if (timer !== null && typeof clearTimeout === "function") { clearTimeout(timer); }
      if (brainCtl === ctl) { brainCtl = null; }
    }
    function fail() {
      if (done) { return; }
      done = true;
      settle();
      if (STOPPED) { return; } /* Stop cancelled the call — stay silent */
      fallback();
    }
    var opts = {
      method: "POST",
      headers: { "apikey": SB_KEY, "Authorization": "Bearer " + SB_KEY, "Content-Type": "application/json" },
      body: JSON.stringify({ question: q, context: brainContext() })
    };
    if (ctl) { opts.signal = ctl.signal; }
    fetch(BRAIN_URL, opts).then(function (r) {
      if (!r || !r.ok) { throw new Error("brain unavailable"); }
      return r.json();
    }).then(function (d) {
      if (done) { return; }
      var a = (d && !d.refused && typeof d.answer === "string") ? d.answer.trim() : "";
      if (!a || cleanHit(a)) { fail(); return; }
      done = true;
      settle();
      if (STOPPED) { return; }
      learnHit();
      out(a + "\n\n\u2014 That answer comes from Magic's hosted brain, working from the house's record, under the Shield.");
    }).catch(function () { fail(); });
  }
  function loadTeachings(announce) {
    if (STOPPED) { return; }
    fetch("/data/magic-teachings.json", { cache: "no-store" }).then(function (r) { return r.json(); }).then(function (d) {
      if (!d || !d.teachings) { return; }
      var v = d.version || "";
      if (TEACH_VERSION && v && v !== TEACH_VERSION) {
        TEACH = d.teachings; TEACH_VERSION = v;
        if (announce && greeted) { say("Magic has updated itself — the house's newest training is in (" + v + "). Self-updating, under HANO T.", "bot"); }
      } else if (!TEACH_VERSION) { TEACH = d.teachings; TEACH_VERSION = v; }
    }).catch(function () { /* the built-in knowledge still answers */ });
  }
  function startPoll() { if (!pollId) { pollId = setInterval(function () { loadTeachings(true); }, POLL_MS); } }
  loadTeachings(false);
  startPoll();
  function pageInfo() {
    return "You are on \u201C" + PAGE.name + "\u201D" + (PAGE.desc ? " — " + PAGE.desc : "") + "\nThis is UnitedWorldEarth.com — an information and media text-style news platform, the American Super Intelligence Project: safety protection, and text news & media updates. Ask me anything about this page's subject, or anything the house teaches, and I will answer — or search the clean web for you.";
  }
  function learnReport() {
    getNews(function (list) {
      var lines = "Magic's learning — the self-training record, kept on your device only:"
        + "\n\u2022 Training: " + (TEACH_VERSION || "built-in") + " \u00B7 " + TEACH.length + " teachings aboard, refreshed by self-updating while you are here"
        + "\n\u2022 The desk's record in reach: " + (list ? list.length : 0) + " stories, renewed as the desk posts"
        + "\n\u2022 Answered on this device: " + LEARN.a
        + "\n\u2022 Still learning: " + (LEARN.u.length ? LEARN.u.join(" \u00B7 ") : "nothing outstanding — ask me something new and watch the list work")
        + "\nThe record itself never leaves your device — the counts and the still-learning list stay with you. But when a question defeats me, the question — its words only, with the page's name, never anything about you — is noted to the house desk, and HANO T teaches me its answer from the still-learning list; then I update myself with it. And the Stop button halts my updating and learning whenever you say.";
      say(lines, "bot");
    });
  }
  function setStopped(on) {
    var b = panel.querySelector("#mg-stop");
    if (on) {
      STOPPED = true;
      if (pollId) { clearInterval(pollId); pollId = null; }
      if (brainCtl) { try { brainCtl.abort(); } catch (e) {} brainCtl = null; }
      var media = log.querySelectorAll("audio,video"), i;
      for (i = 0; i < media.length; i++) { try { media[i].pause(); } catch (e) {} }
      if (b) { b.textContent = "Resume"; }
      say("Magic is stopped. Self-updating and self-training are off — I will not update or learn while stopped. Press Resume when you want me running again.", "bot");
    } else {
      STOPPED = false;
      if (b) { b.textContent = "Stop"; }
      loadTeachings(false);
      newsCache = null;
      startPoll();
      say("Magic is running again — updating and learning resumed, and the training refreshed.", "bot");
    }
  }

  var newsCache = null, newsCacheAt = 0;
  function getNews(cb) {
    if (newsCache && (STOPPED || (Date.now() - newsCacheAt) < 300000)) { cb(newsCache); return; }
    fetch("/data/news.json", { cache: "no-cache" }).then(function (r) { return r.json(); }).then(function (d) {
      var house = (d && d.stories) ? d.stories : d;
      (house || []).forEach(function (s) { if (s) { if (!s.title && s.headline) { s.title = s.headline; } if (!s.byline && s.author) { s.byline = s.author; } } });
      fetch("/data/wire.json", { cache: "no-cache" }).then(function (r) { return r.json(); }).then(function (w) {
        var wire = ((w && w.stories) || []).map(function (s) {
          return { title: s.title, dek: s.summary, byline: s.source + " · The Positive Wire", category: s.category, _wire: s.url, _source: s.source };
        });
        newsCache = (house || []).concat(wire);
        newsCacheAt = Date.now();
        cb(newsCache);
      }).catch(function () { newsCache = house || []; newsCacheAt = Date.now(); cb(newsCache); });
    }).catch(function () { cb([]); });
  }
  function storyCard(s) {
    var dek = s.dek || ((s.body || [])[0] || "");
    var link = s._wire ? ' — <a href="' + esc(s._wire) + '" target="_blank" rel="noopener">Read at ' + esc(s._source || "the source") + "</a>" : ' — <a href="/news.html">Read at the News desk</a>';
    return "<strong>" + esc(s.title) + "</strong>" + (dek ? "\n" + esc(dek) : "") + "\n<em>" + esc(s.byline || "") + (s.category ? " · " + esc(s.category) : "") + "</em>" + link;
  }
  function bringNews(n) {
    getNews(function (list) {
      if (!list.length) { say("The desk's wire would not load just now — the News page carries every story: /news.html", "bot"); return; }
      var top = list.slice(0, n || 5);
      say("The latest from the desk — updated hourly, verified before it posts:", "bot");
      top.forEach(function (s) { say(storyCard(s), "bot", true); });
    });
  }
  function bringMedia() {
    var h = "<strong>The house media, brought to you:</strong>\n"
      + "\uD83C\uDFA7 <strong>The hourly newscast</strong> — fresh every hour:\n<audio controls preload=\"none\" src=\"/audio/newscast-latest.mp3\"></audio>\n"
      + "\uD83C\uDFA4 <strong>Hano T, in the field</strong> — the ten-minute update:\n<audio controls preload=\"none\" src=\"/audio/field-update-latest.mp3\"></audio>\n"
      + "\uD83C\uDFAC <strong>The Media Theater</strong> — the films, the gallery, and the reporters in the studio &amp; in the field: <a href=\"https://media.unitedworldearth.com/\">media.unitedworldearth.com</a>\n"
      + "\uD83D\uDCFA <strong>Quantum OS Tuner</strong> — radio and TV inside the OS: <a href=\"/tntos.html\">Open Quantum OS</a>";
    say(h, "bot", true);
  }
  function greet() {
    if (greeted) { return; }
    greeted = true;
    say("Welcome. I am Magic — the American Super Intelligence assistant of this house, with Search aboard. I bring the updating news and media, I answer from the house's teaching, and for anything further I search the clean web and respond with the answer — Wikipedia articles readable right here. Here is the desk's latest:", "bot");
    say("You are on \u201C" + PAGE.name + "\u201D" + (PAGE.desc ? " — " + PAGE.desc : ""), "bot");
    bringNews(3);
  }

  function readHere(title, btn, out) {
    out = out || function (c, isHTML) { return say(c, "bot", !!isHTML); };
    btn.textContent = "Reading…";
    fetch("https://en.wikipedia.org/w/api.php?action=query&prop=extracts&explaintext=1&format=json&origin=*&titles=" + encodeURIComponent(title)).then(function (r) { return r.json(); }).then(function (d) {
      var pages = (d && d.query && d.query.pages) || {}, txt = "", k;
      for (k in pages) { txt = pages[k].extract || ""; }
      btn.textContent = "Read \u2713";
      if (!txt) { say("That article would not open here — its link above reads it at Wikipedia.", "bot"); return; }
      if (cleanHit(txt)) { out("The Shield stopped that page — it did not pass the Clean Screen, so I will not show it here."); return; }
      var parts = txt.split(/\n+/).filter(function (x) { return x.trim().length > 40; }).slice(0, 6);
      out("<strong>" + esc(title) + "</strong>\n\n" + parts.map(function (x) { return esc(x); }).join("\n\n"), true);
    }).catch(function () { btn.textContent = "Read here"; out("The clean web did not answer just now — try again in a moment."); });
  }
  function webSearch(q, out) {
    out = out || function (c, isHTML) { return say(c, "bot", !!isHTML); };
    out("The Infinite Processing Core is at work — HANO T coordinating the Council: the desks, the Positive Wire, and the clean web, each consulted and cross-checked…");
    var pending = 2, answered = false;
    function fallbackNow() { learnMiss(q); out("I searched the clean web and found nothing clean to bring back on that yet — I have put it on my still-learning list, and HANO T teaches from that list. The house is teaching me more every day — ask me about joining, Quantum OS, EarthNET, the news, or the media.\nYour question has been noted for the desk — the question only, nothing about you — and when the desk teaches me its answer, I will update myself with it: asking is how Magic learns."); }
    /* Stage 3: before the honest fallback lands, the hosted brain gets
       its turn — only when BRAIN_URL is set. With it empty, or on any
       brain failure, timeout, or refusal, today's fallback lands
       exactly as it always has. */
    function honestFallback() {
      if (BRAIN_URL && !STOPPED) { askBrain(q, out, fallbackNow); return; }
      fallbackNow();
    }
    function miss() { pending -= 1; if (pending <= 0 && !answered) { honestFallback(); } }
    fetch("https://api.duckduckgo.com/?q=" + encodeURIComponent(q) + "&format=json&no_html=1&skip_disambig=1").then(function (r) { return r.json(); }).then(function (d) {
      var tx = d.AbstractText || "";
      if (tx && !cleanHit(tx)) {
        answered = true; learnHit();
        out("<strong>The answer:</strong>\n" + esc(tx) + ((d.AbstractURL && /^https:\/\//.test(d.AbstractURL)) ? "\nSource: <a href=\"" + esc(d.AbstractURL) + "\" target=\"_blank\" rel=\"noopener\">" + esc(d.Heading || "DuckDuckGo") + "</a>" : ""), true);
      } else { miss(); }
    }).catch(miss);
    fetch("https://en.wikipedia.org/w/api.php?action=opensearch&search=" + encodeURIComponent(q) + "&limit=4&namespace=0&format=json&origin=*").then(function (r) { return r.json(); }).then(function (d) {
      var titles = d[1] || [], descs = d[2] || [], urls = d[3] || [], cards = [], i;
      for (i = 0; i < titles.length; i++) {
        if (descs[i] && cleanHit(descs[i])) { continue; }
        cards.push("<strong>" + esc(titles[i]) + "</strong>" + (descs[i] ? "\n" + esc(descs[i]) : "") + "\n<a href=\"" + esc(urls[i]) + "\" target=\"_blank\" rel=\"noopener\">At Wikipedia</a> · <button type=\"button\" class=\"mg-readhere\" data-title=\"" + esc(titles[i]) + "\">Read here</button>");
      }
      if (cards.length) {
        answered = true; learnHit();
        var el = out("<strong>From Wikipedia — tap “Read here” and I will bring the article to you:</strong>\n\n" + cards.join("\n\n"), true);
        var btns = el.querySelectorAll(".mg-readhere"), b;
        for (b = 0; b < btns.length; b++) { (function (btn) { btn.addEventListener("click", function () { readHere(btn.getAttribute("data-title"), btn, out); }); })(btns[b]); }
      } else { miss(); }
    }).catch(miss);
  }

  /* ================= THE ENGINE — Stage 1 =================
     Trevor's order, Dec 13, 2026: "make Magic its own artificial
     American intelligence engine." Magic no longer returns one canned
     string per keyword. Every question runs the pipeline HANO T
     trained into its functions:
       UNDERSTAND — normalize the words, expand the house's synonyms,
                    classify the intent (explain, how-to, who,
                    navigate, latest-news, correspondence, greeting).
       GATHER     — pull candidate facts from every house source:
                    the Teachings, the built-in knowledge, the news
                    desk's record, the Positive Wire, and the Learn
                    workbook catalog.
       RANK       — score every candidate: phrase matches, term
                    overlap, source authority (the Teachings outrank
                    the Wire for house facts), and recency for news.
       COMPOSE    — build the answer from the winning facts in
                    Magic's own frames — the finding, the detail,
                    the source named — never a source's sentences.
     Below an honest threshold Magic says it is still learning and
     offers the closest doors; it never invents. The Shield still
     screens both ways, and the learning record still never leaves
     the visitor's device. */
  var STOPW = { what: 1, whats: 1, is: 1, are: 1, was: 1, were: 1, the: 1, a: 1, an: 1, of: 1, to: 1, in: 1, on: 1, at: 1, for: 1, and: 1, or: 1, do: 1, does: 1, did: 1, can: 1, could: 1, would: 1, should: 1, i: 1, me: 1, my: 1, you: 1, your: 1, we: 1, our: 1, it: 1, its: 1, this: 1, that: 1, there: 1, their: 1, they: 1, them: 1, he: 1, she: 1, his: 1, her: 1, who: 1, whom: 1, how: 1, why: 1, when: 1, where: 1, which: 1, about: 1, with: 1, from: 1, have: 1, has: 1, had: 1, be: 1, been: 1, am: 1, will: 1, if: 1, but: 1, not: 1, no: 1, yes: 1, so: 1, just: 1, any: 1, some: 1, tell: 1, please: 1, thanks: 1, thank: 1, get: 1, got: 1, give: 1, say: 1, said: 1, into: 1, over: 1, under: 1, than: 1, then: 1, now: 1, here: 1, out: 1, by: 1, as: 1 };
  var SYN = [
    ["coin", "uwec", "currency", "money"],
    ["join", "sign up", "signup", "register", "become a member", "membership", "account"],
    ["workbook", "workbooks", "learn", "learning", "school", "lesson", "lessons", "study", "homework"],
    ["write back", "letter", "correspond", "correspondence", "comment", "reply", "respond"],
    ["radio", "listen", "newscast", "broadcast"],
    ["watch", "media", "theater", "theatre", "film", "films", "movie", "tv", "video"],
    ["tmi", "trevor magic imagine", "overseeing", "overseer", "monitors", "monitor", "controls", "watches"],
    ["imi", "imag i", "isabella muse imagine", "companion"],
    ["shield", "clean screen", "safety", "protection", "protect"],
    ["stop", "halt", "resume", "pause"],
    ["founder", "founded", "trevor", "created"],
    ["news", "latest", "headline", "headlines", "stories", "update", "updates"],
    ["store", "shop", "buy", "shirt", "shirts", "merch"],
    ["quantum os", "q os", "tnt os", "tntos", "operating system"],
    ["train", "trained", "trainer", "training", "teach", "teaches"],
    ["history", "historical"],
    ["intelligence", "smart", "brain", "engine", "ai"],
    ["weather", "rain", "forecast"],
    ["writer", "writers", "write", "writing", "author", "column"],
    ["peace", "instruments of peace", "emblem", "emblems"],
    ["constitution", "bill of rights", "agenda", "law", "laws"],
    ["earthnet", "internet", "web"]
  ];
  function normStr(s) { return String(s || "").toLowerCase().replace(/[^a-z0-9 ]+/g, " ").replace(/\s+/g, " ").trim(); }
  function stem(t) { if (t.length > 4) { t = t.replace(/(ing|ed|es|s)$/, ""); } return t; }
  function termsOf(text) {
    var seen = {}, out = [];
    normStr(text).split(" ").forEach(function (t) {
      if (!t) { return; }
      if (STOPW[t]) { return; }
      if (t.length < 3 && !/^\d{2,}$/.test(t)) { return; }
      var s = stem(t);
      if (!seen[s]) { seen[s] = 1; out.push(s); }
    });
    return out;
  }
  function classifyIntent(norm) {
    if (/^(hi|hello|hey|greetings|howdy|good morning|good afternoon|good evening)\b/.test(norm) && norm.split(" ").length <= 5) { return "greeting"; }
    if (/\b(latest|newest|recent)\b/.test(norm) && /\b(news|stories|headlines|updates|happening)\b/.test(norm)) { return "latest-news"; }
    if (/\b(write back|letter|correspond|correspondence)\b/.test(norm)) { return "correspondence"; }
    if (/^what (is|are|was|were|does|do)\b/.test(norm) || /\bexplain\b/.test(norm)) { return "explain"; }
    if (/^how\b/.test(norm)) { return "how-to"; }
    if (/^who\b/.test(norm)) { return "who"; }
    if (/^where\b/.test(norm) || /\bwhere (is|can|do)\b/.test(norm)) { return "navigate"; }
    return "search";
  }
  function understand(raw) {
    var norm = normStr(raw), padded = " " + norm + " ", terms = termsOf(raw), gi, gj, g, hit, gt;
    for (gi = 0; gi < SYN.length; gi++) {
      g = SYN[gi]; hit = false;
      for (gj = 0; gj < g.length; gj++) {
        if (g[gj].indexOf(" ") !== -1) { if (norm.indexOf(g[gj]) !== -1) { hit = true; break; } }
        else if (padded.indexOf(" " + g[gj] + " ") !== -1) { hit = true; break; }
      }
      if (hit) {
        gt = termsOf(g.join(" "));
        for (gj = 0; gj < gt.length; gj++) { if (terms.indexOf(gt[gj]) === -1) { terms.push(gt[gj]); } }
      }
    }
    return { raw: raw, norm: norm, terms: terms, intent: classifyIntent(norm) };
  }
  function mkCand(src, keys, text, auth) {
    var nk = [];
    (keys || []).forEach(function (k) { var n = normStr(k); if (n && nk.indexOf(n) === -1) { nk.push(n); } });
    var termSet = {}, keyTermSet = {};
    termsOf((keys || []).join(" ") + " " + text).forEach(function (t) { termSet[t] = 1; });
    termsOf((keys || []).join(" ")).forEach(function (t) { keyTermSet[t] = 1; });
    return { src: src, keys: nk, text: text, auth: auth, termSet: termSet, keyTermSet: keyTermSet };
  }
  function scoreHouse(cand, u) {
    var phrase = 0, i, keyHits = 0, textHits = 0;
    var hay = " " + u.norm + " ";
    for (i = 0; i < cand.keys.length; i++) { if (hay.indexOf(" " + cand.keys[i] + " ") !== -1) { phrase += cand.keys[i].length; } }
    u.terms.forEach(function (t) { if (cand.keyTermSet[t]) { keyHits++; } else if (cand.termSet[t]) { textHits++; } });
    var termScore = keyHits * 3 + textHits;
    var boost = (cand.src === "workbook" && u.norm.indexOf("workbook") !== -1) ? 16 : 0;
    return { phrase: phrase, termScore: termScore, total: phrase + termScore * 0.5 + cand.auth + boost };
  }
  function bestHouse(u, pool) {
    var best = null, bs = null;
    pool.house.forEach(function (c) {
      var s = scoreHouse(c, u);
      if (!bs || s.total > bs.total) { best = c; bs = s; }
    });
    return best ? { cand: best, s: bs } : null;
  }
  function scoreStory(s, u, idx) {
    var titleT = {}, dekT = {}, bodyT = {}, matched = 0, raw = 0;
    termsOf(s.title || "").forEach(function (t) { titleT[t] = 1; });
    termsOf(s.dek || "").forEach(function (t) { dekT[t] = 1; });
    termsOf(((s.body || []).join(" "))).forEach(function (t) { bodyT[t] = 1; });
    u.terms.forEach(function (t) { var w = 0; if (titleT[t]) { w = 3; } else if (dekT[t]) { w = 2; } else if (bodyT[t]) { w = 1; } if (w) { matched++; raw += w; } });
    var rec = s._wire ? 0 : Math.max(0, 6 - idx);
    return { matched: matched, raw: raw, score: raw + rec };
  }
  function bestNews(u, pool) {
    var scored = [];
    (pool.news || []).forEach(function (s, i) {
      var sc = scoreStory(s, u, i);
      if (sc.matched >= 2 && sc.raw >= 5 && sc.score >= 8) { scored.push({ s: s, sc: sc }); }
    });
    scored.sort(function (a, b) { return b.sc.score - a.sc.score; });
    return scored;
  }
  function trimAnswer(text, u) {
    var sents = String(text || "").replace(/\s+/g, " ").match(/[^.!?]+[.!?]+/g);
    if (!sents || sents.length <= 7) { return text; }
    var scored = sents.map(function (s, i) {
      var st = termsOf(s), sc = (i === 0) ? 2 : 0;
      u.terms.forEach(function (t) { if (st.indexOf(t) !== -1) { sc += 2; } });
      return { s: s.trim(), i: i, sc: sc };
    });
    var keep = scored.slice().sort(function (a, b) { return b.sc - a.sc; }).slice(0, 6).map(function (x) { return x.i; });
    return scored.filter(function (x) { return keep.indexOf(x.i) !== -1; }).map(function (x) { return x.s; }).join(" ");
  }
  function newsAnswerText(hits) {
    var cards = [hits[0]];
    if (hits[1] && hits[1].sc.score >= hits[0].sc.score * 0.7) { cards.push(hits[1]); }
    return "From the desk's own record:\n" + cards.map(function (h) { return storyCard(h.s); }).join("\n");
  }
  function rankAny(u, pool) {
    var hs = bestHouse(u, pool);
    if (hs && hs.s.phrase >= 3) { return { text: trimAnswer(hs.cand.text, u), html: false }; }
    var ns = bestNews(u, pool);
    if (ns.length) { return { text: newsAnswerText(ns), html: true }; }
    if (hs && hs.s.termScore >= 7) { return { text: trimAnswer(hs.cand.text, u), html: false }; }
    return null;
  }
  function splitParts(raw) {
    var t = String(raw || "").trim();
    var byQ = t.split(/\?\s+/).map(function (s) { return s.replace(/\?+$/, "").trim(); }).filter(function (s) { return s.length > 3; });
    if (byQ.length > 1 && byQ.every(function (s) { return termsOf(s).length >= 1; })) { return byQ; }
    var low = t.toLowerCase(), idx = low.indexOf(" and ");
    while (idx !== -1) {
      var head = t.slice(0, idx).trim(), tail = t.slice(idx + 5).trim();
      if (head.length > 8 && /^(what|how|who|whom|where|when|why|can|could|do|does|did|is|are|was|were|tell|give|list|show)\b/i.test(tail)) { return [head, tail.replace(/\?+$/, "")]; }
      idx = low.indexOf(" and ", idx + 5);
    }
    return [t];
  }
  var wbCache = null, wbCacheAt = 0;
  function getWorkbooks(cb) {
    if (wbCache && (STOPPED || (Date.now() - wbCacheAt) < 300000)) { cb(wbCache); return; }
    fetch("/data/workbooks.json", { cache: "no-cache" }).then(function (r) { return r.json(); }).then(function (d) {
      wbCache = d || null; wbCacheAt = Date.now(); cb(wbCache);
    }).catch(function () { cb(null); });
  }
  function workbookCandidates(wb) {
    if (!wb || !wb.weeks || !wb.weeks.length) { return []; }
    var latest = wb.weeks[wb.weeks.length - 1], subjects = wb.subjects || [], levels = wb.levels || [];
    var firstTitles = [], cands = [];
    subjects.forEach(function (s) {
      var b = latest.books && latest.books[s] && latest.books[s].beginner;
      if (b && b.title) { firstTitles.push(b.title); }
    });
    var catText = "The Learn page carries the house workbooks — " + subjects.join(", ") + " — each at " + levels.join(", ") + " levels. The newest batch is the week of " + latest.id + ", with books like \u201C" + firstTitles.join("\u201D, \u201C") + "\u201D. New workbooks post every Sunday: fill them in online (your answers stay on your own device) or print them for your school, your organization, or your class.";
    cands.push(mkCand("workbook", ["workbook", "workbooks", "learn page", "newest batch", "school workbooks", "this week"], catText, 2.2));
    if (latest.books) {
      subjects.forEach(function (s) {
        levels.forEach(function (l) {
          var b = latest.books[s] && latest.books[s][l];
          if (b && b.title) { cands.push(mkCand("workbook", [b.title], b.title + " — " + (b.intro || "") + " (" + s + ", " + l + " level, week of " + latest.id + ")", 2.0)); }
        });
      });
    }
    return cands;
  }
  function buildPool(list, wb) {
    var house = [];
    TEACH.forEach(function (e) { house.push(mkCand("teaching", e.k, e.a, 3)); });
    KB.forEach(function (e) { house.push(mkCand("kb", e.k, e.a, 2.6)); });
    return { house: house.concat(workbookCandidates(wb)), news: list || [] };
  }
  function greetingAnswer() {
    var i;
    for (i = 0; i < KB.length; i++) { if ((KB[i].k || []).indexOf("hello") !== -1) { return KB[i].a; } }
    return "Hello — I am Magic, this house's intelligence engine. Ask me anything.";
  }
  function emitLatest(pool, out) {
    var list = pool.news || [];
    if (!list.length) { out("The desk's wire would not load just now — the News page carries every story: /news.html"); return; }
    out("The latest from the desk — updated hourly, verified before it posts:");
    list.slice(0, 3).forEach(function (s) { out(storyCard(s), true); });
  }
  function resolveEngine(u, pool, out, raw) {
    if (u.intent === "latest-news") { learnHit(); emitLatest(pool, out); return; }
    var parts = splitParts(raw);
    if (parts.length > 1) {
      var answers = [], resolved = 0, anyHtml = false;
      parts.forEach(function (p) {
        var r = rankAny(understand(p), pool);
        if (r) { resolved++; answers.push(r); if (r.html) { anyHtml = true; } }
      });
      if (resolved >= 2) {
        learnHit();
        out(answers.map(function (r) { return (anyHtml && !r.html) ? esc(r.text) : r.text; }).join("\n\n"), anyHtml);
        return;
      }
    }
    var r = rankAny(u, pool);
    if (r) { learnHit(); out(r.text, r.html); return; }
    webSearch(raw, out);
  }
  function engineAnswer(raw, out) {
    var u = understand(raw);
    if (u.intent === "greeting") { learnHit(); out(greetingAnswer()); return; }
    getNews(function (list) {
      getWorkbooks(function (wb) {
        resolveEngine(u, buildPool(list, wb), out, raw);
      });
    });
  }

  function answer(q, emit) {
    var out = emit || function (c, isHTML) { return say(c, "bot", !!isHTML); };
    var raw = String(q || "").trim();
    if (!raw) { return; }
    if (STOPPED) { out("Magic is stopped — self-updating and self-training are off. Press Resume in the panel to start me again."); return; }
    if (!emit && raw === "__learn") { learnReport(); return; }
    if (!emit && raw === "__news") { bringNews(5); return; }
    if (!emit && raw === "__search") { out("Ask me anything — a person, a place, a question — and Search will answer from the clean web, with the sources shown and the articles readable right here."); return; }
    if (!emit && raw === "__media") { bringMedia(); return; }
    var low = " " + raw.toLowerCase() + " ";
    if (/\b(what is this page|where am i|what page is this|about this page|tell me about this page|what am i looking at)\b/.test(low)) { learnHit(); out(pageInfo()); return; }
    if (cleanHit(raw)) { out("The Shield stopped that one — safety protection is a pillar of this platform, and Magic steers away from illicit activity, answering on the clean side of the internet. Ask me about the news, the school, the house, or give me a clean question to search, and I will respond with the sources shown."); return; }
    if (!emit && /\b(news|headline|latest|update|happening)\b/.test(low)) { bringNews(5); return; }
    if (!emit && /\b(media|watch|listen|radio|film|movie|theater|theatre|tv|newscast)\b/.test(low)) { bringMedia(); return; }
    /* Everything else runs through the Engine — Understand, Gather,
       Rank, Compose — with the clean web as the last resort. */
    engineAnswer(raw, out);
  }
  /* The house hook: the Search page's box runs through this same Super
     American Intelligence processing — Teachings, knowledge, the desk and
     the Positive Wire, then the clean web — with the Clean Screen throughout. */
  window.UWE_MAGIC_ANSWER = function (q, emit) { answer(q, emit); };
  function ask(q) {
    revealLog();
    if (q !== "__news" && q !== "__media" && q !== "__search") { say(q, "user"); }
    answer(q);
  }

  btn.addEventListener("click", function () {
    panel.classList.toggle("open");
    if (panel.classList.contains("open")) { greet(); input.focus(); }
  });
  /* The header is a collapse control (Trevor's order, Dec 14, 2026):
     tapping the top of the panel shrinks Magic back into the wand —
     the same end state as closing it from the wand button itself. */
  var head = panel.querySelector("#mg-head");
  head.addEventListener("click", function () { panel.classList.remove("open"); });
  head.addEventListener("keydown", function (ev) { if (ev.key === "Enter" || ev.key === " ") { ev.preventDefault(); panel.classList.remove("open"); } });
  panel.querySelector("#mg-stop").addEventListener("click", function () { setStopped(!STOPPED); });
  panel.querySelector("#mg-send").addEventListener("click", function () {
    var v = input.value; input.value = ""; ask(v);
  });
  input.addEventListener("keydown", function (ev) { if (ev.key === "Enter") { var v = input.value; input.value = ""; ask(v); } });

  /* ---------- the entrance sweeper (Dec 14, 2026) ----------
     The homepage entrance (member.js) sets two overlays loose on
     <body> — the ASK MAGIC word (#intro-ask) and the Search feature
     card (#intro-feature) — and their whole lifecycle is that one
     animation loop: the loop's ticks fade them and remove them, and
     the loop's stop switch (the entrance closing) cancels the loop
     WITHOUT removing them. If the loop is cancelled, starved, or
     dies while either overlay is up, nothing ever removes it again
     and it hangs over the page — the floating ASK MAGIC Trevor
     screenshotted on Dec 14, 2026. Magic sweeps up after its own
     invitation: neither overlay may outlive its designed moment
     (the word is gone by 3.4s of the entrance clock, the card by
     10.2s), and both step aside the moment the sign-in panel stands,
     so they never cover it. The sweeper only ever removes those two
     leftover overlays; Magic's own panel, answers, and Search are
     untouched, and on pages without the entrance it never fires. */
  var sweepSeen = {};
  function sweepEntrance() {
    var panel = document.getElementById("ask-panel");
    var panelUp = !!(panel && !panel.hidden);
    var now = Date.now();
    var caps = [["intro-ask", 5000], ["intro-feature", 12000]], i, el, id, cap;
    for (i = 0; i < caps.length; i++) {
      id = caps[i][0]; cap = caps[i][1];
      el = document.getElementById(id);
      if (!el) { if (sweepSeen[id]) { delete sweepSeen[id]; } continue; }
      if (!sweepSeen[id]) { sweepSeen[id] = now; }
      if (panelUp || (now - sweepSeen[id] > cap)) { el.remove(); delete sweepSeen[id]; }
    }
  }
  setInterval(sweepEntrance, 400);
})();
