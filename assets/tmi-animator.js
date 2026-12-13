/* TMI — THE ANIMATOR INVENTOR ENGINE
   The second engine of TMI · IMAG T AI (Trevor Magic Imagine).

   Trevor's order, December 13, 2026: "Trevor Magic Imagine — Animator
   Inventor Engine development." Trevor is the animator-inventor; this
   engine carries that work for TMI. It reads the studio's production
   board (data/animation-board.json — the mirror of the Galactic
   Animation Studios production record), computes the true production
   state, and works out the next production steps itself — the
   invention. Its steps are derived by rule from the board's own
   fields: when the board changes, the invention changes with it.

   Honesty law binds it absolutely: it reports only what the board
   data says. A board it cannot read stands BOARD UNREACHABLE — never
   an invented state. Premieres remain Trevor's viewing gate; the
   engine assembles nothing, ships nothing, and posts nothing.

   House law holds: the Fully Animated Standard, family-friendly
   always, one worker per board task. */

(function () {
  "use strict";

  var ENGINE_NAME = "TMI — Animator Inventor Engine";
  var ENGINE_BEARER = "TMI · IMAG T AI";
  var BOARD_URL = "data/animation-board.json";

  /* ---------- helpers ---------- */

  function pct(part, whole) {
    if (!whole) return 0;
    return Math.round((part / whole) * 1000) / 10;
  }

  function byNumber(a, b) { return a.number - b.number; }
  function byOrder(a, b) { return a.order - b.order; }

  function shortByNumber(board, n) {
    for (var i = 0; i < board.shorts.length; i++) {
      if (board.shorts[i].number === n) return board.shorts[i];
    }
    return null;
  }

  function stateLabel(s) {
    if (s.assembly === "assembled") return "ASSEMBLED — AT TREVOR'S VIEWING GATE";
    if (s.assembly === "in-assembly") return "IN ASSEMBLY — FOR TREVOR'S VIEWING GATE";
    if (s.production === "landed") return "FULLY LANDED";
    if (s.production === "partial") return "PARTIAL — PRODUCTION CONTINUES";
    if (s.production === "planned") return "PLANNED";
    return "ON THE BOARD";
  }

  /* ---------- the computation ---------- */

  function computeProgress(board) {
    var shorts = board.shorts.slice().sort(byNumber).map(function (s) {
      return {
        number: s.number,
        title: s.title,
        unitsLanded: s.unitsLanded,
        unitsTotal: s.unitsTotal,
        percent: pct(s.unitsLanded, s.unitsTotal),
        runtime: s.runtime,
        state: stateLabel(s),
        gateFlags: (s.gateFlags || []).length
      };
    });
    var landed = 0, total = 0;
    board.shorts.forEach(function (s) { landed += s.unitsLanded; total += s.unitsTotal; });
    return {
      series: board.series.title,
      unitsLanded: landed,
      unitsTotal: total,
      percent: pct(landed, total),
      runsDone: board.series.runsDone,
      runsTotal: board.series.runsTotal,
      runtimeWhenComplete: board.series.runtimeWhenComplete,
      shorts: shorts
    };
  }

  /* The invention: the engine's own next steps, derived by rule from
     the board — assemblies already ordered, the next production run,
     what it unlocks, the gate flags Trevor will be shown, any standing
     dependency, and the path to series completion. */
  function computeNextSteps(board) {
    var steps = [];
    var shorts = board.shorts.slice().sort(byNumber);
    var runs = (board.remainingRuns || []).slice().sort(byOrder);

    /* 1 — assemblies ordered by Trevor: finished ones stand at his
       viewing gate; ones under way are headed there */
    shorts.forEach(function (s) {
      if (s.assembly === "assembled") {
        steps.push({
          kind: "assembly",
          text: "Short " + s.number + " \u201C" + s.title + "\u201D is assembled \u2014 " +
            s.unitsLanded + " of " + s.unitsTotal + " units, " + s.runtime +
            " \u2014 and stands at Trevor's viewing gate, awaiting his ruling."
        });
      }
      if (s.assembly === "in-assembly") {
        steps.push({
          kind: "assembly",
          text: "Short " + s.number + " \u201C" + s.title + "\u201D is in assembly now \u2014 " +
            s.unitsLanded + " of " + s.unitsTotal + " units, " + s.runtime +
            " \u2014 headed for Trevor's viewing gate."
        });
      }
    });

    /* 2 — the next production run, and the short it completes */
    if (runs.length) {
      var next = runs[0];
      var runText = "Next production run \u2014 Run " + next.id + ": generate " +
        next.units.join(" \u00B7 ") + " (" + next.count +
        (next.count === 1 ? " unit" : " units") + ").";
      var finished = next.finishesShort ? shortByNumber(board, next.finishesShort) : null;
      if (finished) {
        runText += " It completes Short " + finished.number + " \u201C" + finished.title +
          "\u201D at " + finished.unitsTotal + " of " + finished.unitsTotal + ".";
      } else if (next.note) {
        runText += " " + next.note;
      }
      steps.push({ kind: "run", text: runText });

      if (finished && finished.assembly !== "in-assembly") {
        steps.push({
          kind: "assembly-next",
          text: "When Run " + next.id + " lands, Short " + finished.number + " \u201C" +
            finished.title + "\u201D assembles against its section's untouched audio master " +
            "and comes to Trevor's viewing gate."
        });
      }
    }

    /* 3 — the gate flags Trevor will be shown, short by short */
    shorts.forEach(function (s) {
      var flags = s.gateFlags || [];
      if (!flags.length) return;
      var units = flags.map(function (f) { return f.unit; }).join(" \u00B7 ");
      steps.push({
        kind: "gate",
        text: "At the viewing gate, " + flags.length + (flags.length === 1 ? " gate flag stands" : " gate flags stand") +
          " on Short " + s.number + " \u201C" + s.title + "\u201D: " + units +
          " \u2014 presentation-grade calls for Trevor's ruling; the short can be gated with them standing."
      });
      flags.forEach(function (f) {
        if (f.regenCandidate) {
          steps.push({
            kind: "gate",
            text: f.unit + " is a named regen candidate: one generation, same leads, growth forbidden outright."
          });
        }
        if (f.dependency) {
          steps.push({ kind: "dependency", text: "Dependency held in view: " + f.dependency });
        }
      });
    });

    /* 4 — the path to series completion */
    if (runs.length > 1) {
      var rest = runs.slice(1).map(function (r) {
        return "Run " + r.id + " (" + r.count + (r.count === 1 ? " unit" : " units") + ")";
      }).join(" \u2192 ");
      var remaining = board.series.unitsTotal - board.series.unitsLanded;
      steps.push({
        kind: "path",
        text: "The path from there: " + rest + ". " + remaining + " units in " + runs.length +
          " runs remain; the series completes at " + board.series.unitsTotal + " of " +
          board.series.unitsTotal + " units \u2014 " + board.series.runtimeWhenComplete + " of story."
      });
    } else if (runs.length === 1) {
      steps.push({
        kind: "path",
        text: "One run remains; when it lands, the series stands complete at " +
          board.series.unitsTotal + " of " + board.series.unitsTotal + " units \u2014 " +
          board.series.runtimeWhenComplete + " of story."
      });
    }

    return steps;
  }

  function compute(board) {
    return { progress: computeProgress(board), nextSteps: computeNextSteps(board) };
  }

  /* ---------- exposure for the house's tools ---------- */

  var UWE_ANIMATOR = {
    name: ENGINE_NAME,
    bearer: ENGINE_BEARER,
    board: null,
    progress: null,
    nextSteps: null,
    compute: compute,
    computeProgress: computeProgress,
    computeNextSteps: computeNextSteps
  };
  if (typeof window !== "undefined") window.UWE_ANIMATOR = UWE_ANIMATOR;

  /* ---------- rendering (browser only) ---------- */

  var S = {
    wrap: "border:2px solid #000;padding:20px 22px;max-width:860px;margin:0 auto;background:#fff;color:#000;font-family:Georgia,'Times New Roman',serif;",
    kicker: "font-size:11px;letter-spacing:3px;text-transform:uppercase;margin:0 0 6px;",
    h: "font-size:24px;letter-spacing:2px;text-transform:uppercase;margin:0 0 4px;font-weight:normal;",
    sub: "font-size:13px;font-style:italic;margin:0 0 16px;",
    barOuter: "border:1px solid #000;height:14px;margin:6px 0 4px;",
    barInner: "background:#000;height:100%;",
    progLine: "font-size:14px;margin:0 0 18px;",
    row: "border-top:1px solid #000;padding:10px 0;",
    rowTitle: "font-size:16px;letter-spacing:1px;text-transform:uppercase;",
    rowMeta: "font-size:13px;margin:3px 0 0;",
    flagBox: "border:1px solid #000;padding:8px 12px;margin:8px 0 0;font-size:13px;",
    panel: "border:2px solid #000;padding:14px 18px;margin:18px 0 0;",
    panelH: "font-size:13px;letter-spacing:3px;text-transform:uppercase;margin:0 0 10px;",
    step: "font-size:14px;line-height:1.55;margin:0 0 8px;",
    foot: "font-size:12px;font-style:italic;margin:16px 0 0;"
  };

  function el(tag, style, text) {
    var n = document.createElement(tag);
    if (style) n.setAttribute("style", style);
    if (text != null) n.textContent = text;
    return n;
  }

  function renderBoard(mount, board, computed) {
    var p = computed.progress;
    mount.textContent = "";
    var wrap = el("div", S.wrap);

    wrap.appendChild(el("p", S.kicker, "TMI \u00B7 IMAG T AI \u2014 Engine Two"));
    wrap.appendChild(el("h2", S.h, "The Animator Inventor Engine"));
    wrap.appendChild(el("p", S.sub,
      "Trevor is the animator-inventor. This engine reads the studio's production board, " +
      "works out the next production steps itself, and keeps the living board. " +
      "Premieres are Trevor's viewing gate \u2014 the engine ships nothing."));

    var bar = el("div", S.barOuter);
    var inner = el("div", S.barInner);
    inner.style.width = p.percent + "%";
    bar.appendChild(inner);
    wrap.appendChild(bar);
    wrap.appendChild(el("p", S.progLine,
      p.series + " \u2014 " + p.unitsLanded + " of " + p.unitsTotal + " units landed (" + p.percent +
      "%) \u00B7 " + p.runsDone + " of " + p.runsTotal + " runs done \u00B7 series runtime when complete: " +
      p.runtimeWhenComplete + "."));

    board.shorts.slice().sort(byNumber).forEach(function (s) {
      var row = el("div", S.row);
      row.appendChild(el("div", S.rowTitle,
        "Short " + s.number + " \u2014 \u201C" + s.title + "\u201D"));
      row.appendChild(el("p", S.rowMeta,
        "Section " + s.section + " \u00B7 " + s.chapters + " \u00B7 " + s.runtime + " \u00B7 " +
        s.unitsLanded + " of " + s.unitsTotal + " units (" + pct(s.unitsLanded, s.unitsTotal) +
        "%) \u00B7 " + stateLabel(s)));
      if (s.stateNote) row.appendChild(el("p", S.rowMeta, s.stateNote));
      (s.gateFlags || []).forEach(function (f) {
        row.appendChild(el("div", S.flagBox,
          "\u2691 Gate flag \u2014 " + f.unit + " (" + f.run + "): " + f.note));
      });
      if ((s.missingUnits || []).length) {
        row.appendChild(el("p", S.rowMeta,
          "Still to generate: " + s.missingUnits.map(function (u) { return u.unit; }).join(" \u00B7 ") +
          " \u2014 Run " + s.missingUnits[0].run + "."));
      }
      wrap.appendChild(row);
    });

    var panel = el("div", S.panel);
    panel.appendChild(el("p", S.panelH, "The Next Invention \u2014 the engine's own next steps"));
    computed.nextSteps.forEach(function (st, i) {
      panel.appendChild(el("p", S.step, (i + 1) + ". " + st.text));
    });
    wrap.appendChild(panel);

    if (board.studio) {
      var foot = board.studio.standard + " " + board.studio.familyFriendly;
      if ((board.studio.alsoStanding || []).length) {
        foot += " Also standing: " + board.studio.alsoStanding.map(function (a) {
          return a.title + " \u2014 " + a.state;
        }).join(" ");
      }
      wrap.appendChild(el("p", S.foot, foot));
    }

    mount.appendChild(wrap);
  }

  function renderUnreachable(mount) {
    mount.textContent = "";
    var wrap = el("div", S.wrap);
    wrap.appendChild(el("p", S.kicker, "TMI \u00B7 IMAG T AI \u2014 Engine Two"));
    wrap.appendChild(el("h2", S.h, "The Animator Inventor Engine"));
    wrap.appendChild(el("p", S.progLine,
      "BOARD UNREACHABLE \u2014 the production board could not be read, so the engine reports no state. " +
      "It invents nothing."));
    mount.appendChild(wrap);
  }

  function boot() {
    var mount = document.getElementById("animator-engine");
    if (!mount) return;
    fetch(BOARD_URL, { credentials: "omit" })
      .then(function (r) { if (!r.ok) throw new Error("board " + r.status); return r.json(); })
      .then(function (board) {
        var computed = compute(board);
        UWE_ANIMATOR.board = board;
        UWE_ANIMATOR.progress = computed.progress;
        UWE_ANIMATOR.nextSteps = computed.nextSteps;
        renderBoard(mount, board, computed);
      })
      .catch(function () { renderUnreachable(mount); });
  }

  if (typeof document !== "undefined") {
    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", boot);
    } else {
      boot();
    }
  }
})();
