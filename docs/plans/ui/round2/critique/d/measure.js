/*
 * The critic's measuring script for direction d. Read-only: it reads computed
 * styles and rectangles of the drawn frames and changes nothing.
 * Loaded into sheet.html by a script element; results hang off window.__m.
 */
(function () {
  "use strict";
  var M = {};

  // ------------------------------------------------------------ colour
  function parse(c) {
    var m = /rgba?\(([^)]+)\)/.exec(c);
    if (!m) return null;
    var p = m[1].split(/[ ,/]+/).filter(Boolean).map(Number);
    return { r: p[0], g: p[1], b: p[2], a: p.length > 3 ? p[3] : 1 };
  }
  function over(top, under) {
    var a = top.a;
    return { r: top.r * a + under.r * (1 - a), g: top.g * a + under.g * (1 - a), b: top.b * a + under.b * (1 - a), a: 1 };
  }
  function lum(c) {
    function f(v) { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }
    return 0.2126 * f(c.r) + 0.7152 * f(c.g) + 0.0722 * f(c.b);
  }
  function ratio(a, b) {
    var la = lum(a), lb = lum(b);
    var hi = Math.max(la, lb), lo = Math.min(la, lb);
    return (hi + 0.05) / (lo + 0.05);
  }
  function hex(c) {
    function h(v) { return ("0" + Math.round(v).toString(16)).slice(-2); }
    return "#" + h(c.r) + h(c.g) + h(c.b);
  }
  // The ground actually behind an element: the nearest ancestors' fills, composited.
  function groundOf(el, includeSelf) {
    var stack = [];
    var n = includeSelf ? el : el.parentElement;
    while (n && n.nodeType === 1) {
      var bg = parse(getComputedStyle(n).backgroundColor);
      if (bg && bg.a > 0) { stack.push(bg); if (bg.a >= 1) break; }
      n = n.parentElement;
    }
    var base = { r: 255, g: 255, b: 255, a: 1 };
    for (var i = stack.length - 1; i >= 0; i -= 1) base = over(stack[i], base);
    return base;
  }
  function effOpacity(el) {
    var o = 1; var n = el;
    while (n && n.nodeType === 1) { o *= Number(getComputedStyle(n).opacity); n = n.parentElement; }
    return o;
  }
  M.parse = parse; M.ratio = ratio; M.hex = hex; M.groundOf = groundOf;

  function frames() { return Array.prototype.slice.call(document.querySelectorAll(".frame")); }
  function sceneOf(frame) { return frame.getAttribute("data-scene"); }
  function rel(r, fr) { return { x: +(r.left - fr.left).toFixed(1), y: +(r.top - fr.top).toFixed(1), w: +r.width.toFixed(1), h: +r.height.toFixed(1) }; }
  function cls(el) { return (el.className && el.className.baseVal === undefined ? el.className : "") || el.tagName.toLowerCase(); }
  function path(el) {
    var parts = []; var n = el;
    for (var i = 0; i < 3 && n && !(n.classList && n.classList.contains("d-page")); i += 1) { parts.unshift(cls(n).split(" ")[0]); n = n.parentElement; }
    return parts.join(">");
  }

  // ------------------------------------------------------------ text contrast
  M.textContrast = function () {
    var rows = [];
    frames().forEach(function (frame) {
      var root = frame.querySelector(".dir-d");
      if (!root) return;
      var w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
      var t;
      while ((t = w.nextNode())) {
        var s = t.nodeValue.replace(/\s+/g, " ").trim();
        if (!s) continue;
        var el = t.parentElement;
        var cs = getComputedStyle(el);
        var fg = parse(cs.color);
        var bg = groundOf(el, true);
        var fgc = over({ r: fg.r, g: fg.g, b: fg.b, a: fg.a * effOpacity(el) }, bg);
        var size = parseFloat(cs.fontSize);
        var weight = Number(cs.fontWeight);
        var large = size >= 24 || (size >= 18.66 && weight >= 700);
        rows.push({ scene: sceneOf(frame), el: path(el), text: s.slice(0, 40), fg: hex(fgc), bg: hex(bg), ratio: +ratio(fgc, bg).toFixed(2), size: size, weight: weight, large: large, need: large ? 3 : 4.5, family: cs.fontFamily.split(",")[0] });
      }
    });
    return rows;
  };
  M.summariseText = function () {
    var rows = M.textContrast();
    var uniq = {};
    rows.forEach(function (r) {
      var k = r.el + "|" + r.fg + "|" + r.bg + "|" + r.size + "|" + r.weight;
      if (!uniq[k]) uniq[k] = { el: r.el, fg: r.fg, bg: r.bg, ratio: r.ratio, size: r.size, weight: r.weight, need: r.need, family: r.family, scenes: {}, sample: r.text, n: 0 };
      uniq[k].scenes[r.scene] = 1; uniq[k].n += 1;
    });
    var list = Object.keys(uniq).map(function (k) { var u = uniq[k]; u.scenes = Object.keys(u.scenes).length; return u; });
    list.sort(function (a, b) { return a.ratio - b.ratio; });
    return { count: rows.length, distinct: list.length, fails: list.filter(function (u) { return u.ratio < u.need; }), lowest: list.slice(0, 14), sizes: sizes(rows) };
  };
  function sizes(rows) {
    var by = {};
    rows.forEach(function (r) { var k = r.size + "/" + r.weight + " " + r.family; by[k] = by[k] || { n: 0, els: {} }; by[k].n += 1; by[k].els[r.el] = 1; });
    return Object.keys(by).sort(function (a, b) { return parseFloat(a) - parseFloat(b); }).map(function (k) { return k + " ×" + by[k].n + " : " + Object.keys(by[k].els).slice(0, 6).join(", "); });
  }

  // ------------------------------------------------------------ marks: fills and edges
  M.marks = function () {
    var uniq = {};
    frames().forEach(function (frame) {
      var root = frame.querySelector(".dir-d");
      if (!root) return;
      Array.prototype.forEach.call(root.querySelectorAll("*"), function (el) {
        var cs = getComputedStyle(el);
        var r = el.getBoundingClientRect();
        if (cs.display === "none") return;
        var behind = groundOf(el, false);
        var op = effOpacity(el);
        var bg = parse(cs.backgroundColor);
        var c = cls(el);
        function note(kind, colour, against) {
          var k = c + "|" + kind + "|" + hex(colour) + "|" + hex(against);
          if (!uniq[k]) uniq[k] = { cls: c, parent: cls(el.parentElement).split(" ")[0], kind: kind, colour: hex(colour), against: hex(against), ratio: +ratio(colour, against).toFixed(2), scenes: {}, n: 0, w: +r.width.toFixed(1), h: +r.height.toFixed(1) };
          uniq[k].scenes[sceneOf(frame)] = 1; uniq[k].n += 1;
        }
        if (bg && bg.a > 0 && r.width > 0 && r.height > 0) {
          var fill = over({ r: bg.r, g: bg.g, b: bg.b, a: bg.a * op }, behind);
          note("fill", fill, behind);
        }
        ["Top", "Right", "Bottom", "Left"].forEach(function (side) {
          var wdt = parseFloat(cs["border" + side + "Width"]);
          if (!(wdt > 0)) return;
          var bc = parse(cs["border" + side + "Color"]);
          if (!bc || bc.a === 0) return;
          var inner = bg && bg.a > 0 ? over(bg, behind) : behind;
          var edge = over({ r: bc.r, g: bc.g, b: bc.b, a: bc.a * op }, behind);
          note("edge-" + side.toLowerCase() + "(" + cs["border" + side + "Style"] + " " + wdt + ")", edge, behind);
          if (hex(inner) !== hex(behind)) note("edge-" + side.toLowerCase() + "-vs-own-fill", edge, inner);
        });
      });
    });
    var list = Object.keys(uniq).map(function (k) { var u = uniq[k]; u.scenes = Object.keys(u.scenes).slice(0, 3).join(",") + (Object.keys(u.scenes).length > 3 ? ",+" + (Object.keys(u.scenes).length - 3) : ""); return u; });
    list.sort(function (a, b) { return a.ratio - b.ratio; });
    return list;
  };

  // ------------------------------------------------------------ every colour in use
  M.colours = function () {
    var seen = {};
    function add(v, where) {
      var c = parse(v);
      if (!c || c.a === 0) return;
      var k = c.r + "," + c.g + "," + c.b + "," + c.a;
      seen[k] = seen[k] || { rgb: k, grey: c.r === c.g && c.g === c.b, uses: {} };
      seen[k].uses[where] = 1;
    }
    frames().forEach(function (frame) {
      var root = frame.querySelector(".dir-d");
      if (!root) return;
      Array.prototype.forEach.call(root.querySelectorAll("*"), function (el) {
        var cs = getComputedStyle(el);
        add(cs.color, "text");
        add(cs.backgroundColor, "fill");
        ["Top", "Right", "Bottom", "Left"].forEach(function (s) { if (parseFloat(cs["border" + s + "Width"]) > 0) add(cs["border" + s + "Color"], "edge"); });
        add(cs.textDecorationColor, "decoration");
        add(cs.outlineColor, "outline");
        if (cs.boxShadow && cs.boxShadow !== "none") { seen["shadow:" + cs.boxShadow] = { rgb: cs.boxShadow, grey: true, uses: { shadow: cls(el) } }; }
      });
    });
    return Object.keys(seen).map(function (k) { var s = seen[k]; s.uses = Object.keys(s.uses).join(","); return s; });
  };

  // ------------------------------------------------------------ touch targets
  M.targets = function () {
    var out = [];
    frames().forEach(function (frame) {
      var root = frame.querySelector(".dir-d");
      if (!root) return;
      var fr = frame.getBoundingClientRect();
      var els = Array.prototype.slice.call(root.querySelectorAll("button, .d-field"));
      var rects = els.map(function (el) {
        var r = el.getBoundingClientRect();
        return { el: el, name: cls(el), text: (el.textContent || "").trim().slice(0, 30), r: r, disabled: !!el.disabled };
      });
      rects.forEach(function (a, i) {
        var small = a.r.width < 47.99 || a.r.height < 47.99;
        var nearest = null;
        rects.forEach(function (b, j) {
          if (i === j) return;
          var dx = Math.max(0, Math.max(a.r.left, b.r.left) - Math.min(a.r.right, b.r.right));
          var dy = Math.max(0, Math.max(a.r.top, b.r.top) - Math.min(a.r.bottom, b.r.bottom));
          var d = Math.sqrt(dx * dx + dy * dy);
          if (nearest === null || d < nearest.d) nearest = { d: +d.toFixed(1), to: b.name, dx: +dx.toFixed(1), dy: +dy.toFixed(1) };
        });
        // is its centre the top element, or is it covered?
        var cx = a.r.left + a.r.width / 2, cy = a.r.top + a.r.height / 2;
        var top = document.elementFromPoint(cx, cy);
        var covered = top && !(a.el === top || a.el.contains(top)) ? cls(top) : null;
        out.push({ scene: sceneOf(frame), name: a.name, text: a.text, rect: rel(a.r, fr), small: small, disabled: a.disabled, nearest: nearest, covered: covered });
      });
    });
    return out;
  };

  // ------------------------------------------------------------ cut, covered, hanging outside
  M.cut = function () {
    var out = { clippedText: [], outsideParent: {}, outsideFrame: [], overlays: [] };
    frames().forEach(function (frame) {
      var root = frame.querySelector(".dir-d");
      if (!root) return;
      var scene = sceneOf(frame);
      var fr = frame.getBoundingClientRect();
      var page = frame.querySelector(".frame-page").getBoundingClientRect();
      Array.prototype.forEach.call(root.querySelectorAll("*"), function (el) {
        var cs = getComputedStyle(el);
        if (cs.display === "none") return;
        var r = el.getBoundingClientRect();
        // text that does not fit its own box
        var hasText = Array.prototype.some.call(el.childNodes, function (n) { return n.nodeType === 3 && n.nodeValue.trim(); });
        if (hasText || cs.overflow !== "visible") {
          if (el.scrollWidth > el.clientWidth + 1 || el.scrollHeight > el.clientHeight + 1) {
            if (cs.overflowX !== "visible" || cs.overflowY !== "visible") {
              out.clippedText.push({ scene: scene, el: path(el), sw: el.scrollWidth, cw: el.clientWidth, sh: el.scrollHeight, ch: el.clientHeight, text: (el.textContent || "").trim().slice(0, 50) });
            }
          }
        }
        // hanging outside its parent (Android clips children)
        var p = el.parentElement;
        if (p && root.contains(p) && r.width > 0 && r.height > 0) {
          var pr = p.getBoundingClientRect();
          var l = pr.left - r.left, t = pr.top - r.top, rt = r.right - pr.right, b = r.bottom - pr.bottom;
          var worst = Math.max(l, t, rt, b);
          if (worst > 0.6) {
            var k = cls(el).split(" ").slice(0, 2).join(".") + " in " + cls(p).split(" ")[0];
            var o = out.outsideParent[k] = out.outsideParent[k] || { n: 0, left: 0, top: 0, right: 0, bottom: 0, scenes: {}, parentClips: getComputedStyle(p).overflow };
            o.n += 1; o.left = Math.max(o.left, +l.toFixed(1)); o.top = Math.max(o.top, +t.toFixed(1)); o.right = Math.max(o.right, +rt.toFixed(1)); o.bottom = Math.max(o.bottom, +b.toFixed(1)); o.scenes[scene] = 1;
          }
        }
        if (hasText && (r.left < page.left - 0.5 || r.right > page.right + 0.5 || r.bottom > page.bottom + 0.5 || r.top < page.top - 0.5)) {
          var inList = el.closest(".d-list");
          if (!inList || r.bottom > page.bottom + 0.5 || r.left < page.left - 0.5 || r.right > page.right + 0.5) out.outsideFrame.push({ scene: scene, el: path(el), rect: rel(r, fr), text: (el.textContent || "").trim().slice(0, 40) });
        }
      });
    });
    Object.keys(out.outsideParent).forEach(function (k) { out.outsideParent[k].scenes = Object.keys(out.outsideParent[k].scenes).length; });
    return out;
  };

  // ------------------------------------------------------------ the layout: plate, conversation, slips
  M.layout = function () {
    var out = [];
    frames().forEach(function (frame) {
      var root = frame.querySelector(".dir-d");
      if (!root) return;
      var fr = frame.getBoundingClientRect();
      function rc(sel) { var e = root.querySelector(sel); return e ? rel(e.getBoundingClientRect(), fr) : null; }
      var conv = root.querySelector(".d-conv");
      var cr = conv.getBoundingClientRect();
      var overlays = Array.prototype.slice.call(conv.querySelectorAll(".d-slip, .d-standing, .d-newbelow-holder .d-btn")).map(function (e) { return { cls: cls(e), r: e.getBoundingClientRect() }; });
      var entries = Array.prototype.slice.call(conv.querySelectorAll(".d-entry"));
      var whole = 0, covered = 0, cutTop = 0, lefts = {}, hiddenAbove = 0;
      var newestCovered = null;
      entries.forEach(function (e, i) {
        var r = e.getBoundingClientRect();
        var txt = e.querySelector(".d-text");
        if (txt) { var range = document.createRange(); range.selectNodeContents(txt); var tr = range.getClientRects()[0]; if (tr) { var x = +(tr.left - fr.left).toFixed(1); lefts[x] = (lefts[x] || 0) + 1; } }
        if (r.bottom <= cr.top + 0.5) { hiddenAbove += 1; return; }
        if (r.top < cr.top - 0.5) { cutTop += 1; return; }
        var hit = overlays.filter(function (o) { return !(o.r.bottom <= r.top || o.r.top >= r.bottom); });
        if (hit.length) { covered += 1; if (i === entries.length - 1) newestCovered = hit.map(function (h) { return h.cls; }).join(";"); }
        else whole += 1;
      });
      var last = entries.length ? entries[entries.length - 1].getBoundingClientRect() : null;
      out.push({
        scene: sceneOf(frame), plate: rc(".d-plate"), facts: rc(".d-facts"), people: rc(".d-people"), conv: rel(cr, fr), composer: rc(".d-composer"),
        slip: rc(".d-slip"), standing: rc(".d-standing"), newbelow: rc(".d-newbelow"), sheet: rc(".d-sheet"),
        entries: entries.length, whole: whole, covered: covered, cutTop: cutTop, hiddenAbove: hiddenAbove, newestCovered: newestCovered,
        newestBottomGap: last ? +(cr.bottom - last.bottom).toFixed(1) : null, textLefts: lefts,
      });
    });
    return out;
  };

  // ------------------------------------------------------------ the instruments, scene by scene
  M.facts = function () {
    var out = [];
    frames().forEach(function (frame) {
      var root = frame.querySelector(".dir-d");
      if (!root) return;
      var name = sceneOf(frame);
      var scene = window.SCENES.filter(function (s) { return s.name === name; })[0];
      var m = window.pageModel(scene);
      var plate = root.querySelector(".d-plate");
      function q(sel, base) { return (base || root).querySelectorAll(sel).length; }
      var flaps = plate.querySelector(".d-flaps");
      var membtn = root.querySelector(".d-membtn");
      var ownMk = root.querySelector(".d-namebtn .d-mk");
      out.push({
        scene: name,
        model: m.room ? { began: m.room.beganAtShort, ageMin: +(m.room.ageMs / 60000).toFixed(1), ageText: m.room.ageText, reachM: m.room.reachM, cap: m.room.reachIsAtCap, live: m.room.liveCount, away: m.room.awayCount, members: m.room.memberCount, readerCue: m.room.readerCue, changesLeft: m.another ? m.another.changesLeft : null } : { room: null, nearest: m.nearest },
        drawn: {
          flaps: flaps ? Array.prototype.map.call(flaps.children, function (c) { return c.classList.contains("d-colon") ? ":" : (c.textContent || "-"); }).join("") : null,
          plaque: (plate.querySelector(".d-plaque") || {}).className || null,
          rungsSolid: q(".d-rung:not(.d-rung-next)", plate), rungsNext: q(".d-rung-next", plate),
          scaleCells: q(".d-facts .d-scale-cell", plate), scaleBreak: q(".d-facts .d-scale-break", plate), scaleEnd: q(".d-facts .d-scale-end", plate),
          scaleWidth: plate.querySelector(".d-facts .d-scale") ? +plate.querySelector(".d-facts .d-scale").getBoundingClientRect().width.toFixed(1) : null,
          tallyStrokes: membtn ? q(".d-gate:not(.d-gate-hollow) .d-stroke", membtn) : null, tallyBars: membtn ? q(".d-gate:not(.d-gate-hollow) .d-gate-bar", membtn) : null,
          tallyHollowStrokes: membtn ? q(".d-gate-hollow .d-stroke", membtn) : null, tallyHollowBars: membtn ? q(".d-gate-hollow .d-gate-bar", membtn) : null,
          quarters: membtn ? q(".d-quarter:not(.d-quarter-hollow)", membtn) : null, quartersHollow: membtn ? q(".d-quarter-hollow", membtn) : null,
          ownMark: ownMk ? ownMk.className : null,
          pips: q(".d-pip"), pipsUsed: q(".d-pip-used"),
          statusGlyphs: Array.prototype.map.call(root.querySelectorAll(".d-st"), function (e) { return e.className.replace("d-st ", ""); }).join(","),
          standing: (root.querySelector(".d-standing") || {}).className || null,
          cross: (root.querySelector(".d-cross") || {}).className || null,
          bearingOn: (function () { var cells = root.querySelectorAll(".d-bcell"); var on = -1; Array.prototype.forEach.call(cells, function (c, i) { if (c.classList.contains("d-bcell-on")) on = i; }); return cells.length ? on : null; })(),
          nearCells: q(".d-near-row .d-scale-cell"), nearStrokes: q(".d-near-row .d-stroke"),
          slip: (root.querySelector(".d-slip") || {}).className || null,
          closeButtons: q(".d-close"),
        },
      });
    });
    return out;
  };

  // ------------------------------------------------------------ members' marks in each room
  M.memberMarks = function () {
    var out = [];
    frames().forEach(function (frame) {
      var root = frame.querySelector(".dir-d");
      if (!root) return;
      var name = sceneOf(frame);
      var scene = window.SCENES.filter(function (s) { return s.name === name; })[0];
      var m = window.pageModel(scene);
      if (!m.room) return;
      var by = {};
      m.room.members.forEach(function (c) { var k = c.cue % 18; by[k] = (by[k] || 0) + 1; });
      var shared = Object.keys(by).filter(function (k) { return by[k] > 1; }).length;
      var cues = m.room.members.map(function (c) { return c.cue; });
      out.push({ scene: name, members: m.room.members.length, distinctKinds: Object.keys(by).length, kindsShared: shared, maxPerKind: Math.max.apply(null, Object.keys(by).map(function (k) { return by[k]; })), readerCue: m.room.readerCue, cueMin: Math.min.apply(null, cues), cueMax: Math.max.apply(null, cues) });
    });
    return out;
  };

  // ------------------------------------------------------------ words on screen that the model did not give
  M.words = function () {
    var out = [];
    frames().forEach(function (frame) {
      var root = frame.querySelector(".dir-d");
      if (!root) return;
      var name = sceneOf(frame);
      var scene = window.SCENES.filter(function (s) { return s.name === name; })[0];
      var m = window.pageModel(scene);
      var strings = [];
      (function walk(v, key) {
        if (key === "notHeldToday") return;
        if (typeof v === "string") strings.push(v);
        else if (typeof v === "number") strings.push(String(v));
        else if (v && typeof v === "object") Object.keys(v).forEach(function (k) { walk(v[k], k); });
      })(m, "");
      var w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
      var t;
      while ((t = w.nextNode())) {
        var s = t.nodeValue.replace(/\s+/g, " ").trim();
        if (!s) continue;
        var ok = strings.some(function (str) { return str.indexOf(s) >= 0; });
        if (!ok) out.push({ scene: name, text: s, el: path(t.parentElement) });
      }
      // pseudo-element content
      Array.prototype.forEach.call(root.querySelectorAll("*"), function (el) {
        ["::before", "::after"].forEach(function (ps) { var c = getComputedStyle(el, ps).content; if (c && c !== "none" && c !== "normal") out.push({ scene: name, pseudo: ps, content: c, el: path(el) }); });
      });
    });
    return out;
  };

  window.__m = M;
})();
