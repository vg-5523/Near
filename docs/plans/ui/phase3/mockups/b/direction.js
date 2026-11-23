/*
 * Direction B, "Bubbles": a conversation among a few people standing near
 * each other. The reader's own messages on the right in the accent, everyone
 * else's on the left in neutral blocks edged with their colour, grouped by
 * sender, the sender's mark and name inside the first block of each group.
 * One layout from a room of 2 to a room of 200.
 *
 * The room is a strip at the top: the count and the size, a button that opens
 * the full list, the reader's own chip (it opens their name) and flatter
 * chips of the people who spoke last.
 *
 * Every sentence comes from model.say, model.sayNew, the member labels, or is
 * a number or a name standing alone. Characters used as marks stand in for
 * icons (NOTES.md lists which): "›", "+", "−", "→", "↓", "✓", "!", "×".
 */
(function () {
  "use strict";

  // ---- tokens -----------------------------------------------------------------
  var TOKENS = {
    light: {
      ground: "#FFFFFF",
      surface: "#F6F6F9",
      bubble: "#EEEFF3",
      line: "#DEDFE5",
      lineStrong: "#80838E",
      ink: "#16171C",
      muted: "#5B5E69",
      accent: "#4A3DD6",
      accentInk: "#4A3DD6",
      accentTint: "#ECEAFD",
      onAccent: "#FFFFFF",
      glyphFill: "#4A3DD6",
      glyphInk: "#FFFFFF",
      warnInk: "#8A4B00",
      warnMark: "#B25F00",
      warnTint: "#FFF3E0",
      dangerInk: "#B0261B",
      dangerTint: "#FDECEA",
      scrim: "rgba(10, 10, 20, 0.42)",
    },
    dark: {
      ground: "#0E0F13",
      surface: "#17181D",
      bubble: "#24262D",
      line: "#2E3038",
      lineStrong: "#7C808C",
      ink: "#F1F2F5",
      muted: "#A4A7B2",
      accent: "#ADA6FF",
      accentInk: "#ADA6FF",
      accentTint: "#25223F",
      onAccent: "#0E0F13",
      glyphFill: "#ADA6FF",
      glyphInk: "#0E0F13",
      warnInk: "#F4B860",
      warnMark: "#F4B860",
      warnTint: "#2B2113",
      dangerInk: "#FF8E84",
      dangerTint: "#2E1716",
      scrim: "rgba(0, 0, 0, 0.6)",
    },
  };

  // Members' colours: a quieter set apart from the accent, the warning and the
  // danger colours (amber and brick were dropped for being near the last two).
  // In this order each colour is far from the next, and the last from the first.
  var MEMBER_COLOURS = [
    { name: "slate", light: "#4D5B70", dark: "#A6B4C8" },
    { name: "ochre", light: "#786000", dark: "#D6B84A" },
    { name: "ocean", light: "#1D6BB0", dark: "#68B2F0" },
    { name: "rose", light: "#B32D5C", dark: "#F38BB0" },
    { name: "teal", light: "#0B7A73", dark: "#4CC7BB" },
    { name: "plum", light: "#8B3BA3", dark: "#D396E6" },
    { name: "fern", light: "#2D7A31", dark: "#78C67C" },
  ];
  // With the colour, a shape: seven colours by four shapes, 28 pairs.
  var SHAPES = ["circle", "square", "diamond", "bar"];
  var PAIRS = MEMBER_COLOURS.length * SHAPES.length;

  // ---- helpers ----------------------------------------------------------------
  function el(tag, className, text) {
    var node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined && text !== null) node.textContent = text;
    return node;
  }
  function add(parent) {
    for (var i = 1; i < arguments.length; i += 1) if (arguments[i]) parent.appendChild(arguments[i]);
    return parent;
  }
  function press(node, name) {
    node.setAttribute("data-press", name);
    node.setAttribute("role", "button");
    node.setAttribute("aria-label", name);
    return node;
  }
  function hex(c) {
    var n = parseInt(c.slice(1), 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  function toHex(rgb) {
    return "#" + rgb.map(function (v) { return ("0" + Math.round(v).toString(16)).slice(-2); }).join("").toUpperCase();
  }
  function mix(a, b, w) {
    var x = hex(a), y = hex(b);
    return toHex([0, 1, 2].map(function (i) { return x[i] * w + y[i] * (1 - w); }));
  }
  /*
   * The second cue: a colour and a shape from the member's cue number, which
   * the server gives with their name. Colour is the number mod 7 and shape the
   * number mod 4; as 7 and 4 share no factor, numbers 0 to 27 give 28 different
   * pairs, and two numbers next to each other differ in both colour and shape.
   * From 28 on the pairs come round again: number 28 looks like number 0.
   */
  function memberColour(cue, appearance) {
    var i = ((cue % PAIRS) + PAIRS) % PAIRS;
    var c = MEMBER_COLOURS[i % MEMBER_COLOURS.length];
    var shape = SHAPES[i % SHAPES.length];
    var strong = c[appearance];
    return { strong: strong, shape: shape, tint: mix(strong, TOKENS[appearance].ground, appearance === "light" ? 0.12 : 0.2), name: c.name };
  }

  /** A member's mark: a shape inside a square box of its own, so every shape takes the same room. */
  function mark(colour, size, isAway) {
    var box = el("span", "b-mk");
    box.style.width = size + "px";
    box.style.height = size + "px";
    var shape = colour.shape;
    var s = el("span", "b-shape " + shape + (isAway ? " hollow" : ""));
    var w = shape === "circle" ? size * 0.82 : shape === "square" ? size * 0.72 : shape === "diamond" ? size * 0.6 : size * 0.9;
    var hgt = shape === "bar" ? size * 0.46 : w;
    s.style.width = Math.round(w) + "px";
    s.style.height = Math.round(hgt) + "px";
    if (isAway) s.style.borderColor = colour.strong;
    else s.style.backgroundColor = colour.strong;
    box.appendChild(s);
    return box;
  }

  /** A disc with a character in it, sized from its text. */
  function disc(char, kind) {
    return el("span", "b-disc " + kind, char);
  }
  /** A still hollow ring: something on its way. */
  function ring(kind) {
    return el("span", "b-ring-mark" + (kind ? " " + kind : ""));
  }

  // ---- the room's size as a place: rings out from the reader -----------------
  function reachLevel(reachM) {
    if (reachM === null) return 0;
    if (reachM <= 50) return 1;
    if (reachM <= 150) return 2;
    if (reachM <= 400) return 3;
    return 4;
  }
  function rings(level, size, centre) {
    var box = el("span", "b-rings" + (centre ? " " + centre : ""));
    box.style.width = size + "px";
    box.style.height = size + "px";
    for (var i = 4; i >= 1; i -= 1) {
      var r = el("span", "b-ring" + (i <= level ? " on" : ""));
      var d = Math.round(size * (0.25 + 0.75 * i / 4));
      r.style.width = d + "px";
      r.style.height = d + "px";
      box.appendChild(r);
    }
    var me = el("span", "b-ring-me");
    var m = Math.max(6, Math.round(size / 9));
    me.style.width = m + "px";
    me.style.height = m + "px";
    box.appendChild(me);
    if (centre === "refused") box.appendChild(el("span", "b-ring-slash"));
    return box;
  }

  // ---- the room: counts, size, list button, chips ----------------------------
  function memberChip(member, colour) {
    var c = el("span", "b-chip" + (member.isAway ? " away" : ""));
    c.style.backgroundColor = colour.tint;
    add(c, mark(colour, 14, member.isAway), el("span", "b-chip-text", member.label));
    return c;
  }
  function ownChip(own, colour, pressable) {
    var c = el("span", "b-own");
    add(c, mark(colour, 14, false), el("span", "b-chip-text", own.label));
    if (pressable) add(c, el("span", "b-chev", "›"));
    return c;
  }

  function roomHeader(model, env, colourOf) {
    var room = model.room;
    var s = model.sayNew;
    var head = el("div", "b-room");

    var top = el("div", "b-room-top");
    var words = el("div", "b-room-words");
    var counts = el("div", "b-room-count");
    add(counts, el("span", null, s.roomHere));
    if (s.roomAway) add(counts, el("span", "b-sep", "·"), el("span", "b-room-away", s.roomAway));
    add(words, counts);
    if (s.roomReach) add(words, el("div", "b-room-reach", s.roomReach));
    add(top, rings(reachLevel(room.reachM), 36, null), words);

    var own = room.members.filter(function (m) { return m.isReader; })[0];
    // In the room's own order, so the strip depends on who is here and never on who spoke last.
    var others = room.members.filter(function (m) { return !m.isReader; });

    // Fit the others' chips to the lines there are; the rest are in the list.
    // A small room names everyone on up to three lines; a larger one keeps to one line.
    var maxLines = model.isKeyboardOpen || room.memberCount > 6 ? 1 : 3;
    var width = env.width - 32;
    var ownW = Math.ceil(own.label.length * 7.3) + 66;
    var listW = 24 + 50 + String(room.memberCount).length * 10 + 26; // the list button: pile, number, "›"
    var fits = function (reserve) {
      // In order, skipping a name that does not fit for a later one that does.
      var line = 1, used = ownW + 8, out = [];
      for (var i = 0; i < others.length; i += 1) {
        var w = Math.ceil(others[i].label.length * 7.1) + 44;
        var r = line === maxLines ? reserve : 0;
        if (used + w + r <= width) { used += w + 8; out.push(others[i]); continue; }
        if (line < maxLines && w + (line + 1 === maxLines ? reserve : 0) <= width) { line += 1; used = w + 8; out.push(others[i]); }
      }
      return out;
    };
    var shown = fits(0);
    if (shown.length < others.length) shown = fits(listW + 8);
    add(head, top);

    var chips = el("div", "b-chips");
    var mine = press(ownChip(own, colourOf(own.cue), true), s.youAre);
    if (model.another && model.another.isAsking) mine.classList.add("asking");
    chips.appendChild(mine);
    shown.forEach(function (m) { chips.appendChild(memberChip(m, colourOf(m.cue))); });
    var hidden = others.length - shown.length;
    if (hidden > 0) {
      var btn = press(el("span", "b-list-btn"), s.membersTitle);
      var pile = el("span", "b-pile");
      others.filter(function (m) { return shown.indexOf(m) < 0; }).slice(0, 3).forEach(function (m) { pile.appendChild(mark(colourOf(m.cue), 14, m.isAway)); });
      add(btn, pile, el("span", "b-list-num", String(room.memberCount)), el("span", "b-chev", "›"));
      chips.appendChild(btn);
    }
    add(head, chips);

    if (s.nameAsking) {
      var ask = el("div", "b-name-note");
      add(ask, ring(), el("span", null, s.nameAsking));
      add(head, ask);
    }
    if (model.another && model.another.result) {
      var r = model.another.result;
      var res = el("div", "b-name-note " + r.tone);
      add(res, disc(r.tone === "warning" ? "!" : "×", r.tone === "warning" ? "warn" : "plain"), el("span", null, r.text));
      add(head, res);
    }
    return head;
  }

  // ---- standing, in a room ----------------------------------------------------
  function standing(model) {
    var c = model.connection;
    if (c.isStopped) return null; // said at the bottom, where the way back is
    var parts = [];
    if (c.state !== "connected") parts.push(model.say.connection);
    if (model.say.report) parts.push(model.say.report);
    if (parts.length === 0) return null;
    var tone = c.state === "reconnecting" && !model.say.report ? "quiet" : "warning";
    var band = el("div", "b-standing " + tone);
    var words = el("div", "b-standing-words");
    parts.forEach(function (p, i) { words.appendChild(el("div", parts.length > 1 && i === 0 ? "strong" : null, p)); });
    add(band, tone === "quiet" ? ring() : disc("!", "warn"), words);
    band.setAttribute("role", "status");
    return band;
  }

  // ---- the conversation -------------------------------------------------------
  function minutes(timeShort) {
    var p = timeShort.split(":");
    return Number(p[0]) * 60 + Number(p[1]);
  }

  function statusRow(m, s) {
    var st = m.status;
    var row = el("div", "b-status " + st.kind);
    var mk;
    if (st.kind === "pending") mk = ring("small");
    else if (st.kind === "sent") mk = el("span", "b-tick", "✓");
    else if (st.kind === "notDelivered") mk = disc("!", "warn small");
    else mk = disc("×", "danger small");
    add(row, el("span", "b-status-text", st.text), mk);
    var wrap = el("div", "b-status-wrap");
    add(wrap, row);
    if (st.mayRetry && s.retry) add(wrap, press(el("span", "b-btn small outline", s.retry), s.retry));
    return wrap;
  }

  function otherBlock(m, colour, first, last) {
    var b = el("div", "b-bubble other" + (first ? " first" : "") + (last ? " last" : ""));
    b.style.borderLeftColor = colour.strong;
    if (first) {
      // The sender's mark and name open the group's first block.
      var row = el("div", "b-bubble-row");
      var t = el("div", "b-text");
      add(t, el("span", "b-who", m.senderNickname), document.createTextNode("  " + m.text));
      add(row, mark(colour, 14, false), t);
      b.appendChild(row);
    } else {
      b.appendChild(el("div", "b-text", m.text));
    }
    return b;
  }
  function ownBlock(m, first, last) {
    var b = el("div", "b-bubble own" + (m.status ? " st-" + m.status.kind : "") + (first ? " first" : "") + (last ? " last" : ""));
    b.appendChild(el("div", "b-text", m.text));
    return b;
  }

  function conversation(model, env, colourOf) {
    var s = model.sayNew;
    var empty = model.messages.length === 0;
    var list = el("div", "b-list" + (empty ? " empty" : "") + (model.ui.readingOlder ? " held" : ""));
    list.setAttribute("role", "log");
    var msgs = model.messages;
    if (model.ui.readingOlder) {
      var cut = -1;
      msgs.forEach(function (m, i) { if (m.key === model.ui.readingOlder.lastSeenKey) cut = i; });
      msgs = msgs.slice(0, cut + 1);
    }

    if (empty) list.appendChild(el("div", "b-spacer"));
    if (s.moved) list.appendChild(movedBlock(model, colourOf));
    if (s.joined) list.appendChild(joinedBlock(model));

    // Groups: one sender's run within 3 minutes. A time at the start, and between runs 5 or more minutes apart.
    var groups = [], lastMin = null;
    msgs.forEach(function (m) {
      var who = m.isOwn ? "me" : m.memberKey;
      var t = m.timeShort ? minutes(m.timeShort) : null;
      if (t !== null && (lastMin === null || t - lastMin >= 5)) groups.push({ divider: m.timeShort });
      var g = groups[groups.length - 1];
      var near = g && !g.divider && g.who === who && (t === null || g.lastMin === null || t - g.lastMin <= 3);
      if (!near) { g = { who: who, isOwn: m.isOwn, items: [], lastMin: t }; groups.push(g); }
      g.items.push(m);
      if (t !== null) { g.lastMin = t; lastMin = t; }
    });

    groups.forEach(function (g) {
      if (g.divider) { list.appendChild(el("div", "b-time", g.divider)); return; }
      var row = el("div", "b-group " + (g.isOwn ? "own" : "other"));
      var col = el("div", "b-col " + (g.isOwn ? "own" : "other"));
      var colour = g.isOwn ? null : colourOf(g.items[0].senderCue);
      g.items.forEach(function (m, i) {
        var first = i === 0, last = i === g.items.length - 1;
        col.appendChild(g.isOwn ? ownBlock(m, first, last) : otherBlock(m, colour, first, last));
        if (m.status) col.appendChild(statusRow(m, s));
      });
      row.appendChild(col);
      list.appendChild(row);
    });

    if (s.merged) list.appendChild(mergedBlock(model, colourOf));
    if (s.arrived) list.appendChild(quietLine("+", s.arrived));
    if (s.left) list.appendChild(quietLine("−", s.left));
    if (s.nameChanged) {
      var nc = el("div", "b-event-name");
      add(nc, mark(colourOf(model.room.readerCue), 14, false), el("span", null, s.nameChanged));
      list.appendChild(nc);
    }
    if (model.say.noMessages && !s.moved && !s.joined) list.appendChild(el("p", "b-empty-note", model.say.noMessages));
    if (empty) list.appendChild(el("div", "b-spacer"));
    return list;
  }

  function quietLine(sign, text) {
    var line = el("div", "b-event");
    add(line, el("span", "b-event-mark", sign), el("span", null, text));
    return line;
  }

  function blockGlyph(kind) {
    var g = el("span", "b-glyph " + kind);
    if (kind === "moved") g.textContent = "→";
    if (kind === "merged") add(g, el("span", "b-merge-a"), el("span", "b-merge-b"));
    if (kind === "ended") g.appendChild(el("span", "b-glyph-ring"));
    return g;
  }

  function movedBlock(model, colourOf) {
    var s = model.sayNew;
    var block = el("div", "b-block");
    var head = el("div", "b-block-head");
    add(head, blockGlyph("moved"), el("div", "b-block-title", s.moved));
    add(block, head);
    var own = model.room.members.filter(function (m) { return m.isReader; })[0];
    var names = el("div", "b-block-names");
    if (model.previous) {
      // The person's earlier self: their key with the room before.
      var was = el("span", "b-old");
      add(was, mark(colourOf(model.previous.readerCue), 14, false), el("span", "b-old-name", model.previous.readerNickname));
      add(names, was, el("span", "b-arrow", "→"));
    }
    add(names, ownChip(own, colourOf(model.room.readerCue), false));
    add(block, names, el("div", "b-block-body", s.newName));
    if (model.say.noMessages && !model.isKeyboardOpen) add(block, el("div", "b-block-foot", model.say.noMessages));
    return block;
  }

  function joinedBlock(model) {
    var s = model.sayNew;
    var block = el("div", "b-block soft");
    add(block, el("div", "b-block-title center", s.joined), el("div", "b-block-body center", s.youAre));
    if (model.say.noMessages) add(block, el("div", "b-block-foot center", model.say.noMessages));
    return block;
  }

  var MERGE_CHIPS = 3;
  function mergedBlock(model, colourOf) {
    var s = model.sayNew;
    var block = el("div", "b-block");
    var head = el("div", "b-block-head");
    add(head, blockGlyph("merged"), el("div", "b-block-title", s.merged));
    add(block, head);
    if (!model.isKeyboardOpen) {
      var people = el("div", "b-block-people");
      var arrived = model.change.arrived;
      arrived.slice(0, MERGE_CHIPS).forEach(function (a) {
        var m = model.room.members.filter(function (x) { return x.memberKey === a.memberKey; })[0];
        if (m) people.appendChild(memberChip(m, colourOf(a.cue)));
      });
      if (arrived.length > MERGE_CHIPS) people.appendChild(el("span", "b-more-count", "+" + (arrived.length - MERGE_CHIPS)));
      add(block, people);
    }
    return block;
  }

  // ---- the composer -----------------------------------------------------------
  function composer(model) {
    var s = model.sayNew;
    var c = model.composer;
    var conn = model.connection.state;
    var wrap = el("div", "b-composer-wrap");
    var row = el("div", "b-composer");
    var off = !c.maySend;
    // Just moved: the composer itself says so, in the new name's words, where a person typing looks.
    var moved = !!(s.moved && s.newName);
    if (moved) {
      var note = el("div", "b-composer-note");
      add(note, el("span", "b-composer-note-mark", "→"), el("span", null, s.newName));
      wrap.appendChild(note);
    }
    var field = el("div", "b-field" + (off ? " off" : "") + (moved ? " moved" : ""));
    if (off) {
      field.appendChild(el("span", "b-hint", s.composerNoRoom || s.composerStopped));
    } else if (c.draft) {
      add(field, el("span", "b-draft", c.draft), el("span", "b-caret"));
    } else {
      field.appendChild(el("span", "b-hint", model.say.composerLabel));
    }
    press(field, model.say.composerLabel);
    // Send looks on only when a press would send now. Dashed means it cannot (no room,
    // no connection); with nothing typed yet it is quiet and solid.
    var cannot = off || conn !== "connected";
    var sendOn = c.canPressSend && !cannot;
    var send = press(el("span", "b-send" + (sendOn ? "" : cannot ? " off" : " idle"), model.say.send), model.say.send);
    if (!sendOn) send.setAttribute("aria-disabled", "true");
    add(row, field, send);
    wrap.appendChild(row);
    return wrap;
  }

  /** Opened somewhere else: the composer's place says so, with the way back. */
  function replacedPanel(model) {
    var s = model.sayNew;
    var p = el("div", "b-panel");
    var row = el("div", "b-panel-row");
    add(row, disc("×", "danger"), el("div", "b-panel-text", model.say.connection));
    add(p, row, press(el("span", "b-btn wide solid", s.useHere), s.useHere));
    p.setAttribute("role", "status");
    return p;
  }

  // ---- before a room ----------------------------------------------------------
  /** What the app is doing, step by step: the connection, the position, the room. */
  function steps(model) {
    var say = model.say;
    var kind = model.report.kind;
    var conn = model.connection.state;
    var rows = [];
    rows.push({ text: say.connection, state: conn === "connected" ? "done" : conn === "reconnecting" ? "active" : conn === "offline" ? "warn" : "danger" });
    var posState = kind === "starting" ? "active" : kind === "permissionRefused" || kind === "refused" ? "danger" : kind === "unavailable" || kind === "notDelivered" ? "warn" : "done";
    if (say.report) rows.push({ text: say.report, state: posState });
    // Where the report speaks of a problem, the room's own line says the same again; it is left out.
    if (say.noRoomState && posState === "active") rows.push({ text: say.noRoomState, state: "next" });
    var list = el("div", "b-steps");
    rows.forEach(function (r, i) {
      var row = el("div", "b-step " + r.state + (i === 0 ? " first" : ""));
      var mk;
      if (r.state === "done") mk = disc("✓", "done");
      else if (r.state === "active") mk = ring();
      else if (r.state === "next") mk = ring("next");
      else if (r.state === "warn") mk = disc("!", "warn");
      else mk = disc("×", "danger");
      add(row, mk, el("span", "b-step-text", r.text));
      list.appendChild(row);
    });
    list.setAttribute("role", "status");
    return list;
  }

  function beforeRoom(model) {
    var say = model.say;
    var s = model.sayNew;
    var kind = model.report.kind;
    var box = el("div", "b-wait");
    if (say.noRoom) {
      // Nobody near: the normal state. The rings round the person, and what ends it.
      if (s.roomEnded) {
        var ended = el("div", "b-block ended");
        var eh = el("div", "b-block-head");
        add(eh, blockGlyph("ended"), el("div", "b-block-title", s.roomEnded));
        add(ended, eh);
        box.appendChild(ended);
      }
      add(box, rings(0, s.roomEnded ? 150 : 184, "placed"), el("p", "b-wait-main", say.noRoom));
      if (model.connection.state !== "connected") box.appendChild(steps(model));
      return box;
    }
    var centre = kind === "permissionRefused" ? "refused" : kind === "unavailable" ? "lost" : "looking";
    var art = rings(0, 112, centre);
    if (centre === "lost") art.appendChild(disc("!", "warn centre"));
    add(box, art, steps(model));
    return box;
  }

  function intro(model, env) {
    var s = model.sayNew;
    var page = el("div", "b-intro");
    page.style.paddingTop = env.insets.top + "px";
    page.style.paddingBottom = env.insets.bottom + "px";
    var art = el("div", "b-intro-art");
    art.appendChild(rings(2, 220, null));
    var text = el("div", "b-intro-text");
    add(text, el("h1", "b-intro-title", s.introWhat), el("p", "b-intro-body", s.introLocation));
    var foot = el("div", "b-intro-foot");
    foot.appendChild(press(el("span", "b-btn wide solid", s.introContinue), s.introContinue));
    add(page, art, text, foot);
    return page;
  }

  // ---- what opens over the page ----------------------------------------------
  function sheet(model, env, colourOf) {
    var s = model.sayNew;
    var layer = el("div", "b-layer");
    // The dimmed page above the sheet closes it, as Android's back does.
    layer.appendChild(press(el("div", "b-scrim"), s.close));
    var sh = el("div", "b-sheet");
    sh.style.paddingBottom = (16 + env.insets.bottom) + "px";
    var close = press(el("span", "b-btn wide quiet", s.close), s.close);
    if (model.ui.open === "members") {
      sh.classList.add("tall");
      var head = el("div", "b-sheet-head");
      var counts = el("div", "b-sheet-sub");
      add(counts, el("span", null, s.roomHere));
      if (s.roomAway) add(counts, el("span", "b-sep", "·"), el("span", null, s.roomAway));
      add(head, el("h2", "b-sheet-title", s.membersTitle), counts);
      sh.appendChild(head);
      var list = el("div", "b-people");
      var own = [], live = [], away = [];
      model.room.members.forEach(function (m) { (m.isReader ? own : m.isAway ? away : live).push(m); });
      var row = function (m) {
        var r = el("div", "b-person" + (m.isReader ? " own" : "") + (m.isAway ? " away" : ""));
        add(r, mark(colourOf(m.cue), 16, m.isAway), el("span", "b-person-name", m.label));
        return r;
      };
      own.forEach(function (m) { list.appendChild(row(m)); });
      list.appendChild(el("div", "b-people-head", s.roomHere));
      live.forEach(function (m) { list.appendChild(row(m)); });
      if (away.length) {
        list.appendChild(el("div", "b-people-head", s.roomAway));
        away.forEach(function (m) { list.appendChild(row(m)); });
      }
      add(sh, list, close);
    } else {
      var body = el("div", "b-name-sheet");
      var me = model.room.members.filter(function (m) { return m.isReader; })[0];
      var chip = ownChip(me, colourOf(model.room.readerCue), false);
      chip.classList.add("big");
      add(body, chip, el("h2", "b-sheet-title center", s.youAre), el("p", "b-sheet-note", s.nameNote));
      var a = model.another;
      add(body, press(el("span", "b-btn wide outline" + (a.mayPress ? "" : " off"), model.say.another), model.say.another), close);
      sh.appendChild(body);
    }
    layer.appendChild(sh);
    return layer;
  }

  // ---- the page ---------------------------------------------------------------
  function applyTokens(node, appearance) {
    var t = TOKENS[appearance];
    Object.keys(t).forEach(function (k) {
      node.style.setProperty("--b-" + k.replace(/[A-Z]/g, function (x) { return "-" + x.toLowerCase(); }), t[k]);
    });
  }

  window.DIRECTIONS.b = {
    name: "Bubbles",
    tokens: TOKENS,
    memberColours: MEMBER_COLOURS,
    render: function (model, env) {
      var page = el("div", "b-page" + (model.isKeyboardOpen ? " kb" : ""));
      applyTokens(page, env.appearance);
      if (model.ui.step === "beforeLocation") {
        page.appendChild(intro(model, env));
        return page;
      }
      var colourOf = function (cue) { return memberColour(cue, env.appearance); };

      var top = el("div", "b-top" + (model.room ? "" : " bare"));
      top.style.paddingTop = env.insets.top + "px";
      if (model.room) top.appendChild(roomHeader(model, env, colourOf));
      page.appendChild(top);
      if (model.room) {
        var band = standing(model);
        if (band) page.appendChild(band);
      }

      var middle = el("div", "b-middle");
      if (model.room) {
        middle.appendChild(conversation(model, env, colourOf));
        if (model.sayNew.newBelow) {
          var pill = press(el("span", "b-new-below"), model.sayNew.newBelow);
          add(pill, el("span", "b-new-arrow", "↓"), el("span", null, model.sayNew.newBelow));
          middle.appendChild(pill);
        }
      } else {
        middle.appendChild(beforeRoom(model));
      }
      page.appendChild(middle);

      if (model.sayNew.roomAlone) {
        var alone = el("div", "b-alone");
        add(alone, ring("next"), el("span", null, model.sayNew.roomAlone));
        page.appendChild(alone);
      }
      if (model.sayNew.openSettings) {
        var act = el("div", "b-action");
        act.appendChild(press(el("span", "b-btn wide solid", model.sayNew.openSettings), model.sayNew.openSettings));
        page.appendChild(act);
      }
      var bottom = model.sayNew.useHere ? replacedPanel(model) : composer(model);
      bottom.style.paddingBottom = (12 + env.insets.bottom) + "px";
      page.appendChild(bottom);
      if (model.ui.open) page.appendChild(sheet(model, env, colourOf));
      return page;
    },
  };
})();
