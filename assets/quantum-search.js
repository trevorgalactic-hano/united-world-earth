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

   THE WIDER INTERNET (Trevor's order, Dec 13, 2026, 13:14 CT: "can it
   search the whole internet and filter away illicit websites"): past
   the house's record, the engine reaches the wider internet through a
   LIVE FEDERATION of admitted public sources, queried from the
   visitor's own browser at search time — the honest shape, since a
   static page holds no Google-class index and this house uses no
   search-provider key. Illicit websites are filtered two ways:
   (1) BY CONSTRUCTION — only the admitted sources are ever queried,
   so an illicit site is never in the result set; (2) THE SHIELD —
   every returned title and excerpt passes the Clean Screen before it
   can render. The admitted sources, each verified live on Dec 13,
   2026 (real data, Access-Control-Allow-Origin open): Wikipedia,
   Open Library, the NASA Image Library, Crossref, and OpenStreetMap
   Nominatim. Tested and NOT admitted: arXiv (answers, but sends no
   Access-Control-Allow-Origin, so a browser may not read it) and
   Gutendex (503 — service down — at test time).

   Exposes window.UWE_QUANTUM = { search(q), webSearch(q), indexSize }
   (plus indexBySource, screenedOut and a ready promise for the house). */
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
  /* WHOLE-WORD MATCHING (Trevor's order, Dec 13, 2026, 13:50 CT): a
     query term matches only where it stands as a whole word — not
     preceded or followed by a letter — never as a substring inside a
     longer word ("mars" must not catch "marshes" or "Marshall"). No
     stemming, no plural expansion: whole words only. This governs
     every relevance decision in the house search — scoring and
     snippet selection alike. (The Clean Screen above is a safety
     screen, not relevance matching, and is untouched.) */
  function isWordAt(h, i, w) {
    var before = i === 0 ? "" : h.charAt(i - 1);
    var after = h.charAt(i + w.length);
    return !/[a-z]/.test(before) && !/[a-z]/.test(after);
  }
  function count(hay, w) {
    if (!hay) { return 0; }
    var h = String(hay).toLowerCase(), n = 0, i = 0;
    while ((i = h.indexOf(w, i)) !== -1) {
      if (isWordAt(h, i, w)) { n++; }
      i += 1;
    }
    return n;
  }
  function wordIndex(hay, w) {
    if (!hay) { return -1; }
    var h = String(hay).toLowerCase(), i = 0;
    while ((i = h.indexOf(w, i)) !== -1) {
      if (isWordAt(h, i, w)) { return i; }
      i += 1;
    }
    return -1;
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
    var at = -1;
    ws.forEach(function (w) { var i = wordIndex(lead, w); if (i !== -1 && (at === -1 || i < at)) { at = i; } });
    if (at !== -1) {
      var s = lead;
      if (at > 60) { s = "…" + lead.slice(at - 50); }
      return s.slice(0, 200) + (s.length > 200 ? "…" : "");
    }
    /* No lead hit — take a window of the full text around the first hit,
       and only if the window itself passes the Clean Screen. */
    var text = item.text || "", tat = -1;
    ws.forEach(function (w) { var i = wordIndex(text, w); if (i !== -1 && (tat === -1 || i < tat)) { tat = i; } });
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
        lead: h.item.lead || "",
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

  /* ================= ANSWER IN WORDS, WITH SOURCES =================
     (Trevor's confirmed choice, Dec 13, 2026, 14:19 CT.) After a search
     gathers its results — the house's first, then the wider internet's —
     the page may open with a short written answer above the cards. The
     answer is EXTRACTIVE, never invented: every sentence in it is a
     result's own sentence, taken verbatim from that result's lead or
     excerpt. The core is the strongest result's own words (1–3
     sentences), framed as what its source says; where a second,
     distinct source adds a real fact, one supporting sentence of its
     own rides along under the same framing. No connective claims of
     the engine's own. Directly under the answer, a sources line names
     each source the answer drew from, linked to its result.

     THE STANDARD for this block (Trevor, Dec 13, 2026, 14:20 CT):
     "Keep it legal and safe and respond wisely to questions and text."
     - LEGAL: the answer draws ONLY on the brief leads and excerpts
       the results already carry — never full article text — at most
       ~420 characters from any one source plus one supporting
       sentence of at most 240, and every source drawn from is named
       and linked in the sources line (the house Sources law).
     - SAFE: the composed answer passes the Clean Screen before it
       can show, and no advice is ever composed — sentences that
       advise the reader (medical, legal, financial, or otherwise:
       "you should…", "consult your doctor…", dosage imperatives and
       their kin) are excluded from composition. The answer REPORTS
       what the sources say, attributed — it never advises.
     - WISE: the answer answers the question actually asked — its
       core must speak to the question itself (a whole-word hit in
       the sentences used), in plain words, from the verified record
       only. When the record is thin, there is NO answer block
       rather than a stretched one, and the cards stand alone. */

  /* Split a text into whole sentences. A sentence boundary is end
     punctuation followed by whitespace and a capital (or the end of
     the text), so decimals ("2.5 billion"), domains ("Phys.org") and
     abbreviations never split a sentence in two. Fragments shorter
     than 25 characters are merged forward into the sentence that
     follows them, so the answer never opens on a shard. */
  function splitSentences(t) {
    t = flat(t).replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();
    /* A text ending in an ellipsis was clipped by its card — its tail
       fragment is cut mid-thought and is never used as a sentence. */
    var clipped = /…\s*$/.test(t);
    var headCut = /^…/.test(t);
    t = t.replace(/^[….\s]+/, "").replace(/…+\s*$/, "");
    var raw = [], start = 0, m;
    var re = /[.!?]+["'”’)]*(?=\s+["'“‘(]?[A-Z0-9]|$)/g;
    while ((m = re.exec(t)) !== null) {
      var end = m.index + m[0].length;
      var s = t.slice(start, end).trim();
      if (s) { raw.push(s); }
      start = end;
    }
    var tail = t.slice(start).trim();
    if (tail) { raw.push(tail); }
    /* A head-clipped text (it opened with "…") may open mid-word —
       "llowing protection…" is a shard, never a sentence. Drop the
       opening fragment when it starts lowercase on a word that cannot
       begin a statement; a verb- or subject-led continuation ("could
       be the key…") is the source's own clipped words and may stand. */
    if (headCut && raw.length) {
      var head = raw[0], tok = (head.match(/^[a-z]+/) || [""])[0];
      var starters = { could: 1, would: 1, it: 1, they: 1, he: 1, she: 1, we: 1,
                       this: 1, that: 1, there: 1, here: 1, its: 1, their: 1, one: 1 };
      if (/^[a-z]/.test(head) && !starters[tok]) { raw.shift(); }
    }
    var out = [], carry = "";
    raw.forEach(function (s) {
      if (carry) { s = carry + " " + s; carry = ""; }
      if (s.length < 25 && !/[.!?]["'”’)]*$/.test(s)) { carry = s; return; }
      out.push(s);
    });
    if (carry && carry.length >= 40) { out.push(carry); }
    return out.map(function (s) { return s.replace(/^[…\s]+/, ""); }).filter(function (s) {
      if (!s || /^[,\;:]/.test(s)) { return false; }
      if (/[.!?]["'”’)]*$/.test(s)) { return true; }
      return !clipped && s.length >= 60;
    });
  }

  /* The advice screen (SAFE): sentences that speak TO the reader as
     advice — second-person directives, "we recommend", professional-
     consult directions, dosage imperatives — never enter the answer.
     Reported speech ("the WHO recommends that countries…") is news
     and is not touched; only reader-directed advice is excluded. */
  var ADVICE = [
    /\byou\s+(should|must|ought\s+to|need\s+to|have\s+to)\b/i,
    /\byou\s+shouldn'?t\b/i,
    /\b(we|i)\s+(recommend|suggest|advise)\b/i,
    /\bit\s+is\s+recommended\s+that\s+you\b/i,
    /\b(consult|see|ask|talk\s+to)\s+(your|a|an)\s+(doctor|physician|lawyer|attorney|pharmacist|provider|adviser|advisor)\b/i,
    /\bdo\s+not\s+(take|stop|start|use|drink)\b/i,
    /\b(take|swallow|apply|drink)\s+(\d|one|two|three)\s+(tablet|pill|dose|mg|ml|times)\b/i,
    /\byou\s+(can|could|will)\s+(make|earn|lose)\s+(\$|\d)/i
  ];
  function adviceHit(s) {
    return ADVICE.some(function (rx) { return rx.test(s); });
  }

  /* A short name for attribution framing: the part of a source name
     before its " — " detail, parenthesis lifted, capped — "UN News",
     "Phys.org", "Mount Wilson Observatory". The sources line below
     the answer always carries the full name, linked. */
  function shortSource(name) {
    var s = String(name == null ? "" : name);
    var cut = s.split(/\s+—\s+/)[0].replace(/\s*\([^)]*\)\s*$/, "").trim();
    if (cut.length > 48) { cut = cut.slice(0, 48).replace(/\s+\S*$/, "") + "…"; }
    return cut || s;
  }
  function speaksTo(s, ws) {
    var hit = false;
    ws.forEach(function (w) { if (count(s, w) > 0) { hit = true; } });
    return hit;
  }

  function composeAnswer(houseResults, webResults, q) {
    var ws = words(q);
    if (!ws.length) { return null; }
    /* The pool, strongest first: the house's ranked results, then the
       federation's in the order the admitted sources answered. */
    var pool = [];
    (houseResults || []).forEach(function (r) {
      /* Both brief texts a result carries are eligible — its lead, and
         its excerpt (the snippet window the card itself shows, which
         may carry the question's word where the lead does not). */
      pool.push({ text: r.lead || "", source: r.source, url: r.url, title: r.title, web: false });
      if (r.excerpt && r.excerpt !== r.lead) {
        pool.push({ text: r.excerpt, source: r.source, url: r.url, title: r.title, web: false });
      }
    });
    (webResults || []).forEach(function (r) {
      /* Prose only (WISE): the book, scholarly, and place layers
         answer with index records — an address or a citation is not
         a sentence about the subject, and never enters the answer.
         Those results still stand as cards below; the answer speaks
         only from prose: the house's own pages, Wikipedia, and
         NASA's descriptions. (First live day: a street named
         Malaria in Caloocan was offered as a supporting sentence.) */
      if (!/wikipedia/i.test(r.source || "") && !/nasa/i.test(r.source || "")) { return; }
      pool.push({ text: r.excerpt || "", source: r.source, url: r.url, title: r.title, web: true });
    });
    /* The subject tier (WISE, Trevor's ruling after the first live
       day): a result whose TITLE is the question's subject itself —
       every word of the title is a word of the question or a small
       joining word — outranks every namesake. "Mars" the planet's
       article is the subject of "mars"; "Bruno Mars" is a namesake
       and never carries the answer while a subject result stands.
       House results keep their own ranking inside each tier. */
    var TITLE_STOP = { the: 1, a: 1, an: 1, of: 1, and: 1, in: 1, on: 1, for: 1, to: 1, at: 1, by: 1 };
    function subjectMatch(title) {
      var tw = words(title || "");
      if (!tw.length) { return false; }
      var hit = false;
      for (var t = 0; t < tw.length; t++) {
        if (ws.indexOf(tw[t]) !== -1) { hit = true; continue; }
        if (TITLE_STOP[tw[t]]) { continue; }
        return false;
      }
      return hit;
    }
    var matched = [], rest = [];
    pool.forEach(function (c) {
      c.subject = subjectMatch(c.title);
      if (c.subject) { matched.push(c); } else { rest.push(c); }
    });
    var anySubject = matched.length > 0;
    pool = matched.concat(rest);
    /* The core (WISE): the first candidate whose own sentences both
       speak to the question and carry no advice — picking starts at
       its first question-bearing sentence, up to three sentences and
       ~420 characters (LEGAL). That first sentence must be a whole
       sentence: it opens on a capital, never a headless shard clipped
       mid-thought ("could be the key…"). A candidate whose first
       question-bearing sentence fails that test is passed over for
       the next candidate; if no candidate yields a complete
       capital-opened sentence, there is no answer block. A lone
       sentence longer than the cap is clipped at a word boundary,
       marked with an ellipsis, exactly as the result cards clip
       their own snippets. */
    var core = null, picked = null;
    for (var i = 0; i < pool.length && i < 10; i++) {
      /* While a subject result stands, a namesake from the wider
         internet never carries the answer — the house's own results
         remain eligible, ranked as the house ranked them. */
      if (anySubject && pool[i].web && !pool[i].subject) { continue; }
      var ss = splitSentences(pool[i].text).filter(function (s) { return !adviceHit(s); });
      var qi = -1;
      for (var a = 0; a < ss.length; a++) { if (speaksTo(ss[a], ws)) { qi = a; break; } }
      if (qi === -1) { continue; }
      /* The core sentence opens whole, or this candidate does not
         carry the answer — the same capital-open test a supporting
         sentence must pass. */
      if (!/^[A-Z0-9"“‘(]/.test(ss[qi])) { continue; }
      var pk = [], len = 0;
      for (var b = qi; b < ss.length && pk.length < 3; b++) {
        if (len + ss[b].length > 420) {
          if (!pk.length && ss[b].length >= 120) {
            pk.push(ss[b].slice(0, 420).replace(/\s+\S*$/, "") + "…");
          }
          break;
        }
        pk.push(ss[b]); len += ss[b].length + 1;
      }
      /* A short but COMPLETE first sentence ("Mars is the fourth
         planet from the Sun." — 39 letters) may carry the answer
         when the picked block as a whole is substantial. */
      if (pk.length && (pk[0].length >= 40 || pk.join(" ").length >= 60)) { core = pool[i]; picked = pk; break; }
    }
    if (!core) { return null; }
    var used = [{ source: core.source, url: core.url, title: core.title }];
    /* The sentence keeps its own capital — lowering it mangled
       proper names ("Peter" → "peter", "Mars" → "mars"). */
    var answer = "According to " + shortSource(core.source) + ", " +
      picked[0] +
      (picked.length > 1 ? " " + picked.slice(1).join(" ") : "");
    /* One supporting sentence from a second, DISTINCT source — only
       when it truly adds: it must speak to the question (a whole-word
       hit), carry no advice, be a full sentence of its own, and not
       repeat the core. */
    for (var j = 0; j < pool.length; j++) {
      var cand = pool[j];
      if (!cand || cand === core || cand.source === core.source) { continue; }
      /* The supporting sentence follows the core's law: while a
         subject result stands, no namesake from the wider internet
         supports the answer either. */
      if (anySubject && cand.web && !cand.subject) { continue; }
      var cs = splitSentences(cand.text), sup = null;
      for (var k = 0; k < cs.length; k++) {
        var s2 = cs[k];
        if (s2.length < 40 || s2.length > 240) { continue; }
        /* A supporting sentence must be a whole sentence: it opens
           on a capital (never a window shard or a conjunction). */
        if (!/^[A-Z0-9"“‘(]/.test(s2) || /^(And|But|Or|So)\s/.test(s2)) { continue; }
        if (adviceHit(s2)) { continue; }
        if (answer.indexOf(s2.slice(0, 40)) !== -1) { continue; }
        if (speaksTo(s2, ws)) { sup = s2; break; }
      }
      if (sup) {
        var framed = " According to " + shortSource(cand.source) + ", " + sup;
        if (answer.length + framed.length <= 680) {
          answer += framed;
          used.push({ source: cand.source, url: cand.url, title: cand.title });
        }
        break;
      }
    }
    /* The Clean Screen stands on the composed answer itself. */
    if (cleanHit(answer)) { return null; }
    return { text: answer, sources: used };
  }

  /* ================= THE WIDER INTERNET — the federation =================
     Each fetcher queries ONE admitted public source and normalizes its
     answer to { title, excerpt, source, domain, url }. A fetcher throws
     on transport failure (webSearch tallies it as a source down) and
     returns an empty list when the source answered but found nothing.
     Excerpts are at most 200 characters: for Wikipedia and NASA, the
     source's own short text, clipped; for the book, scholarly, and
     place layers, the source's own index record (authors, journal,
     year, address) — never a lifted passage. */

  var WEB_TIMEOUT = 6000;

  function fetchT(url, ms) {
    var ctl = ("AbortController" in window) ? new AbortController() : null;
    var timer = ctl ? setTimeout(function () { ctl.abort(); }, ms) : null;
    return fetch(url, ctl ? { signal: ctl.signal } : {}).then(function (r) {
      if (timer) { clearTimeout(timer); }
      if (!r.ok) { throw new Error("http " + r.status); }
      return r.json();
    }).catch(function (e) {
      if (timer) { clearTimeout(timer); }
      throw e;
    });
  }

  function clip(t, n) {
    t = flat(t).replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();
    return t.length > n ? t.slice(0, n).replace(/\s+\S*$/, "") + "…" : t;
  }

  /* The Shield stands on every web result: a title or excerpt that
     trips the Clean Screen drops the whole item before it can render. */
  function webItem(title, excerpt, source, url) {
    title = flat(title).replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();
    excerpt = clip(excerpt, 200);
    if (!title || !url) { return null; }
    if (cleanHit(title) || cleanHit(excerpt)) { return null; }
    var host = "";
    try { host = new URL(url).hostname.replace(/^www\./, ""); } catch (e) { host = ""; }
    return { title: title, excerpt: excerpt, source: source, domain: host, url: url };
  }

  function webWikipedia(q) {
    var u = "https://en.wikipedia.org/w/api.php?action=opensearch&search=" +
      encodeURIComponent(q) + "&limit=5&namespace=0&format=json&origin=*";
    return fetchT(u, WEB_TIMEOUT).then(function (d) {
      var titles = (d && d[1]) || [], descs = (d && d[2]) || [], urls = (d && d[3]) || [];
      var base = [];
      titles.forEach(function (t, i) {
        if (t && urls[i]) { base.push({ title: t, excerpt: descs[i] || "", url: urls[i] }); }
      });
      /* Richer excerpts for the top three, from the REST page summary;
         a summary that fails simply leaves the opensearch line. */
      var jobs = base.slice(0, 3).map(function (b) {
        var su = "https://en.wikipedia.org/api/rest_v1/page/summary/" +
          encodeURIComponent(b.title.replace(/ /g, "_"));
        return fetchT(su, WEB_TIMEOUT).then(function (s) {
          if (s && s.extract) { b.excerpt = s.extract; }
        }).catch(function () { /* keep the opensearch line */ });
      });
      return Promise.all(jobs).then(function () {
        return base.map(function (b) {
          return webItem(b.title, b.excerpt, "Wikipedia", b.url);
        }).filter(Boolean);
      });
    });
  }

  function webOpenLibrary(q) {
    var u = "https://openlibrary.org/search.json?q=" + encodeURIComponent(q) +
      "&limit=4&fields=key,title,author_name,first_publish_year";
    return fetchT(u, WEB_TIMEOUT).then(function (d) {
      return ((d && d.docs) || []).map(function (b) {
        var bits = [];
        if (b.author_name && b.author_name.length) { bits.push("by " + b.author_name.slice(0, 2).join(", ")); }
        if (b.first_publish_year) { bits.push("first published " + b.first_publish_year); }
        bits.push("a book in the Open Library");
        return webItem(b.title, bits.join(" · "), "Open Library",
          b.key ? "https://openlibrary.org" + b.key : "");
      }).filter(Boolean);
    });
  }

  function webNasa(q) {
    var u = "https://images-api.nasa.gov/search?q=" + encodeURIComponent(q) +
      "&media_type=image&page_size=4";
    return fetchT(u, WEB_TIMEOUT).then(function (d) {
      var items = (d && d.collection && d.collection.items) || [];
      return items.map(function (it) {
        var meta = (it.data && it.data[0]) || {};
        /* Link out to the collection page; no thumbnail is hotlinked. */
        var url = meta.nasa_id ? "https://images.nasa.gov/details/" + encodeURIComponent(meta.nasa_id) : "";
        return webItem(meta.title, meta.description, "NASA Image Library", url);
      }).filter(Boolean);
    });
  }

  function webCrossref(q) {
    var u = "https://api.crossref.org/works?query=" + encodeURIComponent(q) +
      "&rows=4&select=title,author,published,URL,container-title,publisher";
    return fetchT(u, WEB_TIMEOUT).then(function (d) {
      var items = (d && d.message && d.message.items) || [];
      return items.map(function (w) {
        var bits = [];
        if (w.author && w.author.length) {
          bits.push(w.author.slice(0, 2).map(function (a) {
            return ((a.given || "") + " " + (a.family || "")).trim();
          }).filter(Boolean).join(", "));
        }
        var where = (w["container-title"] && w["container-title"][0]) || w.publisher || "";
        if (where) { bits.push(where); }
        var yr = w.published && w.published["date-parts"] && w.published["date-parts"][0] &&
                 w.published["date-parts"][0][0];
        if (yr) { bits.push(String(yr)); }
        return webItem((w.title && w.title[0]) || "",
          bits.join(" · ") || "A scholarly work in the Crossref index — follow the source link for the full record.",
          "Crossref", w.URL || "");
      }).filter(Boolean);
    });
  }

  function webNominatim(q) {
    var u = "https://nominatim.openstreetmap.org/search?q=" + encodeURIComponent(q) +
      "&format=json&limit=3&accept-language=en";
    return fetchT(u, WEB_TIMEOUT).then(function (d) {
      return (d || []).map(function (p) {
        var name = String(p.display_name || "").split(",")[0];
        var url = (p.osm_type && p.osm_id)
          ? "https://www.openstreetmap.org/" + p.osm_type + "/" + p.osm_id : "";
        return webItem(name, p.display_name, "OpenStreetMap", url);
      }).filter(Boolean);
    });
  }

  /* webSearch(q) — the federation, queried live and in parallel. A
     source that fails never blocks the others and shows nothing; the
     result reports how many sources answered (sourcesUp), so the page
     can speak honestly when none could be reached. Results are deduped
     against the house's own results for the same question, by URL. */
  function webSearch(q) {
    q = String(q == null ? "" : q).trim();
    if (!q) { return Promise.resolve({ shield: false, results: [], sourcesUp: 0 }); }
    /* The Clean Screen stands on the question itself — the web layer
       is never queried for a stopped question. */
    if (cleanHit(q)) { return Promise.resolve({ shield: true, results: [], sourcesUp: 0 }); }
    var seen = {};
    try {
      search(q).results.forEach(function (r) {
        if (r.url) { seen[r.url.toLowerCase().replace(/\/$/, "")] = true; }
        if (r.sourceUrl) { seen[r.sourceUrl.toLowerCase().replace(/\/$/, "")] = true; }
      });
    } catch (e) { /* the house index may still be building — dedupe is a courtesy, not a gate */ }
    var fetchers = [webWikipedia, webOpenLibrary, webNasa, webCrossref, webNominatim];
    return Promise.all(fetchers.map(function (f) {
      return f(q).then(
        function (items) { return { up: true, items: items }; },
        function () { return { up: false, items: [] }; });
    })).then(function (parts) {
      var up = 0, results = [];
      parts.forEach(function (p) {
        if (p.up) { up++; }
        p.items.forEach(function (it) {
          var key = it.url.toLowerCase().replace(/\/$/, "");
          if (seen[key]) { return; }
          seen[key] = true;
          results.push(it);
        });
      });
      return { shield: false, results: results.slice(0, 15), sourcesUp: up };
    });
  }

  var api = {
    search: search,
    webSearch: webSearch,
    composeAnswer: composeAnswer,
    sentences: splitSentences,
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
  var webBox = document.getElementById("quantum-web");
  if (form && input && resultsBox) {
    /* The answer block lives in a box the engine itself sets directly
       above the result cards — no heading, no name on it, set apart
       only by the newspaper double rule, as a lead block. */
    var answerBox = document.createElement("div");
    answerBox.id = "quantum-answer";
    resultsBox.parentNode.insertBefore(answerBox, resultsBox);
    function clearAnswer() { answerBox.innerHTML = ""; }
    function renderAnswer(houseResults, webOut, q) {
      clearAnswer();
      var a = composeAnswer(houseResults, webOut ? webOut.results : [], q);
      if (!a) { return; }
      var srcLine = a.sources.map(function (s) {
        var label = s.source;
        if (s.title && s.source.length + s.title.length <= 50) { label = s.source + " — " + s.title; }
        if (label.length > 76) { label = label.slice(0, 76).replace(/\s+\S*$/, "") + "…"; }
        return s.url
          ? '<a href="' + esc(s.url) + '">' + esc(label) + "</a>"
          : esc(label);
      }).join(" · ");
      answerBox.innerHTML =
        '<div style="border-top:3px double currentColor;margin-top:16px;padding:12px 2px 2px">' +
        '<p style="font-family:Georgia,\'Times New Roman\',serif;font-size:1.12em;line-height:1.55;margin:0">' +
        esc(a.text) + '</p>' +
        '<p class="byline" style="margin:8px 0 0">Sources: ' + srcLine + "</p></div>";
    }
    /* The wider internet renders under its own heading, beneath the
       house's results. A stopped (Shield) question never reaches it.
       One federation call feeds both the web cards and the answer. */
    function fetchWeb(q) {
      if (!webBox) { return Promise.resolve(null); }
      webBox.innerHTML = '<p class="quantum-web-wait">Searching the wider internet — filtered clean…</p>';
      return api.webSearch(q);
    }
    function renderWeb(out, q) {
      if (!webBox || !out) { return; }
      (function () {
        if (out.shield) { webBox.innerHTML = ""; return; }
        if (out.sourcesUp === 0) {
          webBox.innerHTML = '<div class="panel" style="margin-top:14px"><p style="margin:0">The wider internet could not be reached from this device just now — the house results above stand.</p></div>';
          return;
        }
        if (!out.results.length) {
          webBox.innerHTML = '<div class="panel" style="margin-top:14px"><p style="margin:0">The wider internet — filtered clean — returned nothing further for “' + esc(q) + '”. The desk adds to the house’s record every hour — try another word, or ask again soon.</p></div>';
          return;
        }
        webBox.innerHTML = '<h2 class="quantum-web-head">THE WIDER INTERNET — FILTERED CLEAN</h2>' +
          '<p class="quantum-web-note">Searched live through admitted public sources only — Wikipedia · Open Library · NASA Image Library · Crossref · OpenStreetMap. Illicit websites are never admitted, and every result below passed the Clean Screen before it could appear.</p>' +
          out.results.map(function (r) {
            return '<article class="sb-card" style="margin-bottom:14px"><p class="sb-kicker"><span class="tag">' +
              esc(r.source) + '</span></p><h3 class="sb-headline"><a href="' + esc(r.url) + '" target="_blank" rel="noopener">' + esc(r.title) +
              "</a></h3><p>" + esc(r.excerpt) + '</p><p class="byline">Source: <a href="' + esc(r.url) + '" target="_blank" rel="noopener">' +
              esc(r.source) + "</a> · " + esc(r.domain) + "</p></article>";
          }).join("");
      })();
    }
    var setStatus = function (t) { if (status) { status.textContent = t; } };
    setStatus("Building the search index — reading the desk, the teachings, the wire, the school, the radio, and the pages, all at once…");
    api.ready.then(function (n) {
      setStatus("The search index carries " + n + " items — the desk's stories, Magic's teachings, the Positive Wire, the school's workbooks, the radio, and the pages — searched all at once. Ask it anything.");
      var q = new URLSearchParams(window.location.search).get("q");
      if (q) { input.value = q; run(q); }
    });
    function run(q) {
      q = String(q || "").trim();
      if (!q) {
        setStatus("Type a word or two and the search engine will search the whole record at once.");
        resultsBox.innerHTML = "";
        clearAnswer();
        if (webBox) { webBox.innerHTML = ""; }
        return;
      }
      var out = search(q);
      if (out.shield) {
        setStatus("The Clean Screen stopped that search — this engine searches only the clean side of the internet.");
        resultsBox.innerHTML = '<div class="panel" style="margin-top:14px"><p style="margin:0">The Clean Screen stopped that search. This page searches only the filtered, clean, positive internet — try a clean question.</p></div>';
        clearAnswer();
        if (webBox) { webBox.innerHTML = ""; }
        return;
      }
      if (!out.results.length) {
        setStatus("Nothing in the house’s verified record matches “" + q + "” yet — searching the wider internet, filtered clean…");
        resultsBox.innerHTML = "";
        clearAnswer();
        fetchWeb(q).then(function (webOut) {
          renderWeb(webOut, q);
          renderAnswer([], webOut, q);
        });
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
      clearAnswer();
      fetchWeb(q).then(function (webOut) {
        renderWeb(webOut, q);
        renderAnswer(out.results, webOut, q);
      });
    }
    form.addEventListener("submit", function (ev) { ev.preventDefault(); run(input.value); });
  }
})();
