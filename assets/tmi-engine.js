/* ASII — American Super Infinite Intelligence
   The Infinite Intelligence Engine of TMI · IMAG T AI.

   Trevor's order, December 13, 2026: "create the infinite ♾️ intelligence
   engine for TMI (IMAG T) ASII {American Super Infinite Intelligence}" —
   with the core sequence inserted by the founder's own hand, carried below
   exactly as given, never altered.

   What this engine does: it watches the house's own systems — the news
   feed, the Positive Wire, Radio's newscast, the ten-minute field updates,
   Magic's teachings, and the RSS feed — reads their real data, and reports
   each one's true state. It invents nothing: a status is computed from the
   house's own files or it is not reported at all. A file it cannot read is
   reported UNREACHABLE, in plain words.

   It displays no private data — only the house's public operational facts.
   House law holds: positive, verified, family-friendly, and legal. */

(function () {
  "use strict";

  var ASII_NAME = "ASII — American Super Infinite Intelligence";
  var ASII_BEARER = "TMI · IMAG T AI";
  var ASII_CORE_SEQUENCE = "101.101.101.111.111.111.0.0.000.1.1.1.000.1111.0000.1010101.11111.00000.10101.1";

  /* House thresholds — how fresh each system must be to stand WATCHING. */
  var NEWS_FRESH_MS = 90 * 60 * 1000;        /* newest story within ~90 minutes */
  var RADIO_CURRENT_MS = 2 * 60 * 60 * 1000; /* cast stamp within ~2 hours */
  var FIELD_FRESH_MS = 20 * 60 * 1000;       /* bulletin within ~20 minutes */

  /* ---------- plain-words age ---------- */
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

  /* The news desk stamps its stories in the story id itself —
     uwe-YYYY-MM-DD-HHMM-slug — Central time, the house's own clock.
     Read the newest story's moment from its id; fall back to its date. */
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

  /* ---------- the watch itself ----------
     input: { news, wire, newscast, field, teachings, feedPresent }
     — each a parsed house file, or null when the file could not be read;
     feedPresent is true / false / null (not served / could not be read).
     now: a Date. Returns the computed status object. Pure and honest:
     it reports only what the data in front of it supports. */
  function evaluateWatch(input, now) {
    input = input || {};
    now = now || new Date();
    var systems = [];

    /* The Feed — the Enchanted News Network */
    if (input.news && input.news.stories) {
      var stories = input.news.stories;
      var first = stories[0] || null;
      var moment = newestStoryMoment(first);
      if (moment) {
        var nowWall = centralWallClock(now);
        var age = nowWall - moment;
        systems.push({
          system: "The Feed — Enchanted News Network",
          status: statusOf(age, NEWS_FRESH_MS),
          detail: stories.length + (stories.length === 1 ? " story" : " stories") +
                  " on the desk; newest story " + ageWords(age)
        });
      } else {
        systems.push({
          system: "The Feed — Enchanted News Network",
          status: "ATTENTION",
          detail: stories.length + " stories on the desk; the newest carries no readable time"
        });
      }
    } else {
      systems.push({
        system: "The Feed — Enchanted News Network",
        status: "UNREACHABLE",
        detail: "the news data could not be read this visit"
      });
    }

    /* The Positive Wire */
    if (input.wire && input.wire.stories) {
      var wstories = input.wire.stories;
      var newest = null;
      for (var i = 0; i < wstories.length; i++) {
        var wd = new Date(wstories[i].date);
        if (!isNaN(wd) && (newest === null || wd > newest)) newest = wd;
      }
      var wdetail = wstories.length + (wstories.length === 1 ? " story" : " stories") +
                    " gathered by the house crawler";
      if (newest) wdetail += "; newest " + ageWords(now - newest);
      systems.push({
        system: "The Positive Wire",
        status: wstories.length > 0 ? "WATCHING" : "ATTENTION",
        detail: wdetail
      });
    } else {
      systems.push({
        system: "The Positive Wire",
        status: "UNREACHABLE",
        detail: "the wire data could not be read this visit"
      });
    }

    /* Radio — the hourly newscast */
    if (input.newscast && input.newscast.updated) {
      var castAt = new Date(input.newscast.updated);
      if (!isNaN(castAt)) {
        var cage = now - castAt;
        systems.push({
          system: "Radio — the hourly newscast",
          status: statusOf(cage, RADIO_CURRENT_MS),
          detail: "latest cast posted " + ageWords(cage) +
                  (input.newscast.updated_label ? " (" + input.newscast.updated_label + ")" : "")
        });
      } else {
        systems.push({
          system: "Radio — the hourly newscast",
          status: "ATTENTION",
          detail: "the cast stamp could not be read"
        });
      }
    } else {
      systems.push({
        system: "Radio — the hourly newscast",
        status: "UNREACHABLE",
        detail: "the newscast data could not be read this visit"
      });
    }

    /* The ten-minute field updates */
    if (input.field && input.field.at) {
      var fAt = new Date(input.field.at);
      if (!isNaN(fAt)) {
        var fage = now - fAt;
        systems.push({
          system: "Field updates — Hano T in the field",
          status: statusOf(fage, FIELD_FRESH_MS),
          detail: "latest bulletin " + ageWords(fage) +
                  (input.field.headline ? " — \"" + input.field.headline + "\"" : "")
        });
      } else {
        systems.push({
          system: "Field updates — Hano T in the field",
          status: "ATTENTION",
          detail: "the bulletin stamp could not be read"
        });
      }
    } else {
      systems.push({
        system: "Field updates — Hano T in the field",
        status: "UNREACHABLE",
        detail: "the field data could not be read this visit"
      });
    }

    /* Magic — the teachings */
    if (input.teachings && input.teachings.version) {
      var tcount = (input.teachings.teachings || []).length;
      systems.push({
        system: "Magic — the house assistant",
        status: "WATCHING",
        detail: "teachings version " + input.teachings.version +
                (tcount ? ", " + tcount + " teachings carried" : "")
      });
    } else if (input.teachings) {
      systems.push({
        system: "Magic — the house assistant",
        status: "ATTENTION",
        detail: "the teachings carry no version stamp"
      });
    } else {
      systems.push({
        system: "Magic — the house assistant",
        status: "UNREACHABLE",
        detail: "the teachings could not be read this visit"
      });
    }

    /* The RSS feed */
    if (input.feedPresent === true) {
      systems.push({
        system: "The RSS feed",
        status: "WATCHING",
        detail: "feed.xml is served at this house's root"
      });
    } else if (input.feedPresent === false) {
      systems.push({
        system: "The RSS feed",
        status: "ATTENTION",
        detail: "feed.xml is not being served"
      });
    } else {
      systems.push({
        system: "The RSS feed",
        status: "UNREACHABLE",
        detail: "the feed could not be reached this visit"
      });
    }

    var allWatching = true;
    for (var j = 0; j < systems.length; j++) {
      if (systems[j].status !== "WATCHING") allWatching = false;
    }

    return {
      engine: ASII_NAME,
      bearer: ASII_BEARER,
      coreSequence: ASII_CORE_SEQUENCE,
      at: now.toISOString(),
      allWatching: allWatching,
      systems: systems
    };
  }

  var ASII = {
    name: ASII_NAME,
    bearer: ASII_BEARER,
    coreSequence: ASII_CORE_SEQUENCE,
    evaluate: evaluateWatch,
    watch: null
  };

  if (typeof window !== "undefined") window.UWE_ASII = ASII;
  if (typeof module !== "undefined" && module.exports) module.exports = ASII;

  /* ---------- the page board ---------- */
  function renderWatch(mount, watch) {
    mount.innerHTML = "";
    var head = document.createElement("p");
    head.style.cssText = "letter-spacing:.14em;text-transform:uppercase;font-size:12px;margin:0 0 12px;opacity:.75";
    head.textContent = watch.allWatching
      ? "The watch board — every system within its hour"
      : "The watch board — the true state of the house, as read";
    mount.appendChild(head);
    for (var i = 0; i < watch.systems.length; i++) {
      var s = watch.systems[i];
      var row = document.createElement("p");
      row.style.cssText = "margin:0 0 10px";
      var name = document.createElement("strong");
      name.textContent = s.system + " — ";
      var st = document.createElement("strong");
      st.textContent = s.status;
      var det = document.createTextNode(" · " + s.detail);
      row.appendChild(name);
      row.appendChild(st);
      row.appendChild(det);
      mount.appendChild(row);
    }
    var foot = document.createElement("p");
    foot.style.cssText = "margin:14px 0 0;font-size:13px;opacity:.75";
    foot.textContent = "Read by ASII from the house's own data at the moment of this visit. A system past its hour is named, never hidden.";
    mount.appendChild(foot);
  }

  function readJson(url) {
    return fetch(url, { credentials: "omit" })
      .then(function (r) { return r.ok ? r.json() : null; })
      .catch(function () { return null; });
  }

  function boot() {
    var mount = document.getElementById("asii-engine");
    if (!mount) return;
    var feedCheck = fetch("feed.xml", { credentials: "omit" })
      .then(function (r) { return r.ok ? true : false; })
      .catch(function () { return null; });
    Promise.all([
      readJson("data/news.json"),
      readJson("data/wire.json"),
      readJson("data/newscast.json"),
      readJson("data/field-update.json"),
      readJson("data/magic-teachings.json"),
      feedCheck
    ]).then(function (res) {
      var watch = evaluateWatch({
        news: res[0], wire: res[1], newscast: res[2],
        field: res[3], teachings: res[4], feedPresent: res[5]
      }, new Date());
      ASII.watch = watch;
      renderWatch(mount, watch);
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
