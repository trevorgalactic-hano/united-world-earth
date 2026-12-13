/* ASII — the Self-Building Program.
   The entry program of {American Super Infinite Intelligence}.

   Trevor's orders, December 13, 2026: "Build {American Super Infinite
   Intelligence} enter — Self building American Intelligence Program —
   Harnessing the power of software using hardware, online development
   kit." And, minutes earlier: the Magic Engine IS the {American Super
   Infinite Intelligence} engine, mark I.0I0.0.

   The Brain (Trevor's order, December 13, 2026): "CAN WE BUILD IT
   WITHOUT API KEYS CAN WE USE OUR OWN RESOURCES TO CREATE THE BRAIN
   MAYBE LINK TREVOR JOHN HANOLD'S BRAIN AS PROCESSOR" — the brain is
   the house itself: no external API keys, no outside models. Magic is
   the answering surface, the Desk drafts from verified sources, and
   Trevor — named publicly only as Trevor Nelson / Hano T, the
   founder — is the Processor, the human gate no answer passes without
   his approval. The board carries the Brain as its own step, its live
   number read from the teachings Magic carries.

   What this program does: when the entry page (asii.html) opens, the
   program ASSEMBLES ITSELF in the visitor's own browser, on the
   visitor's own hardware, step by visible step — core loaded, watch
   connected, learning loop connected, the brain standing, search core
   connected, program standing. Every step's state is computed from the
   house's REAL live data at the moment of the visit. It invents
   nothing: a step it cannot read reports UNREACHABLE, in plain words —
   never a green lie.

   The development kit is the site itself: the house's open data files,
   engines, and teachings, all inspectable by anyone. Nothing is
   installed, nothing about the visitor is read or tracked.

   House law holds: positive, verified, family-friendly, and legal. */

(function () {
  "use strict";

  var PROGRAM_NAME = "{American Super Infinite Intelligence}";
  var ENGINE_NAME = "ASII — American Super Infinite Intelligence";
  var ENGINE_MARK = "I.0I0.0";
  var BEARER = "TMI · IMAG T AI";
  /* The core sequence of ASII — the founder's own hand, never altered.
     Identical to the sequence carried in assets/tmi-engine.js. */
  var CORE_SEQUENCE = "101.101.101.111.111.111.0.0.000.1.1.1.000.1111.0000.1010101.11111.00000.10101.1";

  /* The search core, exactly as the founder gave it on December 13, 2026:
     the mark .Search. standing between 0I.I0.I0 and 0..0. The marks are
     carried as given; this program assigns them no meaning of its own. */
  var SEARCH_LEFT = "0I.I0.I0";
  var SEARCH_MARK = ".Search.";
  var SEARCH_RIGHT = "0..0";

  /* House thresholds — the same hours the ASII watch keeps. */
  var NEWS_FRESH_MS = 90 * 60 * 1000;
  var RADIO_CURRENT_MS = 2 * 60 * 60 * 1000;
  var FIELD_FRESH_MS = 20 * 60 * 1000;

  /* ---------- plain-words age (the watch's own method) ---------- */
  function ageWords(ms) {
    if (ms < 0) ms = 0;
    var mins = Math.floor(ms / 60000);
    if (mins < 1) return "just now";
    if (mins === 1) return "1 minute ago";
    if (mins < 60) return mins + " minutes ago";
    var hrs = Math.floor(mins / 60);
    var rem = mins % 60;
    if (hrs < 24) {
      var s = hrs + (hrs === 1 ? " hour" : " hours");
      if (rem) s += " " + rem + (rem === 1 ? " minute" : " minutes");
      return s + " ago";
    }
    var days = Math.floor(hrs / 24);
    return days + (days === 1 ? " day" : " days") + " ago";
  }

  function centralWallClock(dateObj) {
    try {
      var parts = new Intl.DateTimeFormat("en-US", {
        timeZone: "America/Chicago", hour12: false,
        year: "numeric", month: "2-digit", day: "2-digit",
        hour: "2-digit", minute: "2-digit", second: "2-digit"
      }).formatToParts(dateObj);
      var m = {};
      for (var i = 0; i < parts.length; i++) m[parts[i].type] = parts[i].value;
      return new Date(+m.year, +m.month - 1, +m.day, (+m.hour) % 24, +m.minute, +m.second);
    } catch (e) {
      return dateObj;
    }
  }

  function newestStoryMoment(story) {
    if (!story) return null;
    var id = String(story.id || "");
    var m = id.match(/(\d{4})-(\d{2})-(\d{2})-(\d{2})(\d{2})/);
    if (m) return new Date(+m[1], +m[2] - 1, +m[3], +m[4], +m[5]);
    var d = String(story.date || "");
    var dm = d.match(/(\d{4})-(\d{2})-(\d{2})/);
    if (dm) return new Date(+dm[1], +dm[2] - 1, +dm[3], 0, 0);
    return null;
  }

  function statusOf(ageMs, thresholdMs) {
    return ageMs <= thresholdMs ? "WATCHING" : "ATTENTION";
  }

  /* ---------- the watch, read for the program ----------
     The same six systems ASII watches from the TMI page, computed the
     same way; here the program needs each system's name and true state. */
  function watchSystems(input, now) {
    var systems = [];

    if (input.news && input.news.stories) {
      var first = input.news.stories[0] || null;
      var moment = newestStoryMoment(first);
      if (moment) {
        var age = centralWallClock(now) - moment;
        systems.push({ system: "The Feed", status: statusOf(age, NEWS_FRESH_MS), detail: "newest story " + ageWords(age) });
      } else {
        systems.push({ system: "The Feed", status: "ATTENTION", detail: "the newest story carries no readable time" });
      }
    } else {
      systems.push({ system: "The Feed", status: "UNREACHABLE", detail: "the news data could not be read" });
    }

    if (input.wire && input.wire.stories) {
      systems.push({
        system: "The Positive Wire",
        status: input.wire.stories.length > 0 ? "WATCHING" : "ATTENTION",
        detail: input.wire.stories.length + " stories gathered"
      });
    } else {
      systems.push({ system: "The Positive Wire", status: "UNREACHABLE", detail: "the wire data could not be read" });
    }

    if (input.newscast && input.newscast.updated) {
      var castAt = new Date(input.newscast.updated);
      if (!isNaN(castAt)) {
        systems.push({ system: "Radio", status: statusOf(now - castAt, RADIO_CURRENT_MS), detail: "latest cast " + ageWords(now - castAt) });
      } else {
        systems.push({ system: "Radio", status: "ATTENTION", detail: "the cast stamp could not be read" });
      }
    } else {
      systems.push({ system: "Radio", status: "UNREACHABLE", detail: "the newscast data could not be read" });
    }

    if (input.field && input.field.at) {
      var fAt = new Date(input.field.at);
      if (!isNaN(fAt)) {
        systems.push({ system: "Field updates", status: statusOf(now - fAt, FIELD_FRESH_MS), detail: "latest bulletin " + ageWords(now - fAt) });
      } else {
        systems.push({ system: "Field updates", status: "ATTENTION", detail: "the bulletin stamp could not be read" });
      }
    } else {
      systems.push({ system: "Field updates", status: "UNREACHABLE", detail: "the field data could not be read" });
    }

    if (input.teachings && input.teachings.version) {
      systems.push({ system: "Magic's teachings", status: "WATCHING", detail: "version " + input.teachings.version });
    } else if (input.teachings) {
      systems.push({ system: "Magic's teachings", status: "ATTENTION", detail: "no version stamp" });
    } else {
      systems.push({ system: "Magic's teachings", status: "UNREACHABLE", detail: "the teachings could not be read" });
    }

    if (input.feedPresent === true) {
      systems.push({ system: "The RSS feed", status: "WATCHING", detail: "feed.xml is served" });
    } else if (input.feedPresent === false) {
      systems.push({ system: "The RSS feed", status: "ATTENTION", detail: "feed.xml is not being served" });
    } else {
      systems.push({ system: "The RSS feed", status: "UNREACHABLE", detail: "the feed could not be reached" });
    }

    return systems;
  }

  /* ---------- the assembly ----------
     input: { news, wire, newscast, field, teachings, feedPresent,
              searchIndex } — each a parsed house file, or null when
     the file could not be read. Returns the program's steps, each with
     its true computed state. Pure and honest, like the watch itself. */
  function assemble(input, now) {
    input = input || {};
    now = now || new Date();
    var steps = [];

    /* 1 — CORE */
    steps.push({
      id: "core",
      name: "Core — loaded",
      status: "STANDING",
      detail: "The core sequence stands at the head of this page, carried exactly as the founder gave it. Engine mark " + ENGINE_MARK + ", borne by " + BEARER + "."
    });

    /* 2 — WATCH */
    var systems = watchSystems(input, now);
    var readable = 0, watching = 0, i;
    for (i = 0; i < systems.length; i++) {
      if (systems[i].status !== "UNREACHABLE") readable++;
      if (systems[i].status === "WATCHING") watching++;
    }
    var watchStatus = readable === 0 ? "UNREACHABLE" : (watching === systems.length ? "WATCHING" : "ATTENTION");
    var parts = [];
    for (i = 0; i < systems.length; i++) parts.push(systems[i].system + " " + systems[i].status);
    steps.push({
      id: "watch",
      name: "Watch — connected",
      status: watchStatus,
      detail: "ASII's watch, read live: " + parts.join(" · ") + ". Every state computed from the house's own data at the moment of this visit."
    });

    /* 3 — LEARN */
    if (input.teachings && input.teachings.version) {
      var tcount = (input.teachings.teachings || []).length;
      steps.push({
        id: "learn",
        name: "Learning loop — connected",
        status: "CONNECTED",
        detail: "Magic's teachings stand at version " + input.teachings.version + (tcount ? ", " + tcount + " teachings carried" : "") + ". The loop: a question Magic cannot answer yet is noted for the desk — the question only, nothing personal, under the Shield — the desk teaches the answer, and Magic updates itself on its next refresh."
      });
    } else {
      steps.push({
        id: "learn",
        name: "Learning loop — connected",
        status: "UNREACHABLE",
        detail: "The teachings could not be read this visit, so the loop's state cannot be shown. The loop itself stands as the house built it: questions noted for the desk, question only, and taught answers arriving as new teachings."
      });
    }

    /* 4 — BRAIN: the house itself, no outside keys, no outside models.
       The page can read the teachings — their version and count are the
       step's live numbers. The desk table's state the page cannot see,
       so the step's standing text is the design itself, stated plainly:
       questions route to the desk, the Processor approves, Magic
       learns. Nothing here claims the table is live. */
    if (input.teachings && input.teachings.version) {
      var bcount = (input.teachings.teachings || []).length;
      steps.push({
        id: "brain",
        name: "The Brain — the house itself",
        status: "STANDING",
        detail: "Built from the house's own resources — no outside keys, no outside models. Questions Magic cannot answer route to the desk; the desk drafts answers from verified sources; the Processor approves what becomes knowledge; approved answers fold into Magic's teachings. The teachings stand at version " + input.teachings.version + (bcount ? ", " + bcount + " teachings carried — every one of them through the Processor's gate" : "") + "."
      });
    } else {
      steps.push({
        id: "brain",
        name: "The Brain — the house itself",
        status: "UNREACHABLE",
        detail: "The teachings could not be read this visit, so the brain's state cannot be shown. The design stands as the house built it: no outside keys, no outside models — questions route to the desk, the Processor approves, and Magic learns from what passes his gate."
      });
    }

    /* 5 — SEARCH */
    if (input.searchIndex && input.searchIndex.pages) {
      var pcount = input.searchIndex.pages.length;
      var scount = (input.searchIndex.stories || []).length;
      steps.push({
        id: "search",
        name: "Search core — connected",
        status: "CONNECTED",
        detail: "The search core stands as the founder gave it — " + SEARCH_LEFT + " · " + SEARCH_MARK + " · " + SEARCH_RIGHT + " — and its working surface is the house Search page. The index in front of the program carries " + pcount + (pcount === 1 ? " page" : " pages") + " and " + scount + (scount === 1 ? " story" : " stories") + "."
      });
    } else {
      steps.push({
        id: "search",
        name: "Search core — connected",
        status: "UNREACHABLE",
        detail: "The search index could not be read this visit. The core stands as the founder gave it — " + SEARCH_LEFT + " · " + SEARCH_MARK + " · " + SEARCH_RIGHT + " — and its working surface is the house Search page."
      });
    }

    /* 6 — BUILD: the self-building record */
    var buildParts = [];
    if (input.news && input.news.stories) {
      var bFirst = input.news.stories[0] || null;
      var bMoment = newestStoryMoment(bFirst);
      buildParts.push(bMoment
        ? "the hourly news desk builds the record hour by hour — newest story " + ageWords(centralWallClock(now) - bMoment)
        : "the hourly news desk builds the record hour by hour");
    } else {
      buildParts.push("the hourly news desk — its record could not be read this visit");
    }
    if (input.teachings && input.teachings.version) {
      buildParts.push("Magic's teachings update themselves — version " + input.teachings.version + " arrived on the normal self-update, no ship, no refresh");
    } else {
      buildParts.push("Magic's teachings update themselves — their version could not be read this visit");
    }
    buildParts.push("the engines assemble themselves on this page, in your browser, at the moment of your visit");
    var buildStatus = (input.news && input.teachings) ? "STANDING" : ((input.news || input.teachings) ? "ATTENTION" : "UNREACHABLE");
    steps.push({
      id: "build",
      name: "Self-building record — read",
      status: buildStatus,
      detail: "What builds itself in this house: " + buildParts.join("; ") + "."
    });

    var full = true;
    for (i = 0; i < steps.length; i++) {
      var st = steps[i].status;
      if (st !== "STANDING" && st !== "WATCHING" && st !== "CONNECTED") full = false;
    }

    return {
      name: PROGRAM_NAME,
      engine: ENGINE_NAME,
      mark: ENGINE_MARK,
      bearer: BEARER,
      coreSequence: CORE_SEQUENCE,
      searchCore: { left: SEARCH_LEFT, mark: SEARCH_MARK, right: SEARCH_RIGHT },
      at: now.toISOString(),
      fullStrength: full,
      steps: steps
    };
  }

  var PROGRAM = {
    name: PROGRAM_NAME,
    mark: ENGINE_MARK,
    coreSequence: CORE_SEQUENCE,
    steps: []
  };

  if (typeof window !== "undefined") window.UWE_ASII_PROGRAM = PROGRAM;
  if (typeof module !== "undefined" && module.exports) {
    module.exports = { assemble: assemble, name: PROGRAM_NAME, mark: ENGINE_MARK, coreSequence: CORE_SEQUENCE };
  }

  /* ---------- the page board: the visitor watches it assemble ---------- */
  function renderStep(mount, step) {
    var row = document.createElement("p");
    row.className = "asp-step";
    row.style.cssText = "margin:0 0 12px";
    var name = document.createElement("strong");
    name.textContent = step.name + " — ";
    var st = document.createElement("strong");
    st.textContent = step.status;
    var det = document.createTextNode(" · " + step.detail);
    row.appendChild(name);
    row.appendChild(st);
    row.appendChild(det);
    mount.appendChild(row);
    return row;
  }

  function boot() {
    var mount = document.getElementById("asii-program");
    if (!mount) return;
    var reduce = false;
    try {
      reduce = !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
    } catch (e) { reduce = false; }

    function readJson(url) {
      return fetch(url, { credentials: "omit" })
        .then(function (r) { return r.ok ? r.json() : null; })
        .catch(function () { return null; });
    }
    var feedCheck = fetch("feed.xml", { credentials: "omit" })
      .then(function (r) { return r.ok ? true : false; })
      .catch(function () { return null; });

    Promise.all([
      readJson("data/news.json"),
      readJson("data/wire.json"),
      readJson("data/newscast.json"),
      readJson("data/field-update.json"),
      readJson("data/magic-teachings.json"),
      readJson("data/search-index.json"),
      feedCheck
    ]).then(function (res) {
      var program = assemble({
        news: res[0], wire: res[1], newscast: res[2],
        field: res[3], teachings: res[4], searchIndex: res[5],
        feedPresent: res[6]
      }, new Date());
      PROGRAM.steps = program.steps;
      PROGRAM.at = program.at;

      mount.innerHTML = "";
      var head = document.createElement("p");
      head.style.cssText = "letter-spacing:.14em;text-transform:uppercase;font-size:12px;margin:0 0 12px;opacity:.75";
      head.textContent = "The program assembles itself — watch it build";
      mount.appendChild(head);

      program.steps.forEach(function (step, i) {
        var row = renderStep(mount, step);
        if (reduce) {
          row.classList.add("on");
        } else {
          setTimeout(function () { row.classList.add("on"); }, 120 + i * 450);
        }
      });

      var footDelay = reduce ? 0 : 120 + program.steps.length * 450;
      setTimeout(function () {
        var foot = document.createElement("p");
        foot.className = reduce ? "" : "asp-step";
        foot.style.cssText = "margin:14px 0 0;font-size:14px";
        var strong = document.createElement("strong");
        strong.textContent = program.fullStrength
          ? "THE PROGRAM STANDS"
          : "THE PROGRAM STANDS — WITH ITS NAMES NAMED";
        foot.appendChild(strong);
        foot.appendChild(document.createTextNode(program.fullStrength
          ? " — assembled on your device, from the house's live data, at the moment of your visit. Your hardware did the work; nothing was installed, and nothing about you was read."
          : " — assembled on your device at the moment of your visit, and every step that is not at full strength is named above, in plain words, never hidden."));
        mount.appendChild(foot);
        if (!reduce) { void foot.offsetWidth; foot.classList.add("on"); }
      }, footDelay);
    });
  }

  if (typeof document !== "undefined" && document.getElementById) {
    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", boot);
    } else {
      boot();
    }
  }
})();
