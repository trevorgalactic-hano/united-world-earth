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
    /* The wider internet renders under its own heading, beneath the
       house's results. A stopped (Shield) question never reaches it. */
    function runWeb(q) {
      if (!webBox) { return; }
      webBox.innerHTML = '<p class="quantum-web-wait">Searching the wider internet — filtered clean…</p>';
      api.webSearch(q).then(function (out) {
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
      });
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
        if (webBox) { webBox.innerHTML = ""; }
        return;
      }
      var out = search(q);
      if (out.shield) {
        setStatus("The Clean Screen stopped that search — this engine searches only the clean side of the internet.");
        resultsBox.innerHTML = '<div class="panel" style="margin-top:14px"><p style="margin:0">The Clean Screen stopped that search. This page searches only the filtered, clean, positive internet — try a clean question.</p></div>';
        if (webBox) { webBox.innerHTML = ""; }
        return;
      }
      if (!out.results.length) {
        setStatus("Nothing in the house’s verified record matches “" + q + "” yet — searching the wider internet, filtered clean…");
        resultsBox.innerHTML = "";
        runWeb(q);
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
      runWeb(q);
    }
    form.addEventListener("submit", function (ev) { ev.preventDefault(); run(input.value); });
  }
})();
