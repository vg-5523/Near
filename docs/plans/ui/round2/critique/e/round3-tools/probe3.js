/*
 * The round-3 critic's probes for direction e. Loaded by a script tag into
 * one.html in the critic's own browser tab, after the round-2 critic's
 * tools/probe.js (window.PROBE: draws the direction again from a copy of a
 * scene's model with one fact changed) and after round3-tools/measure3.js
 * (window.R3: reads a drawn frame). Nothing is written to disk and no file is
 * changed; the frames exist only in this tab.
 */
(function () {
  "use strict";
  var P = window.PROBE, R = window.R3;
  var Q = (window.P3 = {});
  function r1(v) { return Math.round(v * 10) / 10; }

  function ageWords(min) {
    if (min < 60) return min + " minutes";
    if (min < 1440) return Math.floor(min / 60) + " hours" + (min % 60 ? " " + (min % 60) + " minutes" : "");
    if (min < 10080) return Math.floor(min / 1440) + " days" + (Math.floor((min % 1440) / 60) ? " " + Math.floor((min % 1440) / 60) + " hours" : "");
    return Math.floor(min / 10080) + " weeks" + (Math.floor((min % 10080) / 1440) ? " " + Math.floor((min % 10080) / 1440) + " days" : "");
  }
  Q.ageWords = ageWords;

  /** The gauge at each age in minutes: its pieces, its box, its area, and what it meets. */
  Q.ages = function (minutes, appearance) {
    P.reset(1);
    return minutes.map(function (min) {
      var f = P.frame({ scene: "busy-twelve", appearance: appearance || "light", label: ageWords(min), change: function (m) { m.room.ageMs = min * 60000; m.room.ageText = ageWords(min); } });
      var h = R.head(f);
      var g = h.gauge;
      return ageWords(min) + " | " + (g.unit || "-") + "x" + (g.count || 0) + " | pieces " + g.pieces + " | box " + (g.bounds ? g.bounds.w + "x" + g.bounds.h + " x" + g.bounds.x + ".." + g.bounds.r + " y" + g.bounds.y + ".." + g.bounds.b : "-") + " | area " + g.area + " | over name ctl " + g.overNameCtl.length + " | bar bottom " + h.bar.b + " | name line: " + r1(h.roomName.box.r) + " age to " + h.age.box.r + (h.roomline.clipped ? " ROOMLINE CLIPPED" : "");
    });
  };

  /** A conversation of n messages made by repeating a scene's own messages. */
  function longer(m, n) {
    var src = m.messages.filter(function (x) { return !x.status; });
    var out = [];
    for (var i = 0; i < n; i++) {
      var c = JSON.parse(JSON.stringify(src[i % src.length]));
      c.key = "probe-" + i;
      c.time = null; c.timeShort = null;
      out.push(c);
    }
    m.messages = out;
  }
  Q.longer = longer;

  /** The two piles for conversations of n messages, the reader at the newest. */
  Q.piles = function (counts, scene) {
    P.reset(1);
    var last = null;
    return counts.map(function (n) {
      var f = P.frame({ scene: scene || "two-hundred", label: n + " messages", change: function (m) { longer(m, n); } });
      var h = R.head(f);
      var ph = h.pile_head;
      var cols = Array.prototype.map.call(f.querySelectorAll(".e-pile-head .e-brick"), function (b) { return b.className.replace("e-brick ", ""); });
      var changed = null;
      if (last && last.n === n - 1 && last.cols.length === cols.length) { changed = 0; for (var i = 0; i < cols.length; i++) if (cols[i] !== last.cols[i]) changed += 1; }
      last = { n: n, cols: cols };
      return n + " msgs | head " + (ph ? ph.bricks + " bricks + " + ph.courses + " courses, " + ph.box.h + " high (y " + ph.box.y + ".." + ph.box.b + ")" : "none") + (changed !== null ? " | bricks that changed colour from " + (n - 1) + ": " + changed + " of " + cols.length : "") + " | over: " + (ph ? ph.liesOver.length : 0) + " | whole msgs " + h.msgs.whole + " firstTop " + h.msgs.firstWholeTop;
    });
  };

  /** A conversation of n messages read at different places: the bottom of the view at message k. */
  Q.scrolled = function (n, places, scene) {
    P.reset(1);
    return places.map(function (k) {
      var f = P.frame({ scene: scene || "two-hundred", label: n + " messages, view ends at " + k, change: function (m) {
        longer(m, n);
        if (k < n) m.ui.readingOlder = { newBelow: 0, lastSeenKey: "probe-" + (n - 1), firstKeyInView: "probe-" + Math.max(0, k - 20), lastKeyInView: "probe-" + (k - 1) };
      } });
      var h = R.head(f);
      var a = h.pile_head, b = h.pile_foot;
      return "view ends at message " + k + " of " + n + " | head " + (a ? a.messages + " msgs: " + a.bricks + "b+" + a.courses + "c, " + a.box.h + " high" : "none") + " | foot " + (b ? b.messages + " msgs: " + b.bricks + "b+" + b.courses + "c, " + b.box.h + " high, y " + b.box.y + ".." + b.box.b : "none");
    });
  };

  /** A room's name of another shape or length, in the bar and where else it shows. */
  Q.names = function (names, opts) {
    opts = opts || {};
    P.reset(1);
    return names.map(function (name) {
      var f = P.frame({ scene: opts.scene || "two-hundred", width: opts.width, label: name, change: function (m) { m.room.name = name; if (opts.age) { m.room.ageMs = opts.age * 60000; m.room.ageText = ageWords(opts.age); } if (opts.prev && m.previous) m.previous.name = opts.prev; } });
      if (opts.textScale) Q.scaleText(f, opts.textScale);
      var h = R.head(f);
      var out = "\"" + name + "\" | natural " + h.roomName.natural + ", drawn " + h.roomName.box.w + (h.roomName.clipped ? " CUT" : " whole") + " | age \"" + h.age.text + "\" ends at x " + h.age.box.r + " of " + h.roomline.box.r + (h.roomline.clipped ? " LINE CUT" : "") + " | reach " + (h.facts ? (h.facts.clipped ? "CUT" : "whole") : "none");
      var sw = f.querySelectorAll(".e-main > .e-card .e-swap-room");
      if (sw.length) {
        var o = sw[0].querySelector(".e-struck"), nn = sw[0].querySelector(".e-room-name");
        var card = f.querySelector(".e-main > .e-card");
        out += " | card " + R.box(card, f).h + " high; old name box " + R.box(o, f).w + "x" + R.box(o, f).h + "; new " + R.box(nn, f).w + "x" + R.box(nn, f).h + (nn.scrollWidth > nn.clientWidth + 0.5 ? " NEW NAME CUT" : "");
      }
      return out;
    });
  };

  /** Text at a larger size: every piece of text in a probe frame gets its size and line height multiplied; boxes keep theirs. */
  Q.scaleText = function (frame, k) {
    var list = [];
    Array.prototype.forEach.call(frame.querySelectorAll(".frame-page *"), function (el) {
      var has = Array.prototype.some.call(el.childNodes, function (n) { return n.nodeType === 3 && n.nodeValue.trim(); });
      if (!has) return;
      var cs = getComputedStyle(el);
      list.push([el, parseFloat(cs.fontSize) * k, parseFloat(cs.lineHeight) * k]);
    });
    list.forEach(function (x) { x[0].style.fontSize = x[1] + "px"; if (!isNaN(x[2])) x[0].style.lineHeight = x[2] + "px"; });
    return list.length;
  };

  /** What is cut in a probe frame: text whose box runs past a clipping ancestor, or whose own box hides part of it. */
  Q.cut = function (frame) {
    var out = [];
    var fr = frame.getBoundingClientRect();
    var walker = document.createTreeWalker(frame.querySelector(".frame-page"), NodeFilter.SHOW_TEXT), n;
    while ((n = walker.nextNode())) {
      if (!n.nodeValue.trim()) continue;
      var el = n.parentElement;
      if (el.closest(".e-card-spacer")) continue;
      var inList = !!el.closest(".e-transcript");
      var range = document.createRange(); range.selectNodeContents(n);
      var rects = Array.prototype.filter.call(range.getClientRects(), function (r) { return r.width > 0.5; });
      if (!rects.length) { out.push(el.className.split(" ")[0] + " \"" + n.nodeValue.trim().slice(0, 30) + "\" NOT DRAWN"); continue; }
      var L = 1e9, T = 1e9, Rr = -1e9, B = -1e9;
      rects.forEach(function (r) { L = Math.min(L, r.left); T = Math.min(T, r.top); Rr = Math.max(Rr, r.right); B = Math.max(B, r.bottom); });
      var worst = { amount: 0 };
      for (var a = el; a && a !== frame.parentElement; a = a.parentElement) {
        var cs = getComputedStyle(a);
        if (a === frame || cs.overflowX !== "visible" || cs.overflowY !== "visible") {
          var ar = a.getBoundingClientRect();
          var sides = { left: ar.left - L, right: Rr - ar.right, top: ar.top - T, bottom: B - ar.bottom };
          // The list is cut at its top on purpose (older messages scroll away).
          if (inList && (a.classList.contains("e-main") || a === frame)) { sides.top = 0; }
          Object.keys(sides).forEach(function (s) { if (sides[s] > worst.amount) worst = { amount: sides[s], side: s, by: (a.className || a.tagName).toString().split(" ")[0] }; });
        }
      }
      var own = el.scrollHeight > el.clientHeight + 1 || el.scrollWidth > el.clientWidth + 1;
      if (worst.amount > 1.5 || own) out.push(el.className.split(" ").slice(0, 2).join(".") + " \"" + n.nodeValue.trim().slice(0, 34) + "\"" + (worst.amount > 1.5 ? " cut " + r1(worst.amount) + " at the " + worst.side + " by " + worst.by : "") + (own ? " (its own box hides part: needs " + el.scrollWidth + "x" + el.scrollHeight + ", has " + el.clientWidth + "x" + el.clientHeight + ")" : ""));
    }
    return out;
  };

  /** Boxes whose children no longer fit after a change (a control taller than its row, a row past the bar). */
  Q.sizes = function (frame) {
    function b(sel) { var e = frame.querySelector(sel); return e ? R.box(e, frame) : null; }
    function s(o) { return o ? o.w + "x" + o.h + "@" + o.x + "," + o.y : "-"; }
    return { bar: s(b(".e-bar")), roomline: s(b(".e-roomline")), facts: s(b(".e-bar .e-facts")), nameCtl: s(b(".e-name-ctl")), nameWords: s(b(".e-name-words")), membersCtl: s(b(".e-members-ctl")), counts: s(b(".e-counts")), main: s(b(".e-main")), composer: s(b(".e-composer")), field: s(b(".e-field")), send: s(b(".e-send")), sendLabel: s(b(".e-send-label")), card: s(b(".e-main > .e-card")), close: s(b(".e-main > .e-card .e-close")) };
  };

  Q.loaded = true;
})();
