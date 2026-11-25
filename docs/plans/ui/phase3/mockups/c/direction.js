/*
 * Direction C, "Signal": the page is first an answer to "where do I stand?".
 * A panel always in view carries the person's standing, the room, who else is
 * here and who they are here; a dock that lies over the foot of the
 * conversation holds the one thing that concerns the person right now; the
 * stream is only messages. The accent appears only on what concerns the person.
 *
 * Layout rules that hold in every scene:
 * - The panel's height depends only on the standing band, never on arrivals,
 *   departures or being alone.
 * - The conversation's box never changes size when something appears: the
 *   dock and the "new messages" button lie over its foot. While the person is
 *   at the newest message, the list is padded by the dock's height, so the
 *   newest line stays above it (in the app, the padding comes from the dock's
 *   measured layout; here an invisible copy of the dock stands in for it).
 * - With the keyboard open, the panel is one row, a band is at most two
 *   lines, and a dock card is at most two lines: neither can push the
 *   composer down.
 *
 * Every sentence is read from model.say, model.sayNew, model.room or
 * model.messages. Nothing here reads the clock, the window or the scene name.
 */
(function () {
  "use strict";

  // ---- member cues -----------------------------------------------------------
  // Seven hues, each at least 3:1 against every ground of its appearance, and
  // three shapes: 21 pairs. None is near the accent's violet. The hues are in
  // an order where neighbours are far apart (blue, amber, teal, rose, green,
  // orange, olive, and back to blue), so neighbouring cue numbers always differ
  // in colour; every seven numbers the shape changes as well.
  var CUE_COLOURS = {
    light: ["#1A6CAD", "#9C5A00", "#0E7A74", "#BC2D68", "#3A7A1C", "#C0400C", "#626409"],
    dark: ["#5AAEF0", "#E4A73A", "#3CC4BC", "#F27AA6", "#7BCB4E", "#F28B54", "#C2C24A"],
  };
  var CUE_SHAPES = ["dot", "square", "bar"];
  var CUE_PAIRS = CUE_COLOURS.light.length * CUE_SHAPES.length;

  /**
   * A member's second cue, from the number the server gives with their name
   * (never twice in a room). Numbers 0 to 20 are the 21 pairs; from 21 on the
   * pairs come round again in the same order, so in a room of more than 21
   * the same mark stands for several people and the name tells them apart.
   */
  function cueOf(cue, appearance) {
    var n = typeof cue === "number" && cue >= 0 ? cue % CUE_PAIRS : 0;
    var colours = CUE_COLOURS[appearance];
    return { colour: colours[n % colours.length], shape: CUE_SHAPES[Math.floor(n / colours.length)] };
  }

  // ---- DOM helpers -----------------------------------------------------------
  function h(tag, cls, content) {
    var node = document.createElement(tag);
    if (cls) node.className = cls;
    if (content === undefined || content === null) return node;
    if (typeof content === "string") node.textContent = content;
    else if (Array.isArray(content)) content.forEach(function (c) { if (c) node.appendChild(typeof c === "string" ? document.createTextNode(c) : c); });
    else node.appendChild(content);
    return node;
  }
  function press(node, label) {
    node.setAttribute("data-press", "1");
    node.setAttribute("role", "button");
    if (label) node.setAttribute("aria-label", label);
    return node;
  }
  /** A sentence with one part of it set apart (a name, a number); the words are unchanged. */
  function emphasise(sentence, part, cls) {
    var at = part ? sentence.indexOf(part) : -1;
    if (at < 0) return [sentence];
    return [sentence.slice(0, at), h("span", cls, part), sentence.slice(at + part.length)];
  }

  /** A member's mark: their cue's shape in their cue's colour; hollow while they are away. */
  function cueMark(cue, away) {
    var m = h("span", "c-mark c-mark-" + cue.shape + (away ? " c-mark-away" : ""));
    if (away) m.style.borderColor = cue.colour;
    else m.style.backgroundColor = cue.colour;
    m.setAttribute("aria-hidden", "true");
    return m;
  }
  /** The person's own mark: an accent ring holding the cue the others see for them in this room. */
  function readerMark(cue, big) {
    var ring = h("span", "c-me" + (big ? " c-me-big" : ""));
    ring.appendChild(cue ? cueMark(cue, false) : h("span", "c-me-dot"));
    ring.setAttribute("aria-hidden", "true");
    return ring;
  }
  /**
   * A still mark for a tone. quiet: a ring. warning: a square with "!".
   * danger: a disc with "×". refusal: a ring crossed by a bar (a "no entry").
   */
  function toneMark(tone) {
    var m;
    if (tone === "warning") m = h("span", "c-tone c-tone-warning", "!");
    else if (tone === "danger") m = h("span", "c-tone c-tone-danger", "×");
    else if (tone === "refusal") m = h("span", "c-tone c-tone-refusal", h("span", "c-tone-bar"));
    else m = h("span", "c-tone c-tone-quiet");
    m.setAttribute("aria-hidden", "true");
    return m;
  }
  /** Still mark for "on its way": a ring with one quarter open. */
  function pendingMark() {
    var m = h("span", "c-pending");
    m.setAttribute("aria-hidden", "true");
    return m;
  }
  function chevron() {
    var c = h("span", "c-chev", "›");
    c.setAttribute("aria-hidden", "true");
    return c;
  }

  // ---- the place: the room's reach drawn as an area around the person ---------
  var REACH_MIN = 50;
  var REACH_MAX = 1000;
  /**
   * kind: "room" (reach drawn), "alone" (rings, the person, nobody), "ended"
   * (as alone, with the room that was as a dashed ring), "looking" (dashed
   * rings, the person hollow), "refused" (dotted, no person), "intro".
   */
  function place(size, reachM, kind) {
    var box = h("div", "c-place c-place-" + kind);
    box.setAttribute("aria-hidden", "true");
    box.style.width = size + "px";
    box.style.height = size + "px";
    function ring(d, cls) {
      var r = h("div", "c-ring " + cls);
      r.style.width = d + "px";
      r.style.height = d + "px";
      r.style.left = (size - d) / 2 + "px";
      r.style.top = (size - d) / 2 + "px";
      box.appendChild(r);
      return r;
    }
    ring(size, "c-ring-outer");
    ring(Math.round(size * 0.64), "c-ring-mid");
    ring(Math.round(size * 0.32), "c-ring-inner");
    if (kind === "room" && reachM !== null) {
      var t = Math.log(Math.max(reachM, REACH_MIN) / REACH_MIN) / Math.log(REACH_MAX / REACH_MIN);
      ring(Math.round(size * 0.26 + (size - size * 0.26) * Math.min(1, t)), "c-reach");
    }
    if (kind === "ended") ring(Math.round(size * 0.5), "c-reach-was");
    var dot = Math.max(8, Math.round(size * 0.12));
    if (kind !== "refused") ring(dot, kind === "looking" ? "c-you-hollow" : "c-you");
    return box;
  }

  // ---- the standing: what is not simply "fine" ---------------------------------
  function standingItems(model) {
    var items = [];
    var c = model.connection;
    if (c.state !== "connected") items.push({ tone: c.tone === "normal" ? "quiet" : c.tone, text: model.say.connection });
    if (model.room !== null && model.say.report) items.push({ tone: "quiet", text: model.say.report });
    return items;
  }
  /**
   * One band: the first item leads with its tone; a further item is a quieter
   * line under it. With the keyboard open, only the first item, in at most two lines.
   */
  function standingBand(items, compact) {
    var first = items[0];
    var band = h("div", "c-band c-band-" + first.tone + (compact ? " c-band-compact" : ""));
    band.setAttribute("role", "status");
    band.appendChild(h("div", "c-band-row", [toneMark(first.tone), h("span", "c-band-text", first.text)]));
    if (!compact) {
      items.slice(1).forEach(function (item) {
        band.appendChild(h("div", "c-band-row c-band-more", [toneMark(item.tone), h("span", "c-band-text", item.text)]));
      });
    }
    return band;
  }

  // ---- the waiting page: the panel is the whole page ---------------------------
  function waitingPage(model, env) {
    var s = model.say;
    var n = model.sayNew;
    // A scroll view: the figure's top is fixed in every waiting state, the words
    // are laid out from a fixed line under it, and at large text the page scrolls.
    var page = h("div", "c-wait");
    page.style.paddingTop = env.insets.top + "px";

    var kind;
    var head;
    var sub = null;
    var action = null;
    if (model.ui.step === "beforeLocation") {
      kind = "intro"; head = n.introWhat; sub = n.introLocation;
    } else if (model.report.kind === "permissionRefused") {
      kind = "refused"; head = s.report; action = n.openSettings;
    } else if (model.report.kind === "unavailable") {
      kind = "looking"; head = s.report;
    } else if (s.noRoomState) {
      kind = "looking"; head = s.report || s.noRoomState; sub = s.report ? s.noRoomState : null;
    } else if (n.roomEnded) {
      kind = "ended"; head = n.roomEnded; sub = s.noRoom;
    } else {
      kind = "alone"; head = s.noRoom;
    }
    if (!sub && head) {
      var stop = head.indexOf(". ");
      if (stop > 0) { sub = head.slice(stop + 2); head = head.slice(0, stop + 1); }
    }

    var figure = h("div", "c-wait-figure", place(184, null, kind));
    page.appendChild(figure);
    var text = h("div", "c-wait-text");
    text.setAttribute("role", "status");
    text.appendChild(h("p", "c-wait-head", head));
    if (sub) text.appendChild(h("p", "c-wait-sub", sub));
    page.appendChild(text);
    if (action) page.appendChild(h("div", "c-wait-action", press(h("div", "c-btn c-btn-accent c-btn-wide c-btn-tall", action))));

    var foot = h("div", "c-wait-foot");
    foot.style.paddingBottom = 16 + env.insets.bottom + "px";
    standingItems(model).forEach(function (item) {
      foot.appendChild(h("div", "c-wait-standing", [toneMark(item.tone), h("span", null, item.text)]));
    });
    if (model.ui.step === "beforeLocation") foot.appendChild(press(h("div", "c-btn c-btn-accent c-btn-wide c-btn-tall", n.introContinue)));
    page.appendChild(foot);
    return page;
  }

  // ---- the panel -------------------------------------------------------------
  function countLine(model, compact) {
    var r = model.room;
    var n = model.sayNew;
    var num = String(r.liveCount);
    var line = h("div", "c-count-line");
    line.appendChild(h("span", "c-here", n.roomHere.indexOf(num) === 0
      ? [h("span", compact ? "c-count-small" : "c-count", num), n.roomHere.slice(num.length)]
      : [n.roomHere]));
    if (n.roomAway && !compact) line.appendChild(h("span", "c-away", [h("span", "c-away-ring"), n.roomAway]));
    return line;
  }

  /**
   * Who else is here, in one line of fixed height: their names and marks when
   * they fit (a few short names), else their marks, the ones here first.
   */
  // The strip's width: the page less the room block's padding (20 + 14), the
  // place figure (52), two gaps (2 x 14) and the chevron (about 14). In the app
  // this is the strip's measured width.
  var MARK_SLOT = 21;
  function whoStrip(model, env) {
    var r = model.room;
    var width = env.width - 20 - 14 - 52 - 28 - 14;
    var others = r.members.filter(function (m) { return !m.isReader; });
    others = others.filter(function (m) { return !m.isAway; }).concat(others.filter(function (m) { return m.isAway; }));
    var strip = h("div", "c-who");
    var chars = others.reduce(function (sum, m) { return sum + Array.from(m.nickname).length + 3; }, 0);
    if (others.length > 0 && chars <= Math.floor(width / 9)) {
      others.forEach(function (m) {
        strip.appendChild(h("span", "c-who-name" + (m.isAway ? " c-who-away" : ""), [cueMark(cueOf(m.cue, env.appearance), m.isAway), m.nickname]));
      });
    } else {
      // As many whole marks as fit in one line; if some do not, the last slot
      // says how many more there are.
      var fit = Math.floor((width + 7) / MARK_SLOT);
      var shown = others.length <= fit ? others.length : Math.max(0, Math.floor((width - 44 + 7) / MARK_SLOT));
      others.slice(0, shown).forEach(function (m) {
        strip.appendChild(h("span", "c-who-slot", cueMark(cueOf(m.cue, env.appearance), m.isAway)));
      });
      if (shown < others.length) strip.appendChild(h("span", "c-who-more", "+" + String(others.length - shown)));
    }
    return strip;
  }

  function identityRow(model, env, compact) {
    var r = model.room;
    var n = model.sayNew;
    var isNew = n.moved !== null || n.nameChanged !== null;
    var asking = model.another && model.another.isAsking;
    var row = press(h("div", "c-id" + (compact ? " c-id-compact" : "") + (isNew ? " c-id-new" : "")));
    row.appendChild(readerMark(cueOf(r.readerCue, env.appearance)));
    var col = h("div", "c-id-col", h("span", "c-id-text", emphasise(n.youAre, r.readerNickname, "c-id-name")));
    if (asking && n.nameAsking) col.appendChild(h("span", "c-id-asking", n.nameAsking));
    row.appendChild(col);
    row.appendChild(asking ? pendingMark() : chevron());
    return row;
  }

  function panel(model, env, compact) {
    var r = model.room;
    var n = model.sayNew;
    var p = h("div", "c-panel" + (compact ? " c-panel-compact" : ""));
    p.style.paddingTop = env.insets.top + "px";
    var standing = standingItems(model);
    if (standing.length) p.appendChild(standingBand(standing, compact));

    if (compact) {
      var row = h("div", "c-compact");
      row.appendChild(press(h("div", "c-compact-count", [countLine(model, true), chevron()])));
      row.appendChild(h("span", "c-compact-rule"));
      row.appendChild(identityRow(model, env, true));
      p.appendChild(row);
      return p;
    }

    var roomBtn = press(h("div", "c-room"));
    roomBtn.appendChild(place(52, r.reachM, r.memberCount === 1 ? "alone" : "room"));
    var col = h("div", "c-room-col");
    col.appendChild(countLine(model, false));
    // Two fixed lines under the count: the reach and who else is here, or,
    // alone, the sentence that a message would reach nobody.
    if (n.roomAlone) {
      col.appendChild(h("div", "c-alone-text", n.roomAlone));
    } else {
      col.appendChild(h("div", "c-reach-text", n.roomReach || ""));
      col.appendChild(whoStrip(model, env));
    }
    roomBtn.appendChild(col);
    roomBtn.appendChild(chevron());
    p.appendChild(roomBtn);
    p.appendChild(h("div", "c-panel-rule"));
    p.appendChild(identityRow(model, env, false));
    return p;
  }

  // ---- the stream ------------------------------------------------------------
  function statusRow(line, model) {
    var st = line.status;
    var tone = st.kind === "pending" || st.kind === "sent" ? "quiet" : st.tone;
    var mark;
    if (st.kind === "pending") mark = pendingMark();
    else if (st.kind === "sent") mark = h("span", "c-st-sent", "✓");
    else mark = toneMark(tone);
    var wrap = h("div", "c-status-wrap", h("div", "c-status c-status-" + tone, [mark, h("span", "c-status-text", st.text)]));
    if (st.mayRetry && model.sayNew.retry) wrap.appendChild(press(h("div", "c-btn c-btn-outline c-retry", model.sayNew.retry)));
    return wrap;
  }

  function messageList(model, env) {
    var r = model.room;
    var lines = model.messages;
    var ro = model.ui.readingOlder;
    if (ro) {
      var cut = -1;
      lines.forEach(function (l, i) { if (l.key === ro.lastSeenKey) cut = i; });
      if (cut >= 0) lines = lines.slice(0, cut + 1);
    }
    if (lines.length === 0) return null;
    var groups = [];
    lines.forEach(function (l) {
      var gk = l.isOwn ? "own" : l.memberKey;
      var last = groups[groups.length - 1];
      if (last && last.key === gk) last.lines.push(l);
      else groups.push({ key: gk, own: l.isOwn, lines: [l] });
    });
    var list = h("div", "c-list");
    groups.forEach(function (g) {
      if (g.own) {
        var og = h("div", "c-own");
        var lastDelivered = null;
        g.lines.forEach(function (l) {
          var failed = l.status && (l.status.kind === "notDelivered" || l.status.kind === "refused");
          var bubble = h("div", "c-bubble" + (failed ? " c-bubble-failed c-bubble-" + l.status.tone : ""));
          bubble.appendChild(h("div", "c-bubble-text" + (l.status && l.status.kind === "refused" && l.status.code === "TOO_LONG" ? " c-clamp" : ""), l.text));
          og.appendChild(bubble);
          if (l.status) og.appendChild(statusRow(l, model));
          if (l.kind === "delivered") lastDelivered = l;
        });
        if (lastDelivered && g.lines[g.lines.length - 1] === lastDelivered) og.appendChild(h("div", "c-own-time", lastDelivered.timeShort));
        list.appendChild(og);
      } else {
        var first = g.lines[0];
        var other = h("div", "c-other");
        other.appendChild(h("div", "c-other-head", [
          cueMark(cueOf(first.senderCue, env.appearance), false),
          h("span", "c-other-name", [first.senderNickname, h("span", "c-other-time", "  " + first.timeShort)]),
        ]));
        g.lines.forEach(function (l) { other.appendChild(h("div", "c-other-text", l.text)); });
        list.appendChild(other);
      }
    });
    return list;
  }

  // ---- the dock: one thing at a time, by how much it concerns the person -----
  /**
   * The card for what concerns the person now, or null. With `live` false it
   * builds the invisible copy that pads the list (no roles, nothing pressable).
   */
  function dockCard(model, env, compact, live) {
    var n = model.sayNew;
    var a = model.another;
    var r = model.room;
    function card(kind, icon, body, closable) {
      var d = h("div", "c-dock c-dock-" + kind + (compact ? " c-dock-compact" : ""));
      if (live) d.setAttribute("role", "status");
      d.appendChild(h("span", "c-dock-edge"));
      d.appendChild(h("div", "c-dock-body", [icon, h("div", "c-dock-col", body)]));
      if (closable) {
        var close = h("div", "c-btn c-btn-ghost c-dock-close", n.close);
        d.appendChild(live ? press(close) : close);
      }
      return d;
    }
    function icon(ch) {
      var i = h("span", "c-dock-icon", ch);
      i.setAttribute("aria-hidden", "true");
      return i;
    }
    if (n.moved) {
      var names = model.previous ? h("div", "c-dock-names", [
        h("span", "c-dock-was", [cueMark(cueOf(model.previous.readerCue, env.appearance), false), h("span", "c-dock-old", model.previous.readerNickname)]),
        h("span", "c-dock-arrow", "→"),
        h("span", "c-dock-now", [readerMark(cueOf(r.readerCue, env.appearance)), h("span", "c-dock-new", r.readerNickname)]),
      ]) : null;
      // With the keyboard open: the sentence in at most three lines, then the names.
      if (compact) return card("moved c-dock-moved-compact", icon("↻"), [h("p", "c-dock-lead c-clamp3", n.moved), names || h("p", "c-dock-text", n.newName)], true);
      return card("moved", icon("↻"), [h("p", "c-dock-lead", n.moved), names, h("p", "c-dock-text", emphasise(n.newName, r.readerNickname, "c-dock-accent"))], true);
    }
    if (n.merged) return card("merged", icon("+"), [h("p", "c-dock-lead" + (compact ? " c-clamp3" : ""), n.merged)], true);
    if (a && a.result) return card("result", toneMark(a.result.tone), [h("p", "c-dock-text" + (compact ? " c-clamp3" : ""), a.result.text)], true);
    if (n.nameChanged) return card("name", readerMark(cueOf(r.readerCue, env.appearance)), [h("p", "c-dock-lead" + (compact ? " c-clamp3" : ""), emphasise(n.nameChanged, r.readerNickname, "c-dock-accent"))], true);
    if (n.joined) return card("joined", h("span", "c-dock-place", place(24, r.reachM, "room")), [h("p", "c-dock-lead" + (compact ? " c-clamp3" : ""), n.joined)], true);
    // Quiet things, which leave by themselves.
    if (compact && n.roomAlone) return card("quiet", toneMark("quiet"), [h("p", "c-dock-text c-clamp3", n.roomAlone)], false);
    if (n.arrived || n.left) {
      var lines = [];
      if (n.arrived) lines.push(h("p", "c-dock-text c-dock-muted" + (compact ? " c-clamp1" : ""), [h("span", "c-change-sign", "+"), n.arrived]));
      if (n.left) lines.push(h("p", "c-dock-text c-dock-muted" + (compact ? " c-clamp1" : ""), [h("span", "c-change-sign", "−"), n.left]));
      return card("quiet", null, lines, false);
    }
    return null;
  }

  function streamArea(model, env, compact) {
    var area = h("div", "c-streamwrap");
    var box = h("div", "c-stream");
    box.setAttribute("role", "log");
    var list = messageList(model, env);
    if (list) {
      box.appendChild(list);
    } else {
      // An empty room.
      var empty = h("div", "c-empty");
      if (model.say.noMessages) empty.appendChild(h("p", "c-empty-text", model.say.noMessages));
      box.appendChild(empty);
    }
    var live = dockCard(model, env, compact, true);
    if (live) {
      var pad = dockCard(model, env, compact, false);
      pad.classList.add("c-dock-pad");
      pad.setAttribute("aria-hidden", "true");
      box.appendChild(pad);
    }
    area.appendChild(box);
    // One layer, one column: the "new messages" pill stands above the card, 8 apart.
    if (live || model.sayNew.newBelow) {
      var layer = h("div", "c-dock-layer");
      if (model.sayNew.newBelow) layer.appendChild(h("div", "c-newbelow-row", press(h("div", "c-newbelow", [h("span", "c-newbelow-arrow", "↓"), model.sayNew.newBelow]))));
      if (live) layer.appendChild(live);
      area.appendChild(layer);
    }
    return area;
  }

  // ---- the composer ----------------------------------------------------------
  function composer(model, env) {
    var c = model.composer;
    var bar = h("div", "c-composer");
    bar.style.paddingBottom = 8 + env.insets.bottom + "px";
    if (model.sayNew.composerStopped) {
      bar.appendChild(h("div", "c-composer-off", [toneMark("danger"), h("span", null, model.sayNew.composerStopped)]));
      if (model.sayNew.useHere) bar.appendChild(press(h("div", "c-btn c-btn-accent c-usehere", model.sayNew.useHere)));
      return bar;
    }
    // Offline, Send does not look as if it works, whatever is typed, and the
    // composer carries the band's warning mark.
    var offline = model.connection.state === "offline";
    if (offline) bar.appendChild(h("div", "c-composer-mark", toneMark("warning")));
    var field = press(h("div", "c-field" + (model.isKeyboardOpen ? " c-field-focus" : "")), model.say.composerLabel);
    field.appendChild(c.draft ? h("span", "c-field-text", c.draft) : h("span", "c-field-hint", model.say.composerLabel));
    bar.appendChild(field);
    bar.appendChild(press(h("div", "c-send" + (c.canPressSend && !offline ? " c-send-on" : "")), model.say.send));
    bar.lastChild.textContent = model.say.send;
    return bar;
  }

  // ---- what opens over the page ----------------------------------------------
  function sheet(env, cls, children) {
    var layer = h("div", "c-layer");
    layer.appendChild(h("div", "c-scrim"));
    var s = h("div", "c-sheet " + cls, children);
    s.setAttribute("role", "dialog");
    s.style.paddingBottom = 16 + env.insets.bottom + "px";
    layer.appendChild(s);
    return layer;
  }

  function membersSheet(model, env) {
    var r = model.room;
    var n = model.sayNew;
    var me = null;
    var live = [];
    var away = [];
    r.members.forEach(function (m) {
      if (m.isReader) me = m;
      else if (m.isAway) away.push(m);
      else live.push(m);
    });
    function row(m) {
      var mark = m.isReader ? readerMark(cueOf(r.readerCue, env.appearance)) : cueMark(cueOf(m.cue, env.appearance), m.isAway);
      return h("div", "c-mrow" + (m.isReader ? " c-mrow-me" : "") + (m.isAway ? " c-mrow-away" : ""), [h("span", "c-mrow-mark", mark), h("span", "c-mrow-name", m.label)]);
    }
    var list = h("div", "c-mlist");
    if (me) list.appendChild(row(me));
    list.appendChild(h("div", "c-msection", n.roomHere));
    live.forEach(function (m) { list.appendChild(row(m)); });
    if (away.length) {
      list.appendChild(h("div", "c-msection", n.roomAway));
      away.forEach(function (m) { list.appendChild(row(m)); });
    }
    var facts = h("div", "c-sheet-facts", [h("span", null, n.roomHere), n.roomAway ? h("span", "c-dotsep", "·") : null, n.roomAway ? h("span", null, n.roomAway) : null]);
    return sheet(env, "c-sheet-members", [
      h("div", "c-sheet-head", [h("h2", "c-sheet-title", n.membersTitle), press(h("div", "c-btn c-btn-outline c-sheet-close", n.close))]),
      facts,
      n.roomReach ? h("div", "c-sheet-reach", [place(28, r.reachM, "room"), h("span", null, n.roomReach)]) : null,
      list,
    ]);
  }

  function nameSheet(model, env) {
    var r = model.room;
    var n = model.sayNew;
    var a = model.another;
    var children = [
      h("div", "c-name-big", [readerMark(cueOf(r.readerCue, env.appearance), true), h("p", "c-name-sentence", emphasise(n.youAre, r.readerNickname, "c-id-name"))]),
      h("p", "c-name-note", n.nameNote),
    ];
    if (a && a.result) children.push(h("div", "c-status c-status-" + a.result.tone, [toneMark(a.result.tone), h("span", "c-status-text", a.result.text)]));
    if (a && a.isAsking && n.nameAsking) children.push(h("div", "c-status c-status-quiet", [pendingMark(), h("span", "c-status-text", n.nameAsking)]));
    children.push(h("div", "c-name-actions", [
      press(h("div", "c-btn c-btn-wide c-btn-tall " + (a && a.mayPress ? "c-btn-accent" : "c-btn-off"), model.say.another)),
      press(h("div", "c-btn c-btn-outline c-btn-wide c-btn-tall", n.close)),
    ]));
    return sheet(env, "c-sheet-name", children);
  }

  // ---- the page --------------------------------------------------------------
  window.DIRECTIONS.c = {
    name: "Signal",
    render: function (model, env) {
      var page = h("div", "c-page");
      page.style.height = env.height + "px";
      if (model.room === null) {
        page.appendChild(waitingPage(model, env));
        return page;
      }
      var compact = env.keyboardHeight > 0;
      page.appendChild(panel(model, env, compact));
      page.appendChild(streamArea(model, env, compact));
      page.appendChild(composer(model, env));
      if (model.ui.open === "members") page.appendChild(membersSheet(model, env));
      if (model.ui.open === "name") page.appendChild(nameSheet(model, env));
      return page;
    },
  };
})();
