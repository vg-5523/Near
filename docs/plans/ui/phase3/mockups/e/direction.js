/*
 * Direction e, "Lineage": the room is a line.
 *
 * One brass line, the room itself, runs from its head at the top left down
 * the conversation's edge and turns at the bottom into the line you write on.
 * The head is the room's age in metal (one piece per unit of age reached) over
 * a pile of bricks, one per message up to the bottom of what is in view, each
 * in its sender's colour; messages below the view pile at the line's foot.
 * Scrolling moves bricks along the line between the two. A merge joins the
 * line as a branch where it happened. Brass is only ever the room's; people
 * are block figures in ink with a footing in one of three dark colours.
 */
(function () {
  "use strict";

  // ---- small builders --------------------------------------------------------
  function el(tag, cls, text) {
    var node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text !== undefined && text !== null) node.textContent = text;
    return node;
  }
  function div(cls, text) { return el("div", cls, text); }
  function css(node, styles) {
    Object.keys(styles).forEach(function (k) {
      var v = styles[k];
      node.style[k] = typeof v === "number" ? v + "px" : v;
    });
    return node;
  }
  function add(parent) {
    for (var i = 1; i < arguments.length; i += 1) if (arguments[i]) parent.appendChild(arguments[i]);
    return parent;
  }
  function pressable(node, label) {
    node.setAttribute("role", "button");
    node.setAttribute("data-press", label);
    return node;
  }

  // ---- facts from the model ---------------------------------------------------
  /** "16:21:04" to seconds since midnight; null for null. */
  function secondsOf(t) {
    if (!t) return null;
    var p = t.split(":").map(Number);
    return p[0] * 3600 + p[1] * 60 + (p[2] || 0);
  }
  /** The line's width: one width for every room; age is told by the gauge at its head. */
  function lineWidth() {
    return 2;
  }
  /** The present, in seconds since midnight, from the room's start and age. */
  function nowSeconds(room) {
    return (secondsOf(room.beganAt) + Math.round(room.ageMs / 1000)) % 86400;
  }

  // ---- members' marks ---------------------------------------------------------
  // A mark is a shape of 3 to 6 squares that touch side to side, on a 3 by 3
  // grid. Dealt in order: first the 22 shapes that differ however they are
  // moved, turned or mirrored, taking sizes in turn (3, 4, 5, 6, 3, 4, ...),
  // each placed nearest the grid's middle; then every other placement, again
  // taking the shapes in turn. A member's cue number picks the pattern, so no
  // two members of a room share a mark below the size of the set (155).
  var MARKS = (function () {
    function bit(r, c) { return 1 << (r * 3 + c); }
    function has(m, r, c) { return (m & bit(r, c)) !== 0; }
    function rot(m) { var o = 0; for (var r = 0; r < 3; r++) for (var c = 0; c < 3; c++) if (has(m, r, c)) o |= bit(c, 2 - r); return o; }
    function flip(m) { var o = 0; for (var r = 0; r < 3; r++) for (var c = 0; c < 3; c++) if (has(m, r, c)) o |= bit(r, 2 - c); return o; }
    function pop(m) { var n = 0; while (m) { n += m & 1; m >>= 1; } return n; }
    // Only shapes whose squares touch side to side, so a mark reads as one piece, not as dots.
    function connected(m) {
      var start = 0;
      while (!(m & (1 << start))) start++;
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
    // Moved up and left as far as it goes, so a shape and its copy one row lower compare equal.
    function corner(m) {
      while (!(m & (bit(0, 0) | bit(0, 1) | bit(0, 2)))) m >>= 3;
      while (!(m & (bit(0, 0) | bit(1, 0) | bit(2, 0)))) m = ((m & ~(bit(0, 0) | bit(1, 0) | bit(2, 0))) >> 1);
      return m;
    }
    function free(m) {
      var best = corner(m), x = m;
      for (var i = 0; i < 4; i++) { x = rot(x); best = Math.min(best, corner(x), corner(flip(x))); }
      return best;
    }
    /** How far a placement's squares sit from the grid's middle, on average (smaller is nearer). */
    function offCentre(m) {
      var sr = 0, sc = 0, n = 0;
      for (var r = 0; r < 3; r++) for (var c = 0; c < 3; c++) if (has(m, r, c)) { sr += r; sc += c; n++; }
      return Math.abs(sr / n - 1) + Math.abs(sc / n - 1);
    }
    var classes = {}; // free shape -> its placements
    for (var m = 1; m < 512; m++) {
      var k = pop(m);
      if (k < 3 || k > 6 || !connected(m)) continue;
      var f = free(m);
      (classes[f] = classes[f] || { size: k, all: [] }).all.push(m);
    }
    var bySize = { 3: [], 4: [], 5: [], 6: [] };
    Object.keys(classes).sort(function (a, b) { return a - b; }).forEach(function (f) {
      var cl = classes[f];
      cl.all.sort(function (a, b) { return offCentre(a) - offCentre(b) || a - b; });
      bySize[cl.size].push(cl);
    });
    // The shapes in turn by size: 3, 4, 5, 6, 3, 4, 5, 6, ...
    var order = [];
    for (var i = 0; order.length < Object.keys(classes).length; i++) {
      [3, 4, 5, 6].forEach(function (s) { if (bySize[s][i]) order.push(bySize[s][i]); });
    }
    var out = order.map(function (cl) { return cl.all[0]; });
    for (var j = 1; ; j++) {
      var any = false;
      order.forEach(function (cl) { if (cl.all[j] !== undefined) { out.push(cl.all[j]); any = true; } });
      if (!any) break;
    }
    return out;
  })();
  var DISTINCT_SHAPES = 22;

  /**
   * A member's mark: size 13, 16, 20 or 64 (drawn 14, 17, 20 and 64 wide).
   * The cue picks the shape; past 155 the same shapes come again with a bar
   * under them. "away" draws the squares hollow, so away reads by shape as
   * well as by grey.
   */
  function mark(cue, size, opts) {
    opts = opts || {};
    var geo = { 13: [4, 1], 16: [5, 1], 20: [6, 1], 23: [7, 1], 64: [20, 2] }[size] || [5, 1];
    var cell = geo[0], gap = geo[1];
    var side = cell * 3 + gap * 2;
    var node = css(div("e-mark" + (opts.away ? " e-mark-away" : "") + (opts.faint ? " e-mark-faint" : "")), { width: side, height: side });
    if (cue === null || cue === undefined) {
      node.classList.add("e-mark-none");
      return node;
    }
    var pattern = MARKS[cue % MARKS.length];
    var second = Math.floor(cue / MARKS.length) % 2 === 1;
    // The figure's colour: one of three dark colours, from the cue (cue mod 3).
    // It is worn by the figure's lowest blocks, its footing, never more than
    // half: the last one in reading order of three, two of four or five, three of six.
    var cells = [];
    for (var r = 0; r < 3; r++) for (var c = 0; c < 3; c++) if (pattern & (1 << (r * 3 + c))) cells.push([r, c]);
    var coloured = cells.length === 3 ? 1 : Math.floor(cells.length / 2);
    var hue = cue % 3;
    cells.forEach(function (rc, i) {
      var inColour = i >= cells.length - coloured;
      add(node, css(div("e-cell" + (inColour ? " e-cell-c e-c" + hue : "")), { left: rc[1] * (cell + gap), top: rc[0] * (cell + gap), width: cell, height: cell, borderWidth: size >= 64 ? 3 : 1 }));
    });
    node.setAttribute("data-colour", String(hue));
    if (second) {
      // The second series: the shape sits on a bar.
      var shrink = Math.round(cell / 2) + 1;
      Array.prototype.forEach.call(node.children, function (cellNode) {
        cellNode.style.top = (parseFloat(cellNode.style.top) * (side - shrink - 1) / side) + "px";
        cellNode.style.height = (cell * (side - shrink - 1) / side) + "px";
      });
      add(node, css(div("e-cell e-cell-bar"), { left: 0, top: side - shrink + 1, width: side, height: shrink - 1, borderWidth: 1 }));
    }
    node.setAttribute("data-cue", String(cue));
    return node;
  }

  // ---- the line's pieces (all inside a 40-wide gutter, line centred at 20) ----
  var LINE_X = 20;
  function vline(top, height, w, kind) {
    var n = css(div("e-vline e-vline-" + (kind || "room")), { left: LINE_X - w / 2, top: top, width: w });
    if (height === null) n.style.bottom = "0px"; else n.style.height = height + "px";
    if (kind === "dashed" || kind === "dotted" || kind === "dashed-faint") {
      n.style.width = "0px";
      n.style.borderLeftWidth = w + "px";
      n.style.left = (LINE_X - w / 2) + "px";
    }
    return n;
  }
  function hbar(left, top, width, height, kind) {
    return css(div("e-hbar e-hbar-" + (kind || "room")), { left: left, top: top, width: width, height: height });
  }

  // ---- top bar ----------------------------------------------------------------
  /**
   * The bar: 68 under the inset with the room's name and age on row 1 and the
   * two keys on row 2. With `options.reach` the reach sentence gets a row of
   * its own between them and the bar is 84. The compact bar is the default; the
   * room's size is in the members sheet's header either way.
   */
  function barOptions() { return (window.DIRECTIONS.e && window.DIRECTIONS.e.options) || {}; }
  function barHeight() { return barOptions().reach ? 84 : 68; }
  var BAR = 68;
  var AGE_WORD = "old";

  // The age gauge: the room's head, in the line's metal. Each unit of age a
  // room has reached adds one piece, and a piece never goes: ten minutes a
  // hairline, an hour a bar, six hours a thick bar, a day an ingot, a week a
  // broad stamped ingot. They hang under the birth cap, the largest unit's
  // piece first, so the head widens and deepens as the room ages and only
  // ever grows. How many of the largest unit have passed is told by small
  // squares beside the line under the pieces (one fewer than the count, up to
  // six). Every piece below the controls' top edge stays left of them.
  var UNITS = [
    { name: "week", minutes: 10080, w: 32, h: 10, stamp: true },
    { name: "day", minutes: 1440, w: 20, h: 8, slot: true },
    { name: "quarter", minutes: 360, w: 18, h: 6 },
    { name: "hour", minutes: 60, w: 14, h: 5 },
    { name: "ten", minutes: 10, w: 8, h: 2 },
  ];
  function strata(room) {
    var g = css(div("e-strata"), { height: BAR });
    var w = lineWidth(room);
    var minutes = Math.floor(room.ageMs / 60000);
    var top = -1;
    for (var i = 0; i < UNITS.length; i++) if (minutes >= UNITS[i].minutes) { top = i; break; }
    var capW = top >= 0 ? UNITS[top].w + 4 : 12;
    add(g, vline(4, null, w, "room"));
    // The birth cap: the room's first moment, as broad as its largest piece.
    add(g, hbar(LINE_X - capW / 2, 4, capW, 3, "room"));
    var y = 9;
    if (top >= 0) {
      for (var k = top; k < UNITS.length; k++) {
        var u = UNITS[k];
        var piece = hbar(LINE_X - u.w / 2, y, u.w, u.h, "room");
        piece.className += " e-unit-" + u.name;
        if (u.stamp) add(piece, css(div("e-stamp"), { left: u.w / 2 - 3, top: 2, width: 6, height: u.h - 4 }));
        if (u.slot) add(piece, css(div("e-stamp"), { left: 3, top: 3, width: u.w - 6, height: 1 }));
        add(g, piece);
        y += u.h + 2;
      }
      var extra = Math.min(6, Math.floor(minutes / UNITS[top].minutes) - 1);
      for (var s2 = 0; s2 < extra; s2++) {
        var left = s2 % 2 === 0 ? LINE_X - 7 : LINE_X + 3;
        add(g, hbar(left, y + 1 + Math.floor(s2 / 2) * 5, 3, 3, "room"));
      }
      g.setAttribute("data-unit", UNITS[top].name);
      g.setAttribute("data-count", String(Math.floor(minutes / UNITS[top].minutes)));
    }
    return g;
  }

  function nameSentence(model, cls) {
    var room = model.room;
    var sentence = model.sayNew.youAre;
    var name = room.readerNickname;
    var at = sentence.indexOf(name);
    var p = el("span", cls);
    if (at < 0) { p.textContent = sentence; return p; }
    add(p, document.createTextNode(sentence.slice(0, at)), el("b", "e-own-name", name), document.createTextNode(sentence.slice(at + name.length)));
    return p;
  }

  function topBar(model, env) {
    var room = model.room;
    if (!room) {
      // No room: no facts to stand in the bar, so it is only the status inset.
      return css(div("e-bar e-bar-none"), { height: env.insets.top });
    }
    var withReach = !!barOptions().reach;
    // At a larger text scale the bar sheds in order: above 1.15 the reach row
    // goes; from 1.3 the members key drops its figures and the name key shows
    // the name alone; above 1.5 the age takes a row of its own. Every row grows
    // with the text; the keys never fall under 48.
    var ts = barOptions().textScale || 1;
    if (ts > 1.15) withReach = false;
    var nameRowH = Math.ceil(20 * ts), ageRowH = ts > 1.5 ? Math.ceil(16 * ts) : 0;
    var reachRowH = withReach ? 16 : 0;
    var keysTop = nameRowH + ageRowH + reachRowH;
    var keysH = ts > 1 ? Math.max(48, Math.ceil(17 * ts * 2 + 14)) : 48;
    BAR = ts > 1 ? keysTop + keysH : barHeight();
    var bar = css(div("e-bar" + (withReach ? " e-bar-reach" : "")), { paddingTop: env.insets.top, height: env.insets.top + BAR });
    var inner = css(div("e-bar-inner"), { height: BAR });
    add(bar, inner);
    add(inner, strata(room));
    // Row 1: the room's name at the left (brass, 800) and its age at the right
    // end (brass, 600): two things at the row's two ends, never side by side.
    var title = css(div("e-roomline"), { height: nameRowH });
    // AGE_WORD is the designer's own word, a request (NOTES.md, "Words of my own").
    var ageEl = el("span", "e-age", room.ageText + " " + AGE_WORD);
    add(title, el("span", "e-room-name", room.name));
    if (!ageRowH) add(title, ageEl);
    add(inner, title);
    if (ageRowH) add(inner, css(div("e-agerow"), { top: nameRowH, height: ageRowH }), null);
    if (ageRowH) inner.lastChild.appendChild(ageEl);
    if (withReach && model.sayNew.roomReach) add(inner, el("p", "e-facts e-reach", model.sayNew.roomReach));
    // The keys: the person's own name, and the members.
    var row = css(div("e-bar-row"), { top: ts > 1 ? keysTop : (withReach ? 36 : 20), height: ts > 1 ? keysH : 48 });
    var name = pressable(div("e-ctl e-name-ctl" + (model.ui.open === "name" ? " e-ctl-open" : "")), "name");
    add(name, mark(room.readerCue, 16));
    var words = div("e-name-words");
    // The sentence on one line when it fits; else broken before the name; a
    // name too long for that is drawn alone (the sentence stays its spoken label).
    var sentence = model.sayNew.youAre;
    var asking = !!model.sayNew.nameAsking;
    if (ts >= 1.3) { add(words, el("b", "e-own-name e-name-alone", room.readerNickname)); name.setAttribute("aria-label", sentence); }
    else if (sentence.length <= 30) add(words, nameSentence(model, "e-you-are"));
    else if (sentence.length <= 34 && !asking) {
      // Broken before the name, so the name and "here." stay together on the second line.
      var two = el("span", "e-you-are");
      var at = sentence.indexOf(room.readerNickname);
      add(two, document.createTextNode(sentence.slice(0, at).trim()), el("br"), el("b", "e-own-name", room.readerNickname), document.createTextNode(sentence.slice(at + room.readerNickname.length)));
      add(words, two);
    }
    else {
      add(words, el("b", "e-own-name e-name-alone" + (asking ? " e-name-alone-one" : ""), room.readerNickname));
      name.setAttribute("aria-label", sentence);
    }
    if (asking) add(words, el("span", "e-asking", model.sayNew.nameAsking));
    add(name, words);
    add(row, name);
    var mem = pressable(div("e-ctl e-members-ctl" + (model.ui.open === "members" ? " e-ctl-open" : "")), "members");
    var few = div("e-few");
    if (ts < 1.3) room.members.filter(function (m) { return !m.isReader && !m.isAway; }).slice(0, 2).forEach(function (m) { add(few, mark(m.cue, 13)); });
    add(mem, few);
    var counts = div("e-counts");
    add(counts, el("span", "e-here", model.sayNew.roomHere));
    if (model.sayNew.roomAway) add(counts, el("span", "e-away", model.sayNew.roomAway));
    add(mem, counts);
    add(row, mem);
    add(inner, row);
    return bar;
  }

  // ---- the pile: the conversation, counted in place value -------------------------
  // Two ways to draw a pile (`options.stack`): "grow", the default, and "exact".
  //
  // A pile stands beside the line, at its left (x 1 to 15), so nothing drawn on
  // the line ever covers it. Both ways use the same bricks: one per message,
  // 4 by 4, three to a row, filled in the sender's colour (ink: the reader's
  // own). A brick's place is fixed by its message's number in the whole
  // conversation, dropped messages included, so a brick never moves or changes
  // colour while it stands.
  //
  // grow: the nine messages nearest the view are bricks (message k in place
  // (k - 1) mod 9). Every message further away lies in a course, a grey bar
  // above the bricks; the first course holds 10 messages and each course above
  // holds twice as many as the one below it (10, 20, 40, 80 ...). A course
  // being filled is drawn as long as it is full. So the pile never gets smaller
  // as messages arrive, and is not an exact count: a person is told "the
  // bricks are the newest messages, and each grey course above holds twice as
  // many as the one under it".
  //
  // exact: the last 1 to 10 messages are bricks (message k in place (k - 1) mod
  // 10), the 1 to 10 tens before them slabs, and every hundred before those a
  // bar. A round number shows full sets, so 300 is the fullest pile; a carry
  // still makes it smaller, at the 11th message of every ten and the 111th of
  // every hundred.
  var P = { left: 1, bw: 4, bh: 4, px: 5, py: 5, width: 14 };
  function stackWay() { return barOptions().stack === "exact" ? "exact" : "grow"; }
  function brickFor(m, g, place, top) {
    // A message the phone has dropped has no sender left: its place is an empty grey outline.
    var cls = !m ? "e-brick e-brick-dropped" : (m.isOwn || m.senderCue === null || m.senderCue === undefined) ? "e-brick e-brick-own" : "e-brick e-c" + (m.senderCue % 3);
    add(g, css(div(cls), { left: (place % 3) * P.px, top: top + Math.floor(place / 3) * P.py, width: P.bw, height: P.bh }));
  }
  /**
   * list: the messages the phone keeps for this pile, oldest first; firstNumber:
   * the number in the whole conversation of list[0]; near: "end" when the
   * messages nearest the view are at the list's end (the head), "start" when at
   * its start (the foot); before: how many dropped messages come before list[0].
   * The block of bricks is always its full height (3 rows; 4 in the exact
   * count) whenever it holds a brick, so a brick in any place stays in the box.
   */
  function pile(list, firstNumber, where, near, before) {
    if (!list.length) return null;
    var k = list.length, dropped = before || 0;
    var g = div("e-pile e-pile-" + where);
    var y = 2, i, j;
    // Brick j of the b nearest the view: its number in the whole conversation, and its message (null if dropped).
    function nearest(b) {
      var out = [];
      for (j = 0; j < b; j++) {
        var idx = near === "end" ? k - b + j : j;
        out.push({ num: firstNumber + idx, msg: idx >= 0 && idx < k ? list[idx] : null });
      }
      return out;
    }
    var n;
    if (stackWay() === "exact") {
      // The exact count counts only what the phone keeps (at most 300).
      n = k;
      var u = (n - 1) % 10 + 1, r = (n - u) / 10, t = r ? (r - 1) % 10 + 1 : 0, h = r ? (r - t) / 10 : 0;
      for (i = 0; i < h; i++) { add(g, css(div("e-hundred"), { left: 0, top: y, width: P.width, height: 3 })); y += 5; }
      if (h) y += 1;
      for (i = 0; i < t; i++) add(g, css(div("e-slab"), { left: (i % 3) * P.px, top: y + Math.floor(i / 3) * 9, width: P.bw, height: 7 }));
      if (t) y += Math.ceil(t / 3) * 9 + 1;
      nearest(u).forEach(function (b) { brickFor(b.msg, g, (b.num - 1) % 10, y); });
      y += 4 * P.py;
      g.setAttribute("data-place", h + "/" + t + "/" + u);
    } else {
      // The growing pile counts the whole conversation, dropped messages included.
      n = k + dropped;
      var bcount = Math.min(9, n), m = n - bcount, caps = [], cap = 10;
      while (m > 0) { caps.push(Math.min(cap, m) / cap); m -= cap; cap *= 2; }
      for (i = caps.length - 1; i >= 0; i--) { add(g, css(div("e-course"), { left: 0, top: y, width: Math.max(2, Math.round(P.width * caps[i])), height: 2 })); y += 4; }
      if (caps.length) y += 1;
      // At the head the nine nearest may reach back past what the phone keeps.
      var bricks = near === "end" ? (function () { var out = []; for (j = 0; j < bcount; j++) { var idx = k - bcount + j; out.push({ num: firstNumber + idx, msg: idx >= 0 ? list[idx] : null }); } return out; })() : nearest(bcount);
      bricks.forEach(function (b) { brickFor(b.msg, g, (b.num - 1) % 9, y); });
      y += 3 * P.py;
      g.setAttribute("data-place", caps.length + " courses/" + bcount + " bricks");
    }
    css(g, { height: y + 1 });
    g.setAttribute("data-messages", String(n));
    return g;
  }

  // ---- the transcript -----------------------------------------------------------
  function statusGlyph(kind) {
    var g = div("e-sg e-sg-" + kind);
    if (kind === "notDelivered") add(g, div("e-sg-half"));
    if (kind === "refused") add(g, div("e-sg-slash"));
    return g;
  }

  function secondaryButton(label, extra) {
    var b = pressable(div("e-btn2" + (extra ? " " + extra : "")), label);
    add(b, el("span", "e-btn2-label", label));
    return b;
  }
  function primaryButton(label, extra) {
    var b = pressable(div("e-btn1" + (extra ? " " + extra : "")), label);
    add(b, el("span", "e-btn1-label", label));
    return b;
  }

  /**
   * A silence: the line runs dashed, with one tick for each doubling of the
   * quiet from 90 seconds (90 s, 3, 6, 12, 24, 48 minutes, 1.6, 3.2, 6.4,
   * 12.8 hours). One scale that only grows, and stops at ten ticks, 62 high.
   */
  function silenceRow(gapSec, w) {
    var ticks = Math.min(10, Math.floor(Math.log(gapSec / 90) / Math.LN2) + 1);
    var pitch = 5;
    var h = 12 + ticks * pitch;
    var row = css(div("e-silence"), { height: h });
    add(row, css(div("e-gutter-cover"), {}));
    add(row, vline(0, h, w, "dashed"));
    for (var i = 0; i < ticks; i++) add(row, hbar(LINE_X + w / 2 + 3, 7 + i * pitch, 8, 2, "tick"));
    row.setAttribute("data-silence-ticks", String(ticks));
    return row;
  }

  function messageRow(m, opts) {
    var dense = opts.dense;
    var row = div("e-msg" + (dense ? " e-msg-dense" : "") + (opts.header ? " e-msg-head" : "") + (m.isOwn ? " e-msg-own" : ""));
    var gutter = div("e-gutter");
    if (m.isOwn && opts.header) add(gutter, css(div("e-knot"), { top: dense ? 5 : 7 }));
    add(row, gutter);
    var markCol = div("e-markcol");
    if (opts.header || dense) add(markCol, mark(opts.cue, dense ? 20 : 23));
    add(row, markCol);
    var body = div("e-body");
    if (dense) {
      var p = el("p", "e-text e-text-dense");
      add(p, el("b", "e-inline-name", opts.name), document.createTextNode(" " + m.text));
      add(body, p);
    } else {
      if (opts.header) {
        var head = div("e-head");
        add(head, el("span", "e-sender", opts.name));
        if (opts.time) add(head, el("span", "e-time", opts.time));
        add(body, head);
      }
      var t = el("p", "e-text" + (m.status && m.status.kind === "refused" ? " e-text-clamp" : ""), m.text);
      add(body, t);
    }
    if (m.status) {
      var st = div("e-status e-status-" + m.status.kind);
      add(st, statusGlyph(m.status.kind), el("span", "e-status-text", m.status.text));
      add(body, st);
      if (m.status.mayRetry && opts.retry) add(body, secondaryButton(opts.retry, "e-retry"));
    }
    add(row, body);
    return row;
  }

  /** Arrivals and departures: a quiet line at the messages' edge, the sentence then each person's mark (up to six). */
  function changeRow(kind, people, sentence) {
    var row = div("e-change e-change-" + kind);
    var gutter = div("e-gutter");
    add(gutter, hbar(kind === "left" ? LINE_X - 4 : LINE_X, 12, kind === "left" ? 4 : 12, 1, "tick"));
    add(row, gutter, div("e-markcol"));
    var body = div("e-change-body");
    add(body, el("span", "e-change-text", sentence));
    var marks = div("e-change-marks");
    people.slice(0, 6).forEach(function (p) { add(marks, mark(p.cue, 13, { away: kind === "left" })); });
    add(body, marks);
    add(row, body);
    return row;
  }

  /**
   * The room's life, kept in the line where it happened: where another room
   * joined, where the reader was carried in from another room, where the
   * reader joined. These rows stay in the conversation after the card above
   * the composer is closed. Their words start at the messages' edge.
   */
  function lifeRow(kind, model, cardUp) {
    var row = div("e-life e-life-" + kind);
    var gutter = div("e-gutter");
    var markCol = div("e-markcol");
    var body = div("e-life-body");
    if (kind === "merged") {
      // The people who came: their room's line comes in from the side and joins this one.
      add(gutter, css(div("e-branch"), { left: LINE_X - 1, top: 0, width: 13, height: 20, borderRightWidth: 2, borderBottomWidth: 2 }));
      add(body, el("span", "e-change-text", model.sayNew.merged));
      var marks = div("e-change-marks");
      model.change.arrived.slice(0, 6).forEach(function (p) { add(marks, mark(p.cue, 13)); });
      add(body, marks);
    } else if (kind === "moved") {
      // The old room's line, grey, stops with a cap; a dashed hop carries the reader onto this one.
      add(gutter, css(div("e-vline e-vline-old"), { left: 32, top: 0, width: 2, height: 10 }));
      add(gutter, hbar(27, 10, 12, 3, "old"));
      add(gutter, css(div("e-hop-v"), { left: 32, top: 16, height: 10, borderLeftWidth: 2 }));
      add(gutter, css(div("e-hop"), { left: LINE_X + 4, top: 26, width: 34 - LINE_X - 4, borderTopWidth: 2 }));
      add(gutter, css(div("e-knot"), { top: 22 }));
      // While the card is up it carries the names; the row keeps only its drawing.
      if (!cardUp) {
        var was = div("e-life-names");
        add(was, el("s", "e-struck", model.previous.readerNickname), el("b", "e-own-name e-life-new", model.room.readerNickname));
        add(markCol, mark(model.room.readerCue, 16));
        add(body, was);
      }
    } else if (kind === "joined") {
      // The reader's own thread meets the line.
      add(gutter, css(div("e-thread"), { left: LINE_X, top: 15, width: 20, height: 2 }));
      add(gutter, css(div("e-knot"), { top: 12 }));
      add(markCol, mark(model.room.readerCue, 16));
      add(body, el("b", "e-own-name e-life-new", model.room.readerNickname));
    }
    add(row, gutter, markCol, body);
    return row;
  }

  /** Where the reader is: messages up to the bottom of the view, and those below it. */
  function readingSplit(model) {
    var msgs = model.messages;
    var ro = model.ui.readingOlder;
    var lastKey = ro ? (ro.lastKeyInView || ro.lastSeenKey) : null;
    if (!lastKey) return { upTo: msgs, below: [] };
    var cut = -1;
    msgs.forEach(function (m, i) { if (m.key === lastKey) cut = i; });
    if (cut < 0) return { upTo: msgs, below: [] };
    return { upTo: msgs.slice(0, cut + 1), below: msgs.slice(cut + 1) };
  }

  /** Before a merge that the reader's room joined: their room's line, ended, in grey, with the older room's line beside it. */
  function beforeJoin(row) {
    var g = row.querySelector(".e-gutter");
    if (row.classList.contains("e-silence")) {
      // A silence before the join: the former room's line, dashed grey, and the older room's beside it.
      // Its ticks stop 2 short of the brass line.
      Array.prototype.forEach.call(row.querySelectorAll(".e-hbar-tick"), function (tk) { tk.style.width = "5px"; });
      add(row, css(div("e-gutter-cover e-cover-join"), {}), css(div("e-vline e-vline-old-dashed"), { left: LINE_X - 1, top: 0, bottom: 0, width: 0, borderLeftWidth: 2 }), css(div("e-vline e-vline-room"), { left: 31, top: 0, bottom: 0, width: 2 }));
      row.classList.add("e-before-join");
      return row;
    }
    if (!g) return row;
    // Drawn on the row itself, not its gutter, so the row's top padding is covered too.
    add(row, css(div("e-gutter-cover e-cover-join"), {}), css(div("e-vline e-vline-old"), { left: LINE_X - 1, top: 0, bottom: 0, width: 2 }), css(div("e-vline e-vline-room"), { left: 31, top: 0, bottom: 0, width: 2 }));
    row.classList.add("e-before-join");
    return row;
  }

  /** The moment of a merge that joins, on the line where it happened. */
  function joinRow(model, cardUp) {
    var row = div("e-life e-life-join");
    var gutter = div("e-gutter");
    var markCol = div("e-markcol");
    var body = div("e-life-body");
    if (model.merge === "joinedOlder") {
      // The reader's room's line (grey above) stops with a cap; the older room's
      // line, beside it, curves in and carries on as this room's.
      // On the row itself, from its very top: the grey line down to its cap, the
      // older room's brass beside it unbroken down into the curve.
      add(row, css(div("e-gutter-cover e-cover-join"), {}));
      add(row, css(div("e-vline e-vline-old"), { left: LINE_X - 1, top: 0, width: 2, height: 14 }));
      add(row, hbar(LINE_X - 6, 14, 12, 3, "old"));
      add(row, css(div("e-branch e-branch-in"), { left: LINE_X - 1, top: 0, width: 14, height: 30, borderRightWidth: 2, borderBottomWidth: 2 }));
      add(row, css(div("e-vline e-vline-room"), { left: LINE_X - 1, top: 28, bottom: 0, width: 2 }));
      if (!cardUp) add(body, el("span", "e-change-text", model.sayNew.joinedOlder));
    } else {
      // The other room's line, with its own start, comes in beside this one and joins it.
      add(gutter, hbar(26, 0, 12, 3, "room"));
      add(gutter, css(div("e-branch"), { left: LINE_X - 1, top: 0, width: 13, height: 22, borderRightWidth: 2, borderBottomWidth: 2 }));
      add(body, el("span", "e-change-text", model.sayNew.merged));
      var marks = div("e-change-marks");
      model.change.arrived.slice(0, 6).forEach(function (p) { add(marks, mark(p.cue, 13)); });
      add(body, marks);
    }
    add(row, gutter, markCol, body);
    return row;
  }

  function transcript(model, w, cardUp) {
    var room = model.room;
    var dense = room.memberCount > 30;
    var col = div("e-transcript");
    var split = readingSplit(model);
    var msgs = split.upTo;
    var joinKey = model.ui.mergeAfterKey || null;
    var joinedOlder = model.merge === "joinedOlder" && joinKey;
    var beforeJoinNow = !!joinedOlder;
    // The space above the first message: the line carries on up to the head.
    var filler = div("e-filler");
    var fg = div("e-gutter");
    add(filler, fg);
    add(col, filler);
    if (beforeJoinNow) beforeJoin(filler);
    var prevSender = null, prevTime = null;
    msgs.forEach(function (m, i) {
      var sender = m.isOwn ? "self" : m.memberKey;
      var t = secondsOf(m.time);
      var gap = t !== null && prevTime !== null ? t - prevTime : 0;
      var silent = gap >= 90;
      if (silent) { var sr = silenceRow(gap, w); add(col, beforeJoinNow ? beforeJoin(sr) : sr); }
      var header = i === 0 || sender !== prevSender || silent;
      var name = m.isOwn ? room.readerNickname : m.senderNickname;
      var cue = m.isOwn ? room.readerCue : m.senderCue;
      var time = (i === 0 || silent) && m.timeShort ? m.timeShort : null;
      var row = messageRow(m, { dense: dense, header: header, name: name, cue: cue, time: time, retry: model.sayNew.retry });
      add(col, beforeJoinNow ? beforeJoin(row) : row);
      prevSender = sender;
      if (t !== null) prevTime = t;
      if (joinKey && m.key === joinKey) {
        add(col, joinRow(model, cardUp));
        beforeJoinNow = false;
        prevSender = null;
      }
    });
    // The quiet since the last message, to the present.
    if (!model.ui.readingOlder && prevTime !== null) {
      var tail = nowSeconds(room) - prevTime;
      if (tail >= 90) add(col, silenceRow(tail, w));
    }
    // Who came and went at this room state, quietly, at the end.
    if (model.sayNew.arrived) add(col, changeRow("arrived", model.change.arrived, model.sayNew.arrived));
    if (model.sayNew.left) add(col, changeRow("left", model.change.left, model.sayNew.left));
    // A merge with no place given in the conversation is marked at its end.
    if (model.sayNew.merged && !joinKey) add(col, joinRow(model, false));
    if (model.sayNew.moved) add(col, lifeRow("moved", model, cardUp));
    else if (model.sayNew.joined) add(col, lifeRow("joined", model, cardUp));
    if (msgs.length === 0 && model.say.noMessages) {
      var none = div("e-none");
      add(none, div("e-gutter"), el("p", "e-none-text", model.say.noMessages));
      add(col, none);
    }
    return col;
  }

  // ---- the change card, lying over the conversation above the composer ------------
  // The card's glyph is drawn on the room's own line: the card's inner left edge
  // is at page x 9.5, so the line's centre is at 10.5 inside it.
  var CX = 10.5;
  function roomLine(top, w) {
    return css(div("e-vline e-vline-room"), { left: CX - w / 2, top: top, bottom: 0, width: w });
  }
  /** The card sits on the room's line; the line runs on through it. What happened is drawn in the conversation's own line. */
  function glyph(kind, w) {
    var g = div("e-glyph e-glyph-" + kind);
    add(g, roomLine(0, w));
    return g;
  }

  /** An old thing struck beside the new one: a room's name (brass) or a person's (ink, with figures). */
  function swap(kind, oldText, newText, oldCue, newCue) {
    var row = div("e-swap e-swap-" + kind);
    var o = div("e-swap-old");
    if (kind === "person") add(o, mark(oldCue, 13, { faint: true }));
    add(o, el("s", "e-struck" + (kind === "room" ? " e-struck-room" : ""), oldText));
    var n = div("e-swap-new");
    if (kind === "person") add(n, mark(newCue, 16));
    add(n, el("b", kind === "room" ? "e-room-name" : "e-own-name e-swap-name", newText));
    add(row, o, n);
    return row;
  }

  function card(model, w) {
    var s = model.sayNew;
    var kind = null, lines = [], extras = [], closable = true;
    var prev = model.previous;
    if (s.moved) {
      kind = "moved";
      lines.push(s.moved);
      if (prev && prev.name) extras.push(swap("room", prev.name, model.room.name));
      extras.push(swap("person", prev.readerNickname, model.room.readerNickname, prev.readerCue, model.room.readerCue));
    } else if (s.joinedOlder) {
      kind = "joined-older";
      lines.push(s.joinedOlder);
      if (prev && prev.name) extras.push(swap("room", prev.name, model.room.name));
      if (prev && prev.readerNickname !== model.room.readerNickname) {
        // The sentence names both; under it, only the new figure with the new name.
        var you = div("e-swap e-swap-person");
        var nw = div("e-swap-new");
        add(nw, mark(model.room.readerCue, 16), el("b", "e-own-name e-swap-name", model.room.readerNickname));
        add(you, nw);
        extras.push(you);
      }
    } else if (s.joined) {
      kind = "joined";
      lines.push(s.joined);
    } else if (s.nameChanged) {
      kind = "name";
      lines.push(s.nameChanged);
    } else if (model.another && model.another.result) {
      kind = "name";
      lines.push(model.another.result.text);
    } else if (s.roomAlone) {
      kind = "alone";
      lines.push(s.roomAlone);
      closable = false;
    }
    if (!kind) return null;
    var c = div("e-card e-card-" + kind);
    add(c, glyph(kind, w));
    var body = div("e-card-body");
    if (kind === "name") {
      var who = div("e-card-who");
      add(who, mark(model.room.readerCue, 16));
      add(body, who);
    }
    lines.forEach(function (l) { add(body, el("p", "e-card-text", l)); });
    extras.forEach(function (x) { add(body, x); });
    add(c, body);
    if (closable) add(c, secondaryButton(s.close, "e-close"));
    return c;
  }

  // ---- standing: where the person stands with the app, when not simply fine ----------
  function standingStrip(model) {
    var conn = model.connection;
    var text = null, tone = "quiet", action = null;
    if (conn.state === "replaced" || conn.state === "stopped") { text = model.say.connection; tone = "danger"; action = model.sayNew.useHere; }
    else if (conn.state === "offline") { text = model.say.connection; tone = "warning"; }
    else if (conn.state === "reconnecting") { text = model.say.connection; tone = "quiet"; }
    else if (model.say.report) { text = model.say.report; tone = "quiet"; }
    if (!text) return null;
    var strip = div("e-strip e-strip-" + tone);
    add(strip, statusGlyph(tone === "danger" ? "refused" : tone === "warning" ? "notDelivered" : "pending"));
    add(strip, el("p", "e-strip-text", text));
    if (action) add(strip, primaryButton(action, "e-strip-btn"));
    var band = div("e-strip-band");
    add(band, strip);
    return band;
  }

  // ---- the composer ----------------------------------------------------------------
  // Lines a text takes at a width, by the same greedy rule a text field uses
  // (the app reads it from the field's own layout).
  var DRAFT_FONT = "400 16px system-ui, -apple-system, \"Segoe UI\", Roboto, sans-serif";
  var measurer = null;
  function linesOf(text, font, width) {
    if (!text) return 1;
    if (!measurer) measurer = document.createElement("canvas").getContext("2d");
    measurer.font = font;
    var words = text.split(" "), lines = 1, line = "";
    words.forEach(function (word) {
      var tryLine = line ? line + " " + word : word;
      if (measurer.measureText(tryLine).width > width && line) { lines += 1; line = word; } else line = tryLine;
    });
    return lines;
  }
  function composer(model, env, w) {
    var hasRoom = !!model.room;
    var stopped = model.connection.isStopped;
    // Offline or reconnecting: the line you write on goes dashed and Send is off (the lead's ruling, 2026-11-14).
    var offline = model.connection.state === "offline" || model.connection.state === "reconnecting";
    // A draft longer than one line grows the field upward, up to five lines,
    // then the field scrolls inside itself. The line's turn stays at its foot.
    var draftLines = Math.min(5, linesOf(model.composer.draft || "", DRAFT_FONT, 286));
    var grow = (Math.max(1, draftLines) - 1) * 22 + (draftLines > 1 ? 6 : 0);
    var c = css(div("e-composer"), { height: 56 + grow + env.insets.bottom, paddingBottom: env.insets.bottom });
    var inner = css(div("e-composer-inner"), { height: 56 + grow });
    var lineKind = !hasRoom ? "dotted" : (stopped || offline) ? "dashed" : "room";
    // The room's line comes down and turns into the writing line.
    if (hasRoom) {
      add(inner, css(div("e-turn e-turn-" + lineKind), { left: LINE_X - w / 2, top: 0, width: 26, height: 46 + grow, borderLeftWidth: w, borderBottomWidth: w }));
      add(inner, css(div("e-baseline e-baseline-" + lineKind), { left: LINE_X - w / 2 + 26, bottom: 10, right: 72, borderBottomWidth: w }));
    } else {
      add(inner, css(div("e-baseline e-baseline-dotted"), { left: 40, bottom: 10, right: 72, borderBottomWidth: 2 }));
    }
    var field = pressable(div("e-field"), "field");
    var draft = model.composer.draft;
    if (draft) { var d = el("span", "e-draft" + (draftLines > 1 ? " e-draft-wrap" : ""), draft); add(d, div("e-caret")); add(field, d); }
    else {
      var hint = stopped ? model.sayNew.composerStopped : !hasRoom ? model.sayNew.composerNoRoom : model.say.composerLabel;
      add(field, el("span", "e-hint" + (hasRoom && !stopped ? "" : " e-hint-why"), hint));
    }
    add(inner, field);
    var sendState = !model.composer.maySend || offline ? "off" : model.composer.canPressSend ? "ready" : "quiet";
    var send = pressable(div("e-send e-send-" + sendState), "send");
    add(send, el("span", "e-send-label", model.say.send));
    add(inner, send);
    add(c, inner);
    return c;
  }

  // ---- the pages with no room --------------------------------------------------------
  /**
   * The head with nothing on it yet: a grey cap where a room's age would hang,
   * and an empty pile of outlined bricks where its messages would go. It sits
   * at the top of the reader's own dotted thread.
   */
  function emptyHead() {
    var g = div("e-empty-head-fig");
    add(g, hbar(LINE_X - 9, 0, 18, 3, "faint"));
    for (var i = 0; i < 6; i++) add(g, css(div("e-ghost-brick"), { left: LINE_X - 8.5 + (i % 3) * 6, top: 8 + Math.floor(i / 3) * 6 }));
    return g;
  }

  /**
   * The next area over, drawn only from what `nearest` holds: the reader's
   * area (ink) and one ring round it, the areas next to it, in grey. No
   * direction, no count, and nothing at all unless the room is in the next area.
   */
  function areaFigure(n) {
    if (!n || !n.isNextArea) return null;
    var g = div("e-areas");
    add(g, div("e-area-ring"), div("e-area-you"));
    return g;
  }

  function nearestBlock(model) {
    if (!model.nearest || !model.sayNew.nearestGroup) return null;
    var b = div("e-nearest");
    add(b, areaFigure(model.nearest), el("p", "e-nearest-text", model.sayNew.nearestGroup));
    return b;
  }

  var EMPTY_TOP = 168; // where the state's words begin on a page with no room
  function noRoomMain(model, env) {
    var main = div("e-main e-main-empty");
    var s = model.say;
    var kind = model.report.kind;
    var col = div("e-empty");
    var gutter = div("e-empty-gutter");
    add(main, gutter);
    var G = EMPTY_TOP + 6;
    if (model.previous && model.sayNew.roomEnded) {
      // The room that ended: a stub of its line, capped, with the reader's name there.
      var stub = div("e-stub");
      add(stub, css(div("e-vline e-vline-room"), { left: LINE_X - 1, top: 0, width: 2, height: EMPTY_TOP - 6 }));
      add(stub, hbar(LINE_X - 10, EMPTY_TOP - 6, 20, 4, "room"));
      add(stub, css(div("e-vline e-vline-dotted"), { left: LINE_X - 1, top: EMPTY_TOP + 8, bottom: 0, width: 0, borderLeftWidth: 2 }));
      add(gutter, stub);
      if (model.previous.name) add(col, el("s", "e-struck e-struck-room e-stub-room", model.previous.name));
      var was = div("e-stub-who");
      add(was, mark(model.previous.readerCue, 16, { faint: true }), el("span", "e-stub-name", model.previous.readerNickname));
      add(col, was);
      add(col, el("p", "e-empty-head", model.sayNew.roomEnded));
      add(col, nearestBlock(model));
      add(main, col);
      return main;
    }
    add(gutter, emptyHead());
    add(gutter, css(div("e-vline e-vline-dotted"), { left: LINE_X - 1, top: 24, bottom: 0, width: 0, borderLeftWidth: 2 }));
    if (model.say.noRoom) {
      // Nobody near: the thread runs on, unbroken, past an open knot.
      add(gutter, css(div("e-knot e-knot-empty"), { top: G + 2 }));
      add(col, el("p", "e-empty-head", s.noRoom));
      add(col, nearestBlock(model));
    } else if (kind === "permissionRefused") {
      // Refused: a bar across the thread.
      add(gutter, hbar(LINE_X - 11, G + 8, 22, 4, "ink"));
      add(col, el("p", "e-empty-head", s.report));
      add(col, primaryButton(model.sayNew.openSettings, "e-settings"));
    } else if (kind === "unavailable") {
      // No position: the thread breaks.
      add(gutter, css(div("e-gutter-gap"), { top: G, height: 24 }));
      add(col, el("p", "e-empty-head", s.report));
    } else {
      // Looking: an open square on the thread, where a room would begin.
      add(gutter, css(div("e-seek"), { top: G }));
      add(col, el("p", "e-empty-head", s.report || s.noRoomState));
      if (s.report && s.noRoomState) add(col, el("p", "e-empty-sub", s.noRoomState));
    }
    // The connection, when it is not simply connected.
    if (model.connection.state !== "connected") {
      var conn = div("e-empty-conn");
      add(conn, statusGlyph(model.connection.state === "reconnecting" ? "pending" : "notDelivered"), el("span", "e-status-text", s.connection));
      add(col, conn);
    } else if (!model.say.noRoom && kind === "starting") {
      var ok = div("e-empty-conn");
      add(ok, statusGlyph("sent"), el("span", "e-status-text", s.connection));
      add(col, ok);
    }
    add(main, col);
    return main;
  }

  /**
   * Before the location question. The empty head and the reader's thread; the
   * first sentence large; the second given as its three sentences, each on a
   * knot of the thread, the last one (what nobody sees) in bold; and the thread
   * turning at the foot into Continue, as the room's line turns into the
   * line you write on.
   */
  function introPage(model, env) {
    var page = css(div("e-page e-intro"), { height: env.height, paddingTop: env.insets.top, paddingBottom: env.insets.bottom });
    var gutter = css(div("e-intro-gutter"), { top: env.insets.top, bottom: env.insets.bottom });
    add(gutter, emptyHead());
    add(gutter, css(div("e-vline e-vline-dotted"), { left: LINE_X - 1, top: 24, bottom: 80, width: 0, borderLeftWidth: 2 }));
    add(page, gutter);
    var body = div("e-intro-body");
    var head = el("h1", "e-intro-what", model.sayNew.introWhat);
    // At a large text size the headline grows no further than 40 / 46, so all four sentences fit.
    head.setAttribute("data-max-size", "40");
    add(body, head);
    var parts = model.sayNew.introLocation.match(/[^.]+\./g) || [model.sayNew.introLocation];
    var list = div("e-intro-list");
    // The last sentence (what nobody sees) is the promise: it stands in the
    // foot over Continue, so at any text size it is on the screen with it.
    var promise = null;
    parts.forEach(function (sentence, i) {
      var item = div("e-intro-item" + (i === parts.length - 1 ? " e-intro-item-key" : ""));
      add(item, div("e-intro-knot"), el("p", "e-intro-where", sentence.trim()));
      if (i === parts.length - 1 && parts.length > 1) promise = item; else add(list, item);
    });
    add(body, list);
    add(page, body);
    var foot = div("e-intro-foot");
    if (promise) add(foot, promise);
    add(foot, div("e-intro-turn"), primaryButton(model.sayNew.introContinue, "e-continue"));
    add(page, foot);
    return page;
  }

  // ---- what opens over the page --------------------------------------------------------
  function sheet(model, env, kind) {
    var layer = div("e-layer");
    add(layer, div("e-dim"));
    var sh = div("e-sheet e-sheet-" + kind);
    var head = div("e-sheet-head");
    var room = model.room;
    if (kind === "members") {
      var title = div("e-sheet-titles");
      add(title, el("h2", "e-sheet-title", model.sayNew.membersTitle));
      add(title, el("p", "e-sheet-sub", model.say.room));
      add(head, title, secondaryButton(model.sayNew.close, "e-close"));
      add(sh, head);
      var list = div("e-list");
      room.members.forEach(function (m) {
        var r = div("e-row" + (m.isAway ? " e-row-away" : "") + (m.isReader ? " e-row-you" : ""));
        add(r, mark(m.cue, 20, { away: m.isAway }), el("span", "e-row-name", m.label));
        add(list, r);
      });
      add(sh, list);
    } else {
      var top = div("e-sheet-titles");
      add(top, el("p", "e-sheet-sub", model.sayNew.nameNote));
      add(head, top, secondaryButton(model.sayNew.close, "e-close"));
      add(sh, head);
      var big = div("e-name-big");
      add(big, mark(room.readerCue, 64));
      add(big, nameSentence(model, "e-name-big-text"));
      add(sh, big);
      var act = div("e-name-act");
      var slots = div("e-slots");
      for (var i = 0; i < 3; i++) add(slots, div("e-slot" + (i < model.another.changesLeft ? " e-slot-left" : "")));
      add(slots, el("span", "e-slots-count", String(model.another.changesLeft)));
      add(act, slots);
      add(act, primaryButton(model.say.another, model.another.mayPress ? "" : "e-btn1-off"));
      add(sh, act);
    }
    add(layer, sh);
    return layer;
  }

  // ---- the page --------------------------------------------------------------------
  window.DIRECTIONS.e = {
    name: "Lineage",
    render: function (model, env) {
      if (model.ui.step === "beforeLocation") {
        var intro = introPage(model, env);
        intro.className += " e-root";
        return intro;
      }
      var room = model.room;
      var w = lineWidth(room);
      var page = css(div("e-page e-root"), { height: env.height });
      page.setAttribute("data-line-width", String(w));
      add(page, topBar(model, env));
      var main;
      if (room) {
        main = div("e-main");
        add(main, css(div("e-mainline"), { left: LINE_X - w / 2, width: w }));
        var theCard = card(model, w);
        var list = transcript(model, w, !!theCard);
        var split = readingSplit(model);
        // What lies over the conversation's foot, in one stack: the foot's pile
        // and the new-messages control on one row, the card under them. It does
        // not resize the conversation; the list ends in an invisible copy of the
        // stack, so its newest line stays readable above it (the app: the
        // stack's measured height as the list's bottom inset).
        var stack = div("e-overlay");
        var below = null;
        if (model.ui.readingOlder && model.sayNew.newBelow) {
          below = pressable(div("e-below"), "newBelow");
          add(below, el("span", "e-below-label", model.sayNew.newBelow), div("e-below-arrow"));
        }
        var dropped = model.messagesDroppedBefore || 0;
        var footPile = pile(split.below, dropped + split.upTo.length + 1, "foot", "start");
        if (below || footPile) {
          var rowA = div("e-overlay-row");
          var fg = div("e-overlay-gutter");
          add(fg, footPile);
          add(rowA, fg, below);
          add(stack, rowA);
        }
        add(stack, theCard);
        if (stack.children.length) {
          var spacer = stack.cloneNode(true);
          spacer.className += " e-overlay-spacer";
          spacer.setAttribute("aria-hidden", "true");
          Array.prototype.forEach.call(spacer.querySelectorAll("[data-press]"), function (n) { n.removeAttribute("data-press"); n.removeAttribute("role"); });
          add(list, spacer);
        }
        add(main, list);
        // The head's pile, under the age.
        add(main, pile(split.upTo, dropped + 1, "head", "end", dropped));
        add(main, standingStrip(model));
        if (stack.children.length) add(main, stack);
      } else {
        main = noRoomMain(model, env);
      }
      add(page, main);
      add(page, composer(model, env, w));
      if (model.ui.open) add(page, sheet(model, env, model.ui.open));
      return page;
    },
  };
})();
