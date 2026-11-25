/*
 * The re-check critic's measuring script for direction e, round 3's fix round.
 * Loaded by a script tag into sheet.html or one.html in the critic's own
 * browser tab, after tools/measure.js (window.CRIT), round3-tools/measure3.js
 * (window.R3) and, for probes, tools/probe.js (window.PROBE) and
 * round3-tools/probe3.js (window.P3). It only reads: computed styles,
 * rectangles, inline styles and the model. It changes the scroll position, and
 * in this tab only it wraps the document's two hit-test calls so that a point
 * outside the window can be tested (the window is 633 high, a frame 915).
 * Nothing is written to disk and no file is changed.
 */
(function () {
  "use strict";
  var RC = (window.RC = {});
  function r1(v) { return Math.round(v * 10) / 10; }

  // ---- hit tests anywhere on the page ------------------------------------------
  var origMany = Document.prototype.elementsFromPoint, origOne = Document.prototype.elementFromPoint;
  function withPoint(x, y, fn) {
    if (y >= 0 && y < window.innerHeight && x >= 0 && x < window.innerWidth) return fn(x, y);
    var sx = window.scrollX, sy = window.scrollY;
    window.scrollTo({ left: sx + x - window.innerWidth / 2, top: sy + y - window.innerHeight / 2, behavior: "instant" });
    var dx = window.scrollX - sx, dy = window.scrollY - sy;
    var res = fn(x - dx, y - dy);
    window.scrollTo({ left: sx, top: sy, behavior: "instant" });
    return res;
  }
  document.elementsFromPoint = function (x, y) { return withPoint(x, y, function (a, b) { return origMany.call(document, a, b); }); };
  document.elementFromPoint = function (x, y) { return withPoint(x, y, function (a, b) { return origOne.call(document, a, b); }); };
  RC.hitTestPatched = true;

  // ---- frames --------------------------------------------------------------------
  function frameOf(scene) {
    return Array.prototype.filter.call(document.querySelectorAll(".frame"), function (f) { return f.getAttribute("data-scene") === scene; })[0];
  }
  function scale(frame) { var w = parseFloat(frame.style.width) || 412; return frame.getBoundingClientRect().width / w; }
  function box(el, frame) {
    var fr = frame.getBoundingClientRect(), z = scale(frame), r = el.getBoundingClientRect();
    return { x: r1((r.left - fr.left) / z), y: r1((r.top - fr.top) / z), w: r1(r.width / z), h: r1(r.height / z), r: r1((r.right - fr.left) / z), b: r1((r.bottom - fr.top) / z) };
  }
  function all(root, sel) { return Array.prototype.slice.call(root.querySelectorAll(sel)); }
  function live(el) { return !el.closest(".e-overlay-spacer"); }
  function inter(a, b) { return { w: Math.min(a.r, b.r) - Math.max(a.x, b.x), h: Math.min(a.b, b.b) - Math.max(a.y, b.y) }; }
  function modelOf(scene) { return window.pageModel(window.SCENES.filter(function (x) { return x.name === scene; })[0]); }
  function copy(v) { return JSON.parse(JSON.stringify(v)); }
  RC.frameOf = frameOf; RC.box = box; RC.modelOf = modelOf; RC.copy = copy;

  // ---- the pile, read from its inline styles (works on a node that is not on the page) ----
  function kindOf(n) { return n.classList.contains("e-hundred") ? "H" : n.classList.contains("e-slab") ? "S" : n.classList.contains("e-brick") ? "B" : "?"; }
  function colourOf(n) { return n.classList.contains("e-brick-own") ? "own" : n.classList.contains("e-c0") ? "c0" : n.classList.contains("e-c1") ? "c1" : n.classList.contains("e-c2") ? "c2" : "-"; }
  RC.pieces = function (pile) {
    return Array.prototype.map.call(pile.children, function (n) {
      return { k: kindOf(n), c: colourOf(n), x: parseFloat(n.style.left), y: parseFloat(n.style.top), w: parseFloat(n.style.width), h: parseFloat(n.style.height) };
    });
  };
  /** Drawn weight of a pile: filled pixels (bricks), and the pixels of an outline 1.5 thick (slabs and bars). */
  RC.pileInfo = function (pile) {
    if (!pile) return null;
    var ps = RC.pieces(pile), o = { messages: Number(pile.getAttribute("data-messages")), place: pile.getAttribute("data-place"), height: parseFloat(pile.style.height), H: 0, S: 0, B: 0, colours: {}, filled: 0, outline: 0, boxed: 0 };
    ps.forEach(function (p) {
      o[p.k] += 1;
      if (p.k === "B") { o.filled += p.w * p.h; o.colours[p.c] = (o.colours[p.c] || 0) + 1; }
      else { var inner = Math.max(0, p.w - 3) * Math.max(0, p.h - 3); o.outline += p.w * p.h - inner; o.boxed += p.w * p.h; }
    });
    o.ink = r1(o.filled + o.outline);
    o.sig = ps.map(function (p) { return p.k + (p.k === "B" ? ":" + p.c : "") + "@" + p.x + "," + p.y; }).join(" ");
    return o;
  };
  function headPile(root) { return all(root, ".e-pile-head").filter(live)[0] || null; }
  function footPile(root) { return all(root, ".e-pile-foot").filter(live)[0] || null; }
  RC.headPile = headPile; RC.footPile = footPile;

  /** The direction drawn from a model, not put on the page. */
  RC.detached = function (model, opts) {
    opts = opts || {};
    var kb = !!opts.keyboard;
    var env = { appearance: opts.appearance || "light", width: opts.width || 412, height: 915 - (kb ? 300 : 0), insets: { top: opts.noInset ? 0 : 40, bottom: kb ? 0 : 24 }, keyboardHeight: kb ? 300 : 0 };
    return window.DIRECTIONS.e.render(model, env);
  };

  /** A model of the long conversation cut to its first n messages, the reader at the newest. */
  RC.cutTo = function (n, scene) {
    var m = copy(modelOf(scene || "long-conversation"));
    m.messages = m.messages.slice(0, n);
    m.ui.readingOlder = null;
    return m;
  };
  /** The long conversation (first n messages) with the bottom of the view at message k (1-based). */
  RC.viewAt = function (n, k, scene) {
    var m = RC.cutTo(n, scene);
    if (k < n) m.ui.readingOlder = { newBelow: 0, lastSeenKey: m.messages[n - 1].key, firstKeyInView: m.messages[Math.max(0, k - 12)].key, lastKeyInView: m.messages[k - 1].key };
    return m;
  };

  /** Bricks of a pile keyed by the message each stands for, given the list the pile was made from. */
  function bricksByMessage(pile, firstNumber) {
    var o = {};
    if (!pile) return o;
    var n = Number(pile.getAttribute("data-messages"));
    var bricks = RC.pieces(pile).filter(function (p) { return p.k === "B"; });
    bricks.forEach(function (p, i) { o[firstNumber + n - bricks.length + i] = p.c + "@" + p.x + "," + p.y; });
    return o;
  }

  /** Arrivals: the head at every length from a to b, the reader at the newest. */
  RC.sweepArrivals = function (a, b, scene) {
    var rows = [], prev = null, noChange = [], moved = [], recoloured = [], shrank = [], lighter = [], maxH = 0, maxAt = 0, maxFilled = 0;
    for (var n = a; n <= b; n++) {
      var node = RC.detached(RC.cutTo(n, scene));
      var info = RC.pileInfo(headPile(node));
      var by = bricksByMessage(headPile(node), 1);
      var row = { n: n, place: info ? info.place : "-", h: info ? info.height : 0, B: info ? info.B : 0, S: info ? info.S : 0, H: info ? info.H : 0, ink: info ? info.ink : 0, filled: info ? info.filled : 0, sig: info ? info.sig : "" };
      if (row.h > maxH) { maxH = row.h; maxAt = n; }
      maxFilled = Math.max(maxFilled, row.B);
      if (prev) {
        if (prev.row.sig === row.sig) noChange.push(n);
        if (row.h < prev.row.h) shrank.push(prev.row.n + ">" + n + ": " + prev.row.h + ">" + row.h);
        if (row.ink < prev.row.ink) lighter.push(prev.row.n + ">" + n + ": " + prev.row.ink + ">" + row.ink);
        Object.keys(by).forEach(function (k) {
          if (prev.by[k] === undefined) return;
          var was = prev.by[k].split("@"), is = by[k].split("@");
          if (was[0] !== is[0]) recoloured.push(n + ": message " + k);
          if (was[1] !== is[1]) moved.push(n + ": message " + k + " " + was[1] + ">" + is[1]);
        });
      }
      rows.push(row);
      prev = { row: row, by: by };
    }
    RC._arrivals = rows;
    return { from: a, to: b, lengths: rows.length, arrivalsThatLeaveTheHeadUnchanged: noChange, bricksThatMovedWhileKept: moved.length, bricksRecolouredWhileKept: recoloured.length, examplesMoved: moved.slice(0, 6), tallest: maxH + " at " + maxAt, mostFilledBricks: maxFilled, arrivalsAtWhichThePileGetsShorter: shrank.length, shorter: shrank, arrivalsAtWhichItsDrawnWeightFalls: lighter.length, lighter: lighter };
  };

  /** Scrolling back through a conversation of n: the head and the foot with the view's bottom at k, k from n down to 1. */
  RC.sweepScroll = function (n, scene) {
    var rows = [], prev = null, headSame = [], footSame = [], headTaller = [], footMoved = 0, footMovedSteps = 0, headMoved = 0, footRecol = 0, maxFoot = 0, maxHead = 0;
    for (var k = n; k >= 1; k--) {
      var node = RC.detached(RC.viewAt(n, k, scene));
      var hp = headPile(node), fp = footPile(node);
      var hi = RC.pileInfo(hp), fi = RC.pileInfo(fp);
      var hb = bricksByMessage(hp, 1), fb = bricksByMessage(fp, k + 1);
      var row = { k: k, head: hi ? hi.place : "-", hh: hi ? hi.height : 0, hsig: hi ? hi.sig : "", hink: hi ? hi.ink : 0, foot: fi ? fi.place : "-", fh: fi ? fi.height : 0, fsig: fi ? fi.sig : "", fink: fi ? fi.ink : 0 };
      maxFoot = Math.max(maxFoot, row.fh); maxHead = Math.max(maxHead, row.hh);
      if (prev) {
        if (prev.row.hsig === row.hsig) headSame.push(k);
        if (prev.row.fsig === row.fsig) footSame.push(k);
        if (row.hh > prev.row.hh) headTaller.push(prev.row.k + ">" + k + ": " + prev.row.hh + ">" + row.hh);
        var stepMoved = 0;
        Object.keys(fb).forEach(function (key) {
          if (prev.fb[key] === undefined) return;
          var was = prev.fb[key].split("@"), is = fb[key].split("@");
          if (was[1] !== is[1]) { footMoved += 1; stepMoved += 1; }
          if (was[0] !== is[0]) footRecol += 1;
        });
        if (stepMoved) footMovedSteps += 1;
        Object.keys(hb).forEach(function (key) { if (prev.hb[key] !== undefined && prev.hb[key] !== hb[key]) headMoved += 1; });
      }
      rows.push(row);
      prev = { row: row, hb: hb, fb: fb };
    }
    RC._scroll = rows;
    return { messages: n, steps: rows.length - 1, stepsThatLeaveTheHeadUnchanged: headSame, stepsThatLeaveTheFootUnchanged: footSame.length, headBricksThatMovedOrRecolouredWhileKept: headMoved, stepsBackAtWhichTheHeadGetsTaller: headTaller.length, taller: headTaller, footBricksMovedWhileKept: footMoved, stepsInWhichAFootBrickMoved: footMovedSteps, footBricksRecoloured: footRecol, tallestHead: maxHead, tallestFoot: maxFoot };
  };

  // ---- one drawn frame: the bar, the head, the piles, the messages in view ---------------
  RC.head = function (frame) {
    var out = { scene: frame.getAttribute("data-scene") };
    function q(sel) { return all(frame, sel).filter(live)[0] || null; }
    var bar = q(".e-bar"), main = q(".e-main"), comp = q(".e-composer");
    if (bar) out.bar = box(bar, frame);
    if (main) out.main = box(main, frame);
    if (comp) out.composer = box(comp, frame);
    var rn = q(".e-bar .e-room-name"), age = q(".e-bar .e-age"), rl = q(".e-roomline"), facts = q(".e-bar .e-facts"), row = q(".e-bar-row");
    function natural(el) { var g = document.createRange(); g.selectNodeContents(el); return r1(g.getBoundingClientRect().width / scale(frame)); }
    if (rn) out.roomName = { text: rn.textContent, box: box(rn, frame), natural: natural(rn), cut: rn.scrollWidth > rn.clientWidth + 0.5 };
    if (age) out.age = { text: age.textContent, box: box(age, frame), natural: natural(age) };
    if (rn && age) out.nameToAge = r1(out.age.box.x - (out.roomName.box.x + Math.min(out.roomName.natural, out.roomName.box.w)));
    if (rl) out.roomline = { box: box(rl, frame), cut: rl.scrollWidth > rl.clientWidth + 0.5 };
    if (facts) out.facts = { text: facts.textContent, box: box(facts, frame), cut: facts.scrollWidth > facts.clientWidth + 0.5 };
    if (row) out.row = box(row, frame);
    var nc = q(".e-name-ctl"), mc = q(".e-members-ctl");
    if (nc) out.nameCtl = box(nc, frame);
    if (mc) out.membersCtl = box(mc, frame);
    var strata = q(".e-strata");
    if (strata) {
      var pieces = all(frame, ".e-strata .e-hbar").map(function (p) { return box(p, frame); });
      var B = -1e9, area = 0;
      pieces.forEach(function (p) { B = Math.max(B, p.b); area += p.w * p.h; });
      out.gauge = { unit: strata.getAttribute("data-unit"), count: strata.getAttribute("data-count"), pieces: pieces.length, lowest: pieces.length ? B : null, brass: Math.round(area) };
    }
    var hp = headPile(frame), fp = footPile(frame);
    out.pileHead = hp ? Object.assign(RC.pileInfo(hp), { box: box(hp, frame) }) : null;
    out.pileFoot = fp ? Object.assign(RC.pileInfo(fp), { box: box(fp, frame) }) : null;
    if (out.pileHead) delete out.pileHead.sig;
    if (out.pileFoot) delete out.pileFoot.sig;
    if (main) {
      var mb = out.main;
      var covers = all(frame, ".e-overlay .e-card, .e-strip-band, .e-overlay .e-below").filter(live).map(function (e) { return box(e, frame); });
      var msgs = all(frame, ".e-transcript .e-msg").filter(live);
      var full = 0, part = 0, off = 0, under = 0, firstTop = null;
      msgs.forEach(function (m) {
        var b = box(m, frame);
        if (b.b <= mb.y + 0.5) { off += 1; return; }
        if (covers.some(function (c) { var i = inter(b, c); return i.w > 0.6 && i.h > 0.6; })) { under += 1; return; }
        if (b.y >= mb.y - 0.5 && b.b <= mb.b + 0.5) { full += 1; if (firstTop === null) firstTop = b.y; } else part += 1;
      });
      out.msgs = { total: msgs.length, whole: full, partly: part, underSomething: under, scrolledOff: off, firstWholeTop: firstTop };
      if (msgs.length) out.lastMsgBottom = box(msgs[msgs.length - 1], frame).b;
      out.silences = all(frame, ".e-transcript .e-silence").filter(live).map(function (s) { return s.getAttribute("data-silence-ticks") + "t/" + box(s, frame).h; }).join(" ");
      var ov = q(".e-overlay");
      if (ov) {
        out.overlay = { box: box(ov, frame) };
        var card = all(ov, ".e-card")[0], below = all(ov, ".e-below")[0];
        if (card) out.overlay.card = box(card, frame);
        if (below) out.overlay.below = box(below, frame);
      }
    }
    return out;
  };
  RC.heads = function (scenes) { return scenes.map(function (s) { var f = frameOf(s); f.scrollIntoView({ block: "start", behavior: "instant" }); return RC.head(f); }); };

  // ---- what stands where the head's pile is: over it, under it, and what it covers ---------
  RC.overPile = function (frame) {
    var hp = headPile(frame);
    if (!hp) return null;
    var pb = box(hp, frame), fr = frame.getBoundingClientRect(), z = scale(frame);
    var pieces = all(hp, ".e-hundred, .e-slab, .e-brick").map(function (p) { var b = box(p, frame); b.k = kindOf(p); return b; });
    var out = { scene: frame.getAttribute("data-scene"), pile: pb.w + "x" + pb.h + "@" + pb.x + "," + pb.y, onTop: [], underneath: [], piecesCovered: [] };
    all(frame, ".e-transcript .e-knot, .e-transcript .e-hbar, .e-transcript .e-branch, .e-transcript .e-thread, .e-transcript .e-hop, .e-transcript .e-hop-v, .e-transcript .e-vline").filter(live).forEach(function (el) {
      var b = box(el, frame), i = inter(b, pb);
      if (!(i.w > 0.2 && i.h > 0.2)) return;
      // A point of the thing inside the pile's box.
      var px = (Math.max(b.x, pb.x) + Math.min(b.r, pb.r)) / 2, py = (Math.max(b.y, pb.y) + Math.min(b.b, pb.b)) / 2;
      var stack = document.elementsFromPoint(fr.left + px * z, fr.top + py * z);
      var first = stack.filter(function (e) { var cs = getComputedStyle(e); var bg = cs.backgroundColor; var hasFill = bg && bg !== "rgba(0, 0, 0, 0)" && bg !== "transparent"; var hasEdge = ["Top", "Right", "Bottom", "Left"].some(function (s) { return parseFloat(cs["border" + s + "Width"]) > 0 && cs["border" + s + "Style"] !== "none"; }); return hasFill || hasEdge; })[0];
      var name = el.className.split(" ").slice(0, 2).join(".");
      var where = name + " " + b.w + "x" + b.h + "@" + b.x + "," + b.y + " (in the pile's box by " + r1(i.w) + "x" + r1(i.h) + ")";
      if (first === el || el.contains(first)) out.onTop.push(where); else out.underneath.push(where + " under " + (first ? first.className.split(" ").slice(0, 2).join(".") : "nothing"));
      if (first === el || el.contains(first)) pieces.forEach(function (p) { var j = inter(b, p); if (j.w > 0.2 && j.h > 0.2) out.piecesCovered.push(name + " covers " + p.k + " by " + r1(j.w) + "x" + r1(j.h) + " of " + p.w + "x" + p.h); });
    });
    return out;
  };

  // ---- rows before a join: the two lines, row by row ------------------------------------------
  RC.joinLines = function (frame) {
    var rows = all(frame, ".e-transcript > *").filter(live);
    var out = [], cs = getComputedStyle;
    rows.forEach(function (row) {
      if (!row.classList.contains("e-before-join") && !row.classList.contains("e-life-join")) return;
      var rb = box(row, frame);
      var lines = all(row, ".e-vline, .e-branch, .e-hbar-old").map(function (l) {
        var b = box(l, frame), s = cs(l);
        var colour = parseFloat(s.borderLeftWidth) > 0 && s.borderLeftStyle !== "none" ? s.borderLeftStyle + " " + s.borderLeftColor : s.backgroundColor;
        return l.className.replace("e-vline ", "") + " x" + b.x + " y" + b.y + ".." + b.b + " " + colour;
      });
      out.push({ row: row.className.split(" ").slice(0, 2).join("."), y: rb.y + ".." + rb.b, ticks: all(row, ".e-hbar-tick").map(function (t) { var b = box(t, frame); return b.x + ".." + b.r; })[0] || null, lines: lines });
    });
    return out;
  };

  // ---- a room's name, wherever it is drawn ------------------------------------------------------
  RC.roomNames = function (frame) {
    var m = null;
    try { m = modelOf(frame.getAttribute("data-scene")); } catch (e) { m = null; }
    var names = {};
    if (m && m.room && m.room.name) names[m.room.name] = "room";
    if (m && m.previous && m.previous.name) names[m.previous.name] = "previous room";
    var out = [];
    var walker = document.createTreeWalker(frame.querySelector(".frame-page"), NodeFilter.SHOW_TEXT), n;
    while ((n = walker.nextNode())) {
      var t = n.nodeValue;
      if (!t.trim() || !live(n.parentElement)) continue;
      Object.keys(names).forEach(function (name) {
        if (t.indexOf(name) < 0) return;
        var el = n.parentElement, s = getComputedStyle(el), b = box(el, frame);
        var sib = el.nextElementSibling, prev = el.previousElementSibling;
        out.push({ which: names[name], alone: t.trim() === name, text: t.trim().slice(0, 60), cls: el.className, colour: s.color, struck: s.textDecorationLine, font: s.fontWeight + " " + s.fontSize + "/" + s.lineHeight, at: b.x + "," + b.y + " " + b.w + "x" + b.h, before: prev ? prev.textContent.slice(0, 30) : null, after: sib ? sib.textContent.slice(0, 30) : null });
      });
    }
    return out;
  };

  RC.loaded = true;
})();
