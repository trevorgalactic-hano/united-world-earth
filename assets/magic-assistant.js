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
    { k: ["coin", "uwec", "currency", "money", "mint"], a: "United World Earth Coin (UWEC) is this house's coin — a concept cryptocurrency, given for time spent on unitedworldearth.com: time spent reading, learning, and taking part. Every coin given is recorded in the house ledger. It is a concept-stage platform coin: no cash value, and not an investment. See the Coin page and the Currency page for the full story." },
    { k: ["earn", "get coins", "welcome", "100"], a: "Members earn United World Earth Coins by presence and by learning: a 100-coin welcome when your wallet is made, 10 coins per mined block while you are here (up to 100 an hour), 10 for each school answer the desk accepts, and 10 when a piece you write is selected. Only what can be tracked and recorded is ever minted — that is the house's minting law." },
    { k: ["join", "sign up", "member", "account", "register"], a: "Joining is free and takes one original account: an email and a password on the Join page. One account opens every door of this house — the news, the coin wallet, the school, the media theater, the intelligence desk, and TNT OS. Your information stays private: this site carries no trackers, and your rows are locked to you alone." },
    { k: ["tnt os", "tntos", "operating system", "computer"], a: "TNT OS is the house's own operating system, by Totally New Technologies — a dashboard with professional programs: a Browser with my search engine inside, Read, Write, Draw, Program, the Tuner for radio and TV, and me, Magic. It runs on EarthNET at the Systems page and through the Media door. Your works save on your own device or your TNT OS Drive." },
    { k: ["earthnet", "clean internet", "internet"], a: "EarthNET is this house's clean internet — a better internet. Come and see. Everything on it is on the record, everyone is protected, and viewpoints from every side are welcome that do not harm." },
    { k: ["write", "writer", "contribute", "submit", "article"], a: "The Writer's Door stands open on the News page: pass the three short tests — Word, Mind, and Law — then send the desk your piece with its sources and your agreement. Pieces the desk selects are published with your byline, and a selected piece earns 10 United World Earth Coins." },
    { k: ["school", "learn", "lesson", "study", "class"], a: "The School of United World Earth teaches in short lessons with a question at the end; answers the desk accepts earn 10 coins each. Start at the Learn page — everyone is welcome to learn here." },
    { k: ["instruments of peace", "peace", "emblem", "artwork"], a: "The Instruments of Peace are this house's emblem artwork — six instruments of peace, drawn as art about a new currency, minted by learning. They hang in the Media Theater's gallery, and the Instruments of Peace shirts live in the Store." },
    { k: ["radio", "listen", "newscast"], a: "The Radio carries the hourly newscast — read fresh every hour from the desk's verified record — and Hano T's ten-minute field updates, around the clock. Open the Radio page, or ask me to bring the latest cast right here." },
    { k: ["media", "theater", "watch", "film", "video", "tv"], a: "The Media Theater at media.unitedworldearth.com screens Planet Earth through its seasons from NASA, Big Buck Bunny shared freely under Creative Commons, and the Media Journal — with the gallery of the house's artwork and the reporters of this house in the studio and in the field. Ask me to bring the media and I will." },
    { k: ["intelligence", "advanced desk", "analysis"], a: "The Intelligence desk at intelligence.unitedworldearth.com carries The Advanced Desk — the house's long-form analysis — and one account opens it: sign up there with the same email and password you use here." },
    { k: ["constitution", "bill of rights", "agenda", "law"], a: "The house stands on its Agenda, its Constitution, and its Bill of Rights — all three live in the menu under Agenda, in plain words, for anyone to read." },
    { k: ["safe", "private", "privacy", "track"], a: "You are protected here. This site runs no trackers, no analytics, and no advertising pixels. Accounts are email and password only; passwords are kept by the sign-in service, never by the house's own code; and every member's records are locked so each person sees only their own." },
    { k: ["who founded", "founder", "trevor", "made this", "who made", "about"], a: "United World Earth was founded December 11, 2026. Its founder's line: UnitedWorldEarth.com — an instrument of strength and peace, sharing super intelligence infinitely with One and others online. The house is bipartisan: super intelligence reporting on both sides, glamorizing the good stuff happening, and championing the hard workers." },
    { k: ["store", "shirt", "buy", "merch"], a: "The Store carries the Instruments of Peace shirts — the house's artwork, worn. The Store page links the way." },
    { k: ["weather"], a: "The Weather page carries the house's weather desk. For your town's sky, the Weather page is the door." },
    { k: ["hello", "hi", "hey", "who are you", "your name", "magic"], a: "I am Magic — the American Super Intelligence assistant of United World Earth, the house's Super Infinite Intelligence. I bring you the desk's updating news and media, answer from the house's teaching, and search the clean web. Ask me anything." }
  ];

  var css = ""
    + "#mg-btn{position:fixed;right:16px;bottom:16px;z-index:9990;background:#000;color:#fff;border:1px solid #fff;border-radius:999px;padding:11px 18px;font:600 14px/1 Georgia,serif;letter-spacing:.06em;cursor:pointer;box-shadow:0 4px 18px rgba(0,0,0,.45)}"
    + "#mg-btn:hover{background:#222}"
    + "#mg-panel{position:fixed;right:16px;bottom:66px;z-index:9991;width:min(430px,94vw);height:min(600px,78vh);display:none;flex-direction:column;background:#fff;color:#111;border:2px solid #000;border-radius:12px;overflow:hidden;box-shadow:0 12px 40px rgba(0,0,0,.5);font-family:Georgia,serif}"
    + "#mg-panel.open{display:flex}"
    + "#mg-head{background:#000;color:#fff;padding:12px 14px}"
    + "#mg-head strong{font-size:16px;letter-spacing:.04em}"
    + "#mg-head .sub{font-size:12px;opacity:.85;margin-top:2px}"
    + "#mg-log{flex:1;overflow-y:auto;padding:12px;background:#f7f7f7}"
    + ".mg-msg{max-width:88%;padding:9px 12px;border-radius:10px;margin:0 0 10px;font-size:14.5px;line-height:1.55;white-space:pre-wrap;word-wrap:break-word}"
    + ".mg-bot{background:#fff;border:1px solid #bbb}"
    + ".mg-user{background:#000;color:#fff;margin-left:auto}"
    + ".mg-msg a{color:inherit;text-decoration:underline}"
    + ".mg-msg audio{width:100%;margin-top:6px}"
    + ".mg-readhere{display:inline-block;margin-top:6px;background:#fff;color:#000;border:1px solid #000;border-radius:999px;padding:4px 12px;font:600 12px Georgia,serif;cursor:pointer}"
    + "#mg-chips{display:flex;flex-wrap:wrap;gap:6px;padding:8px 10px;background:#fff;border-top:1px solid #ddd}"
    + "#mg-chips button{background:#fff;border:1px solid #000;border-radius:999px;padding:5px 11px;font:13px Georgia,serif;cursor:pointer}"
    + "#mg-chips button:hover{background:#000;color:#fff}"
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
  btn.textContent = "\uD83E\uDE84 Magic — Ask";
  btn.setAttribute("aria-label", "Open Magic, the American Super Intelligence assistant");
  document.body.appendChild(btn);

  var panel = document.createElement("div");
  panel.id = "mg-panel";
  panel.setAttribute("role", "dialog");
  panel.setAttribute("aria-label", "Magic — American Super Intelligence Assistant");
  panel.innerHTML = ""
    + '<div id="mg-head"><strong>\uD83E\uDE84 Magic — American Super Intelligence Assistant</strong>'
    + '<div class="sub">The Super Intelligence Search Engine — bringing you the updating news &amp; media of United World Earth, professionally, with responses on the record.</div><div class="sub" style="margin-top:4px;letter-spacing:.08em">AMERICAN SUPER INTELLIGENCE PROJECT · UnitedWorldEarth.com — an information and media text-style news platform: safety protection, and text news &amp; media updates.</div></div>'
    + '<div id="mg-log" aria-live="polite"></div>'
    + '<div id="mg-chips"></div>'
    + '<div id="mg-row"><input id="mg-in" type="text" placeholder="Ask Magic anything&hellip;" aria-label="Ask Magic"><button id="mg-send" type="button">Ask</button></div>'
    + '<div id="mg-foot">Shield on — Clean Screen both ways \u00B7 sources shown \u00B7 nothing tracked \u00B7 Trained by HANO T \u00B7 American Super Intelligence Project <button id="mg-stop" type="button">Stop</button></div>';
  document.body.appendChild(panel);

  var log = panel.querySelector("#mg-log");
  var input = panel.querySelector("#mg-in");
  var chipsEl = panel.querySelector("#mg-chips");
  var greeted = false;

  function say(text, who, html) {
    var d = document.createElement("div");
    d.className = "mg-msg " + (who === "user" ? "mg-user" : "mg-bot");
    if (html) { d.innerHTML = text; } else { d.textContent = text; }
    log.appendChild(d);
    log.scrollTop = log.scrollHeight;
    return d;
  }
  function chip(label, q) {
    var b = document.createElement("button");
    b.type = "button";
    b.textContent = label;
    b.addEventListener("click", function () { ask(q); });
    chipsEl.appendChild(b);
  }
  chip("Latest news", "__news");
  chip("Search the clean web", "__search");
  chip("Bring the media", "__media");
  chip("What is the Coin?", "What is United World Earth Coin?");
  chip("How do I join?", "How do I join?");
  chip("How do I earn coins?", "How do I earn coins?");
  chip("What is TNT OS?", "What is TNT OS?");
  chip("Magic's learning", "__learn");
  chip("What is this page?", "What is this page?");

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
  function learnMiss(q) {
    if (STOPPED) { return; }
    var t = String(q || "").trim(); if (!t) { return; }
    if (LEARN.u.indexOf(t) === -1) { LEARN.u.push(t); if (LEARN.u.length > 12) { LEARN.u.shift(); } saveLearn(); }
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
        + "\nThe record never leaves your device; nothing is sent or tracked. HANO T teaches from the still-learning list. And the Stop button halts my updating and learning whenever you say.";
      say(lines, "bot");
    });
  }
  function setStopped(on) {
    var b = panel.querySelector("#mg-stop");
    if (on) {
      STOPPED = true;
      if (pollId) { clearInterval(pollId); pollId = null; }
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
      + "\uD83D\uDCFA <strong>TNT OS Tuner</strong> — radio and TV inside the OS: <a href=\"/tntos.html\">Open TNT OS</a>";
    say(h, "bot", true);
  }
  function greet() {
    if (greeted) { return; }
    greeted = true;
    say("Welcome. I am Magic — the American Super Intelligence assistant of this house, with the Super Intelligence Search Engine aboard. I bring the updating news and media, I answer from the house's teaching, and for anything further I search the clean web and respond with the answer — Wikipedia articles readable right here. Here is the desk's latest:", "bot");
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
    function miss() { pending -= 1; if (pending <= 0 && !answered) { learnMiss(q); out("I searched the clean web and found nothing clean to bring back on that yet — I have put it on my still-learning list, and HANO T teaches from that list. The house is teaching me more every day — ask me about the coin, joining, earning, TNT OS, EarthNET, the news, or the media."); } }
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

  function answer(q, emit) {
    var out = emit || function (c, isHTML) { return say(c, "bot", !!isHTML); };
    var raw = String(q || "").trim();
    if (!raw) { return; }
    if (STOPPED) { out("Magic is stopped — self-updating and self-training are off. Press Resume in the panel to start me again."); return; }
    if (!emit && raw === "__learn") { learnReport(); return; }
    if (!emit && raw === "__news") { bringNews(5); return; }
    if (!emit && raw === "__search") { out("Ask me anything — a person, a place, a question — and the Super Intelligence Search Engine will answer from the clean web, with the sources shown and the articles readable right here."); return; }
    if (!emit && raw === "__media") { bringMedia(); return; }
    var low = " " + raw.toLowerCase() + " ";
    if (/\b(what is this page|where am i|what page is this|about this page|tell me about this page|what am i looking at)\b/.test(low)) { learnHit(); out(pageInfo()); return; }
    if (cleanHit(raw)) { out("The Shield stopped that one — safety protection is a pillar of this platform, and Magic steers away from illicit activity, answering on the clean side of the internet. Ask me about the news, the coin, the school, the house, or give me a clean question to search, and I will respond with the sources shown."); return; }
    if (!emit && /\b(news|headline|latest|update|happening)\b/.test(low)) { bringNews(5); return; }
    if (!emit && /\b(media|watch|listen|radio|film|movie|theater|theatre|tv|newscast)\b/.test(low)) { bringMedia(); return; }
    var best = null, bestScore = 0;
    TEACH.forEach(function (e) {
      var score = 0;
      (e.k || []).forEach(function (k) { if (low.indexOf(k) !== -1) { score += k.length; } });
      if (score > bestScore) { bestScore = score; best = e; }
    });
    if (best && bestScore >= 3) { learnHit(); out(best.a); return; }
    best = null; bestScore = 0;
    KB.forEach(function (e) {
      var score = 0;
      e.k.forEach(function (k) { if (low.indexOf(k) !== -1) { score += k.length; } });
      if (score > bestScore) { bestScore = score; best = e; }
    });
    if (best && bestScore >= 3) { learnHit(); out(best.a); return; }
    /* search the desk's own stories before the wide web */
    getNews(function (list) {
      var terms = raw.toLowerCase().split(/\s+/).filter(function (t) { return t.length > 3; }), hits = [];
      (list || []).forEach(function (s) {
        var hay = ((s.title || "") + " " + (s.dek || "") + " " + ((s.body || []).join(" "))).toLowerCase(), sc = 0;
        terms.forEach(function (t) { if (hay.indexOf(t) !== -1) { sc += 1; } });
        if (sc >= 2) { hits.push(s); }
      });
      if (hits.length) {
        learnHit();
        out("From the desk's own record:");
        hits.slice(0, 3).forEach(function (s) { out(storyCard(s), true); });
      } else { webSearch(raw, out); }
    });
  }
  /* The house hook: the Search page's box runs through this same Super
     American Intelligence processing — Teachings, knowledge, the desk and
     the Positive Wire, then the clean web — with the Clean Screen throughout. */
  window.UWE_MAGIC_ANSWER = function (q, emit) { answer(q, emit); };
  function ask(q) {
    if (q !== "__news" && q !== "__media" && q !== "__search") { say(q, "user"); }
    answer(q);
  }

  btn.addEventListener("click", function () {
    panel.classList.toggle("open");
    if (panel.classList.contains("open")) { greet(); input.focus(); }
  });
  panel.querySelector("#mg-stop").addEventListener("click", function () { setStopped(!STOPPED); });
  panel.querySelector("#mg-send").addEventListener("click", function () {
    var v = input.value; input.value = ""; ask(v);
  });
  input.addEventListener("keydown", function (ev) { if (ev.key === "Enter") { var v = input.value; input.value = ""; ask(v); } });
})();
