/*
 * Direction f, "Field guide". Every person in a room is a specimen of the name
 * the room dealt them: the mark at the head of their lines is made from that
 * name's animal (its outline: the animal's family) and from their cue number
 * (its marking and its hue). The room is read like a field guide: the top bar
 * carries the room's census by family, and the members' list is the guide.
 * Everything around the marks is ink, paper and greys. A pressable box is told
 * by one clipped corner and an edge.
 *
 * Built only from boxes, borders, radii and rotations, so that each piece can
 * be drawn the same way in React Native.
 */
(function () {
  "use strict";

  // ---- facts about the words ---------------------------------------------

  // The animal's family decides the mark's outline. Anything not listed
  // (a name beyond today's word lists) is drawn as a mammal.
  var FAMILY_OF = {};
  var FAMILIES = [
    { key: "mammals", word: "Mammals", animals: [] },
    { key: "birds", word: "Birds", animals: ["Condor", "Crane", "Dove", "Eagle", "Emu", "Falcon", "Finch", "Flamingo", "Heron", "Hummingbird", "Kestrel", "Kingfisher", "Lark", "Magpie", "Osprey", "Owl", "Parrot", "Pelican", "Puffin", "Raven", "Robin", "Sparrow", "Starling", "Stork", "Swan", "Toucan", "Wren"] },
    { key: "scaled", word: "Reptiles and amphibians", animals: ["Axolotl", "Gecko", "Iguana", "Newt", "Salamander", "Tortoise", "Turtle"] },
    { key: "sea", word: "Sea life", animals: ["Dolphin", "Marlin", "Narwhal", "Octopus", "Seahorse", "Seal", "Stingray", "Swordfish"] },
    { key: "insects", word: "Insects", animals: ["Bee", "Beetle", "Bumblebee", "Butterfly", "Cricket", "Dragonfly", "Firefly", "Mantis"] },
  ];
  FAMILIES.forEach(function (f) { f.animals.forEach(function (a) { FAMILY_OF[a] = f.key; }); });
  function familyOf(animal) { return FAMILY_OF[animal] || "mammals"; }
  function familyWord(key) {
    for (var i = 0; i < FAMILIES.length; i++) if (FAMILIES[i].key === key) return FAMILIES[i].word;
    return "";
  }

  // The cue decides the marking (24) and the hue (8). The marking is cue mod
  // 24, so no two members of a room up to 24 share a shape. The hue steps by 3
  // and once more every 24 cues, so a whole mark repeats only after 192. The
  // hues alternate a light step and a dark step, so that neighbours, and two
  // members with one marking, differ in grey as well as in colour.
  var FIGURE_COUNT = 24;
  var HUE_COUNT = 8;
  function figureOf(cue) { return ((cue % FIGURE_COUNT) + FIGURE_COUNT) % FIGURE_COUNT; }
  function hueOf(cue) { return ((cue * 3 + Math.floor(cue / FIGURE_COUNT)) % HUE_COUNT + HUE_COUNT) % HUE_COUNT; }

  // Markings on a 12-unit grid, cut out of the hue in the ground's colour.
  // Each part is [x, y, w, h], with an optional turn about its own centre
  // (bands are centred, so they turn about the mark's centre) or "ring" for a
  // hollow square. Bands run past the edge and are cut by the outline.
  var A = [-2, 4.8, 16, 2.4], D = [4.8, -2, 2.4, 16], SL = [-3, 4.8, 18, 2.4];
  var FIGURES = [
    [],                                                                   // plain
    [A],                                                                  // a band across
    [D],                                                                  // a band down
    [SL.concat(-45)],                                                     // a slant
    [SL.concat(45)],                                                      // the other slant
    [[3.5, 3.5, 5, 5]],                                                   // a window
    [[4.6, 4.6, 2.8, 2.8]],                                               // a spot
    [[-2, 2.8, 16, 2], [-2, 7.2, 16, 2]],                                 // two stripes across
    [[2.8, -2, 2, 16], [7.2, -2, 2, 16]],                                 // two stripes down
    [A, D],                                                               // a cross
    [SL.concat(-45), SL.concat(45)],                                      // a saltire
    [[2, 2, 2.6, 2.6], [7.4, 7.4, 2.6, 2.6]],                             // two spots, falling
    [[7.4, 2, 2.6, 2.6], [2, 7.4, 2.6, 2.6]],                             // two spots, rising
    [[2, 2, 2.6, 2.6], [7.4, 7.4, 2.6, 2.6], [7.4, 2, 2.6, 2.6], [2, 7.4, 2.6, 2.6]], // four spots
    [[1.6, 4.7, 2.6, 2.6], [4.7, 4.7, 2.6, 2.6], [7.8, 4.7, 2.6, 2.6]],   // a row of spots
    [[4.7, 1.6, 2.6, 2.6], [4.7, 4.7, 2.6, 2.6], [4.7, 7.8, 2.6, 2.6]],   // a column of spots
    [[-2, 2, 16, 1.6], [-2, 5.2, 16, 1.6], [-2, 8.4, 16, 1.6]],           // three stripes across
    [[2, -2, 1.6, 16], [5.2, -2, 1.6, 16], [8.4, -2, 1.6, 16]],           // three stripes down
    [[2.6, 2.6, 6.8, 6.8, "ring"]],                                       // a frame
    [A, [5, 1.4, 2, 2], [5, 8.6, 2, 2]],                                  // a band between two spots
    [D, [1.4, 5, 2, 2], [8.6, 5, 2, 2]],                                  // a band down between two spots
    [SL.concat(-45), [2.2, 2.2, 2.4, 2.4], [7.4, 7.4, 2.4, 2.4]],         // a slant between two spots
    [SL.concat(45), [7.4, 2.2, 2.4, 2.4], [2.2, 7.4, 2.4, 2.4]],          // the other slant between two spots
    [[2, 2, 3.6, 3.6]],                                                   // a corner spot
  ];

  // ---- small builders -------------------------------------------------------

  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text !== undefined && text !== null) n.textContent = text;
    return n;
  }
  function add(parent) {
    for (var i = 1; i < arguments.length; i++) {
      var x = arguments[i];
      if (Array.isArray(x)) x.forEach(function (y) { if (y) parent.appendChild(y); });
      else if (x) parent.appendChild(x);
    }
    return parent;
  }
  function px(v) { return v + "px"; }

  /*
   * A member's mark. variant: "full" (a member; the reader's own delivered
   * line), "pending" (an outline: on its way), "sent" (an outline half
   * filled: the server has it), "lost" (a dashed outline: not delivered),
   * "refused" (an outline crossed out), "struck" (a full mark with an ink bar
   * through it: a name that is no longer here).
   */
  function mark(cue, parts, size, variant) {
    variant = variant || "full";
    var fam = familyOf(parts ? parts.animal : "");
    var box = el("span", "f-mark f-fam-" + fam + " f-hue-" + hueOf(cue) + " f-v-" + variant);
    box.style.width = px(size);
    box.style.height = px(size);
    var tileSize = fam === "insects" ? Math.round(size * 0.72) : size;
    var tile = el("span", "f-tile");
    tile.style.width = px(tileSize);
    tile.style.height = px(tileSize);
    if (fam === "insects") {
      tile.style.left = px((size - tileSize) / 2);
      tile.style.top = px((size - tileSize) / 2);
    }
    var line = Math.max(1.5, Math.round(size / 14 * 2) / 2);
    if (variant !== "full" && variant !== "struck") tile.style.borderWidth = px(line);
    if (variant === "full" || variant === "struck") {
      var u = tileSize / 12;
      var holder = el("span", "f-fig");
      FIGURES[figureOf(cue)].forEach(function (r) {
        var ring = r[4] === "ring";
        var b = el("span", ring ? "f-fig-ring" : "f-fig-r");
        b.style.left = px(r[0] * u); b.style.top = px(r[1] * u);
        b.style.width = px(r[2] * u); b.style.height = px(r[3] * u);
        if (ring) b.style.borderWidth = px(Math.max(1.25, 1.6 * u));
        if (typeof r[4] === "number") b.style.transform = "rotate(" + r[4] + "deg)";
        holder.appendChild(b);
      });
      tile.appendChild(holder);
    }
    if (variant === "sent") tile.appendChild(el("span", "f-half"));
    if (variant === "refused") tile.appendChild(el("span", "f-cross"));
    box.appendChild(tile);
    if (variant === "struck") {
      var bar = el("span", "f-strike");
      bar.style.height = px(Math.max(2, Math.round(size / 10)));
      box.appendChild(bar);
    }
    box.setAttribute("aria-hidden", "true");
    return box;
  }

  /* A family's outline alone, filled in grey: the census and the guide's heads. */
  function familyGlyph(key, size, cls) {
    var probe = { mammals: "Otter", birds: "Heron", scaled: "Gecko", sea: "Seal", insects: "Bee" }[key];
    var m = mark(0, { animal: probe }, size, "full");
    m.classList.add("f-glyph");
    if (cls) m.classList.add(cls);
    var fig = m.querySelector(".f-fig");
    if (fig) fig.parentNode.removeChild(fig);
    return m;
  }

  /*
   * Something a person presses. kind "block" is ink-filled; "frame" is a pale
   * fill with an edge; "own" is filled with the reader's own hue; "off" is a
   * dashed outline. Every one has a clipped top-right corner, and only
   * pressable things do.
   */
  function press(label, kind, opts) {
    opts = opts || {};
    var b = el("span", "f-press f-press-" + kind + (opts.cls ? " " + opts.cls : ""));
    b.setAttribute("role", "button");
    b.setAttribute("aria-label", label || "");
    if (kind === "off") b.setAttribute("aria-disabled", "true");
    if (opts.hue !== undefined) b.classList.add("f-hue-" + opts.hue);
    if (opts.content) add(b, opts.content);
    else add(b, el("span", "f-press-label", label));
    add(b, el("span", "f-clip"));
    return b;
  }

  /* Three squares: the changes of name left in this room, filled while left. */
  function pips(left) {
    var row = el("span", "f-pips");
    for (var i = 0; i < 3; i++) row.appendChild(el("span", "f-pip" + (i < left ? " f-pip-on" : "")));
    return row;
  }

  /* An arrow built from a bar and a turned square's two borders. */
  function arrow() {
    var a = el("span", "f-arrow");
    add(a, el("span", "f-arrow-bar"), el("span", "f-arrow-head"));
    return a;
  }

  function secondsOf(t) {
    if (!t) return null;
    var p = t.split(":");
    return (+p[0]) * 3600 + (+p[1]) * 60 + (+p[2] || 0);
  }

  function readerLabel(model) {
    var r = (model.room.members || []).filter(function (m) { return m.isReader; })[0];
    return r ? r.label : model.room.readerNickname;
  }

  /* A dealt name as a field guide sets it: the adjective light, the animal bold. */
  function nameEl(parts, nickname, suffix, cls) {
    var n = el("span", "f-name" + (cls ? " " + cls : ""));
    var whole = parts && parts.animal && nickname === parts.adjective + " " + parts.animal + (parts.number ? " " + parts.number : "");
    if (whole) add(n, el("span", "f-name-adj", parts.adjective + " "), el("span", "f-name-animal", parts.animal + (parts.number ? " " + parts.number : "")));
    else add(n, el("span", "f-name-animal", nickname));
    if (suffix) add(n, el("span", "f-name-suffix", suffix));
    return n;
  }

  /* A model sentence that holds a name, with the name set as a name. */
  function sentenceWithName(sentence, nickname, parts, cls) {
    var s = el("span", "f-said" + (cls ? " " + cls : ""));
    var i = sentence.indexOf(nickname);
    if (i < 0) { s.textContent = sentence; return s; }
    add(s, document.createTextNode(sentence.slice(0, i)), nameEl(parts, nickname, null, "f-said-name"), document.createTextNode(sentence.slice(i + nickname.length)));
    return s;
  }

  // ---- the top bar -----------------------------------------------------------

  /* The room's age: a tick for every doubling from a minute, the ticks for a
   * day, two days, four... in ink and tall; then the age in words, set larger
   * as the room grows old. It never fills: a month-old room has 16 ticks. */
  function ageEl(room) {
    var age = el("span", "f-age");
    var mins = room.ageMs / 60000;
    var ticks = el("span", "f-ticks");
    var n = mins >= 1 ? Math.floor(Math.log(mins) / Math.LN2) + 1 : 0;
    for (var i = 0; i < n && i < 22; i++) {
      var t = el("span", "f-tick" + (i >= 11 ? " f-tick-day" : i >= 6 ? " f-tick-hour" : ""));
      t.style.height = px(4 + Math.min(i, 14) * 0.75);
      ticks.appendChild(t);
    }
    var words = el("span", "f-age-text", room.ageText + " old");
    age.classList.add(room.ageMs >= 86400000 ? "f-age-day" : room.ageMs >= 3600000 ? "f-age-hour" : "f-age-young");
    add(age, ticks, words);
    return age;
  }

  /* The room's census by family: what kinds of animal are here, at a glance. */
  function census(room) {
    var counts = {};
    room.members.forEach(function (m) { var f = familyOf(m.nameParts.animal); counts[f] = (counts[f] || 0) + 1; });
    var row = el("span", "f-census");
    FAMILIES.forEach(function (f) {
      if (!counts[f.key]) return;
      add(row, add(el("span", "f-census-item"), familyGlyph(f.key, 13), el("span", "f-census-count", String(counts[f.key]))));
    });
    row.setAttribute("aria-label", FAMILIES.filter(function (f) { return counts[f.key]; }).map(function (f) { return counts[f.key] + " " + f.word; }).join(", "));
    return row;
  }

  function topBar(model, env) {
    var room = model.room;
    var bar = el("div", "f-top");

    var facts = el("div", "f-facts");
    add(facts, el("span", "f-fact f-fact-here", model.sayNew.roomHere));
    if (model.sayNew.roomAway) add(facts, el("span", "f-fact", model.sayNew.roomAway));
    if (model.sayNew.roomReach) add(facts, el("span", "f-fact f-fact-reach", model.sayNew.roomReach));
    bar.appendChild(facts);

    var row = el("div", "f-namerow");
    // The person's own dealt name, said as theirs, pressable: it opens their name.
    var longName = room.readerNickname.length > 24;
    var nameBody = el("span", "f-tag-body");
    var nameCol = el("span", "f-tag-col");
    var said = model.sayNew.youAre;
    var i = said.indexOf(room.readerNickname);
    var pre = i >= 0 ? said.slice(0, i) : "";
    var post = i >= 0 ? said.slice(i + room.readerNickname.length) : "";
    nameCol.appendChild(add(el("span", "f-tag-top"), el("span", "f-tag-pre", model.sayNew.nameAsking || pre.trim()), pips(model.another ? model.another.changesLeft : 0)));
    var line = el("span", "f-tag-line");
    add(line, nameEl(room.readerNameParts, room.readerNickname, null, "f-tag-name" + (longName ? " f-tag-name-long" : "")), el("span", "f-tag-post", post));
    nameCol.appendChild(line);
    add(nameBody, mark(room.readerCue, room.readerNameParts, 30, "full"), nameCol);
    var tag = press(said, "frame", { cls: "f-tag f-own", content: nameBody });
    row.appendChild(tag);

    // The one control for who is here: a few marks and the count.
    var few = longName || env.width < 380 ? 0 : room.memberCount >= 100 ? 2 : 3;
    var others = room.members.filter(function (m) { return !m.isReader && !m.isAway; }).slice(0, few);
    var mc = el("span", "f-who-body");
    if (others.length) {
      var marks = el("span", "f-who-marks");
      others.forEach(function (m) { marks.appendChild(mark(m.cue, m.nameParts, 18, "full")); });
      mc.appendChild(marks);
    }
    mc.appendChild(el("span", "f-who-count", String(room.memberCount)));
    row.appendChild(press(model.sayNew.membersTitle, "frame", { cls: "f-who", content: mc }));
    bar.appendChild(row);

    var label = el("div", "f-label");
    add(label, census(room), ageEl(room));
    bar.appendChild(label);
    return bar;
  }

  function emptyTopBar(model) {
    var bar = el("div", "f-top f-top-empty");
    add(bar, add(el("div", "f-facts"), el("span", "f-fact", model.say.connection)));
    return bar;
  }

  // ---- the transcript --------------------------------------------------------

  var GAP_S = 300;

  function ownVariant(msg) {
    var k = msg.kind;
    if (k === "delivered") return "full";
    if (k === "pending") return "pending";
    if (k === "sent") return "sent";
    if (k === "refused") return "refused";
    return "lost";
  }

  function statusLine(model, msg) {
    if (!msg.isOwn || !msg.status) return null;
    var line = el("div", "f-status f-status-" + msg.kind);
    add(line, el("span", "f-status-text", msg.status.text));
    if (msg.status.mayRetry && model.sayNew.retry) add(line, press(model.sayNew.retry, "frame", { cls: "f-retry" }));
    return line;
  }

  function senderOf(model, msg) {
    if (msg.isOwn) {
      var lab = readerLabel(model);
      return { key: "own", cue: model.room.readerCue, parts: model.room.readerNameParts, name: model.room.readerNickname, suffix: lab.slice(model.room.readerNickname.length) };
    }
    return { key: msg.memberKey, cue: msg.senderCue, parts: msg.senderNameParts, name: msg.senderNickname };
  }

  function transcriptNormal(model, msgs) {
    var list = el("div", "f-lines");
    var lastKey = null, lastT = null, run = null;
    msgs.forEach(function (msg) {
      var s = senderOf(model, msg);
      var t = secondsOf(msg.time);
      var gap = lastT === null || (t !== null && t - lastT >= GAP_S);
      var first = s.key !== lastKey || (gap && t !== null);
      if (first) {
        run = el("div", "f-run" + (msg.isOwn ? " f-run-own" : ""));
        var head = el("div", "f-run-head");
        var gut = el("span", "f-gutter");
        gut.appendChild(mark(s.cue, s.parts, 24, msg.isOwn ? ownVariant(msg) : "full"));
        add(head, gut, nameEl(s.parts, s.name, s.suffix, "f-run-name"));
        if (msg.time && gap) add(head, el("span", "f-run-time", msg.time));
        run.appendChild(head);
        list.appendChild(run);
      }
      add(run, line(model, msg, first));
      lastKey = s.key;
      if (t !== null) lastT = t;
    });
    return list;
  }

  function line(model, msg, isFirst) {
    var row = el("div", "f-line" + (msg.isOwn ? " f-line-own" : ""));
    var gut = el("span", "f-gutter");
    // The reader's own lines carry their mark on every line, filling in as the
    // message goes: the mark is the line's state.
    if (!isFirst && msg.isOwn) gut.appendChild(mark(model.room.readerCue, model.room.readerNameParts, 14, ownVariant(msg)));
    var body = el("div", "f-line-body");
    var text = el("div", "f-text", msg.text);
    if (msg.kind === "refused") text.classList.add("f-text-clamp");
    add(body, text, statusLine(model, msg));
    add(row, gut, body);
    return row;
  }

  function transcriptDense(model, msgs) {
    var list = el("div", "f-lines f-lines-dense");
    var lastKey = null;
    msgs.forEach(function (msg) {
      var s = senderOf(model, msg);
      var row = el("div", "f-dline" + (msg.isOwn ? " f-line-own" : ""));
      var gut = el("span", "f-dgutter");
      var v = msg.isOwn ? ownVariant(msg) : "full";
      if (s.key !== lastKey || msg.isOwn) gut.appendChild(mark(s.cue, s.parts, 16, v));
      var p = el("div", "f-dtext");
      if (s.key !== lastKey) add(p, nameEl(s.parts, s.name, s.suffix, "f-dname"));
      p.appendChild(document.createTextNode(msg.text));
      add(row, gut, add(el("div", "f-line-body"), p, statusLine(model, msg)));
      list.appendChild(row);
      lastKey = s.key;
    });
    return list;
  }

  /* The moment two rooms joined, as a line in the conversation: a rule with
   * the newcomers' marks set into it. */
  function mergeLine(model) {
    var ch = model.change;
    var row = el("div", "f-joinline");
    var marks = el("span", "f-joinline-marks");
    ch.arrived.forEach(function (a) { marks.appendChild(mark(a.cue, partsOf(model.room, a.memberKey), 16, "full")); });
    add(row, el("span", "f-joinline-rule"), marks, el("span", "f-joinline-rule"));
    return row;
  }

  // ---- notices ---------------------------------------------------------------

  function nameChip(cue, parts, name, variant, cls) {
    var c = el("span", "f-chipname" + (cls ? " " + cls : ""));
    add(c, mark(cue, parts, 18, variant), nameEl(parts, name, null, "f-chipname-text"));
    return c;
  }

  function closeBtn(model) { return press(model.sayNew.close, "frame", { cls: "f-close" }); }

  function partsOf(room, key) {
    var m = room.members.filter(function (x) { return x.memberKey === key; })[0];
    return m ? m.nameParts : null;
  }
  function splitName(n) {
    var w = n.split(" ");
    return { adjective: w[0], animal: w[1] || "", number: w[2] || null };
  }

  /* The one card for a change, at the foot of the conversation, above the
   * composer. Comings and goings are one quiet line; a move, a merge and the
   * reader's own name get two. */
  function changeCard(model) {
    var s = model.sayNew, room = model.room, ch = model.change;
    var body = el("div", "f-card-body"), compact = false;
    function text(t, cls) { body.appendChild(el("div", "f-card-text" + (cls ? " " + cls : ""), t)); }
    if (model.another && model.another.result && model.another.result.text) {
      compact = true;
      add(body, add(el("div", "f-card-row"), pips(model.another.changesLeft), el("span", "f-card-text", model.another.result.text)));
    } else if (s.moved) {
      text(s.moved);
      var p = model.previous;
      var row = el("div", "f-card-row f-card-wrap");
      add(row, nameChip(p.readerCue, p.readerNameParts, p.readerNickname, "struck", "f-was"), arrow(),
        mark(room.readerCue, room.readerNameParts, 18, "full"),
        sentenceWithName(s.newName, room.readerNickname, room.readerNameParts, "f-card-said"));
      body.appendChild(row);
    } else if (s.joined) {
      text(s.joined);
      add(body, add(el("div", "f-card-row"), mark(room.readerCue, room.readerNameParts, 18, "full"), sentenceWithName(s.youAre, room.readerNickname, room.readerNameParts, "f-card-said")));
    } else if (s.merged) {
      compact = true;
      text(s.merged);
    } else if (s.nameChanged) {
      compact = true;
      add(body, add(el("div", "f-card-row"), mark(room.readerCue, room.readerNameParts, 18, "full"), sentenceWithName(s.nameChanged, room.readerNickname, room.readerNameParts, "f-card-said"), pips(model.another.changesLeft)));
    } else if (s.arrived || s.left) {
      compact = true;
      if (s.arrived) add(body, add(el("div", "f-card-row f-card-line"), add(el("span", "f-card-marks"), ch.arrived.map(function (a) { return mark(a.cue, partsOf(room, a.memberKey), 14, "full"); })), el("span", "f-card-text", s.arrived)));
      if (s.left) add(body, add(el("div", "f-card-row f-card-line"), add(el("span", "f-card-marks"), ch.left.map(function (a) { return mark(a.cue, splitName(a.nickname), 14, "struck"); })), el("span", "f-card-text", s.left)));
    } else return null;

    var card = el("div", "f-card" + (compact ? " f-card-compact" : ""));
    add(card, body, closeBtn(model));
    return card;
  }

  /* Where the person stands, as a strip flush under the top bar, over the
   * conversation: the connection, an unanswered report, or being alone. */
  function standingStrip(model) {
    var c = model.connection, texts = [], action = null;
    if (c.state === "reconnecting") texts.push(model.say.connection);
    else if (c.state === "offline") { texts.push(model.say.connection); if (model.say.report) texts.push(model.say.report); }
    else if (c.state === "replaced" || c.state === "stopped") { texts.push(model.say.connection); if (model.sayNew.useHere) action = press(model.sayNew.useHere, "block", { cls: "f-usehere" }); }
    else if (model.report && model.report.kind === "notDelivered" && model.say.report) texts.push(model.say.report);
    if (model.sayNew.roomAlone) texts.push(model.sayNew.roomAlone);
    if (!texts.length) return null;
    var strip = el("div", "f-standing f-standing-" + c.state);
    var body = el("div", "f-standing-body");
    texts.forEach(function (t) { body.appendChild(el("div", "f-standing-text", t)); });
    add(strip, body, action);
    return strip;
  }

  // ---- the composer ------------------------------------------------------------

  function composer(model) {
    var c = model.composer;
    var bar = el("div", "f-composer");
    var field = el("div", "f-field");
    var off = !c.maySend;
    // Send is off while the connection is down, whatever was typed.
    var down = model.connection.state === "offline" || model.connection.state === "reconnecting";
    if (off) {
      field.classList.add("f-field-off");
      field.appendChild(el("span", "f-field-off-text", model.sayNew.composerStopped || model.sayNew.composerNoRoom || model.say.composerLabel));
    } else if (c.draft) {
      field.appendChild(el("span", "f-field-draft", c.draft));
      field.appendChild(el("span", "f-caret"));
    } else {
      field.appendChild(el("span", "f-field-hint", model.say.composerLabel));
    }
    var kind = off || down ? "off" : c.canPressSend ? "own" : "frame";
    var send = press(model.say.send, kind, { cls: "f-send", hue: model.room && kind === "own" ? hueOf(model.room.readerCue) : undefined });
    add(bar, field, send);
    return bar;
  }

  // ---- what opens over the page ------------------------------------------------

  function sheet(model, title, content, cls) {
    var layer = el("div", "f-layer");
    var s = el("div", "f-sheet " + (cls || ""));
    var head = el("div", "f-sheet-head");
    add(head, title, closeBtn(model));
    add(s, head, content);
    add(layer, el("div", "f-scrim"), s);
    return layer;
  }

  /* The person's own name at full size: the one home of a mark at full size. */
  function nameSheet(model) {
    var room = model.room, p = room.readerNameParts;
    var c = el("div", "f-namesheet");
    var plate = el("div", "f-plate");
    var words = el("div", "f-plate-words");
    var big = (p.adjective.length > 16 || p.animal.length > 16) ? " f-plate-long" : "";
    add(words,
      el("div", "f-plate-adj" + big, p.adjective),
      el("div", "f-plate-animal" + big, p.animal + (p.number ? " " + p.number : "")),
      el("div", "f-plate-family", familyWord(familyOf(p.animal))));
    add(plate, mark(room.readerCue, p, 112, "full"), words);
    c.appendChild(plate);
    c.appendChild(el("div", "f-sheet-note", model.sayNew.nameNote));
    var act = el("div", "f-another");
    add(act, pips(model.another.changesLeft));
    act.appendChild(press(model.say.another, model.another.mayPress ? "block" : "off", { cls: "f-another-btn" }));
    c.appendChild(act);
    var title = sentenceWithName(model.sayNew.youAre, room.readerNickname, p, "f-sheet-title");
    return sheet(model, title, c, "f-sheet-name");
  }

  /* The field guide: the reader first, then members under their animal,
   * animals under their family. */
  function membersSheet(model) {
    var room = model.room;
    var c = el("div", "f-guide");
    add(c, add(el("div", "f-guide-facts"),
      el("span", "f-fact f-fact-here", model.sayNew.roomHere),
      model.sayNew.roomAway ? el("span", "f-fact", model.sayNew.roomAway) : null,
      census(room)));
    var me = room.members.filter(function (m) { return m.isReader; })[0];
    if (me) {
      var mine = el("div", "f-guide-you");
      add(mine, mark(me.cue, me.nameParts, 24, "full"), nameEl(me.nameParts, me.nickname, me.label.slice(me.nickname.length), "f-guide-you-name"));
      c.appendChild(mine);
    }
    var byFam = {};
    room.members.forEach(function (m) {
      var f = familyOf(m.nameParts.animal);
      var fam = byFam[f] = byFam[f] || {};
      (fam[m.nameParts.animal] = fam[m.nameParts.animal] || []).push(m);
    });
    FAMILIES.forEach(function (f) {
      var fam = byFam[f.key];
      if (!fam) return;
      var animals = Object.keys(fam).sort();
      var count = animals.reduce(function (n, a) { return n + fam[a].length; }, 0);
      var sec = el("div", "f-family");
      var head = el("div", "f-family-head");
      add(head, familyGlyph(f.key, 14), el("span", "f-family-word", f.word), el("span", "f-family-count", String(count)));
      sec.appendChild(head);
      animals.forEach(function (a) {
        var ms = fam[a];
        var row = el("div", "f-species");
        var name = el("div", "f-species-name");
        add(name, el("span", "f-species-animal", a));
        if (ms.length > 1) add(name, el("span", "f-species-count", String(ms.length)));
        var entries = el("div", "f-species-entries");
        ms.forEach(function (m) {
          var e = el("span", "f-entry" + (m.isAway ? " f-entry-away" : "") + (m.isReader ? " f-entry-you" : ""));
          var suffix = m.label.slice(m.nickname.length);
          var word = m.nameParts.number ? m.nickname : m.nameParts.adjective;
          add(e, mark(m.cue, m.nameParts, 18, "full"), el("span", "f-entry-word", word + suffix));
          entries.appendChild(e);
        });
        add(row, name, entries);
        sec.appendChild(row);
      });
      c.appendChild(sec);
    });
    return sheet(model, el("div", "f-sheet-title", model.sayNew.membersTitle), c, "f-sheet-guide");
  }

  // ---- with no room --------------------------------------------------------------

  /* A frame of four corners: where a position is being found. variant
   * "looking" (dashed corners, nothing inside), "found" (solid corners, a
   * point inside), "lost" (dashed corners, a dashed point), "refused" (solid
   * corners crossed through). */
  function finder(variant) {
    var f = el("span", "f-finder f-finder-" + variant);
    ["tl", "tr", "bl", "br"].forEach(function (k) { f.appendChild(el("span", "f-corner f-corner-" + k)); });
    if (variant === "found") f.appendChild(el("span", "f-point"));
    if (variant === "lost") f.appendChild(el("span", "f-point f-point-lost"));
    if (variant === "refused") f.appendChild(add(el("span", "f-point f-point-refused"), el("span", "f-point-band")));
    return f;
  }

  function noRoomBody(model) {
    var s = model.sayNew, say = model.say, r = model.report ? model.report.kind : null;
    var connected = model.connection.state === "connected";
    var body = el("div", "f-none");
    var pic = null, head = null, texts = [], action = null, extra = null;
    if (model.ui.step === "beforeLocation") {
      pic = el("div", "f-families");
      FAMILIES.forEach(function (f) { pic.appendChild(familyGlyph(f.key, 40)); });
      head = s.introWhat; texts.push(s.introLocation);
      action = press(s.introContinue, "block", { cls: "f-wide" });
    } else if (r === "permissionRefused") {
      pic = finder("refused"); head = say.report;
      action = press(s.openSettings, "block", { cls: "f-wide" });
    } else if (r === "unavailable") {
      pic = finder("lost"); head = say.report;
    } else if (r === "starting") {
      if (connected) { pic = finder("found"); head = say.noRoomState; texts.push(say.report); }
      else { pic = finder("looking"); head = say.report; if (say.noRoomState) texts.push(say.noRoomState); }
    } else if (say.noRoom) {
      if (model.previous) {
        var p = model.previous;
        pic = add(el("div", "f-gone"), mark(p.readerCue, p.readerNameParts, 56, "struck"), nameEl(p.readerNameParts, p.readerNickname, null, "f-gone-name"));
        head = s.roomEnded; texts.push(say.noRoom);
      } else {
        head = say.noRoom;
      }
      if (model.nearest) extra = nearestBlock(model);
    } else if (say.noRoomState) {
      head = say.noRoomState;
    }
    if (pic) body.appendChild(add(el("div", "f-none-pic"), pic));
    if (head) body.appendChild(el("div", "f-none-head", head));
    texts.forEach(function (t) { body.appendChild(el("div", "f-none-text", t)); });
    if (extra) body.appendChild(extra);
    if (action) body.appendChild(add(el("div", "f-none-action"), action));
    return body;
  }

  /* The nearest room: its rough distance, large, and the model's sentence. */
  function nearestBlock(model) {
    var b = el("div", "f-sighting");
    add(b, el("div", "f-sighting-dist", model.nearest.distanceText), el("div", "f-sighting-text", model.sayNew.nearestGroup));
    return b;
  }

  // ---- the page ------------------------------------------------------------------

  function render(model, env) {
    var root = el("div", "f-root" + (env.appearance === "dark" ? " f-dark" : ""));
    // With the keyboard open the top bar folds to its name row.
    if (env.keyboardHeight > 0) root.classList.add("f-kb");
    root.style.height = px(env.height);
    root.style.paddingTop = px(env.insets.top);
    root.style.paddingBottom = px(env.insets.bottom);

    if (!model.room) {
      if (model.ui.step) root.classList.add("f-step");
      add(root, emptyTopBar(model));
      var area = el("div", "f-convo");
      area.appendChild(noRoomBody(model));
      root.appendChild(area);
      if (!model.ui.step) root.appendChild(composer(model));
      return root;
    }

    root.style.setProperty("--own-hue", "var(--h" + hueOf(model.room.readerCue) + ")");
    root.appendChild(topBar(model, env));
    var convo = el("div", "f-convo");
    var msgs = model.messages;
    if (model.ui.readingOlder) {
      var cut = -1;
      msgs.forEach(function (m, i) { if (m.key === model.ui.readingOlder.lastSeenKey) cut = i; });
      if (cut >= 0) msgs = msgs.slice(0, cut + 1);
    }
    var dense = model.room.memberCount >= 40;
    var scrollBox = el("div", "f-scrollbox");
    var scroll = el("div", "f-scroll");
    if (!msgs.length) {
      if (model.say.noMessages) scroll.appendChild(el("div", "f-empty", model.say.noMessages));
    } else {
      scroll.appendChild(dense ? transcriptDense(model, msgs) : transcriptNormal(model, msgs));
    }
    if (model.sayNew.merged) scroll.appendChild(mergeLine(model));
    scrollBox.appendChild(scroll);
    var st = standingStrip(model);
    if (st) scrollBox.appendChild(add(el("div", "f-standing-slot"), st));
    if (model.ui.readingOlder && model.sayNew.newBelow) {
      scrollBox.appendChild(add(el("div", "f-below-slot"), press(model.sayNew.newBelow, "block", { cls: "f-below" })));
    }
    convo.appendChild(scrollBox);
    var card = changeCard(model);
    if (card) convo.appendChild(add(el("div", "f-card-slot"), card));
    if (!msgs.length) convo.classList.add("f-convo-empty");
    root.appendChild(convo);
    root.appendChild(composer(model));
    if (model.ui.open === "members") root.appendChild(membersSheet(model));
    if (model.ui.open === "name") root.appendChild(nameSheet(model));
    return root;
  }

  window.DIRECTIONS.f = { name: "Field guide", render: render };
})();
