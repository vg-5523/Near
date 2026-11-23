/*
 * Direction A, "Stream".
 *
 * One column: every group of lines starts at the same left edge with its
 * sender's mark and name. A slim room bar at the top never leaves; before a
 * room it carries the state itself. The person's own mark and name sit on the
 * composer, and the same mark heads their own lines, which carry a tint, an
 * accent rail and "(you)". Changes of room are a rule across the column with
 * the sentence the model gives; a change that alters who reads what the person
 * writes next is told on the composer as well. A busy room is drawn denser.
 *
 * Every sentence comes from model.say, model.sayNew or the lines and labels
 * inside model.room and model.messages. A member's initials, a number and the
 * characters used as marks (› ↓ → ! × ·) are the only other things drawn.
 */
(function () {
  "use strict";

  // ---- small helpers ---------------------------------------------------------

  function h(tag, cls, kids) {
    var node = document.createElement(tag);
    if (cls) node.className = cls;
    add(node, kids);
    return node;
  }
  function add(node, kids) {
    if (kids === undefined || kids === null || kids === false) return node;
    if (!Array.isArray(kids)) kids = [kids];
    kids.forEach(function (k) {
      if (k === null || k === undefined || k === false) return;
      node.appendChild(typeof k === "string" ? document.createTextNode(k) : k);
    });
    return node;
  }
  function attr(node, name, value) { node.setAttribute(name, value); return node; }
  function pressable(node, label) {
    attr(node, "role", "button");
    if (label) attr(node, "aria-label", label);
    attr(node, "data-press", "true");
    return node;
  }

  /** The sentences of a text, words unchanged: "A. B." gives ["A.", "B."]. */
  function sentences(text) {
    var parts = text.match(/[^.!?…]+[.!?…]+(\s+|$)/g);
    return parts ? parts.map(function (p) { return p.trim(); }) : [text];
  }

  /*
   * A member's second cue: the cue number the server gives with each name,
   * never twice in a room, mapped onto 14 pairs of seven colours and two
   * shapes. Numbers 0 to 6 are round, 7 to 13 squared; the colours run in an
   * order where neighbours are far apart (crimson, teal, orange, sea blue,
   * slate-olive, magenta, green). Past 13 the pairs repeat from the start.
   */
  var ORDER = [0, 4, 1, 5, 2, 6, 3];
  var PAIRS = ORDER.length * 2;
  function cue(n) {
    var k = n === null || n === undefined ? 0 : ((n % PAIRS) + PAIRS) % PAIRS;
    return { hue: ORDER[k % ORDER.length], square: k >= ORDER.length };
  }

  /** Two characters from a name: the first word's initial and the last word's (a trailing number kept whole). */
  function initials(name) {
    var words = String(name).trim().split(/\s+/);
    if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
    var last = words[words.length - 1];
    var second = /^\d+$/.test(last) ? last : last.charAt(0);
    return (words[0].charAt(0) + second).toUpperCase();
  }

  /** A member's mark: a disc or a squared tile in their colour, with initials from 24 up and none below. */
  function mark(cueNumber, name, size, opts) {
    opts = opts || {};
    var c = cue(cueNumber);
    var cls = "a-mark a-hue-" + c.hue + " a-mark-" + size + (c.square ? " a-mark-sq" : "") + (opts.away ? " a-mark-away" : "") + (opts.gone ? " a-mark-gone" : "") + (opts.ring ? " a-mark-ringed" : "");
    var m = h("div", cls, size >= 24 ? h("span", "a-mark-text", initials(name)) : null);
    attr(m, "aria-hidden", "true");
    return m;
  }

  function readerOf(room) {
    for (var i = 0; i < room.members.length; i += 1) if (room.members[i].isReader) return room.members[i];
    return null;
  }

  function seconds(time) {
    if (!time) return null;
    var p = time.split(":");
    return Number(p[0]) * 3600 + Number(p[1]) * 60 + Number(p[2] || 0);
  }

  // ---- glyphs drawn from boxes --------------------------------------------------

  /** The room's size as rings: one to four lit, by how far the room reaches. Supplements the words. */
  function reachGlyph(room) {
    var lit = 0;
    if (room.reachM !== null) lit = room.reachIsAtCap ? 4 : room.reachM <= 100 ? 1 : room.reachM <= 300 ? 2 : 3;
    var g = h("div", "a-reach");
    attr(g, "aria-hidden", "true");
    [4, 3, 2].forEach(function (n) {
      g.appendChild(h("div", "a-reach-ring a-reach-" + n + (n <= lit ? " a-reach-lit" : "")));
    });
    g.appendChild(h("div", "a-reach-dot"));
    return g;
  }

  /**
   * A small still glyph. wait: a ring with a gap (the one mark that may turn,
   * after a second). warn, danger, refusal, pending, sent, dashed, ring, merge,
   * move, join, off (location off: a ring with a bar across).
   */
  function glyph(kind) {
    var g;
    switch (kind) {
      case "wait": g = h("div", "a-g a-g-wait"); break;
      case "warn": g = h("div", "a-g a-g-warn", h("span", null, "!")); break;
      case "danger": g = h("div", "a-g a-g-danger", h("span", null, "×")); break;
      case "refusal": g = h("div", "a-g a-g-refusal", h("i", "a-g-bar")); break;
      case "pending": g = h("div", "a-g a-g-pending"); break;
      case "sent": g = h("div", "a-g a-g-sent"); break;
      case "dashed": g = h("div", "a-g a-g-dashed"); break;
      case "merge": g = h("div", "a-g a-g-merge", [h("i", "a-g-merge-a"), h("i", "a-g-merge-b")]); break;
      case "move": g = h("div", "a-g a-g-move", h("span", null, "→")); break;
      case "join": g = h("div", "a-g a-g-join", h("i", "a-g-join-dot")); break;
      default: g = h("div", "a-g a-g-ring");
    }
    attr(g, "aria-hidden", "true");
    return g;
  }

  /** The empty column's figure for nobody near: rings around the person, nobody inside. */
  function nobodyFigure() {
    var f = h("div", "a-place");
    attr(f, "aria-hidden", "true");
    [3, 2, 1].forEach(function (n) { f.appendChild(h("div", "a-place-ring a-place-" + n)); });
    f.appendChild(h("div", "a-place-you"));
    return f;
  }

  /** Each state before a room has its own figure. */
  function stateFigure(kind) {
    var f;
    if (kind === "starting") {
      // Looking: the person's dot inside a ring with a gap.
      f = h("div", "a-fig a-fig-seek", [h("div", "a-fig-arc"), h("div", "a-fig-dot")]);
    } else if (kind === "permissionRefused") {
      // Location off: a ring with a bar across it.
      f = h("div", "a-fig a-fig-off", [h("div", "a-fig-offring"), h("div", "a-fig-offbar")]);
    } else {
      // Not found: a dashed ring with a hollow centre.
      f = h("div", "a-fig a-fig-lost", [h("div", "a-fig-lostring"), h("div", "a-fig-lostdot")]);
    }
    attr(f, "aria-hidden", "true");
    return f;
  }

  // ---- the room bar ----------------------------------------------------------

  function countLine(sn) {
    return h("div", "a-bar-count", [h("span", "a-bar-here", sn.roomHere), sn.roomAway ? h("span", "a-bar-sep", "·") : null, sn.roomAway ? h("span", "a-bar-away", sn.roomAway) : null]);
  }

  function roomBar(model, roomId, topInset) {
    var room = model.room;
    var sn = model.sayNew;
    var stopped = model.connection.isStopped;
    var bar = h("div", "a-bar");
    bar.style.paddingTop = topInset + 4 + "px";
    if (room) {
      var others = room.members.filter(function (m) { return !m.isReader && !m.isAway; }).slice(0, 4);
      var stack = h("div", "a-bar-marks");
      if (others.length === 0) stack.appendChild(h("div", "a-mark a-mark-28 a-mark-empty"));
      others.forEach(function (m, i) {
        var mk = mark(m.cue, m.nickname, 28, { ring: true });
        if (i > 0) mk.className += " a-mark-overlap";
        stack.appendChild(mk);
      });
      var line2 = sn.roomReach ? h("div", "a-bar-reach", [reachGlyph(room), h("span", null, sn.roomReach)]) : null;
      var press = h("div", "a-bar-press" + (stopped ? " a-bar-stale" : ""), [stack, h("div", "a-bar-text", [countLine(sn), line2]), h("div", "a-chev", "›")]);
      pressable(press, sn.membersTitle + ". " + (sn.roomReach || ""));
      bar.appendChild(press);
    } else if (model.change) {
      // Told there is no room: the bar says the first sentence of noRoom; the column says the second.
      var noRoom = model.say.noRoom ? sentences(model.say.noRoom)[0] : "";
      bar.appendChild(h("div", "a-bar-still", [h("div", "a-mark a-mark-28 a-mark-none"), h("div", "a-bar-text", h("div", "a-bar-state", noRoom))]));
    } else {
      // Before any room: the bar carries the state, the report's sentence first.
      var k = model.report.kind;
      var g = k === "starting" ? "ring" : k === "permissionRefused" ? "warn" : "dashed";
      var lines = [h("div", "a-bar-state", model.say.report)];
      // "Finding out which room…" says what comes next while looking; for a refused
      // or missing position the report already says it (the lead's call).
      if (k === "starting" && model.say.noRoomState) lines.push(h("div", "a-bar-next", model.say.noRoomState));
      var still = h("div", "a-bar-still a-bar-pre a-bar-pre-" + k, [h("div", "a-bar-g", glyph(g)), h("div", "a-bar-text", lines)]);
      attr(still, "role", "status");
      bar.appendChild(still);
    }
    return bar;
  }

  // ---- standing: only while there is something to say ------------------------

  function standing(model) {
    var c = model.connection;
    var sn = model.sayNew;
    var rows = [];
    var tone = "quiet";
    var kind = "ring";
    if (c.state === "reconnecting") { rows.push(model.say.connection); kind = "wait"; }
    if (c.state === "offline") { rows.push(model.say.connection); tone = "warn"; kind = "warn"; }
    if (c.isStopped) { rows.push(model.say.connection); tone = "danger"; kind = "danger"; }
    // With a room, a report problem is said here; before a room the bar says it.
    if (model.room && model.say.report) {
      rows.push(model.say.report);
      if (tone === "quiet") { tone = "warn"; kind = "warn"; }
    }
    if (rows.length === 0) return null;
    var text = h("div", "a-stand-text", rows.map(function (r, i) { return h("div", i === 0 ? "a-stand-main" : "a-stand-sub", r); }));
    var band = h("div", "a-stand a-stand-" + tone, [h("div", "a-stand-row", [glyph(kind), text])]);
    attr(band, "role", "status");
    return band;
  }

  // ---- the stream -----------------------------------------------------------

  function groupLines(messages) {
    var groups = [];
    var prevT = null;
    messages.forEach(function (m) {
      var who = m.isOwn ? "own" : m.memberKey;
      var t = seconds(m.time);
      var last = groups[groups.length - 1];
      var gapped = t !== null && prevT !== null && t - prevT >= 300;
      if (last && last.who === who && !gapped) last.lines.push(m);
      else groups.push({ who: who, lines: [m], showTime: t !== null && (prevT === null || t - prevT >= 90) });
      if (t !== null) prevT = t;
    });
    return groups;
  }

  function statusRow(m, sn, offline) {
    var s = m.status;
    var g = s.kind === "pending" ? "pending" : s.kind === "sent" ? "sent" : s.kind === "notDelivered" ? "warn" : "danger";
    var row = h("div", "a-status a-status-" + s.kind, [glyph(g), h("span", "a-status-text", s.text)]);
    attr(row, "role", "status");
    var out = [row];
    if (s.mayRetry && sn.retry) {
      // Offline, a retry cannot go: it is drawn as one that cannot be pressed yet.
      var btn = h("div", "a-btn a-btn-line a-retry" + (offline ? " a-btn-off" : ""), sn.retry);
      pressable(btn, sn.retry);
      if (offline) attr(btn, "aria-disabled", "true");
      out.push(h("div", "a-retry-row", btn));
    }
    return out;
  }

  function groupView(g, model, roomId, dense) {
    var room = model.room;
    var first = g.lines[0];
    var isOwn = g.who === "own";
    var reader = room ? readerOf(room) : null;
    var cueNumber = isOwn ? (room ? room.readerCue : first.senderCue) : first.senderCue;
    var name = isOwn && reader ? reader.nickname : first.senderNickname;
    var failed = g.lines.some(function (l) { return l.status && (l.status.kind === "refused" || l.status.kind === "notDelivered"); });
    var offline = model.connection.state === "offline";
    var nameNode = h("span", "a-name a-hue-" + cue(cueNumber).hue, name);
    var youNode = isOwn && reader ? h("span", "a-you", reader.label.slice(reader.nickname.length).trim()) : null;
    var timeNode = g.showTime && first.timeShort ? h("span", "a-time", first.timeShort) : null;
    var body;
    if (dense) {
      // Busy room: the name runs inline before the first line's text.
      body = h("div", "a-body a-body-dense");
      g.lines.forEach(function (l, i) {
        var para = h("div", "a-text" + (l.status && l.status.code === "TOO_LONG" ? " a-text-clamp" : ""), i === 0 ? [nameNode, youNode ? " " : null, youNode, timeNode ? " " : null, timeNode, "  ", l.text] : [l.text]);
        var line = h("div", "a-line" + (l.status ? " a-line-" + l.status.kind : ""), [para]);
        if (l.status) add(line, statusRow(l, model.sayNew, offline));
        body.appendChild(line);
      });
    } else {
      body = h("div", "a-body", [h("div", "a-head", [nameNode, youNode, timeNode])]);
      g.lines.forEach(function (l) {
        var text = h("div", "a-text" + (l.status && l.status.code === "TOO_LONG" ? " a-text-clamp" : ""), l.text);
        var line = h("div", "a-line" + (l.status ? " a-line-" + l.status.kind : ""), [text]);
        if (l.status) add(line, statusRow(l, model.sayNew, offline));
        body.appendChild(line);
      });
    }
    var cls = "a-group" + (dense ? " a-group-dense" : "") + (isOwn ? " a-group-own" : "") + (failed ? " a-group-failed" : "");
    return h("div", cls, [isOwn ? h("div", "a-rail" + (failed ? " a-rail-failed" : "")) : null, h("div", "a-gutter", mark(cueNumber, name, dense ? 24 : 32)), body]);
  }

  /** A rule across the column with the sentence(s) of a change. strong: accent and larger. */
  function changeRule(gutterNode, strong, lines, extra) {
    var r = h("div", "a-change" + (strong ? " a-change-strong" : ""), [
      h("div", "a-change-rule"),
      h("div", "a-change-row", [h("div", "a-gutter a-gutter-glyph", gutterNode), h("div", "a-change-body", lines.map(function (t, i) { return h("div", i === 0 ? "a-change-main" : "a-change-sub", t); }).concat(extra || []))]),
    ]);
    attr(r, "role", "status");
    return r;
  }

  function markRow(people, roomId, size, opts) {
    return h("div", "a-mark-row", people.map(function (p) { return mark(p.cue, p.nickname || "", size, opts); }));
  }

  /** The stream's grammar for "nothing said yet": an empty mark slot and one sentence. */
  function emptyRow(text) {
    return h("div", "a-empty", [h("div", "a-gutter", h("div", "a-mark a-mark-32 a-mark-empty")), h("div", "a-empty-body", h("div", "a-empty-text", text))]);
  }

  function stream(model, roomId) {
    var room = model.room;
    var sn = model.sayNew;
    var ui = model.ui;
    var items = [];
    var reader = room ? readerOf(room) : null;
    var dense = room !== null && room.liveCount >= 30;
    var middle = null;

    if (room) {
      if (sn.joined) {
        items.push(changeRule(glyph("join"), true, [sn.joined]));
      } else if (sn.moved) {
        var card = h("div", "a-card", [
          h("div", "a-rename-old", [mark(model.previous.readerCue, model.previous.readerNickname, 24, { gone: true }), h("span", "a-rename-oldname", model.previous.readerNickname)]),
          h("div", "a-card-down", "↓"),
          h("div", "a-rename-new", [mark(room.readerCue, reader.nickname, 32), h("span", "a-card-text", sn.newName)]),
        ]);
        items.push(changeRule(glyph("move"), true, sentences(sn.moved), [card]));
      }

      var msgs = model.messages;
      if (ui.readingOlder) {
        var idx = msgs.findIndex(function (m) { return m.key === ui.readingOlder.lastSeenKey; });
        msgs = msgs.slice(0, idx + 1);
      }
      groupLines(msgs).forEach(function (g) { items.push(groupView(g, model, roomId, dense)); });

      if (model.messages.length === 0 && model.say.noMessages) items.push(emptyRow(model.say.noMessages));

      if (!ui.readingOlder) {
        var ch = model.change;
        if (sn.merged) items.push(changeRule(glyph("merge"), true, [sn.merged], [markRow(ch.arrived, roomId, 24)]));
        if (sn.arrived || sn.left) {
          var quiet = [];
          if (sn.arrived) quiet.push(h("div", "a-quiet-row", [markRow(ch.arrived, roomId, 18), h("span", null, sn.arrived)]));
          if (sn.left) quiet.push(h("div", "a-quiet-row", [markRow(ch.left, roomId, 18, { gone: true }), h("span", null, sn.left)]));
          items.push(h("div", "a-change a-change-quiet", [h("div", "a-change-rule"), h("div", "a-quiet", quiet)]));
        }
        if (sn.nameChanged) items.push(changeRule(mark(room.readerCue, reader.nickname, 32), true, [sn.nameChanged]));
      }
    } else if (model.change) {
      // No room: the figure of nobody near, with what ends the wait directly under it.
      var rest = model.say.noRoom ? sentences(model.say.noRoom).slice(1).join(" ") : "";
      middle = h("div", "a-mid", [h("div", "a-place-box", nobodyFigure()), h("div", "a-mid-text", rest)]);
      if (sn.roomEnded) {
        // The old name, with the mark it wore in the room before.
        var was = model.previous ? [h("div", "a-rename", h("div", "a-rename-old", [mark(model.previous.readerCue, model.previous.readerNickname, 24, { gone: true }), h("span", "a-rename-oldname", model.previous.readerNickname)]))] : [];
        items.push(changeRule(glyph("dashed"), true, sentences(sn.roomEnded), was));
      }
    } else {
      // Before a room: each state's own figure; the bar says the words.
      var acts = [];
      if (sn.openSettings) acts.push(pressable(h("div", "a-btn a-btn-solid a-mid-btn", sn.openSettings), sn.openSettings));
      middle = h("div", "a-mid a-mid-" + model.report.kind, [stateFigure(model.report.kind)].concat(acts));
    }

    var list = h("div", "a-stream-list" + (ui.readingOlder ? " a-stream-list-older" : ""), items);
    attr(list, "role", "log");
    var wrap = h("div", "a-stream", [middle ? h("div", "a-void", middle) : null, list]);
    if (ui.readingOlder && sn.newBelow) {
      wrap.appendChild(h("div", "a-newbelow-wrap", pressable(h("div", "a-newbelow", [h("span", null, sn.newBelow), h("span", "a-newbelow-arrow", "↓")]), sn.newBelow)));
    }
    return wrap;
  }

  // ---- the composer, with the person's own name ------------------------------

  function composer(model, roomId) {
    var room = model.room;
    var sn = model.sayNew;
    var c = model.composer;
    var conn = model.connection;
    var parts = [];
    if (sn.roomAlone) parts.push(h("div", "a-note", [glyph("dashed"), h("span", null, sn.roomAlone)]));

    // A change that alters who reads what the person writes next is told here too,
    // where someone typing is looking, until they send.
    var notice = null;
    if (sn.moved) notice = { g: "move", text: sentences(sn.moved)[0] };
    else if (sn.merged) notice = { g: "merge", text: sentences(sn.merged)[0] };
    if (notice) {
      var nt = h("div", "a-notice", [glyph(notice.g), h("div", "a-notice-text", notice.text)]);
      attr(nt, "role", "status");
      parts.push(nt);
    }

    if (room) {
      var reader = readerOf(room);
      var you = sn.newName || sn.youAre;
      var at = you.indexOf(reader.nickname);
      var sentence = at >= 0 ? [you.slice(0, at), h("b", "a-me-name", reader.nickname), you.slice(at + reader.nickname.length)] : [you];
      var another = model.another;
      var sub = null;
      if (another && another.isAsking && sn.nameAsking) sub = h("div", "a-me-result a-me-result-asking", [glyph("wait"), h("span", null, sn.nameAsking)]);
      else if (another && another.result) sub = h("div", "a-me-result a-me-result-" + another.result.tone, [glyph(another.result.tone === "warning" ? "warn" : "refusal"), h("span", null, another.result.text)]);
      var tail = conn.isStopped ? null : h("div", "a-chev", "›");
      var me = h("div", "a-me" + (model.ui.nameJustChanged || sn.newName ? " a-me-new" : ""), [mark(room.readerCue, reader.nickname, 28), h("div", "a-me-text", [h("div", "a-me-line", sentence), sub]), tail]);
      if (!conn.isStopped) pressable(me, you);
      parts.push(me);
    }

    var enabled = c.maySend;
    // Offline the app would still take a press on Send; the picture shows that nothing goes until the connection returns.
    var held = enabled && conn.state === "offline";
    var fieldText = !enabled ? (sn.composerStopped || sn.composerNoRoom) : c.draft;
    var field = h("div", "a-field" + (enabled ? "" : " a-field-off") + (c.draft ? " a-field-filled" : ""), h("span", c.draft ? "a-field-draft" : "a-field-hint", fieldText || model.say.composerLabel));
    attr(field, "role", "textbox");
    attr(field, "aria-label", model.say.composerLabel);
    attr(field, "data-press", "true");
    var sendLook = !enabled || held ? " a-send-off" : c.canPressSend ? " a-send-on" : " a-send-idle";
    var send = h("div", "a-send" + sendLook, model.say.send);
    pressable(send, model.say.send);
    if (!c.canPressSend || held) attr(send, "aria-disabled", "true");
    // Opened somewhere else: the way back sits where the thumb is, over the field that cannot send.
    if (sn.useHere) parts.push(pressable(h("div", "a-btn a-btn-solid a-wide", sn.useHere), sn.useHere));
    parts.push(h("div", "a-write", [field, send]));
    return h("div", "a-composer", parts);
  }

  // ---- what opens over the page ------------------------------------------------

  function over(sheetNode) {
    return h("div", "a-over", [h("div", "a-scrim"), sheetNode]);
  }

  function membersSheet(model, roomId, env) {
    var room = model.room;
    var sn = model.sayNew;
    var reader = readerOf(room);
    var ordered = [reader].concat(room.members.filter(function (m) { return !m.isReader; }));
    var rows = ordered.map(function (m) {
      return h("div", "a-mrow" + (m.isReader ? " a-mrow-me" : "") + (m.isAway ? " a-mrow-away" : ""), [mark(m.cue, m.nickname, 28, { away: m.isAway }), h("span", "a-mrow-label", m.label)]);
    });
    var head = h("div", "a-sheet-head", h("div", "a-sheet-title", [
      h("div", "a-sheet-h", sn.membersTitle),
      countLine(sn),
      sn.roomReach ? h("div", "a-bar-reach", [reachGlyph(room), h("span", null, sn.roomReach)]) : null,
    ]));
    var close = pressable(h("div", "a-btn a-btn-line a-wide", sn.close), sn.close);
    var foot = h("div", "a-sheet-foot", close);
    foot.style.paddingBottom = env.insets.bottom + 12 + "px";
    var s = h("div", "a-sheet a-sheet-tall", [head, h("div", "a-mlist", rows), foot]);
    attr(s, "role", "dialog");
    attr(s, "aria-label", sn.membersTitle);
    return over(s);
  }

  function nameSheet(model, roomId, env) {
    var room = model.room;
    var sn = model.sayNew;
    var reader = readerOf(room);
    var another = model.another;
    var btn = h("div", "a-btn a-btn-line a-wide" + (another.mayPress ? "" : " a-btn-off"), [another.isAsking ? glyph("wait") : null, h("span", null, model.say.another)]);
    pressable(btn, model.say.another);
    if (!another.mayPress) attr(btn, "aria-disabled", "true");
    var close = pressable(h("div", "a-btn a-btn-ghost a-sheet-close", sn.close), sn.close);
    var s = h("div", "a-sheet", [
      h("div", "a-id", [mark(room.readerCue, reader.nickname, 56), h("div", "a-id-text", [h("div", "a-id-you", sn.youAre), h("div", "a-id-name", reader.nickname)]), close]),
      h("div", "a-sheet-body", [
        h("div", "a-id-note", sn.nameNote),
        btn,
        another.isAsking && sn.nameAsking ? h("div", "a-me-result a-me-result-asking", [glyph("wait"), h("span", null, sn.nameAsking)]) : null,
        another.result ? h("div", "a-me-result a-me-result-" + another.result.tone, [glyph("refusal"), h("span", null, another.result.text)]) : null,
      ]),
    ]);
    s.style.paddingBottom = env.insets.bottom + 16 + "px";
    attr(s, "role", "dialog");
    attr(s, "aria-label", sn.youAre);
    return over(s);
  }

  // ---- before the location question ------------------------------------------

  function intro(model, env) {
    var sn = model.sayNew;
    var s = sentences(sn.introLocation);
    var glyphs = [
      h("div", "a-intro-g", reachGlyph({ reachM: 300, reachIsAtCap: false })),
      h("div", "a-intro-g", h("div", "a-mark a-mark-28 a-mark-sample")),
      h("div", "a-intro-g", glyph("dashed")),
    ];
    var points = s.map(function (t, i) { return h("div", "a-point", [glyphs[Math.min(i, 2)], h("div", "a-point-text", t)]); });
    var btn = pressable(h("div", "a-btn a-btn-solid a-continue", sn.introContinue), sn.introContinue);
    var emblem = h("div", "a-emblem", [h("div", "a-emb-r a-emb-r1"), h("div", "a-emb-r a-emb-r2"), h("div", "a-emb-r a-emb-r3"), h("div", "a-emb-dot")]);
    attr(emblem, "aria-hidden", "true");
    // The text scrolls above a pinned button, so at large text sizes the button is never pushed off.
    var page = h("div", "a-page a-intro", [
      h("div", "a-intro-top", [emblem, h("div", "a-intro-h", sn.introWhat), h("div", "a-points", points)]),
      h("div", "a-intro-foot", btn),
    ]);
    page.style.paddingTop = env.insets.top + "px";
    page.style.paddingBottom = env.insets.bottom + "px";
    return page;
  }

  // ---- the page ---------------------------------------------------------------

  window.DIRECTIONS.a = {
    name: "Stream",
    render: function (model, env) {
      if (model.ui.step === "beforeLocation") return intro(model, env);
      var roomId = model.room ? model.room.id : "none";
      var page = h("div", "a-page");
      var bottom = h("div", "a-bottom", composer(model, roomId));
      bottom.style.paddingBottom = env.insets.bottom + "px";
      add(page, [roomBar(model, roomId, env.insets.top), standing(model), stream(model, roomId), bottom]);
      if (model.ui.open === "members") page.appendChild(membersSheet(model, roomId, env));
      if (model.ui.open === "name") page.appendChild(nameSheet(model, roomId, env));
      return page;
    },
  };
})();
