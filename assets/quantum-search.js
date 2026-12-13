/* United World Earth — the Quantum Search Engine.
   Trevor's orders, Dec 13, 2026: "Create Quantum Search Engine" —
   "filtered clean positive internet".

   The engine searches the house's whole verified record AT ONCE — the
   desk's stories, the Positive Wire, Magic's Teachings, the school's
   workbooks, the radio's field update and newscast, and the site's own
   pages — one query, every source together. That simultaneity is its
   quantum character, stated plainly: not physics, but all of the record
   in superposition until the question collapses it to an answer.

   Laws it runs under:
   - CLEAN SCREEN: the house's Shield screen (the same screen Magic
     carries) stands on the query and on everything the engine surfaces.
     A query that trips the screen is stopped. An item whose title or
     lead trips the screen is never indexed. A snippet window that trips
     the screen is never shown. Nothing illicit ever surfaces.
   - SOURCES: every result carries its source, named and linked — the
     Sources law. No result without a source.
   - POSITIVE, VERIFIED ONLY: the corpus is the desk's vetted record and
     the house's own files. No outside indexes, no outside API keys,
     no tracking — the index is built on the visitor's own device from
     the house's public data files, and nothing leaves the device.

   Exposes window.UWE_QUANTUM = { search(q), indexSize } (plus
   indexBySource, screenedOut and a ready promise for the house). */
(function () {
  "use strict";

  /* The Clean Screen — the house's Shield screen, identical to the one
     Magic carries (assets/magic-assistant.js). Illicit talk never rides,
     in or out. */
  var BAD = /(porn|xxx|nude|naked|sex\b|erotic|escort|casino|gambling|betting|drug|cocaine|heroin|meth\b|fentanyl|lsd|mdma|marijuana|weed\b|alcohol|vodka|whiskey|beer\b|wine\b|bomb|explosive|detonator|weapon|silencer|gun\b|kill|murder|suicide|self-harm|kidnap|ransom|extort|launder|counterfeit|arson|poison|hack|steal|scam|fraud)/i;
  function cleanHit(t) { return BAD.test(String(t == null ? "" : t)); }

  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function flat(t) {
    if (t == null) { return ""; }
    if (Object.prototype.toString.call(t) === "[object Array]") {
      return t.map(flat).join(" ");
    }
    return String(t);
  }
  function words(q) {
    return String(q || "").toLowerCase().split(/[^a-z0-9]+/).filter(function (w) { return w.length >= 2; });
  }
  function count(hay, w) {
    if (!hay) { return 0; }
    var h = String(hay).toLowerCase(), n = 0, i = 0;
    while ((i = h.indexOf(w, i)) !== -1) { n++; i += w.length; }
    return n;
  }

  /* Importance — the philosophy of wire/crawl.py's scorer, mirrored (not
     imported): scale, people, actors and the founder's creed signal a
     story's weight; headline hits count double; scale-tied numbers add,
     capped. Used only to order items that already match the question —
     importance never surfaces an item the question did not ask for. */
  var SCALE_WORDS = ["first", "largest", "biggest", "record", "million", "millions", "billion", "billions", "thousand", "thousands", "statewide", "nationwide", "worldwide", "global", "across the country", "opens", "opened", "opening", "launches", "launched", "launching", "restores", "restored", "restoring", "saves", "saved", "saving", "cures", "cured", "discovers", "discovered", "discovery", "breakthrough", "free", "historic", "unprecedented", "doubles", "triples", "halves", "eliminates", "ends", "solves", "solved"];
  var PEOPLE_WORDS = ["families", "family", "students", "student", "workers", "worker", "children", "kids", "veterans", "veteran", "community", "communities", "patients", "farmers", "teachers", "seniors", "residents", "homeowners", "parents", "youth", "volunteers", "neighbours", "neighbors"];
  var ACTORS = ["nasa", "university", "universities", "hospital", "hospitals", "clinic", "institute", "foundation", "agency", "department", "city council", "state program", "government", "parliament", "congress", "senate", "mayor", "governor", "school district", "red cross", "united nations", "world health organization", "who", "unesco", "unicef"];
  var CREED_WORDS = ["peace", "peaceful", "ceasefire", "truce", "treaty", "reconciliation", "unity", "united", "unite", "cooperation", "cooperate", "correspondence", "letters", "letter", "dream", "dreams", "hard work", "hardworking", "perseverance", "rebuild", "rebuilt", "rebuilding", "handshake", "dialogue", "together"];
  function wordHits(list, text) {
    var t = " " + String(text || "").toLowerCase() + " ", n = 0;
    list.forEach(function (w) {
      var needle = " " + w + " ", i = 0;
      while ((i = t.indexOf(needle, i)) !== -1) { n++; i += needle.length - 1; }
    });
    return n;
  }
  var NUMBER_SCALE = /(\$|€|£|\b\d[\d,\.]*\s*(million|billion|thousand|percent|%)\b)/gi;
  var NUMBER_ANY = /\b\d[\d,\.]*\b/g;
  function numHits(rx, text) {
    var m = String(text || "").match(rx);
    return m ? m.length : 0;
  }
  function importance(title, lead) {
    var score = 0;
    [[SCALE_WORDS, 3], [PEOPLE_WORDS, 2], [ACTORS, 2], [CREED_WORDS, 2]].forEach(function (pair) {
      score += pair[1] * (2 * wordHits(pair[0], title) + wordHits(pair[0], lead));
    });
    var nums = 3 * (2 * numHits(NUMBER_SCALE, title) + numHits(NUMBER_SCALE, lead))
             + 1 * (2 * numHits(NUMBER_ANY, title) + numHits(NUMBER_ANY, lead));
    score += Math.min(nums, 6);
    return score;
  }

  /* Source authority — the house's order: the desk first, then the
     Teachings, then the Wire, then the school, then the radio's field
     and cast, then the pages. */
  var AUTHORITY = { story: 1.30, teaching: 1.20, wire: 1.10, workbook: 1.05, field: 1.00, newscast: 1.00, page: 0.95 };

  var INDEX = [];
  var BY_SOURCE = {};
  var SCREENED_OUT = 0;

  function addItem(item) {
    /* The Clean Screen stands on the index itself: an item whose title
       or lead trips the screen is excluded entirely, never indexed. */
    if (!item.title) { return; }
    if (cleanHit(item.title) || cleanHit(item.lead)) { SCREENED_OUT++; return; }
    item.authority = AUTHORITY[item.kind] || 1.0;
    item.weight = importance(item.title, item.lead);
    INDEX.push(item);
    BY_SOURCE[item.kind] = (BY_SOURCE[item.kind] || 0) + 1;
  }

  function getJSON(path) {
    return fetch(path).then(function (r) {
      if (!r.ok) { throw new Error(path + " " + r.status); }
      return r.json();
    }).catch(function () { return null; });
  }

  function buildIndex() {
    return Promise.all([
      getJSON("data/news.json"),
      getJSON("data/wire.json"),
      getJSON("data/workbooks.json"),
      getJSON("data/magic-teachings.json"),
      getJSON("data/field-update.json"),
      getJSON("data/newscast.json"),
      getJSON("data/search-index.json")
    ]).then(function (files) {
      var news = files[0], wire = files[1], workbooks = files[2],
          teachings = files[3], field = files[4], newscast = files[5],
          searchIndex = files[6];
      var newsTitles = {};

      if (news && news.stories) {
        news.stories.forEach(function (s) {
          newsTitles[String(s.headline || "").toLowerCase()] = true;
          var src = (s.sources && s.sources[0]) || null;
          addItem({
            kind: "story",
            tag: (s.type || "NEWS") + " · Enchanted News Network",
            title: s.headline || "",
            lead: flat(s.dek),
            text: flat(s.headline) + " " + flat(s.dek) + " " + flat(s.body) + " " + flat(s.category) + " " + flat(s.column),
            url: "news.html#" + (s.id || ""),
            source: src ? src.name : "Enchanted News Network",
            sourceUrl: src ? src.url : null,
            date: s.date || ""
          });
        });
      }

      if (wire && wire.stories) {
        wire.stories.forEach(function (s) {
          addItem({
            kind: "wire",
            tag: "Positive Wire",
            title: s.title || "",
            lead: flat(s.summary),
            text: flat(s.title) + " " + flat(s.summary) + " " + flat(s.category),
            url: s.url || "",
            source: s.source || "Positive Wire",
            sourceUrl: s.url || null,
            date: String(s.date || "").slice(0, 10)
          });
        });
      }

      if (teachings && teachings.teachings) {
        teachings.teachings.forEach(function (t) {
          var keys = t.k || [];
          var firstKey = keys.length ? String(keys[0]) : "a teaching";
          addItem({
            kind: "teaching",
            tag: "Magic's Teachings",
            title: "Teaching — " + firstKey.charAt(0).toUpperCase() + firstKey.slice(1),
            lead: flat(t.a),
            text: keys.join(" ") + " " + flat(t.a),
            url: "asii.html",
            source: "Magic's Teachings — United World Earth",
            sourceUrl: null,
            date: ""
          });
        });
      }

      if (workbooks && workbooks.weeks) {
        workbooks.weeks.forEach(function (wk) {
          Object.keys(wk.books || {}).forEach(function (subject) {
            Object.keys(wk.books[subject] || {}).forEach(function (level) {
              var b = wk.books[subject][level];
              var secs = (b.sections || []).map(function (sec) {
                return flat(sec.h) + " " + flat(sec.items);
              }).join(" ");
              addItem({
                kind: "workbook",
                tag: "Learn — Weekly Workbook",
                title: (b.title || "Workbook") + " (" + subject + ", " + level + ")",
                lead: flat(b.intro),
                text: flat(b.title) + " " + flat(b.intro) + " " + secs +
                  " workbook workbooks worksheet worksheets learn school " + subject + " " + level + " week " + (wk.id || ""),
                url: "learn.html",
                source: "United World Earth Learn — Weekly Workbooks",
                sourceUrl: null,
                date: wk.id || ""
              });
            });
          });
        });
      }

      if (field && field.headline) {
        addItem({
          kind: "field",
          tag: "Field Update · Radio",
          title: field.headline,
          lead: flat(field.updated_label),
          text: flat(field.headline) + " " + flat(field.updated_label),
          url: "radio.html",
          source: "United World Earth Radio — Field Update",
          sourceUrl: null,
          date: String(field.at || "").slice(0, 10)
        });
      }

      if (newscast && newscast.segments) {
        addItem({
          kind: "newscast",
          tag: "Hourly Newscast · Radio",
          title: "The Hourly Newscast — " + flat(newscast.updated_label),
          lead: flat(newscast.duration_label) + " · " + flat(newscast.hosts),
          text: newscast.segments.map(function (g) { return flat(g.title); }).join(" ") + " " + flat(newscast.hosts),
          url: "radio.html",
          source: "United World Earth Radio",
          sourceUrl: null,
          date: String(newscast.updated || "").slice(0, 10)
        });
      }

      if (searchIndex) {
        (searchIndex.pages || []).forEach(function (p) {
          addItem({
            kind: "page",
            tag: "Page",
            title: p.title || "",
            lead: flat(p.desc),
            text: flat(p.title) + " " + flat(p.headings) + " " + flat(p.desc) + " " + flat(p.text),
            url: p.url || "",
            source: "United World Earth",
            sourceUrl: null,
            date: ""
          });
        });
        (searchIndex.stories || []).forEach(function (s) {
          if (newsTitles[String(s.title || "").toLowerCase()]) { return; }
          addItem({
            kind: "story",
            tag: (s.type || "NEWS") + " · Enchanted News Network",
            title: s.title || "",
            lead: flat(s.desc),
            text: flat(s.title) + " " + flat(s.desc),
            url: s.url || "",
            source: "Enchanted News Network",
            sourceUrl: null,
            date: ""
          });
        });
      }

      return INDEX.length;
    });
  }

  function recencyBonus(dateStr) {
    if (!dateStr) { return 0; }
    var t = Date.parse(dateStr);
    if (isNaN(t)) { return 0; }
    var ageDays = (Date.now() - t) / 86400000;
    if (ageDays < 0) { ageDays = 0; }
    var f = 1 - ageDays / 30;
    return f > 0 ? 10 * f : 0;
  }

  function snippet(item, ws) {
    var lead = item.lead || "";
    var low = lead.toLowerCase(), at = -1;
    ws.forEach(function (w) { var i = low.indexOf(w); if (i !== -1 && (at === -1 || i < at)) { at = i; } });
    if (at !== -1) {
      var s = lead;
      if (at > 60) { s = "…" + lead.slice(at - 50); }
      return s.slice(0, 200) + (s.length > 200 ? "…" : "");
    }
    /* No lead hit — take a window of the full text around the first hit,
       and only if the window itself passes the Clean Screen. */
    var text = item.text || "", tlow = text.toLowerCase(), tat = -1;
    ws.forEach(function (w) { var i = tlow.indexOf(w); if (i !== -1 && (tat === -1 || i < tat)) { tat = i; } });
    if (tat !== -1) {
      var start = Math.max(0, tat - 50);
      var win = (start > 0 ? "…" : "") + text.slice(start, start + 200) + (text.length > start + 200 ? "…" : "");
      if (!cleanHit(win)) { return win; }
    }
    var head = lead.slice(0, 200) + (lead.length > 200 ? "…" : "");
    return head;
  }

  function search(q) {
    q = String(q == null ? "" : q).trim();
    if (!q) { return { shield: false, results: [] }; }
    /* The Clean Screen stands on the question itself. */
    if (cleanHit(q)) { return { shield: true, results: [] }; }
    var ws = words(q);
    if (!ws.length) { return { shield: false, results: [] }; }
    var phrase = q.toLowerCase();
    var hits = [];
    INDEX.forEach(function (item) {
      var field = 0;
      ws.forEach(function (w) {
        field += count(item.title, w) * 10;
        field += count(item.lead, w) * 3;
        field += count(item.text, w) * 1;
      });
      if (field <= 0) { return; }
      if (phrase.length >= 3) {
        if (item.title && item.title.toLowerCase().indexOf(phrase) !== -1) { field += 25; }
        else if (item.lead && item.lead.toLowerCase().indexOf(phrase) !== -1) { field += 10; }
      }
      var score = field * item.authority + item.weight * 0.5 + recencyBonus(item.date);
      hits.push({ item: item, score: score });
    });
    hits.sort(function (a, b) { return b.score - a.score; });
    var results = hits.slice(0, 20).map(function (h) {
      return {
        title: h.item.title,
        excerpt: snippet(h.item, ws),
        source: h.item.source,
        sourceUrl: h.item.sourceUrl,
        url: h.item.url,
        kind: h.item.kind,
        tag: h.item.tag,
        date: h.item.date,
        score: Math.round(h.score * 10) / 10
      };
    });
    return { shield: false, results: results };
  }

  var api = {
    search: search,
    indexSize: 0,
    indexBySource: BY_SOURCE,
    screenedOut: 0,
    ready: null
  };
  window.UWE_QUANTUM = api;

  api.ready = buildIndex().then(function (n) {
    api.indexSize = n;
    api.screenedOut = SCREENED_OUT;
    return n;
  });

  /* Page wiring — present only on the Quantum Search page. */
  var form = document.getElementById("quantum-form");
  var input = document.getElementById("quantum-q");
  var status = document.getElementById("quantum-status");
  var resultsBox = document.getElementById("quantum-results");
  if (form && input && resultsBox) {
    var setStatus = function (t) { if (status) { status.textContent = t; } };
    setStatus("Building the quantum index — reading the desk, the teachings, the wire, the school, the radio, and the pages, all at once…");
    api.ready.then(function (n) {
      setStatus("The quantum index carries " + n + " items — the desk's stories, Magic's teachings, the Positive Wire, the school's workbooks, the radio, and the pages — searched all at once. Ask it anything.");
      var q = new URLSearchParams(window.location.search).get("q");
      if (q) { input.value = q; run(q); }
    });
    function run(q) {
      q = String(q || "").trim();
      if (!q) {
        setStatus("Type a word or two and the quantum engine will search the whole record at once.");
        resultsBox.innerHTML = "";
        return;
      }
      var out = search(q);
      if (out.shield) {
        setStatus("The Clean Screen stopped that search — this engine searches only the clean side of the internet.");
        resultsBox.innerHTML = '<div class="panel" style="margin-top:14px"><p style="margin:0">The Clean Screen stopped that search. The Quantum Search Engine searches only the filtered, clean, positive internet — try a clean question.</p></div>';
        return;
      }
      if (!out.results.length) {
        setStatus("Nothing in the filtered, clean, positive internet matches “" + q + "” yet.");
        resultsBox.innerHTML = '<div class="panel" style="margin-top:14px"><p style="margin:0">The Quantum Search found nothing for “' + esc(q) + '” in the house’s verified record. Everything here is verified and sourced by the house, and the desk adds to it every hour — try another word, or ask again soon.</p></div>';
        return;
      }
      setStatus(out.results.length + (out.results.length === 1 ? " result" : " results") + " from the filtered, clean, positive internet:");
      resultsBox.innerHTML = out.results.map(function (r) {
        var src = r.sourceUrl
          ? 'Source: <a href="' + esc(r.sourceUrl) + '" target="_blank" rel="noopener">' + esc(r.source) + "</a>"
          : "Source: " + esc(r.source);
        return '<article class="sb-card" style="margin-bottom:14px"><p class="sb-kicker"><span class="tag">' +
          esc(r.tag) + '</span></p><h3 class="sb-headline"><a href="' + esc(r.url) + '">' + esc(r.title) +
          "</a></h3><p>" + esc(r.excerpt) + '</p><p class="byline">' + src + "</p></article>";
      }).join("");
    }
    form.addEventListener("submit", function (ev) { ev.preventDefault(); run(input.value); });
  }
})();
