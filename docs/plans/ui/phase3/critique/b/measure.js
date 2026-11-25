/*
 * The critic's measuring script for direction B. Loaded into an open sheet or
 * one-scene page (a script element added to the open tab, nothing on disk
 * changed), it reads computed styles and drawn rectangles and writes nothing.
 *
 *   window.__M.run()                      every frame on the page
 *   window.__M.probe(scene, appearance, width, textScale)
 *                                         one more frame drawn by the direction's
 *                                         own render at another width, or with
 *                                         every font size and line height
 *                                         multiplied, then measured the same way
 */
(function () {
  "use strict";
  var M = {};

  // ---- colour ----------------------------------------------------------------
  function parseColor(str) {
    if (!str) return null;
    var s = str.trim();
    var m = /^rgba?\(([^)]+)\)$/.exec(s);
    if (m) {
      var p = m[1].split(/[\s,\/]+/).filter(function (x) { return x !== ""; }).map(Number);
      return { r: p[0], g: p[1], b: p[2], a: p.length > 3 ? p[3] : 1 };
    }
    m = /^color\(srgb ([^)]+)\)$/.exec(s);
    if (m) {
      var q = m[1].split(/[\s\/]+/).filter(function (x) { return x !== ""; }).map(Number);
      return { r: q[0] * 255, g: q[1] * 255, b: q[2] * 255, a: q.length > 3 ? q[3] : 1 };
    }
    return null;
  }
  function over(top, bottom) {
    var a = top.a;
    return { r: top.r * a + bottom.r * (1 - a), g: top.g * a + bottom.g * (1 - a), b: top.b * a + bottom.b * (1 - a), a: 1 };
  }
  function lin(v) {
    v = v / 255;
    return v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
  }
  function lum(c) { return 0.2126 * lin(c.r) + 0.7152 * lin(c.g) + 0.0722 * lin(c.b); }
  function ratio(a, b) {
    var x = lum(a), y = lum(b);
    var hi = Math.max(x, y), lo = Math.min(x, y);
    return (hi + 0.05) / (lo + 0.05);
  }
  function hex(c) {
    function h(v) { return ("0" + Math.round(v).toString(16)).slice(-2); }
    return ("#" + h(c.r) + h(c.g) + h(c.b)).toUpperCase();
  }
  function r2(n) { return Math.round(n * 100) / 100; }
  function r1(n) { return Math.round(n * 10) / 10; }
  M.ratioHex = function (a, b) {
    function p(x) { var n = parseInt(x.slice(1), 16); return { r: (n >> 16) & 255, g: (n >> 8) & 255, b: n & 255, a: 1 }; }
    return r2(ratio(p(a), p(b)));
  };

  function cls(el) {
    var c = typeof el.className === "string" ? el.className.trim() : "";
    return c ? el.tagName.toLowerCase() + "." + c.replace(/\s+/g, ".") : el.tagName.toLowerCase();
  }

  /*
   * What is drawn at a point, from the top down. Returns the colour made by
   * every background from the bottom of the stack up to el (with el itself
   * when includeSelf), and what lies over el that is not inside it.
   */
  function ground(el, x, y, includeSelf) {
    var stack = document.elementsFromPoint(x, y);
    var i = stack.indexOf(el);
    if (i < 0) return null;
    var cover = [];
    var coverPaints = false;
    for (var k = 0; k < i; k += 1) {
      if (!el.contains(stack[k])) {
        cover.push(cls(stack[k]));
        var cb = parseColor(getComputedStyle(stack[k]).backgroundColor);
        if (cb && cb.a > 0) coverPaints = true;
      }
    }
    var c = { r: 255, g: 255, b: 255, a: 1 };
    var from = includeSelf ? i : i + 1;
    for (var j = stack.length - 1; j >= from; j -= 1) {
      var bg = parseColor(getComputedStyle(stack[j]).backgroundColor);
      if (bg && bg.a > 0) c = over(bg, c);
    }
    return { colour: c, cover: cover, coverPaints: coverPaints };
  }

  /* The box an element's drawing is cut to by its own and its ancestors' overflow, up to the frame. */
  function clipOf(el, frame) {
    var clip = { l: -1e9, t: -1e9, r: 1e9, b: 1e9, by: { l: null, t: null, r: null, b: null } };
    for (var a = el; a; a = a.parentElement) {
      var cs = getComputedStyle(a);
      if (cs.overflowX !== "visible" || cs.overflowY !== "visible") {
        var b = a.getBoundingClientRect();
        var bl = parseFloat(cs.borderLeftWidth) || 0, br = parseFloat(cs.borderRightWidth) || 0;
        var bt = parseFloat(cs.borderTopWidth) || 0, bb = parseFloat(cs.borderBottomWidth) || 0;
        if (cs.overflowX !== "visible") {
          if (b.left + bl > clip.l) { clip.l = b.left + bl; clip.by.l = cls(a); }
          if (b.right - br < clip.r) { clip.r = b.right - br; clip.by.r = cls(a); }
        }
        if (cs.overflowY !== "visible") {
          if (b.top + bt > clip.t) { clip.t = b.top + bt; clip.by.t = cls(a); }
          if (b.bottom - bb < clip.b) { clip.b = b.bottom - bb; clip.by.b = cls(a); }
        }
      }
      if (a === frame) break;
    }
    return clip;
  }

  function allowedWords(sceneName) {
    var scene = window.SCENES.filter(function (s) { return s.name === sceneName; })[0];
    var set = {};
    if (!scene) return set;
    var model = window.pageModel(scene);
    function put(v) { if (v !== null && v !== undefined) set[String(v).trim()] = true; }
    function all(o) { if (o) Object.keys(o).forEach(function (k) { put(o[k]); }); }
    all(model.say); all(model.sayNew); put(model.clock);
    if (model.room) {
      var r = model.room;
      [r.memberCount, r.liveCount, r.awayCount, r.reachM, r.reachText, r.beganAt, r.beganAtShort, r.readerNickname].forEach(put);
      r.members.forEach(function (m) { put(m.label); put(m.nickname); });
    }
    model.messages.forEach(function (m) {
      [m.text, m.senderNickname, m.time, m.timeShort, m.from].forEach(put);
      if (m.status) put(m.status.text);
    });
    if (model.change) {
      model.change.arrived.forEach(function (a) { put(a.nickname); });
      model.change.left.forEach(function (a) { put(a.nickname); });
      put(model.change.roomsEndedInto);
    }
    if (model.previous) put(model.previous.readerNickname);
    if (model.another && model.another.result) put(model.another.result.text);
    put(model.composer.draft);
    if (model.ui.readingOlder) put(model.ui.readingOlder.newBelow);
    return set;
  }

  // ---- one frame ------------------------------------------------------------
  function measureFrame(frame, res, label) {
    frame.scrollIntoView({ block: "start" });
    var fr = frame.getBoundingClientRect();
    var scene = label || frame.getAttribute("data-scene");
    var page = frame.querySelector(".b-page");
    if (!page) { res.noPage.push(scene); return; }
    if (fr.top < -0.5 || fr.bottom > window.innerHeight + 0.5) res.notInView.push({ scene: scene, top: r1(fr.top), bottom: r1(fr.bottom), view: window.innerHeight });
    function rel(b) { return { x: r1(b.left - fr.left), y: r1(b.top - fr.top), w: r1(b.width), h: r1(b.height) }; }

    // -- text: contrast, cuts, overlaps, words
    var allowed = allowedWords(frame.getAttribute("data-scene") || scene);
    var walker = document.createTreeWalker(page, NodeFilter.SHOW_TEXT);
    var node, lines = [], id = 0;
    while ((node = walker.nextNode())) {
      var txt = node.nodeValue.trim();
      if (!txt) continue;
      var parent = node.parentElement;
      var cs = getComputedStyle(parent);
      if (cs.display === "none" || cs.visibility === "hidden") continue;
      id += 1;
      if (!allowed[txt]) res.words.push({ scene: scene, text: txt, el: cls(parent) });
      var range = document.createRange();
      range.selectNodeContents(node);
      var rects = Array.prototype.slice.call(range.getClientRects()).filter(function (r) { return r.width > 0.5 && r.height > 0.5; });
      var clip = clipOf(parent, frame);
      var vis = [], hidden = 0;
      rects.forEach(function (r) {
        var l = Math.max(r.left, clip.l), t = Math.max(r.top, clip.t), rr = Math.min(r.right, clip.r), b = Math.min(r.bottom, clip.b);
        if (rr - l <= 0.5 || b - t <= 0.5) { hidden += 1; return; }
        vis.push({ l: l, t: t, r: rr, b: b, id: id, text: txt, el: cls(parent) });
        var c = { l: clip.l - r.left, t: clip.t - r.top, r: r.right - clip.r, b: r.bottom - clip.b };
        ["l", "t", "r", "b"].forEach(function (side) {
          if (c[side] > 0.5) res.cuts.push({ scene: scene, el: cls(parent), text: txt.slice(0, 50), side: side, px: r1(c[side]), by: clip.by[side] });
        });
      });
      if (parent.scrollWidth > parent.clientWidth + 1 && parent.clientWidth > 0) {
        res.truncated.push({ scene: scene, el: cls(parent), text: txt.slice(0, 60), shown: parent.clientWidth, needs: parent.scrollWidth, overflow: cs.overflowX, ellipsis: cs.textOverflow });
      }
      if (hidden && !vis.length) res.hiddenText.push({ scene: scene, el: cls(parent), text: txt.slice(0, 40), by: clip.by });
      lines = lines.concat(vis);
      var size = parseFloat(cs.fontSize), weight = Number(cs.fontWeight);
      var sk = cls(parent) + " " + size + "/" + cs.lineHeight + "/" + weight;
      res.type[sk] = (res.type[sk] || 0) + 1;
      if (!vis.length) continue;
      var v0 = vis[0];
      var g = ground(parent, (v0.l + v0.r) / 2, (v0.t + v0.b) / 2, true);
      if (!g) { res.textNotHit.push({ scene: scene, el: cls(parent), text: txt.slice(0, 40) }); continue; }
      if (g.coverPaints) { res.coveredText.push({ scene: scene, el: cls(parent), text: txt.slice(0, 40), cover: g.cover.join(" ") }); continue; }
      var fg = parseColor(cs.color);
      var ink = over(fg, g.colour);
      var need = size >= 24 || (size >= 18.5 && weight >= 700) ? 3 : 4.5;
      var rt = ratio(ink, g.colour);
      var key = cls(parent) + "|" + hex(ink) + "|" + hex(g.colour) + "|" + size + "|" + weight;
      var e = res.textPairs[key];
      if (!e) e = res.textPairs[key] = { el: cls(parent), ink: hex(ink), ground: hex(g.colour), size: size, weight: weight, need: need, ratio: r2(rt), count: 0, scenes: {}, sample: txt.slice(0, 40) };
      e.count += 1; e.scenes[scene] = true;
    }
    for (var a = 0; a < lines.length; a += 1) {
      for (var b2 = a + 1; b2 < lines.length; b2 += 1) {
        var A = lines[a], B = lines[b2];
        if (A.id === B.id) continue;
        var ow = Math.min(A.r, B.r) - Math.max(A.l, B.l), oh = Math.min(A.b, B.b) - Math.max(A.t, B.t);
        if (ow > 2 && oh > 2) res.overlaps.push({ scene: scene, a: A.el + " '" + A.text.slice(0, 30) + "'", b: B.el + " '" + B.text.slice(0, 30) + "'", w: r1(ow), h: r1(oh) });
      }
    }

    // -- everything painted: fills and edges against what is behind them
    Array.prototype.slice.call(page.querySelectorAll("*")).concat([page]).forEach(function (el) {
      var cs = getComputedStyle(el);
      if (parseFloat(cs.opacity) < 1) res.opacity.push({ scene: scene, el: cls(el), opacity: cs.opacity });
      if (el.scrollWidth > el.clientWidth + 1 && el.clientWidth > 0 || el.scrollHeight > el.clientHeight + 1 && el.clientHeight > 0) {
        res.overflow.push({ scene: scene, el: cls(el), sw: el.scrollWidth, cw: el.clientWidth, sh: el.scrollHeight, ch: el.clientHeight, ox: cs.overflowX, oy: cs.overflowY });
      }
      var bg = parseColor(cs.backgroundColor);
      var sides = ["Top", "Right", "Bottom", "Left"].map(function (s) {
        return { side: s, w: parseFloat(cs["border" + s + "Width"]) || 0, c: parseColor(cs["border" + s + "Color"]), style: cs["border" + s + "Style"] };
      }).filter(function (s) { return s.w > 0 && s.c && s.c.a > 0 && s.style !== "none"; });
      if (!(bg && bg.a > 0) && sides.length === 0) return;
      var bx = el.getBoundingClientRect();
      if (bx.width < 0.5 || bx.height < 0.5) return;
      var g = ground(el, bx.left + bx.width / 2, bx.top + bx.height / 2, false);
      if (!g) { res.marksHidden += 1; return; }
      if (g.coverPaints) { res.marksCovered += 1; return; }
      var behind = g.colour;
      var fill = bg && bg.a > 0 ? over(bg, behind) : null;
      function note(kind, c1, c2, extra) {
        var key = cls(el) + "|" + kind + "|" + hex(c1) + "|" + hex(c2);
        var e = res.marks[key];
        if (!e) e = res.marks[key] = { el: cls(el), kind: kind, a: hex(c1), b: hex(c2), ratio: r2(ratio(c1, c2)), count: 0, scenes: {}, extra: extra || "" };
        e.count += 1; e.scenes[scene] = true;
      }
      if (fill) note("fill/behind", fill, behind, r1(bx.width) + "x" + r1(bx.height));
      if (sides.length) {
        var s = sides[0];
        var edge = over(s.c, fill || behind);
        note("edge/behind", edge, behind, s.w + "px " + s.style + " " + s.side.toLowerCase() + (sides.length < 4 ? " only(" + sides.length + ")" : ""));
        if (fill) note("edge/fill", edge, fill, s.w + "px " + s.style);
      }
    });

    // -- what a person presses, and what looks as if it could be pressed
    var ts = [];
    Array.prototype.slice.call(page.querySelectorAll("[data-press], .b-chip, .b-person, .b-grab")).forEach(function (el) {
      var b = el.getBoundingClientRect();
      var top = document.elementFromPoint(b.left + b.width / 2, b.top + b.height / 2);
      var reach = !!top && (top === el || el.contains(top));
      var clip = clipOf(el.parentElement, frame);
      var visW = Math.min(b.right, clip.r) - Math.max(b.left, clip.l), visH = Math.min(b.bottom, clip.b) - Math.max(b.top, clip.t);
      var t = rel(b);
      t.scene = scene; t.el = cls(el); t.marked = el.hasAttribute("data-press"); t.name = el.getAttribute("data-press") || el.textContent.trim().slice(0, 30);
      t.reach = reach; t.visW = r1(visW); t.visH = r1(visH); t.off = el.getAttribute("aria-disabled") === "true" || /(^|\s)off(\s|$)/.test(el.className);
      ts.push(t);
      res.targets.push(t);
    });
    for (var i = 0; i < ts.length; i += 1) {
      for (var j = i + 1; j < ts.length; j += 1) {
        var p = ts[i], q = ts[j];
        if (!p.reach || !q.reach) continue;
        if (!p.marked && !q.marked) continue;
        var dx = Math.max(p.x - (q.x + q.w), q.x - (p.x + p.w)), dy = Math.max(p.y - (q.y + q.h), q.y - (p.y + p.h));
        var sep = Math.max(dx, dy);
        if (sep < 16) res.pairs.push({ scene: scene, a: p.name + " [" + p.el + "]", b: q.name + " [" + q.el + "]", sep: r1(sep), bothMarked: p.marked && q.marked });
      }
    }

    // -- heights and how much of the conversation is seen
    function box(sel) { var e = page.querySelector(sel); return e ? rel(e.getBoundingClientRect()) : null; }
    var list = page.querySelector(".b-list");
    var h = { scene: scene, page: rel(page.getBoundingClientRect()), top: box(".b-top"), standing: box(".b-standing"), middle: box(".b-middle"), list: box(".b-list"), alone: box(".b-alone"), composer: box(".b-composer"), field: box(".b-field"), send: box(".b-send"), chips: page.querySelectorAll(".b-chips > .b-chip").length };
    if (list) {
      var lb = list.getBoundingClientRect();
      var pill = page.querySelector(".b-new-below");
      var pb = pill ? pill.getBoundingClientRect() : null;
      var full = 0, part = 0, out = 0, underPill = 0, lastFull = null;
      var bubbles = Array.prototype.slice.call(list.querySelectorAll(".b-bubble"));
      bubbles.forEach(function (bu) {
        var b = bu.getBoundingClientRect();
        if (b.bottom <= lb.top + 0.5 || b.top >= lb.bottom - 0.5) { out += 1; return; }
        if (b.top >= lb.top - 0.5 && b.bottom <= lb.bottom + 0.5) {
          if (pb && b.bottom > pb.top && b.top < pb.bottom && b.right > pb.left && b.left < pb.right) underPill += 1;
          full += 1; lastFull = rel(b);
        } else part += 1;
      });
      h.bubbles = { total: bubbles.length, full: full, part: part, out: out, underPill: underPill, last: bubbles.length ? rel(bubbles[bubbles.length - 1].getBoundingClientRect()) : null };
      h.contentHeight = list.scrollHeight;
      h.groups = list.querySelectorAll(".b-group").length;
    }
    res.heights.push(h);
  }

  function fresh() {
    return {
      appearance: document.documentElement.getAttribute("data-appearance"), hash: document.documentElement.getAttribute("data-hash"),
      noPage: [], notInView: [], words: [], cuts: [], truncated: [], hiddenText: [], type: {}, textNotHit: [], coveredText: [], textPairs: {},
      overlaps: [], opacity: [], overflow: [], marks: {}, marksHidden: 0, marksCovered: 0, targets: [], pairs: [], heights: [],
    };
  }

  M.run = function () {
    var res = fresh();
    Array.prototype.slice.call(document.querySelectorAll(".frame")).forEach(function (f) { measureFrame(f, res); });
    window.scrollTo(0, 0);
    M.last = res;
    return { appearance: res.appearance, hash: res.hash, frames: res.heights.length, noPage: res.noPage, notInView: res.notInView };
  };

  /*
   * One more frame, drawn by the direction's own render with another width or
   * with every font size and line height multiplied (what a phone's text size
   * setting does: text grows, fixed boxes do not). The scaffold draws neither,
   * so this is a probe and not the scaffold's picture.
   */
  M.probe = function (sceneName, appearance, width, textScale) {
    var old = document.getElementById("critic-probe");
    if (old) old.remove();
    var scene = window.SCENES.filter(function (s) { return s.name === sceneName; })[0];
    var kb = scene.isKeyboardOpen ? 300 : 0;
    var height = 915 - kb;
    var frame = document.createElement("div");
    frame.className = "frame"; frame.id = "critic-probe";
    frame.setAttribute("data-appearance", appearance); frame.setAttribute("data-scene", sceneName);
    frame.style.width = width + "px"; frame.style.marginTop = "40px";
    var page = document.createElement("div");
    page.className = "frame-page"; page.style.width = width + "px"; page.style.height = height + "px";
    var holder = document.createElement("div");
    holder.className = "dir-b"; holder.setAttribute("data-appearance", appearance);
    var env = { appearance: appearance, width: width, height: height, insets: { top: 40, bottom: kb ? 0 : 24 }, keyboardHeight: kb };
    holder.appendChild(window.DIRECTIONS.b.render(window.pageModel(scene), env));
    page.appendChild(holder); frame.appendChild(page); document.body.appendChild(frame);
    if (textScale && textScale !== 1) {
      var els = Array.prototype.slice.call(holder.querySelectorAll("*"));
      var vals = els.map(function (e) { var cs = getComputedStyle(e); return { f: parseFloat(cs.fontSize), l: cs.lineHeight }; });
      els.forEach(function (e, i) {
        e.style.fontSize = (vals[i].f * textScale) + "px";
        if (/px$/.test(vals[i].l)) e.style.lineHeight = (parseFloat(vals[i].l) * textScale) + "px";
      });
    }
    var res = fresh();
    measureFrame(frame, res, sceneName + "@" + width + "x" + (textScale || 1));
    M.lastProbe = res;
    frame.scrollIntoView({ block: "start" });
    var fr = frame.getBoundingClientRect();
    return { scene: sceneName, width: width, textScale: textScale || 1, at: { x: r1(fr.left), y: r1(fr.top), w: r1(fr.width), h: r1(fr.height) } };
  };

  window.__M = M;
})();
