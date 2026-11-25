/*
 * Direction d, "Ledger": the room read off like instruments, with no hue.
 * Ink, paper and greys only. Every difference is carried by shape, weight,
 * pattern or position.
 *
 * The plate at the top is the room's instrument panel. It leads with the head
 * count as a tally (one stroke per person, hollow for away) and a few members'
 * marks; under it the room's name, its birth minute on a nameplate that grows
 * in standing as the room ages; on the right its reach as a scale bar. With no
 * room the same instruments stand at rest.
 */
(function () {
  "use strict";

  // ---------------------------------------------------------------- helpers
  function h(tag, cls, kids) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (kids !== undefined && kids !== null) add(n, kids);
    return n;
  }
  function add(n, kids) {
    if (Array.isArray(kids)) kids.forEach(function (k) { if (k !== null && k !== undefined && k !== false) add(n, k); });
    else if (typeof kids === "string" || typeof kids === "number") n.appendChild(document.createTextNode(String(kids)));
    else n.appendChild(kids);
    return n;
  }
  function css(n, o) { Object.keys(o).forEach(function (k) { n.style[k] = typeof o[k] === "number" ? o[k] + "px" : o[k]; }); return n; }
  function box(cls, o) { return css(h("span", cls), o || {}); }

  // The button language: a ruled box whose foot is a double rule, the way a
  // ledger marks a total. Solid slabs (Send, Continue) are the loud ones.
  function ruled(content, cls) {
    var b = h("button", "d-btn" + (cls ? " " + cls : ""));
    b.type = "button";
    add(b, content);
    b.appendChild(h("span", "d-btn-rule"));
    return b;
  }
  function textButton(label, cls, trail) {
    return ruled([h("span", "d-btn-label", label), trail || null], cls);
  }
  function slab(label, state) {
    // state: on (something to send) | quiet (nothing typed) | off (cannot send)
    var b = h("button", "d-slab d-slab-" + state, [h("span", "d-slab-label", label), state === "off" ? null : h("span", "d-btn-rule")]);
    b.type = "button";
    if (state === "off") b.disabled = true;
    return b;
  }

  // Wrap the given name inside a sentence of the model, without changing a word.
  function sentenceWithName(sentence, name, cls) {
    var i = name ? sentence.indexOf(name) : -1;
    if (i < 0) return h("span", null, sentence);
    return h("span", null, [sentence.slice(0, i), h("b", cls || "d-name-in", name), sentence.slice(i + name.length)]);
  }

  // ------------------------------------------------------------ members' marks
  // Twenty marks, each a silhouette built from boxes, borders, radii and
  // turns. None is a control's sign or a letter. A member's mark is
  // MARKS[cue % 20], ordered so neighbouring cues differ in outline.
  var MARKS = [
    "disc", "checker", "dia", "arch", "washer", "bow", "twin", "leaf", "trap", "discdia",
    "cornersq", "pips", "dome", "stack", "bitten", "kite", "para", "wedge", "twodia", "lozenge",
  ];
  function mark(cue, size, opts) {
    opts = opts || {};
    var i = ((cue === null || cue === undefined ? 0 : cue) % MARKS.length + MARKS.length) % MARKS.length;
    var kind = MARKS[i];
    var m = css(h("span", "d-mk d-mk-" + kind + (opts.away ? " d-mk-away" : "")), { width: size, height: size });
    var s = size;
    function part(o, cls) { m.appendChild(box("d-mkp" + (cls ? " " + cls : ""), o)); }
    var u = Math.max(2, Math.round(s / 8));
    switch (kind) {
      case "disc": part({ left: s * 0.08, top: s * 0.08, width: s * 0.84, height: s * 0.84, borderRadius: s }); break;
      case "checker":
        part({ left: s * 0.08, top: s * 0.08, width: s * 0.42, height: s * 0.42 });
        part({ left: s * 0.5, top: s * 0.5, width: s * 0.42, height: s * 0.42 }); break;
      case "dia": part({ left: s * 0.17, top: s * 0.17, width: s * 0.66, height: s * 0.66, transform: "rotate(45deg)" }); break;
      case "arch": part({ left: s * 0.2, top: s * 0.06, width: s * 0.6, height: s * 0.88, borderTopLeftRadius: s * 0.3, borderTopRightRadius: s * 0.3 }); break;
      case "washer":
        part({ left: s * 0.08, top: s * 0.08, width: s * 0.84, height: s * 0.84 });
        part({ left: s * 0.3, top: s * 0.3, width: s * 0.4, height: s * 0.4, borderRadius: s }, "cut"); break;
      case "bow":
        part({ left: s * 0.04, top: s * 0.14, width: 0, height: 0, borderLeftWidth: s * 0.46, borderTopWidth: s * 0.36, borderBottomWidth: s * 0.36 }, "tri tri-l");
        part({ left: s * 0.5, top: s * 0.14, width: 0, height: 0, borderRightWidth: s * 0.46, borderTopWidth: s * 0.36, borderBottomWidth: s * 0.36 }, "tri tri-r"); break;
      case "twin":
        part({ left: s * 0.02, top: s * 0.27, width: s * 0.46, height: s * 0.46, borderRadius: s });
        part({ left: s * 0.52, top: s * 0.27, width: s * 0.46, height: s * 0.46, borderRadius: s }); break;
      case "leaf": part({ left: s * 0.1, top: s * 0.1, width: s * 0.8, height: s * 0.8, borderTopLeftRadius: s * 0.8, borderBottomRightRadius: s * 0.8 }); break;
      case "trap": part({ left: s * 0.06, top: s * 0.2, width: s * 0.88, height: 0, borderBottomWidth: s * 0.6, borderLeftWidth: s * 0.22, borderRightWidth: s * 0.22 }, "tri tri-b"); break;
      case "discdia":
        part({ left: s * 0.08, top: s * 0.08, width: s * 0.84, height: s * 0.84, borderRadius: s });
        part({ left: s * 0.3, top: s * 0.3, width: s * 0.4, height: s * 0.4, transform: "rotate(45deg)" }, "cut"); break;
      case "cornersq":
        part({ left: s * 0.1, top: s * 0.1, width: s * 0.8, height: s * 0.8, borderWidth: u }, "o");
        part({ left: s * 0.1, top: s * 0.1, width: 0, height: 0, borderBottomWidth: s * 0.8, borderRightWidth: s * 0.8 }, "tri tri-bl"); break;
      case "pips":
        part({ left: s * 0.33, top: s * 0.06, width: s * 0.34, height: s * 0.34, borderRadius: s });
        part({ left: s * 0.06, top: s * 0.58, width: s * 0.34, height: s * 0.34, borderRadius: s });
        part({ left: s * 0.6, top: s * 0.58, width: s * 0.34, height: s * 0.34, borderRadius: s }); break;
      case "dome": part({ left: s * 0.04, top: s * 0.26, width: s * 0.92, height: s * 0.48, borderTopLeftRadius: s, borderTopRightRadius: s }); break;
      case "stack":
        part({ left: s * 0.27, top: s * 0.02, width: s * 0.46, height: s * 0.46, borderRadius: s });
        part({ left: s * 0.27, top: s * 0.52, width: s * 0.46, height: s * 0.46, borderRadius: s }); break;
      case "bitten":
        part({ left: s * 0.08, top: s * 0.08, width: s * 0.84, height: s * 0.84 });
        part({ left: s * 0.6, top: -s * 0.12, width: s * 0.52, height: s * 0.52, borderRadius: s }, "cut"); break;
      case "kite": part({ left: s * 0.17, top: s * 0.17, width: s * 0.66, height: s * 0.66, transform: "scaleX(0.62) rotate(45deg)" }); break;
      case "para":
        part({ left: s * 0.3, top: s * 0.06, width: s * 0.4, height: s * 0.88 });
        part({ left: s * 0.06, top: s * 0.06, width: 0, height: 0, borderBottomWidth: s * 0.88, borderLeftWidth: s * 0.26 }, "tri tri-br");
        part({ left: s * 0.68, top: s * 0.06, width: 0, height: 0, borderTopWidth: s * 0.88, borderRightWidth: s * 0.26 }, "tri tri-t"); break;
      case "wedge": part({ left: s * 0.08, top: s * 0.08, width: 0, height: 0, borderBottomWidth: s * 0.84, borderLeftWidth: s * 0.84 }, "tri tri-br"); break;
      case "twodia":
        part({ left: s * 0.34, top: s * 0.08, width: s * 0.32, height: s * 0.32, transform: "rotate(45deg)" });
        part({ left: s * 0.34, top: s * 0.56, width: s * 0.32, height: s * 0.32, transform: "rotate(45deg)" }); break;
      case "lozenge": part({ left: s * 0.17, top: s * 0.17, width: s * 0.66, height: s * 0.66, transform: "scaleY(0.6) rotate(45deg)" }); break;
    }
    return m;
  }
  // The reader's own mark: stamped, ink tile with the mark cut in paper.
  // A stamped mark means "you" everywhere on the page.
  function ownMark(cue, size, onPlate) {
    return h("span", "d-own" + (onPlate ? " d-own-plate" : ""), mark(cue, size));
  }

  // ------------------------------------------------------------ instruments
  // The nameplate: the room's birth minute as its name, after the word
  // "Room" (a request). Its standing grows with the room's age:
  //   under 1 hour  plain lettering
  //   1 to 4 hours  framed
  //   4 to 24 hours a filled plate (the plate turned over)
  //   1 to 7 days   filled, with one outer frame
  //   7 days on     filled, with two outer frames
  var HOUR = 3600000;
  function standingOf(ageMs) {
    var hrs = ageMs / HOUR;
    if (hrs < 1) return 0;
    if (hrs < 4) return 1;
    if (hrs < 24) return 2;
    if (hrs < 168) return 3;
    return 4;
  }
  function nameplate(room, big) {
    var t = standingOf(room.ageMs);
    var plate = h("span", "d-np d-np-" + t + (big ? " d-np-big" : ""), [h("span", "d-np-word", "Room"), h("span", "d-np-min", room.beganAtShort)]);
    if (t >= 3) plate = h("span", "d-np-outer", plate);
    if (t >= 4) plate = h("span", "d-np-outer", plate);
    return plate;
  }

  // A scale bar like a map legend's: one cell per 50 m, alternately solid and
  // hollow, broken off at the cap. At rest: the zero tick and four hollow
  // cells drawn in the plate's grey.
  function scaleBar(metres, atCap, cell, rest) {
    cell = cell || 6;
    var bar = h("span", "d-scale" + (rest ? " d-scale-rest" : ""));
    bar.appendChild(h("span", "d-scale-zero"));
    var n = rest ? 4 : Math.round(Math.min(metres, atCap ? 1000 : metres) / 50);
    for (var i = 0; i < n; i += 1) bar.appendChild(css(h("span", "d-scale-cell" + (i % 2 || rest ? " d-scale-hollow" : "")), { width: cell }));
    if (atCap && !rest) bar.appendChild(h("span", "d-scale-break", [h("span", "d-scale-cut"), h("span", "d-scale-cut")]));
    else bar.appendChild(h("span", "d-scale-end"));
    return bar;
  }

  // The head count as tally strokes: one per person, bundled in fives with a
  // bar across; hollow strokes for those away. "cap" bundles at most, then the
  // tally breaks off with two cuts and the words carry the number.
  function gate(strokes, hollow) {
    var g = h("span", "d-gate" + (hollow ? " d-gate-hollow" : ""));
    for (var i = 0; i < Math.min(strokes, 4); i += 1) g.appendChild(h("span", "d-stroke"));
    if (strokes >= 5) g.appendChild(h("span", "d-gate-bar"));
    return g;
  }
  function tallyParts(row, count, hollow, cap) {
    var rest = count;
    var bundles = 0;
    while (rest >= 5 && bundles < cap) { row.appendChild(gate(5, hollow)); rest -= 5; bundles += 1; }
    if (rest > 0 && bundles < cap) { row.appendChild(gate(rest, hollow)); rest = 0; }
    if (rest > 0) row.appendChild(h("span", "d-tally-cut" + (hollow ? " d-tally-cut-hollow" : ""), [h("span", "d-scale-cut"), h("span", "d-scale-cut")]));
  }
  function tally(here, away, capHere, capAway) {
    var row = h("span", "d-tally");
    tallyParts(row, here, false, capHere || 1e9);
    if (away > 0) {
      row.appendChild(h("span", "d-tally-gap"));
      tallyParts(row, away, true, capAway || 1e9);
    }
    return row;
  }
  // The tally at rest: a ruled line with five slots for strokes.
  function tallyRest(big) {
    var r = h("span", "d-tally-rest" + (big ? " d-tally-rest-big" : ""));
    for (var i = 0; i < 5; i += 1) r.appendChild(h("span", "d-slot"));
    return r;
  }

  // A few members' marks for the members control: the first three in the
  // room's own order who are here and are not the reader.
  function someMarks(room, n) {
    var out = [];
    room.members.forEach(function (c) { if (out.length < n && !c.isReader && !c.isAway) out.push(c.cue); });
    return h("span", "d-some", out.map(function (cue) { return mark(cue, 14, {}); }));
  }

  // ------------------------------------------------------------- the plate
  function membersControl(model, env, compact) {
    var room = model.room, sn = model.sayNew;
    var showMarks = !compact && env.width >= 360 && room.memberCount > 1;
    var b = ruled([
      h("span", "d-mem-col", [
        // With the keyboard open and a long name of the reader's own, the
        // control sheds its tally first, so the name keeps two lines.
        compact && sn.youAre.length > 36 ? null : tally(room.liveCount, room.awayCount, 3, 1),
        h("span", "d-mem-words", [
          h("span", "d-mem-here", sn.roomHere),
          sn.roomAway ? h("span", "d-mem-away", sn.roomAway) : null,
        ]),
      ]),
      showMarks ? someMarks(room, 3) : null,
    ], "d-on-plate d-membtn" + (model.ui.open === "members" ? " d-pressed" : ""));
    return b;
  }
  function nameButton(model) {
    var room = model.room, sn = model.sayNew;
    var label = h("span", "d-name-label", [h("span", "d-name-text", sentenceWithName(sn.youAre, room.readerNickname)), sn.nameAsking ? h("span", "d-name-sub", sn.nameAsking) : null]);
    return ruled([ownMark(room.readerCue, 16, true), label], "d-on-plate d-namebtn" + (model.ui.open === "name" ? " d-pressed" : ""));
  }

  function plate(model, env) {
    var room = model.room;
    var sn = model.sayNew;
    var p = h("div", "d-plate" + (room ? "" : " d-plate-rest"));
    if (!room) {
      // Instruments at rest: the tally's empty slots, and the scale bar's
      // empty cells. No name row: there is no name until there is a room.
      p.appendChild(h("div", "d-facts", [h("span", "d-rest-tally", tallyRest(false)), h("span", "d-fill"), h("span", "d-reach", scaleBar(0, false, 16, true))]));
      return p;
    }
    if (model.isKeyboardOpen) {
      // One row: the name and the count. The nameplate and the reach wait for the keyboard to close.
      p.appendChild(h("div", "d-people d-people-kb", [nameButton(model), membersControl(model, env, true)]));
      return p;
    }
    // On a phone under 360 wide each 50 m cell of the scale bar is 3 wide, not 6.
    var reach = h("span", "d-reach", [room.reachM !== null ? scaleBar(room.reachM, room.reachIsAtCap, env.width < 360 ? 3 : 6) : null, sn.roomReach ? h("span", "d-inst-text d-reach-text", sn.roomReach) : null]);
    p.appendChild(h("div", "d-facts", [membersControl(model, env, false), h("span", "d-fill"), reach]));
    var np = h("span", "d-np-col", [nameplate(room), h("span", "d-inst-text d-age", room.ageText)]);
    p.appendChild(h("div", "d-people", [np, nameButton(model)]));
    return p;
  }

  // ------------------------------------------------------------- standing
  function standing(model) {
    var c = model.connection.state;
    var lines = [];
    var kind = null;
    if (c === "reconnecting") { kind = "reconnecting"; lines.push(model.say.connection); }
    else if (c === "offline") { kind = "offline"; lines.push(model.say.connection); }
    else if (c === "replaced" || c === "stopped") { kind = "stopped"; lines.push(model.say.connection); }
    if (model.room && model.say.report && model.report.kind === "notDelivered") {
      if (!kind) kind = "report";
      if (c !== "offline") lines.push(model.say.report);
    }
    if (!kind) return null;
    var glyph = h("span", "d-sg d-sg-" + kind);
    if (kind === "reconnecting") { glyph.appendChild(h("span", "d-sg-a")); glyph.appendChild(h("span", "d-sg-b")); }
    if (kind === "offline") { glyph.appendChild(h("span", "d-sg-a")); glyph.appendChild(h("span", "d-sg-stop")); }
    if (kind === "report") { glyph.appendChild(h("span", "d-sg-a")); glyph.appendChild(h("span", "d-sg-b")); glyph.appendChild(h("span", "d-sg-c")); }
    var band = h("div", "d-standing d-standing-" + kind, [glyph, h("div", "d-standing-text", lines.map(function (l) { return h("p", null, l); }))]);
    if (model.sayNew.useHere) band.appendChild(textButton(model.sayNew.useHere, "d-usehere"));
    return band;
  }

  // ------------------------------------------------------------ messages
  function statusGlyph(kind) {
    var g = h("span", "d-st d-st-" + kind);
    if (kind === "refused") g.appendChild(h("span", "d-st-cut"));
    if (kind === "notDelivered") g.appendChild(h("span", "d-st-half"));
    if (kind === "pending") g.appendChild(h("span", "d-st-dot"));
    return g;
  }
  function minutes(short) { var p = short.split(":"); return Number(p[0]) * 60 + Number(p[1]); }

  function conversation(model) {
    var room = model.room;
    var list = h("div", "d-list");
    var msgs = model.messages.slice();
    if (model.ui.readingOlder) {
      var idx = -1;
      msgs.forEach(function (m, i) { if (m.key === model.ui.readingOlder.lastSeenKey) idx = i; });
      if (idx >= 0) msgs = msgs.slice(0, idx + 1);
    }
    var dense = room && room.memberCount >= 50;
    var readerLabel = null;
    if (room) room.members.forEach(function (c) { if (c.isReader) readerLabel = c.label; });
    var prevKey = null;
    var lastTime = null;
    var lastMinute = null;
    msgs.forEach(function (m) {
      var key = m.isOwn ? "reader" : "m:" + m.memberKey;
      var cue = m.isOwn ? room.readerCue : m.senderCue;
      var name = m.isOwn ? readerLabel : m.senderNickname;
      var entry = h("div", "d-entry" + (m.isOwn ? " d-entry-own" : "") + (dense ? " d-entry-dense" : ""));
      var body;
      if (dense) {
        if (m.timeShort && m.timeShort !== lastMinute) {
          list.appendChild(h("div", "d-minute", [h("span", "d-minute-t", m.timeShort), h("span", "d-minute-rule")]));
          lastMinute = m.timeShort;
        }
        entry.appendChild(h("span", "d-gut", m.isOwn ? ownMark(cue, 12) : mark(cue, 14)));
        body = h("div", "d-body", [h("p", "d-text", [h("b", "d-inline-name", name), " ", m.text])]);
        entry.appendChild(body);
      } else {
        var showTime = m.timeShort && (lastTime === null || minutes(m.timeShort) - lastTime >= 5);
        body = h("div", "d-body");
        if (key !== prevKey || showTime) {
          entry.classList.add("d-entry-head");
          entry.appendChild(h("span", "d-gut", m.isOwn ? ownMark(cue, 14) : mark(cue, 16)));
          body.appendChild(h("div", "d-head", [h("span", "d-head-name", name), h("span", "d-fill"), showTime ? h("span", "d-time", m.timeShort) : null]));
        } else {
          entry.appendChild(h("span", "d-gut"));
        }
        if (showTime) lastTime = minutes(m.timeShort);
        body.appendChild(h("p", "d-text" + (m.status && m.status.kind === "refused" ? " d-text-clamp" : ""), m.text));
        entry.appendChild(body);
      }
      if (m.status) {
        body.appendChild(h("div", "d-status d-status-" + m.status.kind, [statusGlyph(m.status.kind), h("span", "d-status-text", m.status.text)]));
        if (m.status.mayRetry && model.sayNew.retry) body.appendChild(textButton(model.sayNew.retry, "d-retry"));
      }
      prevKey = key;
      list.appendChild(entry);
    });
    if (room && model.say.noMessages) list.appendChild(h("div", "d-empty", h("p", null, model.say.noMessages)));
    return list;
  }

  // ------------------------------------------------------------- notices
  function closeBtn(sn) { return textButton(sn.close, "d-close"); }
  // A strong notice: one card just above the composer, over the conversation.
  function card(model) {
    var sn = model.sayNew, room = model.room;
    if (!room) return null;
    if (sn.moved) {
      var prev = model.previous;
      return h("div", "d-card", [
        h("div", "d-card-main", [
          h("p", "d-card-text", sn.moved),
          h("div", "d-names", [
            h("span", "d-oldname", [mark(prev ? prev.readerCue : 0, 14, { away: true }), h("s", null, prev ? prev.readerNickname : "")]),
            h("span", "d-arrow", [h("span", "d-arrow-shaft"), h("span", "d-arrow-head")]),
            h("span", "d-newname", [ownMark(room.readerCue, 12), h("b", null, room.readerNickname)]),
          ]),
        ]),
        closeBtn(sn),
      ]);
    }
    if (sn.merged) return h("div", "d-card", [h("div", "d-card-main", [h("p", "d-card-text", sn.merged), arrivals(model.change.arrived)]), closeBtn(sn)]);
    if (sn.joined) return h("div", "d-card", [h("div", "d-card-main", [h("p", "d-card-text", sn.joined)]), closeBtn(sn)]);
    if (sn.nameChanged) return h("div", "d-card", [h("div", "d-card-main", [h("p", "d-card-text", sentenceWithName(sn.nameChanged, room.readerNickname))]), closeBtn(sn)]);
    if (model.another && model.another.result && model.ui.open !== "name") {
      return h("div", "d-card", [h("div", "d-card-main", [h("p", "d-card-text", model.another.result.text), pips(model.another.changesLeft)]), closeBtn(sn)]);
    }
    return null;
  }
  // Quiet notices: who arrived, who left, alone. With the connection band they
  // share one stack at the top of the conversation, the band first.
  function quiet(model) {
    var sn = model.sayNew;
    if (!model.room) return null;
    var lines = [];
    if (sn.arrived) lines.push(h("div", "d-quiet-line", [h("span", "d-delta", gate(Math.min(model.change.arrived.length, 5), false)), h("p", null, sn.arrived), arrivals(model.change.arrived)]));
    if (sn.left) lines.push(h("div", "d-quiet-line", [h("span", "d-delta", gate(Math.min(model.change.left.length, 5), true)), h("p", null, sn.left), arrivals(model.change.left, true)]));
    if (sn.roomAlone) lines.push(h("div", "d-quiet-line d-alone", [h("span", "d-delta", tallyRest(false)), h("p", null, sn.roomAlone)]));
    return lines.length ? h("div", "d-quiet", lines) : null;
  }
  function arrivals(people, gone) {
    if (!people || people.length === 0) return null;
    return h("span", "d-arrivals", people.slice(0, 6).map(function (p) { return mark(p.cue, 12, { away: gone }); }));
  }
  // Changes of name left in this room: three pips, solid while still left.
  function pips(left) {
    if (left === null || left === undefined) return null;
    var r = h("span", "d-pips");
    for (var i = 0; i < 3; i += 1) r.appendChild(h("span", "d-pip" + (i < left ? "" : " d-pip-used")));
    return r;
  }

  // ------------------------------------------------------------- composer
  function composer(model, env) {
    var c = model.composer;
    var sn = model.sayNew;
    var row = h("div", "d-composer");
    row.style.paddingBottom = (env.insets.bottom ? 8 + env.insets.bottom : 6) + "px";
    var offline = model.connection.state === "offline";
    var text, hint = false;
    if (sn.composerStopped) { text = sn.composerStopped; hint = true; }
    else if (sn.composerNoRoom) { text = sn.composerNoRoom; hint = true; }
    else if (c.draft) text = c.draft;
    else { text = model.say.composerLabel; hint = true; }
    row.appendChild(h("div", "d-field" + (c.maySend ? "" : " d-field-off"), [h("span", "d-field-text" + (hint ? " d-hint" : ""), text), c.draft ? h("span", "d-caret") : null]));
    var state = !c.maySend || offline ? "off" : (c.canPressSend ? "on" : "quiet");
    row.appendChild(slab(model.say.send, state));
    return row;
  }

  // ------------------------------------------------------------- sheets
  function sheetHead(title, sn) {
    return h("div", "d-sheet-head", [title, h("span", "d-fill"), closeBtn(sn)]);
  }
  function nameSheet(model) {
    var room = model.room, sn = model.sayNew, a = model.another;
    var parts = room.readerNameParts;
    var dealt = h("div", "d-dealt", [
      h("span", "d-dealt-word", parts.adjective),
      h("span", "d-dealt-word", parts.animal + (parts.number ? " " + parts.number : "")),
    ]);
    var btn = textButton(model.say.another, "d-another" + (a.mayPress ? "" : " d-off"), pips(a.changesLeft));
    if (!a.mayPress) btn.disabled = true;
    return h("div", "d-sheet d-sheet-name", [
      sheetHead(null, sn),
      h("div", "d-name-card", [h("span", "d-big-own", ownMark(room.readerCue, 40)), dealt]),
      h("p", "d-sheet-sentence", sentenceWithName(sn.youAre, room.readerNickname)),
      h("p", "d-sheet-note", sn.nameNote),
      btn,
      a.result ? h("p", "d-sheet-note d-result", a.result.text) : null,
    ]);
  }
  function membersSheet(model) {
    var room = model.room, sn = model.sayNew;
    var rows = h("div", "d-roll");
    room.members.forEach(function (c) {
      rows.appendChild(h("div", "d-roll-row" + (c.isAway ? " d-roll-away" : ""), [
        h("span", "d-gut", c.isReader ? ownMark(c.cue, 14) : mark(c.cue, 16, { away: c.isAway })),
        h("span", "d-roll-name", c.label),
      ]));
    });
    // The room's full instruments: its nameplate at full size, its age, its reach.
    var head = h("div", "d-sheet-room", [
      h("span", "d-np-col", [nameplate(room, true), h("span", "d-sheet-age", room.ageText)]),
      h("span", "d-fill"),
      room.reachM !== null ? h("span", "d-sheet-reach", [scaleBar(room.reachM, room.reachIsAtCap, 5), sn.roomReach ? h("span", "d-sheet-reach-text", sn.roomReach) : null]) : null,
    ]);
    return h("div", "d-sheet d-sheet-members", [
      sheetHead(h("h2", "d-sheet-title", sn.membersTitle), sn),
      head,
      h("div", "d-full-tally", [tally(room.liveCount, room.awayCount)]),
      h("div", "d-full-words", [h("span", null, sn.roomHere), sn.roomAway ? h("span", "d-mem-away", sn.roomAway) : null]),
      rows,
    ]);
  }

  // ------------------------------------------------------- before a room
  function crosshair(variant) {
    var g = h("span", "d-cross d-cross-" + variant);
    ["n", "s", "e", "w"].forEach(function (d) {
      if (variant === "lost") { g.appendChild(h("span", "d-cross-arm d-cross-" + d + " d-cross-a")); g.appendChild(h("span", "d-cross-arm d-cross-" + d + " d-cross-b")); }
      else g.appendChild(h("span", "d-cross-arm d-cross-" + d));
    });
    if (variant === "refused") g.appendChild(h("span", "d-cross-strike"));
    return g;
  }
  function bearingBox(bearing) {
    var cells = ["north-west", "north", "north-east", "west", "", "east", "south-west", "south", "south-east"];
    var g = h("span", "d-bearing");
    cells.forEach(function (c, i) {
      g.appendChild(h("span", "d-bcell" + (i === 4 ? " d-bcell-you" : "") + (c && c === bearing ? " d-bcell-on" : "")));
    });
    return g;
  }
  function nearestBlock(model) {
    var n = model.nearest;
    if (!n) return null;
    return h("div", "d-nearest", [
      h("p", "d-near-text", model.sayNew.nearestGroup),
      h("div", "d-near-inst", [
        bearingBox(n.bearing),
        h("div", "d-near-col", [
          h("div", "d-near-row", [tally(n.peopleCount, 0), h("span", "d-inst-num", String(n.peopleCount))]),
          h("div", "d-near-row", [scaleBar(n.distanceM, false, 3), h("span", "d-inst-num", n.distanceText)]),
        ]),
      ]),
    ]);
  }

  function noRoomBody(model) {
    var sn = model.sayNew, say = model.say;
    var parts = [];
    var glyph = null;
    if (model.ui.step === "beforeLocation") {
      return h("div", "d-intro", [h("h1", "d-intro-what", sn.introWhat), h("p", "d-intro-loc", sn.introLocation)]);
    }
    var k = model.report.kind;
    if (k === "permissionRefused") {
      glyph = crosshair("refused");
      parts.push(h("p", "d-lead", say.report));
      parts.push(textButton(sn.openSettings, "d-settings"));
    } else if (k === "unavailable") {
      glyph = crosshair("lost");
      parts.push(h("p", "d-lead", say.report));
    } else if (say.noRoom) {
      if (sn.roomEnded) {
        var prev = model.previous;
        parts.push(h("div", "d-stub", [mark(prev ? prev.readerCue : 0, 16, { away: true }), h("s", null, prev ? prev.readerNickname : "")]));
        parts.push(h("p", "d-lead", sn.roomEnded));
        parts.push(h("p", "d-sub", say.noRoom));
      } else {
        glyph = tallyRest(true);
        parts.push(h("p", "d-lead", say.noRoom));
      }
      parts.push(nearestBlock(model));
    } else if (model.connection.state === "reconnecting") {
      glyph = crosshair("seek");
      parts.push(h("p", "d-lead", say.report));
      if (say.noRoomState) parts.push(h("p", "d-sub", say.noRoomState));
    } else {
      glyph = h("span", "d-glyph-asking", [tallyRest(true), h("span", "d-ask-cursor")]);
      parts.push(h("p", "d-lead", say.noRoomState));
      if (say.report) parts.push(h("p", "d-sub", say.report));
    }
    return h("div", "d-state", [glyph ? h("div", "d-state-glyph", glyph) : null].concat(parts));
  }

  // ------------------------------------------------------------- page
  function render(model, env) {
    var page = h("div", "d-page" + (model.isKeyboardOpen ? " d-kb" : ""));
    page.style.height = env.height + "px";
    page.appendChild(css(h("div", "d-inset"), { height: env.insets.top }));
    var pl = plate(model, env);
    page.appendChild(pl);
    var conv = h("div", "d-conv");
    conv.appendChild(model.room ? conversation(model) : noRoomBody(model));
    var top = h("div", "d-topstack", [standing(model), quiet(model)]);
    if (top.childNodes.length) conv.appendChild(top);
    var c = card(model);
    if (c) conv.appendChild(c);
    if (model.sayNew.newBelow) conv.appendChild(h("div", "d-newbelow-holder", ruled([h("span", "d-btn-label", model.sayNew.newBelow), h("span", "d-down", [h("span", "d-down-a"), h("span", "d-down-b")])], "d-newbelow")));
    var below = h("div", "d-below", [conv]);
    if (model.ui.step === "beforeLocation") {
      below.appendChild(css(h("div", "d-composer d-intro-foot", slab(model.sayNew.introContinue, "on")), { paddingBottom: (8 + env.insets.bottom) + "px" }));
    } else {
      below.appendChild(composer(model, env));
    }
    if (model.room && model.ui.open) {
      // The sheets drop from under the plate, which stays in view with the control that opened them.
      var sheet = model.ui.open === "name" ? nameSheet(model) : membersSheet(model);
      below.appendChild(h("div", "d-over", [h("div", "d-dim"), sheet]));
    }
    page.appendChild(below);
    return page;
  }

  window.DIRECTIONS.d = { name: "Ledger", render: render };
})();
