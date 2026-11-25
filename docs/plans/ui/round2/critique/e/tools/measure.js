/*
 * The critic's measuring script for direction e. It is added to the sheet page
 * by a script tag and only reads: computed styles, rectangles and the model.
 * The one thing it changes on the page is the scroll position.
 */
(function () {
  "use strict";
  var C = (window.CRIT = {});

  // ---- colour ---------------------------------------------------------------
  function parse(str) {
    if (!str) return null;
    var m = /^rgba?\(([^)]+)\)$/.exec(String(str).trim());
    if (!m) return null;
    var p = m[1].split(/[,\s\/]+/).filter(Boolean).map(Number);
    return { r: p[0], g: p[1], b: p[2], a: p.length > 3 ? p[3] : 1 };
  }
  function lin(v) { v /= 255; return v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }
  function lum(c) { return 0.2126 * lin(c.r) + 0.7152 * lin(c.g) + 0.0722 * lin(c.b); }
  function ratio(a, b) { var la = lum(a), lb = lum(b); return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05); }
  function over(top, bot) {
    var a = top.a;
    return { r: top.r * a + bot.r * (1 - a), g: top.g * a + bot.g * (1 - a), b: top.b * a + bot.b * (1 - a), a: 1 };
  }
  function hex(c) {
    function h(v) { var s = Math.round(v).toString(16); return s.length < 2 ? "0" + s : s; }
    return "#" + h(c.r) + h(c.g) + h(c.b) + (c.a < 1 ? "@" + Math.round(c.a * 100) / 100 : "");
  }
  function hsl(c) {
    var r = c.r / 255, g = c.g / 255, b = c.b / 255;
    var mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2, h = 0, s = 0;
    if (mx !== mn) {
      var d = mx - mn;
      s = l > 0.5 ? d / (2 - mx - mn) : d / (mx + mn);
      if (mx === r) h = ((g - b) / d + (g < b ? 6 : 0));
      else if (mx === g) h = (b - r) / d + 2;
      else h = (r - g) / d + 4;
      h *= 60;
    }
    return { h: Math.round(h), s: Math.round(s * 100), l: Math.round(l * 100) };
  }
  C.util = { parse: parse, ratio: ratio, over: over, hex: hex, hsl: hsl };

  function r1(v) { return Math.round(v * 10) / 10; }
  function r2(v) { return Math.round(v * 100) / 100; }
  function cls(el) { return el && el.className && typeof el.className === "string" ? el.className : (el ? el.tagName.toLowerCase() : ""); }
  function appearance() { return document.documentElement.getAttribute("data-appearance"); }

  // ---- frames -----------------------------------------------------------------
  function eachFrame(fn, only) {
    var out = [];
    Array.prototype.forEach.call(document.querySelectorAll(".frame"), function (frame) {
      var scene = frame.getAttribute("data-scene");
      if (only && only.indexOf(scene) < 0) return;
      frame.scrollIntoView({ block: "start", inline: "nearest", behavior: "instant" });
      var fr = frame.getBoundingClientRect();
      var res = fn(frame, scene, fr);
      if (res !== undefined) out.push(res);
    });
    window.scrollTo(0, 0);
    return out;
  }
  function modelOf(scene) {
    var s = window.SCENES.filter(function (x) { return x.name === scene; })[0];
    return window.pageModel(s);
  }
  C.modelOf = modelOf;

  /** The colour actually behind a point, from the stack of elements there, starting at index from. */
  function backdrop(stack, from) {
    var layers = [];
    for (var i = from; i < stack.length; i++) {
      var bg = parse(getComputedStyle(stack[i]).backgroundColor);
      if (bg && bg.a > 0) { layers.push(bg); if (bg.a >= 1) break; }
    }
    var base = { r: 255, g: 255, b: 255, a: 1 };
    for (var j = layers.length - 1; j >= 0; j--) base = over(layers[j], base);
    return base;
  }
  /** What lies over el at the point: elements above it in the stack that are not inside it and paint a ground. */
  function overlays(stack, idx, el) {
    var out = [];
    for (var i = 0; i < idx; i++) {
      var e = stack[i];
      if (el.contains(e)) continue;
      var bg = parse(getComputedStyle(e).backgroundColor);
      if (bg && bg.a > 0) out.push({ el: e, c: bg });
    }
    return out;
  }

  // ---- 1. soundness -------------------------------------------------------------
  C.health = function () {
    var r = document.documentElement;
    return {
      appearance: appearance(), ready: r.getAttribute("data-ready"), error: r.getAttribute("data-error"), check: r.getAttribute("data-check"),
      addressError: r.getAttribute("data-address-error"), scenes: r.getAttribute("data-scenes"), hash: r.getAttribute("data-hash"),
      frames: document.querySelectorAll(".frame").length, errorBoxes: document.querySelectorAll(".frame-error").length,
      fonts: Array.prototype.map.call(document.fonts, function (f) { return f.family + " " + f.status; }),
      opacityNot1: Array.prototype.filter.call(document.querySelectorAll(".frame-page *"), function (e) { return getComputedStyle(e).opacity !== "1"; }).length,
      outsideViewport: eachFrame(function (frame, scene, fr) { return fr.top < -0.5 || fr.bottom > window.innerHeight + 0.5 ? scene : undefined; }),
    };
  };

  // ---- 2. touch targets -----------------------------------------------------------
  C.targets = function () {
    var all = [];
    eachFrame(function (frame, scene, fr) {
      var els = Array.prototype.slice.call(frame.querySelectorAll("[data-press], [role=button], .e-field"));
      var items = els.map(function (el) {
        var r = el.getBoundingClientRect();
        var top = document.elementFromPoint((r.left + r.right) / 2, (r.top + r.bottom) / 2);
        var reach = !!top && (el === top || el.contains(top));
        return { el: el, label: el.getAttribute("data-press") || cls(el), cls: cls(el), r: r, reach: reach, topCls: cls(top) };
      });
      items.forEach(function (it, i) {
        var minGap = null, near = null;
        items.forEach(function (o, j) {
          if (i === j || !o.reach || !it.reach) return;
          var dx = Math.max(o.r.left - it.r.right, it.r.left - o.r.right, 0);
          var dy = Math.max(o.r.top - it.r.bottom, it.r.top - o.r.bottom, 0);
          var gap = dx > 0 && dy > 0 ? Math.sqrt(dx * dx + dy * dy) : Math.max(dx, dy);
          if (minGap === null || gap < minGap) { minGap = gap; near = o.label; }
        });
        all.push({
          scene: scene, label: it.label, cls: it.cls, x: r1(it.r.left - fr.left), y: r1(it.r.top - fr.top), w: r1(it.r.width), h: r1(it.r.height),
          reach: it.reach, under: it.reach ? null : it.topCls, gap: minGap === null ? null : r1(minGap), near: near,
        });
      });
    });
    C._targets = all;
    var bad = all.filter(function (t) { return t.reach && (t.w < 48 || t.h < 48 || (t.gap !== null && t.gap < 8)); });
    var kinds = {};
    all.forEach(function (t) {
      var k = t.cls.split(" ").slice(0, 2).join(" ") + (t.cls.indexOf("e-close") >= 0 ? " e-close" : "") + (t.cls.indexOf("e-retry") >= 0 ? " e-retry" : "");
      var o = kinds[k] || (kinds[k] = { n: 0, minW: 1e9, maxW: 0, minH: 1e9, maxH: 0, minGap: 1e9, covered: 0 });
      o.n += 1; o.minW = Math.min(o.minW, t.w); o.maxW = Math.max(o.maxW, t.w); o.minH = Math.min(o.minH, t.h); o.maxH = Math.max(o.maxH, t.h);
      if (t.gap !== null) o.minGap = Math.min(o.minGap, t.gap);
      if (!t.reach) o.covered += 1;
    });
    return { appearance: appearance(), count: all.length, failures: bad, kinds: kinds };
  };

  // ---- 3 and 4. text: contrast, cuts, covering, overlaps ------------------------------
  function union(rects) {
    var b = { left: 1e9, top: 1e9, right: -1e9, bottom: -1e9 };
    rects.forEach(function (r) { b.left = Math.min(b.left, r.left); b.top = Math.min(b.top, r.top); b.right = Math.max(b.right, r.right); b.bottom = Math.max(b.bottom, r.bottom); });
    return b;
  }
  C.text = function () {
    var rows = [];
    eachFrame(function (frame, scene, fr) {
      var page = frame.querySelector(".frame-page");
      var walker = document.createTreeWalker(page, NodeFilter.SHOW_TEXT);
      var n;
      while ((n = walker.nextNode())) {
        var raw = n.nodeValue;
        if (!raw.trim()) continue;
        var el = n.parentElement;
        var range = document.createRange();
        range.selectNodeContents(n);
        var rects = Array.prototype.filter.call(range.getClientRects(), function (r) { return r.width > 0.5 && r.height > 0.5; });
        var cs = getComputedStyle(el);
        var row = {
          scene: scene, text: raw.trim().slice(0, 60), cls: cls(el), tag: el.tagName.toLowerCase(), size: parseFloat(cs.fontSize), weight: Number(cs.fontWeight),
          fam: cs.fontFamily.split(",")[0].replace(/"/g, "").trim(), lh: cs.lineHeight, lines: rects.length,
        };
        if (!rects.length) { row.state = "no-box"; rows.push(row); continue; }
        var box = union(rects);
        row.x = r1(box.left - fr.left); row.y = r1(box.top - fr.top); row.w = r1(box.right - box.left); row.h = r1(box.bottom - box.top);
        // What cuts it: every ancestor that clips, and the frame.
        var clip = { left: fr.left, top: fr.top, right: fr.right, bottom: fr.bottom };
        var cut = { top: 0, bottom: 0, left: 0, right: 0 }, cutBy = {};
        function apply(rect, name) {
          var t = rect.top - box.top, b = box.bottom - rect.bottom, l = rect.left - box.left, r = box.right - rect.right;
          if (t > cut.top) { cut.top = t; cutBy.top = name; }
          if (b > cut.bottom) { cut.bottom = b; cutBy.bottom = name; }
          if (l > cut.left) { cut.left = l; cutBy.left = name; }
          if (r > cut.right) { cut.right = r; cutBy.right = name; }
          clip.left = Math.max(clip.left, rect.left); clip.top = Math.max(clip.top, rect.top); clip.right = Math.min(clip.right, rect.right); clip.bottom = Math.min(clip.bottom, rect.bottom);
        }
        apply(fr, "frame");
        for (var a = el; a && a !== frame; a = a.parentElement) {
          var acs = getComputedStyle(a);
          if (acs.overflowX !== "visible" || acs.overflowY !== "visible") apply(a.getBoundingClientRect(), cls(a).split(" ")[0]);
        }
        var anyCut = cut.top > 0.6 || cut.bottom > 0.6 || cut.left > 0.6 || cut.right > 0.6;
        if (anyCut) { row.cut = { top: r1(cut.top), bottom: r1(cut.bottom), left: r1(cut.left), right: r1(cut.right) }; row.cutBy = cutBy; }
        // A visible point on its first visible line.
        var probe = null;
        for (var k = 0; k < rects.length && !probe; k++) {
          var q = rects[k];
          var l2 = Math.max(q.left, clip.left), r3 = Math.min(q.right, clip.right), t2 = Math.max(q.top, clip.top), b2 = Math.min(q.bottom, clip.bottom);
          if (r3 - l2 > 1 && b2 - t2 > 1) probe = { x: (l2 + r3) / 2, y: (t2 + b2) / 2 };
        }
        if (!probe) { row.state = "cut-away"; rows.push(row); continue; }
        var stack = document.elementsFromPoint(probe.x, probe.y);
        var idx = stack.indexOf(el);
        if (idx < 0) { row.state = "not-hit"; row.topCls = cls(stack[0]); rows.push(row); continue; }
        var ov = overlays(stack, idx, el);
        var bg = backdrop(stack, idx);
        var fg = parse(cs.color);
        if (fg.a < 1) fg = over(fg, bg);
        row.fg = hex(fg); row.bg = hex(bg); row.ratio = r2(ratio(fg, bg));
        row.need = row.size >= 24 || (row.size >= 18.66 && row.weight >= 700) ? 3 : 4.5;
        if (ov.length) {
          var opaque = ov.filter(function (o) { return o.c.a >= 1; })[0];
          row.state = opaque ? "covered" : "dimmed";
          row.by = cls((opaque || ov[0]).el).split(" ")[0];
        } else row.state = "seen";
        row._el = el; row._rects = rects;
        rows.push(row);
      }
    });
    C._text = rows;
    return { appearance: appearance(), textNodes: rows.length, states: count(rows, function (r) { return r.state; }) };
  };
  function count(list, key) { var o = {}; list.forEach(function (x) { var k = key(x); o[k] = (o[k] || 0) + 1; }); return o; }

  C.contrast = function () {
    var seen = C._text.filter(function (r) { return r.state === "seen"; });
    var groups = {};
    seen.forEach(function (r) {
      var k = r.cls + "|" + r.fg + "|" + r.bg + "|" + r.size + "|" + r.weight;
      var g = groups[k] || (groups[k] = { cls: r.cls, fg: r.fg, bg: r.bg, size: r.size, weight: r.weight, ratio: r.ratio, need: r.need, n: 0, scene: r.scene, text: r.text.slice(0, 30) });
      g.n += 1;
    });
    var list = Object.keys(groups).map(function (k) { return groups[k]; }).sort(function (a, b) { return a.ratio - b.ratio; });
    return { appearance: appearance(), groups: list.length, failures: list.filter(function (g) { return g.ratio < g.need; }), lowest: list.slice(0, 14), pairs: uniquePairs(list) };
  };
  function uniquePairs(list) {
    var o = {};
    list.forEach(function (g) { var k = g.fg + " on " + g.bg; if (!o[k]) o[k] = { ratio: g.ratio, minSize: g.size, n: 0, eg: g.cls }; o[k].n += g.n; o[k].minSize = Math.min(o[k].minSize, g.size); });
    return o;
  }

  C.type = function () {
    var o = {};
    C._text.forEach(function (r) {
      var k = r.fam + " " + r.size + "/" + r.lh + " " + r.weight;
      var g = o[k] || (o[k] = { n: 0, classes: {} });
      g.n += 1; g.classes[r.cls.split(" ")[0]] = (g.classes[r.cls.split(" ")[0]] || 0) + 1;
    });
    return o;
  };

  C.cuts = function () {
    var rows = C._text.filter(function (r) { return r.cut || r.state === "cut-away" || r.state === "not-hit" || r.state === "no-box"; });
    var above = 0, list = [];
    rows.forEach(function (r) {
      var inList = r._el ? !!r._el.closest(".e-transcript") : /e-text|e-sender|e-inline-name|e-time|e-status/.test(r.cls);
      var onlyTop = r.cutBy && r.cutBy.top === "e-main" && !(r.cut.bottom > 0.6 || r.cut.left > 0.6 || r.cut.right > 0.6);
      if ((r.state === "cut-away" && /e-text|e-sender|e-inline-name|e-time|e-status|e-btn2/.test(r.cls)) || (inList && onlyTop)) { above += 1; return; }
      list.push({ scene: r.scene, cls: r.cls, text: r.text, state: r.state, cut: r.cut, cutBy: r.cutBy, x: r.x, y: r.y, w: r.w, h: r.h, lines: r.lines });
    });
    return { appearance: appearance(), scrolledAboveTheList: above, others: list };
  };

  C.covered = function () {
    var rows = C._text.filter(function (r) { return r.state === "covered" || r.state === "dimmed"; });
    var o = {};
    rows.forEach(function (r) { var k = r.scene + " | " + r.state + " by " + r.by + " | " + r.cls.split(" ")[0]; var g = o[k] || (o[k] = { n: 0, eg: r.text.slice(0, 40) }); g.n += 1; });
    return o;
  };

  C.overlaps = function () {
    var out = [];
    var byScene = {};
    C._text.forEach(function (r) { if (r.state === "seen") (byScene[r.scene] || (byScene[r.scene] = [])).push(r); });
    Object.keys(byScene).forEach(function (scene) {
      var rows = byScene[scene];
      for (var i = 0; i < rows.length; i++) for (var j = i + 1; j < rows.length; j++) {
        var a = rows[i], b = rows[j];
        if (a._el === b._el || a._el.contains(b._el) || b._el.contains(a._el)) continue;
        var hit = false;
        for (var p = 0; p < a._rects.length && !hit; p++) for (var q = 0; q < b._rects.length && !hit; q++) {
          var x = Math.min(a._rects[p].right, b._rects[q].right) - Math.max(a._rects[p].left, b._rects[q].left);
          var y = Math.min(a._rects[p].bottom, b._rects[q].bottom) - Math.max(a._rects[p].top, b._rects[q].top);
          if (x > 1 && y > 1) hit = { x: r1(x), y: r1(y) };
        }
        if (hit) out.push({ scene: scene, a: a.cls + ": " + a.text.slice(0, 30), b: b.cls + ": " + b.text.slice(0, 30), by: hit });
      }
    });
    return { appearance: appearance(), overlaps: out };
  };

  // ---- 3b. marks: everything painted that is not text ------------------------------------
  C.paint = function () {
    var groups = {};
    eachFrame(function (frame, scene, fr) {
      Array.prototype.forEach.call(frame.querySelectorAll(".frame-page *"), function (el) {
        var cs = getComputedStyle(el);
        var paints = [];
        var bg = parse(cs.backgroundColor);
        if (bg && bg.a > 0) paints.push({ kind: "fill", c: bg });
        ["Top", "Right", "Bottom", "Left"].forEach(function (side) {
          var w = parseFloat(cs["border" + side + "Width"]), st = cs["border" + side + "Style"], c = parse(cs["border" + side + "Color"]);
          if (w > 0 && st !== "none" && st !== "hidden" && c && c.a > 0) paints.push({ kind: "edge-" + side.toLowerCase() + "-" + st + "-" + w, c: c });
        });
        if (!paints.length) return;
        var r = el.getBoundingClientRect();
        if (r.width < 0.5 && r.height < 0.5) return;
        var x = (r.left + r.right) / 2, y = (r.top + r.bottom) / 2;
        if (x < fr.left || x > fr.right || y < fr.top || y > fr.bottom) return;
        var stack = document.elementsFromPoint(x, y);
        var idx = stack.indexOf(el);
        if (idx < 0) return;
        var ov = overlays(stack, idx, el);
        var state = ov.length ? (ov.some(function (o) { return o.c.a >= 1; }) ? "covered" : "dimmed") : "seen";
        if (state !== "seen") return;
        var back = backdrop(stack, idx + 1);
        var uniq = {};
        paints.forEach(function (p) { var c = p.c.a < 1 ? over(p.c, back) : p.c; uniq[hex(c) + (p.kind === "fill" ? " fill" : " edge")] = { c: c, kind: p.kind }; });
        Object.keys(uniq).forEach(function (u) {
          var k = cls(el).replace(/\s+/g, " ") + " | " + u + " on " + hex(back);
          var g = groups[k] || (groups[k] = { ratio: r2(ratio(uniq[u].c, back)), n: 0, scene: scene, w: r1(r.width), h: r1(r.height), detail: uniq[u].kind });
          g.n += 1;
        });
      });
    });
    return groups;
  };

  // ---- 6. heights -------------------------------------------------------------------------
  C.heights = function (only) {
    return eachFrame(function (frame, scene, fr) {
      function box(sel) { var e = frame.querySelector(sel); if (!e) return null; var r = e.getBoundingClientRect(); return { y: r1(r.top - fr.top), h: r1(r.height) }; }
      var main = frame.querySelector(".e-main");
      var out = { scene: scene, page: r1(frame.querySelector(".frame-page").getBoundingClientRect().height), bar: box(".e-bar"), main: box(".e-main"), composer: box(".e-composer"), strip: box(".e-strip-band"), card: box(".e-card"), below: box(".e-below"), sheet: box(".e-sheet") };
      if (main) {
        var mr = main.getBoundingClientRect();
        var covers = [".e-card", ".e-strip-band", ".e-below"].map(function (s) { return frame.querySelector(s); }).filter(Boolean).map(function (e) { return e.getBoundingClientRect(); });
        var msgs = Array.prototype.slice.call(main.querySelectorAll(".e-msg"));
        var full = 0, part = 0, under = 0, off = 0;
        msgs.forEach(function (m) {
          var r = m.getBoundingClientRect();
          if (r.bottom <= mr.top + 0.5) { off += 1; return; }
          var cov = covers.some(function (c) { return Math.min(c.bottom, r.bottom) - Math.max(c.top, r.top) > 0.6 && Math.min(c.right, r.right) - Math.max(c.left, r.left) > 0.6; });
          if (cov) { under += 1; return; }
          if (r.top >= mr.top - 0.5 && r.bottom <= mr.bottom + 0.5) full += 1; else part += 1;
        });
        out.msgs = { total: msgs.length, full: full, partly: part, underSomething: under, scrolledOff: off };
        if (msgs.length) { var last = msgs[msgs.length - 1].getBoundingClientRect(); out.lastMsg = { y: r1(last.top - fr.top), bottom: r1(last.bottom - fr.top), toMainBottom: r1(mr.bottom - last.bottom) }; }
        out.silence = Array.prototype.map.call(main.querySelectorAll(".e-silence"), function (s) { var r = s.getBoundingClientRect(); return { min: Number(s.getAttribute("data-silence-min")), h: r1(r.height), y: r1(r.top - fr.top), ticks: s.querySelectorAll(".e-hbar-tick").length }; });
        out.changeRows = main.querySelectorAll(".e-change").length;
        var tr = main.querySelector(".e-transcript");
        if (tr) out.listPadBottom = getComputedStyle(tr).paddingBottom;
      }
      return out;
    }, only);
  };

  // ---- 7. words ---------------------------------------------------------------------------
  C.words = function () {
    var uniq = {};
    eachFrame(function (frame, scene) {
      var model = modelOf(scene);
      var strings = [];
      (function walk(v, path) {
        if (v === null || v === undefined) return;
        if (typeof v === "string") strings.push({ s: v, path: path });
        else if (typeof v === "number") strings.push({ s: String(v), path: path });
        else if (Array.isArray(v)) v.forEach(function (x, i) { walk(x, path + "[" + (i > 2 ? "n" : i) + "]"); });
        else if (typeof v === "object") Object.keys(v).forEach(function (k) { walk(v[k], path ? path + "." + k : k); });
      })(model, "");
      var walker = document.createTreeWalker(frame.querySelector(".frame-page"), NodeFilter.SHOW_TEXT);
      var n;
      while ((n = walker.nextNode())) {
        var t = n.nodeValue.trim();
        if (!t) continue;
        var exact = strings.filter(function (x) { return x.s === t; })[0];
        var part = exact ? null : strings.filter(function (x) { return x.s.indexOf(t) >= 0; })[0];
        var src = exact ? exact.path : part ? "part of " + part.path : "NOT IN THE MODEL";
        var k = t.slice(0, 70) + " <= " + src.replace(/\[\d+\]|\[n\]/g, "[]");
        if (!uniq[k]) uniq[k] = { n: 0, scene: scene, cls: cls(n.parentElement).split(" ")[0] };
        uniq[k].n += 1;
      }
    });
    var notIn = [], ui = [], bySource = {};
    Object.keys(uniq).forEach(function (k) {
      var src = k.split(" <= ")[1];
      if (src === "NOT IN THE MODEL") notIn.push({ text: k.split(" <= ")[0], scene: uniq[k].scene, cls: uniq[k].cls });
      bySource[src] = (bySource[src] || 0) + uniq[k].n;
      if (!/^messages\[\]\.text$|^room\.members\[\]\.(nickname|label)$|senderNickname/.test(src)) ui.push(k + "  (" + uniq[k].cls + ", " + uniq[k].scene + ", x" + uniq[k].n + ")");
    });
    return { appearance: appearance(), notInTheModel: notIn, bySource: bySource, ui: ui };
  };

  // ---- colours in use ---------------------------------------------------------------------
  C.colors = function () {
    var o = {};
    function note(c, what, el) {
      if (!c || c.a === 0) return;
      var k = hex(c);
      var g = o[k] || (o[k] = { hsl: hsl(c), n: 0, uses: {} });
      g.n += 1;
      var u = what + " " + cls(el).split(" ").slice(0, 2).join(".");
      g.uses[u] = (g.uses[u] || 0) + 1;
    }
    Array.prototype.forEach.call(document.querySelectorAll(".frame-page *"), function (el) {
      var cs = getComputedStyle(el);
      var hasText = Array.prototype.some.call(el.childNodes, function (n) { return n.nodeType === 3 && n.nodeValue.trim(); });
      if (hasText) note(parse(cs.color), "text", el);
      note(parse(cs.backgroundColor), "fill", el);
      ["Top", "Right", "Bottom", "Left"].forEach(function (side) {
        if (parseFloat(cs["border" + side + "Width"]) > 0 && cs["border" + side + "Style"] !== "none") note(parse(cs["border" + side + "Color"]), "edge", el);
      });
      if (cs.textDecorationLine !== "none" && hasText) note(parse(cs.textDecorationColor), "decoration", el);
      if (cs.boxShadow !== "none") { var m = /rgba?\([^)]+\)/.exec(cs.boxShadow); if (m) note(parse(m[0]), "shadow", el); }
      if (parseFloat(cs.outlineWidth) > 0 && cs.outlineStyle !== "none") note(parse(cs.outlineColor), "outline", el);
    });
    Object.keys(o).forEach(function (k) {
      var uses = Object.keys(o[k].uses).sort(function (a, b) { return o[k].uses[b] - o[k].uses[a]; });
      o[k].uses = uses.map(function (u) { return u + " x" + o[k].uses[u]; });
    });
    return { appearance: appearance(), colors: o };
  };

  // ---- 3 (round 2). invented things, scene by scene ------------------------------------------
  C.things = function () {
    return eachFrame(function (frame, scene, fr) {
      var m = modelOf(scene);
      var page = frame.querySelector(".e-page");
      function n(sel) { return frame.querySelectorAll(sel).length; }
      var strata = frame.querySelector(".e-strata");
      var out = { scene: scene };
      if (m.room) {
        out.room = { ageMs: m.room.ageMs, ageMin: r1(m.room.ageMs / 60000), ageText: m.room.ageText, began: m.room.beganAtShort, members: m.room.memberCount, here: m.room.liveCount, away: m.room.awayCount, id: m.room.id };
        out.size = m.sayNew.roomReach;
      }
      out.lineWidth = page ? page.getAttribute("data-line-width") : null;
      if (strata) {
        out.rungs = Number(strata.getAttribute("data-rungs"));
        var bars = Array.prototype.map.call(strata.querySelectorAll(".e-hbar"), function (b) { var r = b.getBoundingClientRect(); return r1(r.top - fr.top) + ":" + r1(r.height); });
        out.rungBars = bars.length; out.lastRung = bars[bars.length - 1];
        out.strataBottom = r1(strata.getBoundingClientRect().bottom - fr.top);
      }
      out.silences = Array.prototype.map.call(frame.querySelectorAll(".e-silence"), function (s) { return s.getAttribute("data-silence-min") + "min/" + r1(s.getBoundingClientRect().height) + "px/" + s.querySelectorAll(".e-hbar-tick").length + "ticks"; });
      out.knots = n(".e-msg .e-knot"); out.ownRows = n(".e-msg-own"); out.ownHeads = n(".e-msg-own.e-msg-head");
      out.status = Array.prototype.map.call(frame.querySelectorAll(".e-status, .e-strip, .e-empty-conn"), function (s) { var g = s.querySelector(".e-sg"); return cls(s).split(" ").slice(0, 2).join(".") + ":" + (g ? cls(g).split(" ")[1] : "-"); });
      out.card = (function () { var c = frame.querySelector(".e-card"); return c ? cls(c) + " glyph " + cls(c.querySelector(".e-glyph")) : null; })();
      out.changeRows = Array.prototype.map.call(frame.querySelectorAll(".e-change"), function (c) { return cls(c) + " marks=" + c.querySelectorAll(".e-mark").length; });
      out.empty = { seek: n(".e-seek"), gap: n(".e-gutter-gap"), inkBar: n(".e-hbar-ink"), stub: n(".e-stub"), dotted: n(".e-vline-dotted") };
      if (m.nearest) {
        var there = frame.querySelector(".e-bc-there");
        out.nearest = { model: m.nearest, thereCell: there ? there.style.left + "," + there.style.top : null, persons: n(".e-person"), count: (frame.querySelector(".e-nearest-count") || {}).textContent, dist: (frame.querySelector(".e-nearest-dist") || {}).textContent };
      }
      if (frame.querySelector(".e-slots")) out.slots = { left: n(".e-slot-left"), all: n(".e-slot"), model: m.another && m.another.changesLeft, mayPress: m.another && m.another.mayPress };
      out.composer = { turn: cls(frame.querySelector(".e-turn")), baseline: cls(frame.querySelector(".e-baseline")), send: cls(frame.querySelector(".e-send")), conn: m.connection.state };
      out.another = m.another ? { changesLeft: m.another.changesLeft, mayPress: m.another.mayPress } : null;
      out.fewMarks = n(".e-few .e-mark");
      return out;
    });
  };

  // ---- 4 (round 2). members' marks --------------------------------------------------------------
  var MARKS = (function () {
    function bit(r, c) { return 1 << (r * 3 + c); }
    function has(m, r, c) { return (m & bit(r, c)) !== 0; }
    function rot(m) { var o = 0; for (var r = 0; r < 3; r++) for (var c = 0; c < 3; c++) if (has(m, r, c)) o |= bit(c, 2 - r); return o; }
    function flip(m) { var o = 0; for (var r = 0; r < 3; r++) for (var c = 0; c < 3; c++) if (has(m, r, c)) o |= bit(r, 2 - c); return o; }
    function pop(m) { var n = 0; while (m) { n += m & 1; m >>= 1; } return n; }
    function canonical(m) { var best = m, x = m; for (var i = 0; i < 4; i++) { x = rot(x); best = Math.min(best, x, flip(x)); } return best; }
    function connected(m) {
      var start = 0; while (!(m & (1 << start))) start++;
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
    var firsts = [], rest = [];
    [4, 5, 3, 6].forEach(function (k) {
      for (var m = 1; m < 512; m++) { if (pop(m) !== k || !connected(m)) continue; if (canonical(m) === m) firsts.push(m); else rest.push(m); }
    });
    return { list: firsts.concat(rest), firsts: firsts.length, rot: rot, flip: flip, pop: pop };
  })();
  function shiftKey(m) {
    // The same shape wherever it sits in the 3 by 3 box: moved to the top left.
    var rows = [0, 1, 2].map(function (r) { return (m >> (r * 3)) & 7; });
    while (rows[0] === 0) { rows.shift(); rows.push(0); }
    while (!(rows[0] & 1) && !(rows[1] & 1) && !(rows[2] & 1)) rows = rows.map(function (x) { return x >> 1; });
    return rows[0] | (rows[1] << 3) | (rows[2] << 6);
  }
  function freeKey(m) {
    var best = 1e9, x = m;
    for (var i = 0; i < 4; i++) { x = MARKS.rot(x); best = Math.min(best, shiftKey(x), shiftKey(MARKS.flip(x))); }
    return best;
  }
  function art(m) { return [0, 1, 2].map(function (r) { return [0, 1, 2].map(function (c) { return m & (1 << (r * 3 + c)) ? "#" : "."; }).join(""); }).join("/"); }
  function ham(a, b) { return MARKS.pop(a ^ b); }
  C.marksSet = function () {
    var L = MARKS.list;
    return {
      size: L.length, firsts: MARKS.firsts, distinctMasks: Object.keys(count(L, String)).length,
      distinctWhereverPlaced: Object.keys(count(L, function (m) { return String(shiftKey(m)); })).length,
      distinctTurnedMirroredOrMoved: Object.keys(count(L, function (m) { return String(freeKey(m)); })).length,
      firstsDistinctWhereverPlaced: Object.keys(count(L.slice(0, MARKS.firsts), function (m) { return String(shiftKey(m)); })).length,
      firstsDistinctFree: Object.keys(count(L.slice(0, MARKS.firsts), function (m) { return String(freeKey(m)); })).length,
      first30: L.slice(0, 30).map(function (m, i) { return i + ":" + art(m) + " n" + MARKS.pop(m); }),
    };
  };
  /** The marks of one scene's room: from the model's cue numbers, and against what is drawn. */
  C.roomMarks = function (scene) {
    var m = modelOf(scene);
    var mem = m.room.members.map(function (x) {
      var mask = MARKS.list[x.cue % MARKS.list.length];
      return { name: x.nickname, cue: x.cue, away: x.isAway, reader: x.isReader, mask: mask, series: Math.floor(x.cue / MARKS.list.length), art: art(mask), cells: MARKS.pop(mask), shift: shiftKey(mask), free: freeKey(mask) };
    });
    var cues = mem.map(function (x) { return x.cue; });
    var sameMark = [], sameShapeMoved = [], sameTurned = [], minHam = 99, hamPairs = { 1: 0, 2: 0 }, ham2 = [];
    for (var i = 0; i < mem.length; i++) for (var j = i + 1; j < mem.length; j++) {
      var a = mem[i], b = mem[j];
      if (a.mask === b.mask && a.series === b.series) sameMark.push(a.name + " = " + b.name);
      else if (a.mask === b.mask) sameMark.push(a.name + " ~ " + b.name + " (same shape, one with a bar)");
      else if (a.shift === b.shift) sameShapeMoved.push(a.name + " " + a.art + "  vs  " + b.name + " " + b.art);
      else if (a.free === b.free) sameTurned.push(a.name + " " + a.art + "  vs  " + b.name + " " + b.art);
      var h = ham(a.mask, b.mask);
      if (a.mask !== b.mask) { minHam = Math.min(minHam, h); if (h <= 2) { hamPairs[h] += 1; if (ham2.length < 12 && h === 1) ham2.push(a.name + " " + a.art + " / " + b.name + " " + b.art); } }
    }
    // Against the page: every drawn mark with a cue, read back from its squares.
    var frame = Array.prototype.filter.call(document.querySelectorAll(".frame"), function (f) { return f.getAttribute("data-scene") === scene; })[0];
    var drawn = 0, wrong = [], sizes = {}, hollow = 0;
    Array.prototype.forEach.call(frame.querySelectorAll(".e-mark[data-cue]"), function (node) {
      var cue = Number(node.getAttribute("data-cue"));
      var side = parseFloat(node.style.width);
      var geo = { 14: [4, 1], 17: [5, 1], 20: [6, 1], 64: [20, 2] }[side];
      sizes[side] = (sizes[side] || 0) + 1;
      if (node.classList.contains("e-mark-away")) hollow += 1;
      var second = Math.floor(cue / MARKS.list.length) % 2 === 1;
      var mask = 0, shrink = Math.round(geo[0] / 2) + 1;
      Array.prototype.forEach.call(node.querySelectorAll(".e-cell"), function (cell) {
        if (cell.classList.contains("e-cell-bar")) return;
        var c = Math.round(parseFloat(cell.style.left) / (geo[0] + geo[1]));
        var top = parseFloat(cell.style.top);
        var r = Math.round((second ? top * side / (side - shrink - 1) : top) / (geo[0] + geo[1]));
        mask |= 1 << (r * 3 + c);
      });
      drawn += 1;
      if (mask !== MARKS.list[cue % MARKS.list.length]) wrong.push(cue);
      if (second !== !!node.querySelector(".e-cell-bar")) wrong.push("bar " + cue);
    });
    return {
      scene: scene, members: mem.length, cueMin: Math.min.apply(null, cues), cueMax: Math.max.apply(null, cues), distinctCues: Object.keys(count(cues, String)).length,
      distinctMarks: Object.keys(count(mem, function (x) { return x.mask + "/" + x.series; })).length,
      distinctShapesIgnoringBar: Object.keys(count(mem, function (x) { return String(x.mask); })).length,
      distinctWhereverPlaced: Object.keys(count(mem, function (x) { return String(x.shift); })).length,
      distinctTurnedMirroredOrMoved: Object.keys(count(mem, function (x) { return String(x.free); })).length,
      withBar: mem.filter(function (x) { return x.series % 2 === 1; }).length,
      cellsHistogram: count(mem, function (x) { return String(x.cells); }),
      sameMark: sameMark.slice(0, 10), sameMarkCount: sameMark.length,
      sameShapeMovedCount: sameShapeMoved.length, sameShapeMoved: sameShapeMoved.slice(0, 12),
      sameTurnedCount: sameTurned.length, sameTurned: sameTurned.slice(0, 6),
      minSquaresDifferent: minHam, pairsOneSquareApart: hamPairs[1], pairsTwoSquaresApart: hamPairs[2], oneSquareApart: ham2,
      drawnMarks: drawn, drawnSizes: sizes, drawnHollow: hollow, drawnWrong: wrong,
      list: mem.length <= 20 ? mem.map(function (x) { return x.cue + " " + x.name + " " + x.art + (x.away ? " away" : "") + (x.reader ? " reader" : ""); }) : undefined,
    };
  };

  // ---- hanging outside a parent ----------------------------------------------------------------
  C.hanging = function () {
    var o = {};
    eachFrame(function (frame, scene, fr) {
      Array.prototype.forEach.call(frame.querySelectorAll(".frame-page .e-root *"), function (el) {
        var p = el.parentElement;
        var r = el.getBoundingClientRect(), q = p.getBoundingClientRect();
        if (r.width < 0.5 && r.height < 0.5) return;
        var cs = getComputedStyle(el);
        if (cs.display === "inline") return;
        var out = { l: q.left - r.left, t: q.top - r.top, r: r.right - q.right, b: r.bottom - q.bottom };
        var worst = Math.max(out.l, out.t, out.r, out.b);
        if (worst > 0.6) {
          var k = cls(p).split(" ")[0] + " > " + cls(el).split(" ").slice(0, 2).join(".");
          var g = o[k] || (o[k] = { n: 0, worst: 0, scene: scene, sides: "" });
          g.n += 1;
          if (worst > g.worst) { g.worst = r1(worst); g.scene = scene; g.sides = ["l", "t", "r", "b"].filter(function (s) { return out[s] > 0.6; }).map(function (s) { return s + r1(out[s]); }).join(" "); }
        }
      });
    });
    return o;
  };

  C.loaded = true;
})();
