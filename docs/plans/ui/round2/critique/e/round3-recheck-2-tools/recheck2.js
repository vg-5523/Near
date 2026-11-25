/*
 * The second re-check critic's measuring script for direction e, round 3's
 * second fix round. Loaded by a script tag into sheet.html or one.html in the
 * critic's own browser tab, after tools/measure.js (window.CRIT),
 * tools/probe.js (window.PROBE) and round3-recheck-tools/recheck.js
 * (window.RC, which also wraps the two hit-test calls so that a point outside
 * the window can be tested). It only reads: computed styles, rectangles,
 * inline styles and the model. In this tab only it sets
 * window.DIRECTIONS.e.options (the direction's own switch) and draws the
 * direction again from copies of a scene's model. Nothing is written to disk
 * and no file is changed.
 */
(function () {
  "use strict";
  var K = (window.RC2 = {});
  function r1(v) { return Math.round(v * 10) / 10; }
  function r2(v) { return Math.round(v * 100) / 100; }
  function copy(v) { return JSON.parse(JSON.stringify(v)); }
  function all(root, sel) { return Array.prototype.slice.call(root.querySelectorAll(sel)); }
  function live(el) { return !el.closest(".e-overlay-spacer"); }
  function modelOf(scene) { return window.pageModel(window.SCENES.filter(function (x) { return x.name === scene; })[0]); }
  function frameOf(scene) { return Array.prototype.filter.call(document.querySelectorAll(".frame"), function (f) { return f.getAttribute("data-scene") === scene; })[0]; }
  function scale(frame) { var w = parseFloat(frame.style.width) || 412; return frame.getBoundingClientRect().width / w; }
  function box(el, frame) {
    var fr = frame.getBoundingClientRect(), z = scale(frame), r = el.getBoundingClientRect();
    return { x: r1((r.left - fr.left) / z), y: r1((r.top - fr.top) / z), w: r1(r.width / z), h: r1(r.height / z), r: r1((r.right - fr.left) / z), b: r1((r.bottom - fr.top) / z) };
  }
  function inter(a, b) { return { w: Math.min(a.r, b.r) - Math.max(a.x, b.x), h: Math.min(a.b, b.b) - Math.max(a.y, b.y) }; }
  K.modelOf = modelOf; K.frameOf = frameOf; K.box = box; K.copy = copy;

  // ---- the direction's switch ----------------------------------------------------
  K.way = function (stack) {
    var d = window.DIRECTIONS.e;
    if (stack === "exact") d.options = Object.assign({}, d.options || {}, { stack: "exact" });
    else if (d.options) { var o = Object.assign({}, d.options); delete o.stack; d.options = o; }
    return (d.options && d.options.stack) || "grow";
  };
  K.option = function (name, value) {
    var d = window.DIRECTIONS.e, o = Object.assign({}, d.options || {});
    if (value === undefined || value === null) delete o[name]; else o[name] = value;
    d.options = o;
    return o;
  };

  // ---- a pile, read from its inline styles (works on a node not on the page) -----
  function kindOf(n) { return n.classList.contains("e-course") ? "C" : n.classList.contains("e-hundred") ? "H" : n.classList.contains("e-slab") ? "S" : n.classList.contains("e-brick") ? "B" : "?"; }
  function colourOf(n) { return n.classList.contains("e-brick-own") ? "own" : n.classList.contains("e-c0") ? "c0" : n.classList.contains("e-c1") ? "c1" : n.classList.contains("e-c2") ? "c2" : "grey"; }
  K.pieces = function (pile) {
    return Array.prototype.map.call(pile.children, function (n) {
      return { k: kindOf(n), c: colourOf(n), x: parseFloat(n.style.left), y: parseFloat(n.style.top), w: parseFloat(n.style.width), h: parseFloat(n.style.height) };
    });
  };
  /**
   * What a pile draws. filled: the bricks' pixels. grey: the courses' pixels and
   * the pixels of the 1.5 outline of slabs and bars. sig: every piece with its
   * place, size and colour, so two piles with the same sig look the same.
   */
  K.info = function (pile) {
    if (!pile) return null;
    var ps = K.pieces(pile), o = { n: Number(pile.getAttribute("data-messages")), place: pile.getAttribute("data-place"), h: parseFloat(pile.style.height), C: 0, H: 0, S: 0, B: 0, colours: {}, filled: 0, grey: 0, courseWidths: [] };
    ps.forEach(function (p) {
      o[p.k] += 1;
      if (p.k === "B") { o.filled += p.w * p.h; o.colours[p.c] = (o.colours[p.c] || 0) + 1; }
      else if (p.k === "C") { o.grey += p.w * p.h; o.courseWidths.push(p.w); }
      else { var inner = Math.max(0, p.w - 3) * Math.max(0, p.h - 3); o.grey += p.w * p.h - inner; }
    });
    o.ink = r1(o.filled + o.grey);
    // In a fixed order (top to bottom, left to right), so the order the pieces were made in does not count.
    var sorted = ps.slice().sort(function (a, b) { return a.y - b.y || a.x - b.x; });
    o.sig = sorted.map(function (p) { return p.k + ":" + p.c + "@" + p.x + "," + p.y + "/" + p.w + "x" + p.h; }).join(" ");
    o.greySig = sorted.filter(function (p) { return p.k !== "B"; }).map(function (p) { return p.k + "@" + p.x + "," + p.y + "/" + p.w + "x" + p.h; }).join(" ");
    var bs = ps.filter(function (p) { return p.k === "B"; });
    o.bricksTop = bs.length ? Math.min.apply(null, bs.map(function (p) { return p.y; })) : null;
    o.bricks = bs.map(function (p) { return p.c + "@" + p.x + "," + p.y; });
    // Each brick by its place in the block of bricks (0 to 8, or 0 to 9), whatever the block's own height on the pile.
    o.byPlace = {};
    bs.forEach(function (p) { o.byPlace[Math.round(p.x / 5) + 3 * Math.round((p.y - o.bricksTop) / 5)] = p.c; });
    return o;
  };
  /** A pile painted on a grid of half pixels, 14 wide: each cell paper, grey or a brick's colour. */
  K.raster = function (pile) {
    var W = 28, H = pile ? Math.round(parseFloat(pile.style.height) * 2) : 0, g = [];
    for (var i = 0; i < W * H; i++) g.push(".");
    if (!pile) return { W: W, H: H, g: g };
    function fill(x, y, w, h, v) { for (var yy = Math.round(y * 2); yy < Math.round((y + h) * 2); yy++) for (var xx = Math.round(x * 2); xx < Math.round((x + w) * 2); xx++) if (xx >= 0 && xx < W && yy >= 0 && yy < H) g[yy * W + xx] = v; }
    K.pieces(pile).forEach(function (p) {
      if (p.k === "B") fill(p.x, p.y, p.w, p.h, p.c === "own" ? "o" : p.c.slice(1));
      else if (p.k === "C") fill(p.x, p.y, p.w, p.h, "g");
      else { fill(p.x, p.y, p.w, p.h, "g"); fill(p.x + 1.5, p.y + 1.5, p.w - 3, p.h - 3, "."); }
    });
    return { W: W, H: H, g: g };
  };
  /**
   * How much two piles differ, in square pixels, with the piles put top to top
   * (the head) or bottom to bottom (the foot). colour: cells that are a brick's
   * colour in both and differ; shape: every other cell that differs.
   */
  K.diff = function (a, b, anchor) {
    var H = Math.max(a.H, b.H), colour = 0, shape = 0;
    function at(r, x, y) { var off = anchor === "bottom" ? H - r.H : 0; var yy = y - off; return yy < 0 || yy >= r.H ? "." : r.g[yy * r.W + x]; }
    for (var y = 0; y < H; y++) for (var x = 0; x < 28; x++) {
      var p = at(a, x, y), q = at(b, x, y);
      if (p === q) continue;
      if (p !== "." && p !== "g" && q !== "." && q !== "g") colour += 1; else shape += 1;
    }
    return { colour: colour / 4, shape: shape / 4, all: (colour + shape) / 4 };
  };

  function headPile(root) { return all(root, ".e-pile-head").filter(live)[0] || null; }
  function footPile(root) { return all(root, ".e-pile-foot").filter(live)[0] || null; }
  K.headPile = headPile; K.footPile = footPile;

  /** The direction drawn from a model, not put on the page. */
  K.detached = function (model, opts) {
    opts = opts || {};
    var kb = !!opts.keyboard;
    var env = { appearance: opts.appearance || "light", width: opts.width || 412, height: 915 - (kb ? 300 : 0), insets: { top: opts.noInset ? 0 : 40, bottom: kb ? 0 : 24 }, keyboardHeight: kb ? 300 : 0 };
    return window.DIRECTIONS.e.render(model, env);
  };

  // ---- one long evening, made from the long scene's own messages -------------------
  // Message number i of the whole evening (1-based) is the long scene's message
  // (i - 1) mod 300, with a key of its own, so every number has one sender for
  // good. A phone keeps the newest KEEP of them.
  var KEEP = 300, SRC = null, BASE = null;
  function src() {
    if (!SRC) { BASE = copy(modelOf("long-conversation")); SRC = BASE.messages.filter(function (m) { return !m.status; }); }
    return SRC;
  }
  function evening(i) { var s = src(); var c = copy(s[(i - 1) % s.length]); c.key = "ev-" + i; return c; }
  K.sourceInfo = function () {
    var s = src(), hist = {};
    s.forEach(function (m) { var k = m.isOwn ? "own" : "c" + (m.senderCue % 3); hist[k] = (hist[k] || 0) + 1; });
    return { source: s.length, dropped: BASE.messagesDroppedBefore, colours: hist };
  };
  /**
   * The phone's model when the evening has N messages and the bottom of the
   * view is at message number `at` (default N, the newest). keep: how many the
   * phone holds (default 300); droppedOverride: what the model says was dropped.
   */
  K.model = function (N, at, o) {
    o = o || {};
    var keep = o.keep || KEEP;
    src();
    var m = copy(BASE);
    var first = Math.max(1, N - keep + 1), list = [];
    for (var i = first; i <= N; i++) list.push(evening(i));
    m.messages = list;
    m.messagesDroppedBefore = o.droppedOverride !== undefined ? o.droppedOverride : first - 1;
    m.ui.readingOlder = null;
    if (at !== undefined && at !== null && at < N) {
      var k = at - first; // index in list of the last message in view
      m.ui.readingOlder = { newBelow: o.newBelow || 0, lastSeenKey: o.lastSeenKey || list[k].key, firstKeyInView: list[Math.max(0, k - 16)].key, lastKeyInView: list[k].key };
    }
    if (o.change) o.change(m);
    return m;
  };

  /** The head and foot of a model. */
  K.piles = function (model) {
    var node = K.detached(model), hp = headPile(node), fp = footPile(node);
    return { head: K.info(hp), foot: K.info(fp), headRaster: K.raster(hp), footRaster: K.raster(fp), newBelow: (node.querySelector(".e-overlay .e-below-label") || {}).textContent || null };
  };
  function brief(i) { if (!i) return "none"; return i.place + ", " + i.h + " high, ink " + i.ink + " (colour " + i.filled + ", grey " + r1(i.grey) + ")" + (i.courseWidths.length ? ", courses " + i.courseWidths.join("/") : ""); }
  K.brief = brief;

  /** The head at given lengths, the reader at the newest: one line each. */
  K.at = function (lengths) {
    return lengths.map(function (N) {
      var p = K.piles(K.model(N));
      return N + " (kept " + Math.min(N, KEEP) + ", before " + Math.max(0, N - KEEP) + "): head n=" + p.head.n + " " + brief(p.head) + " | foot " + brief(p.foot);
    });
  };

  /** Bricks of a pile keyed by the place each stands in. */
  function byPlace(info) { var o = {}; if (info) info.bricks.forEach(function (b) { var s = b.split("@"); o[s[1]] = s[0]; }); return o; }
  /** The messages whose bricks a head or a foot holds, by the direction's own rule, with the colour each should have. */
  function colourOfNumber(i) { var m = evening(i); return m.isOwn ? "own" : "c" + (m.senderCue % 3); }

  /**
   * Arrivals: the head at every length from a to b, the reader at the newest.
   * Counts the arrivals at which the pile gets shorter, draws less, looks the
   * same as before, and the bricks that changed.
   */
  K.sweepArrivals = function (a, b) {
    var prev = null, shorter = [], lighter = [], same = [], maxH = 0, maxHAt = 0, maxInk = 0, maxInkAt = 0, maxBricks = 0;
    var changedPlaces = { 0: 0, 1: 0, 2: 0, more: 0 }, sameRuns = [], run = 0, greyChange = 0, wrongBricks = 0, blockMoved = [];
    var way = K.way(window.DIRECTIONS.e.options && window.DIRECTIONS.e.options.stack);
    for (var N = a; N <= b; N++) {
      var p = K.piles(K.model(N)), h = p.head;
      if (h.h > maxH) { maxH = h.h; maxHAt = N; }
      if (h.ink > maxInk) { maxInk = h.ink; maxInkAt = N; }
      maxBricks = Math.max(maxBricks, h.B);
      // Does every brick stand for the message the notes say, in that message's colour?
      wrongBricks += K.wrongBricks(h, N, way);
      if (prev) {
        if (h.h < prev.h) shorter.push(prev.n + ">" + N + ": " + prev.h + ">" + h.h);
        if (h.ink < prev.ink) lighter.push(prev.n + ">" + N + ": " + prev.ink + ">" + h.ink);
        if (h.sig === prev.sig) { same.push(N); run += 1; } else { if (run) sameRuns.push(run); run = 0; }
        var pb = prev.byPlace, nb = h.byPlace, ch = 0;
        Object.keys(nb).forEach(function (k) { if (pb[k] !== undefined && pb[k] !== nb[k]) ch += 1; });
        changedPlaces[ch > 2 ? "more" : ch] += 1;
        if (prev.greySig !== h.greySig) greyChange += 1;
        if (prev.bricksTop !== h.bricksTop) blockMoved.push(prev.n + ">" + N + ": the bricks' top " + prev.bricksTop + ">" + h.bricksTop);
      }
      prev = { n: N, h: h.h, ink: h.ink, sig: h.sig, greySig: h.greySig, byPlace: h.byPlace, bricksTop: h.bricksTop };
    }
    if (run) sameRuns.push(run);
    return {
      way: way, from: a, to: b, arrivals: b - a,
      getsShorterAt: shorter.length, shorter: shorter.slice(0, 40),
      drawsLessAt: lighter.length, lighter: lighter.slice(0, 40),
      arrivalsThatChangeNothingToSee: same.length, longestRunOfThose: sameRuns.length ? Math.max.apply(null, sameRuns) : 0, firstSuch: same.slice(0, 12),
      arrivalsThatChangeTheGrey: greyChange, arrivalsAtWhichTheBlockOfBricksMoves: blockMoved,
      standingPlacesThatChangedColourPerArrival: changedPlaces,
      tallest: maxH + " at " + maxHAt, heaviest: maxInk + " at " + maxInkAt, mostBricks: maxBricks,
      bricksNotWhereOrWhatTheRuleSays: wrongBricks,
    };
  };
  /**
   * A head whose newest message is number `last`: how many of its bricks are
   * missing, in another place or in another colour than the rule gives (message
   * i in place (i - 1) mod 9, or mod 10 for the exact count; three to a row,
   * 5 apart; the colour of message i's sender).
   */
  K.wrongBricks = function (info, last, way, shownOverride) {
    if (!info) return 0;
    var per = way === "exact" ? 10 : 9, shown = shownOverride !== undefined ? shownOverride : way === "exact" ? ((info.n - 1) % 10) + 1 : Math.min(9, info.n);
    var bp = byPlace(info), ys = Object.keys(bp).map(function (k) { return Number(k.split(",")[1]); });
    if (!ys.length) return shown;
    var top = Math.min.apply(null, ys), wrong = 0, seen = 0;
    for (var i = last - shown + 1; i <= last; i++) {
      var pl = (i - 1) % per, key = (pl % 3) * 5 + "," + (top + Math.floor(pl / 3) * 5);
      if (bp[key] === undefined) wrong += 1; else { seen += 1; if (bp[key] !== colourOfNumber(i)) wrong += 1; }
    }
    wrong += Object.keys(bp).length - seen;
    return wrong;
  };

  /**
   * Scrolling back through an evening of N with the phone holding the newest
   * 300: the head and the foot with the bottom of the view at each message
   * from N down to the oldest kept. step: messages per row reported.
   */
  K.sweepScroll = function (N, screenful) {
    var first = Math.max(1, N - KEEP + 1), rows = [], prev = null;
    var headSame = 0, footSame = 0, headTaller = [], headShorter = [], footShorter = [], footTaller = 0, headInkUp = 0, headInkDown = 0, footInkUp = 0, footInkDown = 0, steps = 0;
    var headColourOnly = 0, headShape = 0, footShape = 0, footColourOnly = 0;
    for (var at = N; at >= first; at--) {
      var p = K.piles(K.model(N, at));
      var row = { at: at, head: p.head, foot: p.foot, hr: p.headRaster, fr: p.footRaster };
      if (prev) {
        steps += 1;
        var hs = (prev.head ? prev.head.sig : "") === (row.head ? row.head.sig : ""), fs = (prev.foot ? prev.foot.sig : "") === (row.foot ? row.foot.sig : "");
        if (hs) headSame += 1; if (fs) footSame += 1;
        var hd = K.diff(prev.hr, row.hr, "top"), fd = K.diff(prev.fr, row.fr, "bottom");
        if (!hs) { if (hd.shape > 0) headShape += 1; else headColourOnly += 1; }
        if (!fs) { if (fd.shape > 0) footShape += 1; else footColourOnly += 1; }
        var ph = prev.head ? prev.head.h : 0, nh = row.head ? row.head.h : 0, pf = prev.foot ? prev.foot.h : 0, nf = row.foot ? row.foot.h : 0;
        if (nh > ph) headTaller.push(prev.at + ">" + at + ": " + ph + ">" + nh);
        if (nh < ph) headShorter.push(prev.at + ">" + at + ": " + ph + ">" + nh);
        if (nf < pf) footShorter.push(prev.at + ">" + at + ": " + pf + ">" + nf);
        if (nf > pf) footTaller += 1;
        var pi = prev.head ? prev.head.ink : 0, ni = row.head ? row.head.ink : 0, pfi = prev.foot ? prev.foot.ink : 0, nfi = row.foot ? row.foot.ink : 0;
        if (ni > pi) headInkUp += 1; if (ni < pi) headInkDown += 1; if (nfi > pfi) footInkUp += 1; if (nfi < pfi) footInkDown += 1;
      }
      rows.push(row);
      prev = row;
    }
    K._scroll = rows;
    // Screenful by screenful: what changed between two views a screenful apart.
    var S = screenful || 17, screens = [];
    for (var i = 0; i + S < rows.length; i += S) {
      var A = rows[i], B = rows[i + S];
      var d1 = K.diff(A.hr, B.hr, "top"), d2 = K.diff(A.fr, B.fr, "bottom");
      screens.push({ from: A.at, to: B.at, head: (A.head ? A.head.h : 0) + ">" + (B.head ? B.head.h : 0), headInk: (A.head ? A.head.ink : 0) + ">" + (B.head ? B.head.ink : 0), headGreyChanged: d1.shape, headBricksRecoloured: d1.colour, foot: (A.foot ? A.foot.h : 0) + ">" + (B.foot ? B.foot.h : 0), footInk: (A.foot ? A.foot.ink : 0) + ">" + (B.foot ? B.foot.ink : 0), footShapeChanged: d2.shape, footBricksRecoloured: d2.colour });
    }
    return {
      way: (window.DIRECTIONS.e.options && window.DIRECTIONS.e.options.stack) || "grow", evening: N, kept: N - first + 1, steps: steps,
      head: { first: brief(rows[0].head), last: brief(rows[rows.length - 1].head), stepsWithNothingToSee: headSame, stepsWhereOnlyABricksColourChanges: headColourOnly, stepsWhereTheShapeChanges: headShape, getsTallerScrollingBack: headTaller.length, taller: headTaller.slice(0, 12), getsShorterScrollingBack: headShorter.length, shorter: headShorter.slice(0, 12), drawsMore: headInkUp, drawsLess: headInkDown },
      foot: { first: brief(rows[0].foot), last: brief(rows[rows.length - 1].foot), stepsWithNothingToSee: footSame, stepsWhereOnlyABricksColourChanges: footColourOnly, stepsWhereTheShapeChanges: footShape, getsTallerScrollingBack: footTaller, getsShorterScrollingBack: footShorter.length, shorter: footShorter.slice(0, 12), drawsMore: footInkUp, drawsLess: footInkDown },
      screens: screens,
    };
  };
  /** A dozen places in the scroll sweep, one line each. */
  K.places = function (list) {
    return list.map(function (at) {
      var row = K._scroll.filter(function (r) { return r.at === at; })[0];
      return row ? "view ends at " + at + ": head n=" + (row.head ? row.head.n : 0) + " " + brief(row.head) + " | foot n=" + (row.foot ? row.foot.n : 0) + " " + brief(row.foot) : at + ": not in the sweep";
    });
  };

  // ---- a frame on the page: where the piles stand and what they meet ------------------
  K.stand = function (frame) {
    var out = { scene: frame.getAttribute("data-scene") };
    var main = all(frame, ".e-main").filter(live)[0];
    if (!main) return out;
    var mb = box(main, frame);
    out.main = mb.x + "," + mb.y + " " + mb.w + "x" + mb.h;
    ["head", "foot"].forEach(function (where) {
      var p = where === "head" ? headPile(frame) : footPile(frame);
      if (!p) { out[where] = null; return; }
      var pb = box(p, frame), info = K.info(p), hits = [];
      // What is drawn, in boxes: every piece's box, and the tight box round the pieces.
      var pcs = all(p, ".e-course, .e-hundred, .e-slab, .e-brick").map(function (e) { return box(e, frame); });
      var tight = { x: 1e9, y: 1e9, r: -1e9, b: -1e9 };
      pcs.forEach(function (b) { tight.x = Math.min(tight.x, b.x); tight.y = Math.min(tight.y, b.y); tight.r = Math.max(tight.r, b.r); tight.b = Math.max(tight.b, b.b); });
      all(main, "*").filter(live).forEach(function (el) {
        if (p.contains(el) || el.contains(p)) return;
        var cs = getComputedStyle(el);
        var bg = cs.backgroundColor, hasFill = bg && bg !== "rgba(0, 0, 0, 0)" && bg !== "transparent";
        var hasEdge = ["Top", "Right", "Bottom", "Left"].some(function (s) { return parseFloat(cs["border" + s + "Width"]) > 0 && cs["border" + s + "Style"] !== "none"; });
        if (!hasFill && !hasEdge) return;
        if (cs.visibility === "hidden") return;
        var b = box(el, frame), i = inter(b, pb);
        if (!(i.w > 0.2 && i.h > 0.2)) return;
        var name = el.className.split(" ").slice(0, 2).join(".");
        if (/e-gutter-cover|e-cover-join|e-mainline|e-overlay$|e-overlay-gutter|e-overlay-row/.test(name)) return;
        var it = inter(b, tight);
        hits.push(name + " " + b.w + "x" + b.h + "@" + b.x + "," + b.y + " in the pile's box by " + r1(i.w) + "x" + r1(i.h) + (it.w > 0.2 && it.h > 0.2 ? ", OVER ITS PIECES by " + r1(it.w) + "x" + r1(it.h) : ""));
      });
      var walker = document.createTreeWalker(main, NodeFilter.SHOW_TEXT), n;
      while ((n = walker.nextNode())) {
        if (!n.nodeValue.trim() || !live(n.parentElement)) continue;
        var rg = document.createRange(); rg.selectNodeContents(n);
        Array.prototype.forEach.call(rg.getClientRects(), function (rc) {
          if (rc.width < 0.5) return;
          var fr = frame.getBoundingClientRect(), z = scale(frame);
          var tb = { x: (rc.left - fr.left) / z, y: (rc.top - fr.top) / z, r: (rc.right - fr.left) / z, b: (rc.bottom - fr.top) / z };
          var it2 = inter(tb, pb);
          if (it2.w > 0.2 && it2.h > 0.2) hits.push("TEXT \"" + n.nodeValue.trim().slice(0, 24) + "\"");
        });
      }
      // The nearest thing to the pile on its right: the line.
      out[where] = { n: info.n, place: info.place, box: pb.x + ".." + pb.r + " x, " + pb.y + ".." + pb.b + " y", drawn: r1(tight.x) + ".." + r1(tight.r) + " x, " + r1(tight.y) + ".." + r1(tight.b) + " y", h: info.h, ink: info.ink, filled: info.filled, grey: r1(info.grey), fromMainTop: r1(pb.y - mb.y), toMainBottom: r1(mb.b - pb.b), meets: hits };
    });
    return out;
  };
  K.stands = function (scenes) { return (scenes || window.SCENES.map(function (s) { return s.name; })).map(function (s) { var f = frameOf(s); if (!f) return { scene: s, missing: true }; f.scrollIntoView({ block: "start", behavior: "instant" }); return K.stand(f); }); };

  /** The corner's weight in a frame: the gauge's brass and the head's pile. */
  K.corner = function (frame) {
    var pieces = all(frame, ".e-strata .e-hbar").map(function (p) { return box(p, frame); });
    var brass = 0; pieces.forEach(function (p) { brass += p.w * p.h; });
    var stamps = 0; all(frame, ".e-strata .e-stamp").forEach(function (s) { var b = box(s, frame); stamps += b.w * b.h; });
    var hp = headPile(frame), i = K.info(hp), st = frame.querySelector(".e-strata");
    return { scene: frame.getAttribute("data-scene"), unit: st ? st.getAttribute("data-unit") + " x" + st.getAttribute("data-count") : null, brassBoxes: Math.round(brass), brassLessCutOuts: Math.round(brass - stamps), pile: i ? i.place : null, pileHigh: i ? i.h : 0, pileInk: i ? i.ink : 0, pileColour: i ? i.filled : 0, pileGrey: i ? r1(i.grey) : 0 };
  };

  // ---- the two lines before a join, row by pixel row -------------------------------------
  /**
   * At every pixel row from y0 to y1 of a frame, what is drawn at each of the
   * given x: the first element at that point that paints (a fill, or an edge
   * the point is on), its class and its colour.
   */
  K.column = function (frame, xs, y0, y1) {
    var fr = frame.getBoundingClientRect(), z = scale(frame), out = {};
    function painted(el, px, py) {
      var cs = getComputedStyle(el), r = el.getBoundingClientRect();
      var bg = cs.backgroundColor;
      // An edge: is the point within the border's band?
      var sides = [["Left", px - r.left], ["Right", r.right - px], ["Top", py - r.top], ["Bottom", r.bottom - py]];
      for (var i = 0; i < sides.length; i++) {
        var w = parseFloat(cs["border" + sides[i][0] + "Width"]), st = cs["border" + sides[i][0] + "Style"];
        if (w > 0 && st !== "none" && st !== "hidden" && sides[i][1] >= 0 && sides[i][1] <= w) return { how: "edge-" + st, colour: cs["border" + sides[i][0] + "Color"] };
      }
      if (bg && bg !== "rgba(0, 0, 0, 0)" && bg !== "transparent") return { how: "fill", colour: bg };
      return null;
    }
    xs.forEach(function (x) {
      var runs = [], cur = null;
      for (var y = y0; y < y1; y++) {
        var px = fr.left + (x + 0.5) * z, py = fr.top + (y + 0.5) * z;
        var stack = document.elementsFromPoint(px, py), hit = null, cls = null;
        // elementsFromPoint may have scrolled; boxes are read again inside painted().
        for (var i = 0; i < stack.length && !hit; i++) {
          var e = stack[i];
          if (!frame.contains(e)) continue;
          if (getComputedStyle(e).visibility === "hidden") continue;
          // The page is scrolled back by the wrapper before we read boxes, so test with page coordinates again.
          var f2 = frame.getBoundingClientRect();
          var p2 = painted(e, f2.left + (x + 0.5) * z, f2.top + (y + 0.5) * z);
          if (p2) { hit = p2; cls = (e.className || e.tagName).toString().split(" ").slice(0, 2).join("."); }
        }
        var key = hit ? cls + " " + hit.how + " " + hit.colour : "nothing";
        if (cur && cur.key === key) cur.to = y + 1; else { cur = { key: key, from: y, to: y + 1 }; runs.push(cur); }
      }
      out["x" + x] = runs.map(function (r) { return r.from + ".." + r.to + " " + r.key; });
    });
    return out;
  };

  K.loaded = true;
})();
