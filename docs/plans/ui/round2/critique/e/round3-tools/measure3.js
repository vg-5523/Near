/*
 * The round-3 critic's measuring script for direction e. It is added to the
 * sheet page (or to one.html) by a script tag in the critic's own browser tab
 * and only reads: computed styles, rectangles and the model. The one thing it
 * changes on the page is the scroll position. It needs the round-2 critic's
 * tools/measure.js loaded first for the text and contrast passes (window.CRIT).
 */
(function () {
  "use strict";
  var R = (window.R3 = {});
  function r1(v) { return Math.round(v * 10) / 10; }
  function frameOf(scene) {
    return Array.prototype.filter.call(document.querySelectorAll(".frame"), function (f) { return f.getAttribute("data-scene") === scene; })[0];
  }
  function scale(frame) { var w = parseFloat(frame.style.width) || 412; return frame.getBoundingClientRect().width / w; }
  function box(el, frame) {
    var fr = frame.getBoundingClientRect(), z = scale(frame), r = el.getBoundingClientRect();
    return { x: r1((r.left - fr.left) / z), y: r1((r.top - fr.top) / z), w: r1(r.width / z), h: r1(r.height / z), r: r1((r.right - fr.left) / z), b: r1((r.bottom - fr.top) / z) };
  }
  function all(frame, sel) { return Array.prototype.slice.call(frame.querySelectorAll(sel)); }
  function modelOf(scene) { return window.pageModel(window.SCENES.filter(function (x) { return x.name === scene; })[0]); }
  function inter(a, b) { return { w: Math.min(a.r, b.r) - Math.max(a.x, b.x), h: Math.min(a.b, b.b) - Math.max(a.y, b.y) }; }
  R.box = box; R.frameOf = frameOf;

  /** The top bar, the head and the two piles of one frame. */
  R.head = function (frame) {
    var out = { scene: frame.getAttribute("data-scene") };
    function q(sel) { return frame.querySelector(sel); }
    var bar = q(".e-bar"), main = q(".e-main"), comp = q(".e-composer");
    if (bar) out.bar = box(bar, frame);
    if (main) out.main = box(main, frame);
    if (comp) out.composer = box(comp, frame);
    var rn = q(".e-bar .e-room-name"), age = q(".e-bar .e-age"), rl = q(".e-roomline"), facts = q(".e-bar .e-facts"), row = q(".e-bar-row");
    if (rn) {
      var range = document.createRange(); range.selectNodeContents(rn);
      out.roomName = { text: rn.textContent, box: box(rn, frame), natural: r1(range.getBoundingClientRect().width / scale(frame)), clipped: rn.scrollWidth > rn.clientWidth + 0.5 };
    }
    if (age) out.age = { text: age.textContent, box: box(age, frame) };
    if (rl) out.roomline = { box: box(rl, frame), clipped: rl.scrollWidth > rl.clientWidth + 0.5 };
    if (facts) {
      var fr2 = document.createRange(); fr2.selectNodeContents(facts);
      out.facts = { text: facts.textContent, box: box(facts, frame), natural: r1(fr2.getBoundingClientRect().width / scale(frame)), clipped: facts.scrollWidth > facts.clientWidth + 0.5 };
    }
    if (row) out.row = box(row, frame);
    var nc = q(".e-name-ctl"), mc = q(".e-members-ctl");
    if (nc) out.nameCtl = box(nc, frame);
    if (mc) out.membersCtl = box(mc, frame);
    var ya = q(".e-bar .e-you-are, .e-bar .e-name-alone");
    if (ya) {
      var rr = document.createRange(); rr.selectNodeContents(ya);
      var tops = {};
      Array.prototype.forEach.call(rr.getClientRects(), function (r) { if (r.width > 0.5) tops[Math.round(r.top)] = 1; });
      out.nameText = { cls: ya.className, text: ya.textContent, lines: Object.keys(tops).length, box: box(ya, frame), clipped: ya.scrollHeight > ya.clientHeight + 1 || ya.scrollWidth > ya.clientWidth + 1 };
    }
    var strata = q(".e-strata");
    if (strata) {
      var pieces = all(frame, ".e-strata .e-hbar").map(function (p) { var b = box(p, frame); b.cls = p.className.replace("e-hbar e-hbar-room", "").trim(); return b; });
      var L = 1e9, T = 1e9, Rr = -1e9, B = -1e9, area = 0;
      pieces.forEach(function (p) { L = Math.min(L, p.x); T = Math.min(T, p.y); Rr = Math.max(Rr, p.r); B = Math.max(B, p.b); area += p.w * p.h; });
      out.gauge = {
        unit: strata.getAttribute("data-unit"), count: strata.getAttribute("data-count"), pieces: pieces.length,
        bounds: pieces.length ? { x: L, y: T, r: Rr, b: B, w: r1(Rr - L), h: r1(B - T) } : null, area: Math.round(area),
        list: pieces.map(function (p) { return (p.cls || "sq") + " " + p.w + "x" + p.h + "@" + p.x + "," + p.y; }).join(" | "),
      };
      if (nc && pieces.length) {
        var nb = out.nameCtl;
        out.gauge.overNameCtl = pieces.filter(function (p) { var i = inter(p, nb); return i.w > 0.2 && i.h > 0.2; }).map(function (p) { return p.cls + "@" + p.x + "," + p.y; });
      }
    }
    ["head", "foot"].forEach(function (where) {
      var p = q(".e-pile-" + where);
      if (!p) { out["pile_" + where] = null; return; }
      var hist = {};
      all(p, ".e-brick").forEach(function (b) { var k = b.className.replace("e-brick", "").trim(); hist[k] = (hist[k] || 0) + 1; });
      var pb = box(p, frame);
      var o = { box: pb, messages: Number(p.getAttribute("data-messages")), bricks: Number(p.getAttribute("data-bricks")), courses: Number(p.getAttribute("data-courses")), colours: hist };
      // What the pile lies over: anything painted in the conversation whose box meets the pile's.
      var hits = [];
      all(frame, ".e-main .e-knot, .e-main .e-hbar, .e-main .e-branch, .e-main .e-thread, .e-main .e-mark, .e-main .e-hop, .e-main .e-hop-v, .e-main .e-vline-old, .e-main .e-strip-band, .e-main .e-card, .e-main .e-below").forEach(function (el) {
        if (p.contains(el) || el.closest(".e-card-spacer")) return;
        var b = box(el, frame), i = inter(b, pb);
        if (i.w > 0.2 && i.h > 0.2) hits.push(el.className.split(" ").slice(0, 2).join(".") + " " + b.w + "x" + b.h + "@" + b.x + "," + b.y + " over by " + r1(i.w) + "x" + r1(i.h));
      });
      // Text that the pile's box meets.
      var walker = document.createTreeWalker(q(".e-main"), NodeFilter.SHOW_TEXT), n;
      while ((n = walker.nextNode())) {
        if (!n.nodeValue.trim() || n.parentElement.closest(".e-card-spacer")) continue;
        var rg = document.createRange(); rg.selectNodeContents(n);
        var rc = rg.getBoundingClientRect(); if (rc.width < 0.5) continue;
        var fr = frame.getBoundingClientRect(), z = scale(frame);
        var tb = { x: (rc.left - fr.left) / z, y: (rc.top - fr.top) / z, r: (rc.right - fr.left) / z, b: (rc.bottom - fr.top) / z };
        var it = inter(tb, pb);
        if (it.w > 0.2 && it.h > 0.2) hits.push("TEXT " + n.nodeValue.trim().slice(0, 24));
      }
      o.liesOver = hits;
      out["pile_" + where] = o;
    });
    if (main) {
      var mb = out.main;
      var msgs = all(frame, ".e-main .e-msg");
      var full = 0, part = 0, off = 0, firstTop = null, covers = [".e-card", ".e-strip-band", ".e-below"].map(function (s) { var e = q(".e-main > " + s); return e ? box(e, frame) : null; }).filter(Boolean), under = 0;
      msgs.forEach(function (m) {
        var b = box(m, frame);
        if (b.b <= mb.y + 0.5) { off += 1; return; }
        if (covers.some(function (c) { var i = inter(b, c); return i.w > 0.6 && i.h > 0.6; })) { under += 1; return; }
        if (b.y >= mb.y - 0.5 && b.b <= mb.b + 0.5) { full += 1; if (firstTop === null) firstTop = b.y; } else part += 1;
      });
      out.msgs = { total: msgs.length, whole: full, partly: part, underSomething: under, scrolledOff: off, firstWholeTop: firstTop };
      if (msgs.length) { var lb = box(msgs[msgs.length - 1], frame); out.lastMsgBottom = lb.b; }
      out.silences = all(frame, ".e-main .e-silence").map(function (s) { return s.getAttribute("data-silence-ticks") + "t/" + box(s, frame).h; }).join(" ");
      out.rows = { change: all(frame, ".e-main .e-change").length, life: all(frame, ".e-main .e-life").map(function (l) { return l.className.replace("e-life ", "") + " h" + box(l, frame).h; }).join(" ") };
      var card = q(".e-main > .e-card");
      if (card) out.card = { cls: card.className, box: box(card, frame) };
    }
    return out;
  };

  R.heads = function (scenes) {
    return scenes.map(function (s) { var f = frameOf(s); f.scrollIntoView({ block: "start", behavior: "instant" }); return R.head(f); });
  };

  /** Type in use, by class: size, line height, weight, face. */
  R.type = function () {
    var o = {};
    Array.prototype.forEach.call(document.querySelectorAll(".frame-page *"), function (el) {
      var has = Array.prototype.some.call(el.childNodes, function (n) { return n.nodeType === 3 && n.nodeValue.trim(); });
      if (!has || el.closest(".e-card-spacer")) return;
      var cs = getComputedStyle(el);
      var k = el.className.split(" ")[0] || el.tagName.toLowerCase();
      var v = parseFloat(cs.fontSize) + "/" + cs.lineHeight + " " + cs.fontWeight + " " + cs.fontFamily.split(",")[0].replace(/"/g, "");
      (o[k] = o[k] || {})[v] = ((o[k] || {})[v] || 0) + 1;
    });
    return o;
  };

  /** Members' figures: the shape set as the direction deals it, re-made here from the same rule. */
  var MARKS = (function () {
    function bit(r, c) { return 1 << (r * 3 + c); }
    function has(m, r, c) { return (m & bit(r, c)) !== 0; }
    function rot(m) { var o = 0; for (var r = 0; r < 3; r++) for (var c = 0; c < 3; c++) if (has(m, r, c)) o |= bit(c, 2 - r); return o; }
    function flip(m) { var o = 0; for (var r = 0; r < 3; r++) for (var c = 0; c < 3; c++) if (has(m, r, c)) o |= bit(r, 2 - c); return o; }
    function pop(m) { var n = 0; while (m) { n += m & 1; m >>= 1; } return n; }
    function connected(m) {
      var start = 0; while (!(m & (1 << start))) start++;
      var seen = 1 << start, stack = [start];
      while (stack.length) {
        var i = stack.pop(), r = Math.floor(i / 3), c = i % 3;
        [[r - 1, c], [r + 1, c], [r, c - 1], [r, c + 1]].forEach(function (p) {
          if (p[0] < 0 || p[0] > 2 || p[1] < 0 || p[1] > 2) return;
          var j = p[0] * 3 + p[1];
          if ((m & (1 << j)) && !(seen & (1 << j))) { seen |= 1 << j; stack.push(j); }
        });
      }
      return seen === m;
    }
    function corner(m) {
      while (!(m & (bit(0, 0) | bit(0, 1) | bit(0, 2)))) m >>= 3;
      while (!(m & (bit(0, 0) | bit(1, 0) | bit(2, 0)))) m = ((m & ~(bit(0, 0) | bit(1, 0) | bit(2, 0))) >> 1);
      return m;
    }
    function free(m) { var best = corner(m), x = m; for (var i = 0; i < 4; i++) { x = rot(x); best = Math.min(best, corner(x), corner(flip(x))); } return best; }
    function offCentre(m) { var sr = 0, sc = 0, n = 0; for (var r = 0; r < 3; r++) for (var c = 0; c < 3; c++) if (has(m, r, c)) { sr += r; sc += c; n++; } return Math.abs(sr / n - 1) + Math.abs(sc / n - 1); }
    var classes = {};
    for (var m = 1; m < 512; m++) { var k = pop(m); if (k < 3 || k > 6 || !connected(m)) continue; var f = free(m); (classes[f] = classes[f] || { size: k, all: [] }).all.push(m); }
    var bySize = { 3: [], 4: [], 5: [], 6: [] };
    Object.keys(classes).sort(function (a, b) { return a - b; }).forEach(function (f) { var cl = classes[f]; cl.all.sort(function (a, b) { return offCentre(a) - offCentre(b) || a - b; }); bySize[cl.size].push(cl); });
    var order = [];
    for (var i = 0; order.length < Object.keys(classes).length; i++) [3, 4, 5, 6].forEach(function (s) { if (bySize[s][i]) order.push(bySize[s][i]); });
    var out = order.map(function (cl) { return cl.all[0]; });
    for (var j = 1; ; j++) { var any = false; order.forEach(function (cl) { if (cl.all[j] !== undefined) { out.push(cl.all[j]); any = true; } }); if (!any) break; }
    return { list: out, pop: pop, free: free, corner: corner, classes: Object.keys(classes).length };
  })();
  R.MARKS = MARKS;
  function art(m) { return [0, 1, 2].map(function (r) { return [0, 1, 2].map(function (c) { return m & (1 << (r * 3 + c)) ? "#" : "."; }).join(""); }).join("/"); }
  function ham(a, b) { return MARKS.pop(a ^ b); }

  /** The figures of one scene's room, from the cue numbers, checked against what is drawn. */
  R.figures = function (scene) {
    var m = modelOf(scene), N = MARKS.list.length;
    var mem = m.room.members.map(function (x) {
      var mask = MARKS.list[x.cue % N];
      return { name: x.nickname, cue: x.cue, colour: x.cue % 3, away: x.isAway, reader: x.isReader, mask: mask, bar: Math.floor(x.cue / N) % 2, free: MARKS.free(mask), cells: MARKS.pop(mask) };
    });
    function distinct(key) { var o = {}; mem.forEach(function (x) { o[key(x)] = 1; }); return Object.keys(o).length; }
    var perColour = [0, 0, 0]; mem.forEach(function (x) { perColour[x.colour] += 1; });
    var sameShapeDifferentColourOnly = 0, oneApartAll = 0, oneApartSameColour = 0, turnedAll = 0, turnedSameColour = 0;
    for (var i = 0; i < mem.length; i++) for (var j = i + 1; j < mem.length; j++) {
      var a = mem[i], b = mem[j];
      if (a.mask === b.mask && a.bar === b.bar) sameShapeDifferentColourOnly += 1;
      else {
        if (a.mask !== b.mask && ham(a.mask, b.mask) === 1) { oneApartAll += 1; if (a.colour === b.colour) oneApartSameColour += 1; }
        if (a.mask !== b.mask && a.free === b.free) { turnedAll += 1; if (a.colour === b.colour) turnedSameColour += 1; }
      }
    }
    // Against the page: every drawn figure with a cue: its colour class and its coloured cells.
    var frame = frameOf(scene), drawn = 0, wrongColour = 0, sizes = {}, colouredCells = {}, wrongShape = 0;
    all(frame, ".e-mark[data-cue]").forEach(function (node) {
      if (node.closest(".e-card-spacer")) return;
      var cue = Number(node.getAttribute("data-cue"));
      var side = parseFloat(node.style.width);
      sizes[side] = (sizes[side] || 0) + 1;
      drawn += 1;
      var cells = all(node, ".e-cell").filter(function (c) { return !c.classList.contains("e-cell-bar"); });
      var col = cells.filter(function (c) { return c.classList.contains("e-cell-c"); });
      var k = cells.length + ":" + col.length; colouredCells[k] = (colouredCells[k] || 0) + 1;
      if (col.some(function (c) { return !c.classList.contains("e-c" + (cue % 3)); })) wrongColour += 1;
      if (cells.length !== MARKS.pop(MARKS.list[cue % N])) wrongShape += 1;
    });
    return {
      scene: scene, members: mem.length, setSize: N, freeShapes: MARKS.classes,
      distinctWithColour: distinct(function (x) { return x.mask + "/" + x.bar + "/" + x.colour; }),
      distinctWithoutColour: distinct(function (x) { return x.mask + "/" + x.bar; }),
      distinctShapesIgnoringBar: distinct(function (x) { return String(x.mask); }),
      distinctTurnedMirroredMoved: distinct(function (x) { return String(x.free); }),
      perColour: perColour, withBar: mem.filter(function (x) { return x.bar; }).length,
      cellsHistogram: (function () { var o = {}; mem.forEach(function (x) { o[x.cells] = (o[x.cells] || 0) + 1; }); return o; })(),
      pairsSameFigureButColour: sameShapeDifferentColourOnly,
      pairsOneSquareApart: oneApartAll, ofThoseSameColour: oneApartSameColour,
      pairsTurnedOrMirrored: turnedAll, ofThoseSameColourTurned: turnedSameColour,
      drawn: drawn, drawnSizes: sizes, cellsToColoured: colouredCells, wrongColour: wrongColour, wrongShape: wrongShape,
      list: mem.length <= 20 ? mem.map(function (x) { return x.cue + " c" + x.colour + " " + x.name + " " + art(x.mask) + (x.away ? " away" : "") + (x.reader ? " READER" : ""); }) : undefined,
    };
  };

  /** The run of senders in the messages a frame shows whole: who, which colour, and how far to their next message. */
  R.senders = function (scene) {
    var frame = frameOf(scene), m = modelOf(scene);
    frame.scrollIntoView({ block: "start", behavior: "instant" });
    var mb = box(frame.querySelector(".e-main"), frame);
    var rows = all(frame, ".e-main .e-msg").filter(function (r) { var b = box(r, frame); return b.y >= mb.y - 0.5 && b.b <= mb.b + 0.5; });
    var seq = rows.map(function (r) {
      var mk = r.querySelector(".e-mark");
      var nm = r.querySelector(".e-sender, .e-inline-name");
      return { cue: mk ? Number(mk.getAttribute("data-cue")) : null, own: r.classList.contains("e-msg-own"), head: !!mk, name: nm ? nm.textContent : null, y: box(r, frame).y };
    });
    var heads = seq.filter(function (s) { return s.head; });
    var colours = heads.map(function (s) { return s.own ? "o" : String(s.cue % 3); });
    var sameAsPrev = 0; for (var i = 1; i < heads.length; i++) if (!heads[i].own && !heads[i - 1].own && heads[i].cue % 3 === heads[i - 1].cue % 3 && heads[i].cue !== heads[i - 1].cue) sameAsPrev += 1;
    var speakers = {}; heads.forEach(function (s) { speakers[s.cue] = (speakers[s.cue] || 0) + 1; });
    var perColourSpeakers = { 0: {}, 1: {}, 2: {} }; heads.forEach(function (s) { if (!s.own) perColourSpeakers[s.cue % 3][s.cue] = 1; });
    return {
      scene: scene, wholeRows: seq.length, headers: heads.length, colourRun: colours.join(""),
      distinctSpeakersInView: Object.keys(speakers).length,
      speakersPerColourInView: [0, 1, 2].map(function (c) { return Object.keys(perColourSpeakers[c]).length; }),
      neighbouringHeadersDifferentPeopleSameColour: sameAsPrev,
      speakersSeenMoreThanOnce: Object.keys(speakers).filter(function (k) { return speakers[k] > 1; }).length,
    };
  };

  /** Geometry of the conversation's columns: where figures, names and words start. */
  R.columns = function (scene) {
    var frame = frameOf(scene);
    frame.scrollIntoView({ block: "start", behavior: "instant" });
    function xs(sel) { var o = {}; all(frame, sel).forEach(function (e) { if (e.closest(".e-card-spacer")) return; var b = box(e, frame); var k = b.x + " w" + b.w + " h" + b.h; o[k] = (o[k] || 0) + 1; }); return o; }
    function tx(sel) { var o = {}; all(frame, sel).forEach(function (e) { if (e.closest(".e-card-spacer")) return; var rg = document.createRange(); rg.selectNodeContents(e); var rc = rg.getClientRects()[0]; if (!rc) return; var k = r1((rc.left - frame.getBoundingClientRect().left) / scale(frame)); o[k] = (o[k] || 0) + 1; }); return o; }
    return { scene: scene, marks: xs(".e-main .e-msg .e-mark"), text: tx(".e-main .e-text"), sender: tx(".e-main .e-sender"), changeText: tx(".e-main .e-change-text"), lifeNames: tx(".e-main .e-life-names, .e-main .e-life-new"), none: tx(".e-main .e-none-text") };
  };

  R.loaded = true;
})();
