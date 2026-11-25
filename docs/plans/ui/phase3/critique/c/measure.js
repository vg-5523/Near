/*
 * The critic's measuring script for direction C. Loaded into the sheet page by
 * a script tag from the critic's own browser session; it reads the drawn page
 * and changes no file. window.__measure() fills window.__R and returns a summary.
 */
(function () {
  "use strict";

  // ---- colour ----------------------------------------------------------------
  function parseColor(str) {
    var m = /rgba?\(([^)]+)\)/.exec(str || "");
    if (!m) return [0, 0, 0, 0];
    var p = m[1].split(/[,\s\/]+/).filter(Boolean).map(Number);
    return [p[0], p[1], p[2], p.length > 3 ? p[3] : 1];
  }
  function over(top, bottom) {
    var a = top[3];
    return [top[0] * a + bottom[0] * (1 - a), top[1] * a + bottom[1] * (1 - a), top[2] * a + bottom[2] * (1 - a), 1];
  }
  function lum(c) {
    function f(v) { v /= 255; return v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }
    return 0.2126 * f(c[0]) + 0.7152 * f(c[1]) + 0.0722 * f(c[2]);
  }
  function ratio(a, b) {
    var la = lum(a), lb = lum(b);
    var hi = Math.max(la, lb), lo = Math.min(la, lb);
    return Math.round(((hi + 0.05) / (lo + 0.05)) * 100) / 100;
  }
  function hex(c) {
    function h(v) { return ("0" + Math.round(v).toString(16)).slice(-2); }
    return "#" + h(c[0]) + h(c[1]) + h(c[2]);
  }
  /** Composite the backgrounds of stack[from..end], bottom up, over white. */
  function compositeBelow(stack, from) {
    var c = [255, 255, 255, 1];
    for (var i = stack.length - 1; i >= from; i -= 1) {
      var cs = getComputedStyle(stack[i]);
      var bg = parseColor(cs.backgroundColor);
      var op = parseFloat(cs.opacity);
      if (bg[3] > 0) c = over([bg[0], bg[1], bg[2], bg[3] * (isNaN(op) ? 1 : op)], c);
    }
    return c;
  }

  // ---- geometry --------------------------------------------------------------
  function rel(r, f) {
    return { x: Math.round((r.left - f.left) * 10) / 10, y: Math.round((r.top - f.top) * 10) / 10, w: Math.round(r.width * 10) / 10, h: Math.round(r.height * 10) / 10 };
  }
  function clipRectOf(el, frame) {
    var clip = frame.getBoundingClientRect();
    var c = { left: clip.left, top: clip.top, right: clip.right, bottom: clip.bottom };
    var by = [];
    var n = el.parentElement;
    while (n && n !== frame.parentElement) {
      var cs = getComputedStyle(n);
      if (cs.overflowX !== "visible" || cs.overflowY !== "visible") {
        var r = n.getBoundingClientRect();
        var before = [c.left, c.top, c.right, c.bottom].join();
        c.left = Math.max(c.left, r.left + n.clientLeft);
        c.top = Math.max(c.top, r.top + n.clientTop);
        c.right = Math.min(c.right, r.left + n.clientLeft + n.clientWidth);
        c.bottom = Math.min(c.bottom, r.top + n.clientTop + n.clientHeight);
        if (before !== [c.left, c.top, c.right, c.bottom].join()) by.push(n);
      }
      n = n.parentElement;
    }
    c.by = by;
    return c;
  }
  function visibleFraction(r, c) {
    var w = Math.min(r.right, c.right) - Math.max(r.left, c.left);
    var h = Math.min(r.bottom, c.bottom) - Math.max(r.top, c.top);
    if (w <= 0 || h <= 0) return 0;
    var area = r.width * r.height;
    return area > 0 ? Math.round(((w * h) / area) * 100) / 100 : 0;
  }
  function tag(el) {
    if (!el) return "?";
    var cls = typeof el.className === "string" ? el.className.trim().replace(/\s+/g, ".") : "";
    return el.tagName.toLowerCase() + (cls ? "." + cls : "");
  }
  function path(el, stop) {
    var out = [];
    var n = el;
    while (n && n !== stop && out.length < 4) { out.unshift(tag(n)); n = n.parentElement; }
    return out.join(" > ");
  }

  // ---- text ------------------------------------------------------------------
  var GLYPHS = ["›", "✓", "×", "!", "↻", "→", "↓", "◎", "+", "−", "·"];
  function textLines(frame) {
    var page = frame.querySelector(".frame-page");
    var f = frame.getBoundingClientRect();
    var walker = document.createTreeWalker(page, NodeFilter.SHOW_TEXT);
    var lines = [];
    var node;
    var nodeIndex = 0;
    while ((node = walker.nextNode())) {
      var raw = node.nodeValue;
      if (!raw || !raw.trim()) continue;
      var parent = node.parentElement;
      var cs = getComputedStyle(parent);
      if (cs.display === "none" || cs.visibility === "hidden") continue;
      var range = document.createRange();
      range.selectNodeContents(node);
      var rects = Array.prototype.slice.call(range.getClientRects()).filter(function (r) { return r.width > 0.5 && r.height > 0.5; });
      if (!rects.length) { lines.push({ nodeIndex: nodeIndex, text: raw.trim(), parent: parent, noRect: true }); nodeIndex += 1; continue; }
      var clip = clipRectOf(parent, frame);
      var size = parseFloat(cs.fontSize);
      var weight = parseInt(cs.fontWeight, 10);
      rects.forEach(function (r, li) {
        var vis = visibleFraction(r, clip);
        var entry = {
          nodeIndex: nodeIndex, line: li, linesInNode: rects.length, text: raw.trim(), parent: parent, parentTag: tag(parent), path: path(parent, page),
          rect: r, rel: rel(r, f), visible: vis, clippedBy: vis < 0.99 ? clip.by.map(tag) : [],
          fontSize: size, fontWeight: weight, lineHeight: cs.lineHeight,
          isLarge: size >= 24 || (size >= 18.5 && weight >= 700),
          isGlyph: GLYPHS.indexOf(raw.trim()) >= 0,
        };
        if (vis > 0) {
          // Sample inside the visible part of the line.
          var x = (Math.max(r.left, clip.left) + Math.min(r.right, clip.right)) / 2;
          var y = (Math.max(r.top, clip.top) + Math.min(r.bottom, clip.bottom)) / 2;
          var stack = document.elementsFromPoint(x, y);
          var idx = stack.indexOf(parent);
          entry.hit = idx >= 0;
          if (idx >= 0) {
            var covering = stack.slice(0, idx).filter(function (e) { return !parent.contains(e) && parseColor(getComputedStyle(e).backgroundColor)[3] > 0; });
            entry.coveredBy = covering.map(tag);
            var ground = compositeBelow(stack, idx);
            var ink = over(parseColor(cs.color), ground);
            entry.ink = hex(ink);
            entry.ground = hex(ground);
            entry.contrast = ratio(ink, ground);
            entry.need = entry.isLarge ? 3 : 4.5;
          } else {
            entry.coveredBy = stack.slice(0, 3).map(tag);
          }
        }
        lines.push(entry);
      });
      nodeIndex += 1;
    }
    return lines;
  }

  // ---- marks -----------------------------------------------------------------
  var MARKS = [
    ".c-mark", ".c-me", ".c-me-dot", ".c-tone-quiet", ".c-tone-warning", ".c-tone-danger", ".c-st-pending",
    ".c-away-ring", ".c-ring-outer", ".c-ring-mid", ".c-ring-inner", ".c-reach", ".c-you", ".c-you-hollow",
    ".c-btn-accent", ".c-btn-outline", ".c-btn-off", ".c-btn-ghost", ".c-field", ".c-send", ".c-bubble", ".c-newbelow",
    ".c-dock", ".c-dock-icon", ".c-band", ".c-id-new", ".c-composer-off", ".c-sheet", ".c-panel", ".c-compact-rule", ".c-panel-rule",
    ".c-mrow", ".c-composer",
  ];
  function markOf(el, frame, sel) {
    var f = frame.getBoundingClientRect();
    var r = el.getBoundingClientRect();
    var cs = getComputedStyle(el);
    var clip = clipRectOf(el, frame);
    var vis = visibleFraction(r, clip);
    var out = { sel: sel, tag: tag(el), rel: rel(r, f), visible: vis };
    if (vis < 0.99 || r.width < 1 || r.height < 1) return out;
    var cx = r.left + r.width / 2, cy = r.top + r.height / 2;
    var stackC = document.elementsFromPoint(cx, cy);
    var idxC = stackC.indexOf(el);
    var covered = idxC < 0 ? stackC.slice(0, 2).map(tag) : stackC.slice(0, idxC).filter(function (e) { return !el.contains(e) && parseColor(getComputedStyle(e).backgroundColor)[3] > 0; }).map(tag);
    out.coveredAtCentre = covered;
    var bw = parseFloat(cs.borderTopWidth) || 0;
    var bwL = parseFloat(cs.borderLeftWidth) || 0;
    // Outside ground: 2 px above the top edge, at the horizontal middle.
    var stackOut = document.elementsFromPoint(cx, r.top - 2);
    var outside = compositeBelow(stackOut, 0);
    out.outside = hex(outside);
    var bg = parseColor(cs.backgroundColor);
    var behind = idxC >= 0 ? compositeBelow(stackC, idxC + 1) : outside;
    var inside = bg[3] > 0 ? over(bg, behind) : behind;
    out.behind = hex(behind);
    if (bg[3] > 0) {
      out.fill = hex(inside);
      out.fillVsOutside = ratio(inside, outside);
      out.fillVsBehind = ratio(inside, behind);
    }
    if (bw > 0 && cs.borderTopStyle !== "none") {
      var bc = over(parseColor(cs.borderTopColor), outside);
      out.border = hex(bc);
      out.borderStyle = cs.borderTopStyle;
      out.borderWidth = bw;
      out.borderVsOutside = ratio(bc, outside);
      out.borderVsInside = ratio(bc, inside);
    }
    if (bwL > 0 && cs.borderLeftStyle !== "none" && (cs.borderLeftColor !== cs.borderTopColor || bwL !== bw)) {
      var stackL = document.elementsFromPoint(r.left - 2, cy);
      var outL = compositeBelow(stackL, 0);
      var bl = over(parseColor(cs.borderLeftColor), outL);
      out.leftBorder = hex(bl);
      out.leftBorderWidth = bwL;
      out.leftBorderVsOutside = ratio(bl, outL);
      out.leftBorderVsInside = ratio(bl, inside);
    }
    return out;
  }

  // ---- pressables ------------------------------------------------------------
  var PRESS = "[data-press], [role=button], button, a[href], input, textarea, select";
  var LOOKS = ".c-field";
  function pressables(frame) {
    var f = frame.getBoundingClientRect();
    var layer = frame.querySelector(".c-layer");
    var seen = [];
    var list = [];
    function add(el, how) {
      if (seen.indexOf(el) >= 0) return;
      seen.push(el);
      var r = el.getBoundingClientRect();
      var clip = clipRectOf(el, frame);
      var vr = { left: Math.max(r.left, clip.left), top: Math.max(r.top, clip.top), right: Math.min(r.right, clip.right), bottom: Math.min(r.bottom, clip.bottom) };
      var cx = r.left + r.width / 2, cy = r.top + r.height / 2;
      var stack = document.elementsFromPoint(cx, cy);
      var top = stack[0];
      list.push({
        el: el, how: how, tag: tag(el), text: (el.textContent || "").trim().slice(0, 40), rect: r, rel: rel(r, f),
        visible: visibleFraction(r, clip), visW: Math.max(0, Math.round((vr.right - vr.left) * 10) / 10), visH: Math.max(0, Math.round((vr.bottom - vr.top) * 10) / 10),
        underLayer: !!layer && !layer.contains(el),
        topAtCentre: top ? (el.contains(top) || top === el ? "self" : tag(top)) : "none",
        ok: r.width >= 48 && r.height >= 48,
      });
    }
    Array.prototype.forEach.call(frame.querySelectorAll(PRESS), function (el) { add(el, "markup"); });
    Array.prototype.forEach.call(frame.querySelectorAll(LOOKS), function (el) { add(el, "looks"); });
    return list;
  }
  function gap(a, b) {
    var dx = Math.max(0, a.left - b.right, b.left - a.right);
    var dy = Math.max(0, a.top - b.bottom, b.top - a.bottom);
    if (dx > 0 && dy > 0) return Math.round(Math.sqrt(dx * dx + dy * dy) * 10) / 10;
    return Math.round(Math.max(dx, dy) * 10) / 10;
  }

  // ---- boxes -----------------------------------------------------------------
  function boxes(frame) {
    var page = frame.querySelector(".c-page");
    var f = frame.getBoundingClientRect();
    var out = { overflowing: [], outsideParent: [] };
    if (!page) return out;
    Array.prototype.forEach.call(page.querySelectorAll("*"), function (el) {
      var cs = getComputedStyle(el);
      if (cs.display === "none") return;
      if (el.scrollWidth > el.clientWidth + 1 || el.scrollHeight > el.clientHeight + 1) {
        if (cs.display !== "inline") out.overflowing.push({ tag: tag(el), scrollW: el.scrollWidth, clientW: el.clientWidth, scrollH: el.scrollHeight, clientH: el.clientHeight, overflow: cs.overflowX + "/" + cs.overflowY, rel: rel(el.getBoundingClientRect(), f) });
      }
      var p = el.parentElement;
      if (!p || el === page) return;
      var r = el.getBoundingClientRect();
      var pr = p.getBoundingClientRect();
      if (r.width < 0.5 || r.height < 0.5) return;
      var dx = Math.max(pr.left - r.left, r.right - pr.right);
      var dy = Math.max(pr.top - r.top, r.bottom - pr.bottom);
      if (dx > 0.6 || dy > 0.6) out.outsideParent.push({ tag: tag(el), parent: tag(p), position: cs.position, byX: Math.round(dx * 10) / 10, byY: Math.round(dy * 10) / 10, rel: rel(r, f), text: (el.textContent || "").trim().slice(0, 30) });
    });
    return out;
  }

  // ---- heights ---------------------------------------------------------------
  function heights(frame) {
    var f = frame.getBoundingClientRect();
    var page = frame.querySelector(".c-page");
    function h(sel) { var e = page.querySelector(sel); return e ? rel(e.getBoundingClientRect(), f) : null; }
    var out = { page: h(".c-page") || rel(page.getBoundingClientRect(), f), panel: h(".c-panel"), band: h(".c-band"), room: h(".c-room"), changes: h(".c-changes"), id: h(".c-id"), stream: h(".c-stream"), dock: h(".c-dock") || h(".c-dock-float"), composer: h(".c-composer"), wait: h(".c-wait") };
    var stream = page.querySelector(".c-stream");
    if (stream) {
      var sr = stream.getBoundingClientRect();
      var cs = getComputedStyle(stream);
      out.streamInner = Math.round((stream.clientHeight - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom)) * 10) / 10;
      var msgs = stream.querySelectorAll(".c-other-text, .c-bubble");
      var full = 0, part = 0, hidden = 0;
      Array.prototype.forEach.call(msgs, function (m) {
        var r = m.getBoundingClientRect();
        if (r.top >= sr.top - 0.5 && r.bottom <= sr.bottom + 0.5) full += 1;
        else if (r.bottom <= sr.top || r.top >= sr.bottom) hidden += 1;
        else part += 1;
      });
      out.messages = { total: msgs.length, full: full, partial: part, hidden: hidden };
      var groups = stream.querySelectorAll(".c-other, .c-own");
      var gfull = 0;
      Array.prototype.forEach.call(groups, function (g) { var r = g.getBoundingClientRect(); if (r.top >= sr.top - 0.5 && r.bottom <= sr.bottom + 0.5) gfull += 1; });
      out.groups = { total: groups.length, full: gfull };
      var last = msgs.length ? msgs[msgs.length - 1].getBoundingClientRect() : null;
      out.lastMessage = last ? { rel: rel(last, f), fullyInStream: last.top >= sr.top - 0.5 && last.bottom <= sr.bottom + 0.5 } : null;
      var list = stream.querySelector(".c-list");
      out.listHeight = list ? Math.round(list.getBoundingClientRect().height * 10) / 10 : 0;
    }
    return out;
  }

  // ---- computed-style scan for the rules -------------------------------------
  function ruleScan(frame) {
    var out = {};
    function note(kind, value, el) {
      var k = kind + ": " + value;
      if (!out[k]) out[k] = { count: 0, example: tag(el) };
      out[k].count += 1;
    }
    var root = frame.querySelector(".frame-page");
    Array.prototype.forEach.call(root.querySelectorAll("*"), function (el) {
      var cs = getComputedStyle(el);
      note("display", cs.display, el);
      if (cs.position !== "static") note("position", cs.position, el);
      if (cs.float !== "none") note("float", cs.float, el);
      if (cs.boxShadow !== "none") note("boxShadow", cs.boxShadow, el);
      if (cs.textShadow !== "none") note("textShadow", cs.textShadow, el);
      if (cs.backgroundImage !== "none") note("backgroundImage", cs.backgroundImage, el);
      if (cs.filter !== "none") note("filter", cs.filter, el);
      if (cs.backdropFilter && cs.backdropFilter !== "none") note("backdropFilter", cs.backdropFilter, el);
      if (cs.mixBlendMode !== "normal") note("mixBlendMode", cs.mixBlendMode, el);
      if (cs.transform !== "none") note("transform", cs.transform, el);
      if (parseFloat(cs.opacity) !== 1) note("opacity", cs.opacity, el);
      if (cs.textOverflow !== "clip") note("textOverflow", cs.textOverflow, el);
      if (cs.webkitLineClamp && cs.webkitLineClamp !== "none") note("lineClamp", cs.webkitLineClamp, el);
      if (cs.whiteSpace !== "normal") note("whiteSpace", cs.whiteSpace, el);
      ["::before", "::after"].forEach(function (ps) {
        var c = getComputedStyle(el, ps).content;
        if (c && c !== "none" && c !== "normal") note("pseudo" + ps, c, el);
      });
      note("fontWeight", cs.fontWeight, el);
      note("fontFamily", cs.fontFamily, el);
    });
    return out;
  }

  // ---- words -----------------------------------------------------------------
  function flatten(value, into, key) {
    if (value === null || value === undefined) return;
    if (typeof value === "string" || typeof value === "number") into.push({ key: key, text: String(value) });
    else if (Array.isArray(value)) value.forEach(function (v, i) { flatten(v, into, key + "[" + i + "]"); });
    else if (typeof value === "object") Object.keys(value).forEach(function (k) { flatten(value[k], into, key ? key + "." + k : k); });
  }
  function words(frame, sceneName) {
    var scene = window.SCENES.filter(function (s) { return s.name === sceneName; })[0];
    var model = window.pageModel(scene);
    var strings = [];
    flatten(model, strings, "");
    var page = frame.querySelector(".c-page");
    var walker = document.createTreeWalker(page, NodeFilter.SHOW_TEXT);
    var node;
    var unknown = [];
    var sources = {};
    while ((node = walker.nextNode())) {
      var t = node.nodeValue.trim();
      if (!t) continue;
      if (GLYPHS.indexOf(t) >= 0) { sources["glyph " + t] = (sources["glyph " + t] || 0) + 1; continue; }
      var from = strings.filter(function (s) { return s.text.indexOf(t) >= 0; });
      if (!from.length) unknown.push(t);
      else {
        var top = from[0].key.split(".").slice(0, 2).join(".").replace(/\[\d+\]/g, "[]");
        sources[top] = (sources[top] || 0) + 1;
      }
    }
    var whole = page.textContent;
    var notDrawn = [];
    ["say", "sayNew"].forEach(function (group) {
      Object.keys(model[group]).forEach(function (k) {
        var v = model[group][k];
        if (v !== null && whole.indexOf(v) < 0) notDrawn.push(group + "." + k);
      });
    });
    return { unknown: unknown, sources: sources, notDrawn: notDrawn, notHeldToday: model.notHeldToday };
  }

  // ---- run -------------------------------------------------------------------
  window.__measure = function () {
    var root = document.documentElement;
    var appearance = root.getAttribute("data-appearance");
    var R = { appearance: appearance, hash: root.getAttribute("data-hash"), scenes: {} };
    var frames = Array.prototype.slice.call(document.querySelectorAll(".frame"));
    frames.forEach(function (frame) {
      var name = frame.getAttribute("data-scene");
      window.scrollTo(0, frame.getBoundingClientRect().top + window.scrollY - 10);
      var f = frame.getBoundingClientRect();
      var S = { inView: f.top >= 0 && f.bottom <= window.innerHeight };
      S.lines = textLines(frame);
      S.marks = [];
      MARKS.forEach(function (sel) {
        Array.prototype.forEach.call(frame.querySelectorAll(sel), function (el) { S.marks.push(markOf(el, frame, sel)); });
      });
      S.press = pressables(frame);
      S.gaps = [];
      for (var i = 0; i < S.press.length; i += 1) {
        for (var j = i + 1; j < S.press.length; j += 1) {
          var a = S.press[i], b = S.press[j];
          if (a.underLayer !== b.underLayer) continue;
          var nested = a.el.contains(b.el) || b.el.contains(a.el);
          var g = gap(a.rect, b.rect);
          if (nested || g < 8) S.gaps.push({ a: a.tag + " '" + a.text + "'", b: b.tag + " '" + b.text + "'", gap: g, nested: nested, underLayer: a.underLayer });
        }
      }
      S.boxes = boxes(frame);
      S.heights = frame.querySelector(".c-page") ? heights(frame) : null;
      S.rules = ruleScan(frame);
      S.words = words(frame, name);
      // Text overlaps: visible lines of different text nodes whose rectangles intersect.
      S.overlaps = [];
      var vis = S.lines.filter(function (l) { return l.rect && l.visible > 0 && l.hit && !(l.coveredBy && l.coveredBy.length); });
      for (var p = 0; p < vis.length; p += 1) {
        for (var q = p + 1; q < vis.length; q += 1) {
          var A = vis[p], B = vis[q];
          if (A.nodeIndex === B.nodeIndex) continue;
          var w = Math.min(A.rect.right, B.rect.right) - Math.max(A.rect.left, B.rect.left);
          var hh = Math.min(A.rect.bottom, B.rect.bottom) - Math.max(A.rect.top, B.rect.top);
          if (w > 1 && hh > 1) S.overlaps.push({ a: A.text.slice(0, 30), aTag: A.parentTag, b: B.text.slice(0, 30), bTag: B.parentTag, w: Math.round(w * 10) / 10, h: Math.round(hh * 10) / 10 });
        }
      }
      // Anything inside the top inset (0..40) or outside the page.
      S.inTopInset = S.lines.filter(function (l) { return l.rel && l.rel.y < 40 && l.visible > 0; }).map(function (l) { return { text: l.text.slice(0, 30), y: l.rel.y }; });
      R.scenes[name] = S;
    });
    window.scrollTo(0, 0);
    window.__R = R;
    var sum = { appearance: appearance, hash: R.hash, frames: frames.length, notInView: [], lines: 0, press: 0, marks: 0 };
    Object.keys(R.scenes).forEach(function (n) {
      var S = R.scenes[n];
      if (!S.inView) sum.notInView.push(n);
      sum.lines += S.lines.length; sum.press += S.press.length; sum.marks += S.marks.length;
    });
    return sum;
  };
})();
