/*
 * The critic's measuring script for direction f. It is loaded into the sheet
 * page (in the browser only; nothing on disk is changed) and reads computed
 * styles and drawn rectangles. Every function returns plain data.
 */
(function () {
  "use strict";
  var M = {};

  function parseColor(str) {
    var m = /rgba?\(([^)]+)\)/.exec(str || "");
    if (!m) return null;
    var p = m[1].split(/[,\s\/]+/).filter(Boolean).map(Number);
    return { r: p[0], g: p[1], b: p[2], a: p.length > 3 ? p[3] : 1 };
  }
  function over(top, bot) {
    var a = top.a;
    return { r: top.r * a + bot.r * (1 - a), g: top.g * a + bot.g * (1 - a), b: top.b * a + bot.b * (1 - a), a: 1 };
  }
  function lin(v) { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }
  function lum(c) { return 0.2126 * lin(c.r) + 0.7152 * lin(c.g) + 0.0722 * lin(c.b); }
  function ratio(a, b) { var la = lum(a), lb = lum(b); var hi = Math.max(la, lb), lo = Math.min(la, lb); return (hi + 0.05) / (lo + 0.05); }
  function hex(c) { function h(v) { return ("0" + Math.round(v).toString(16)).slice(-2); } return "#" + h(c.r) + h(c.g) + h(c.b); }
  function hsl(c) {
    var r = c.r / 255, g = c.g / 255, b = c.b / 255;
    var mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2, d = mx - mn, h = 0, s = 0;
    if (d > 0) {
      s = d / (1 - Math.abs(2 * l - 1));
      if (mx === r) h = ((g - b) / d) % 6; else if (mx === g) h = (b - r) / d + 2; else h = (r - g) / d + 4;
      h *= 60; if (h < 0) h += 360;
    }
    return { h: Math.round(h), s: Math.round(s * 100), l: Math.round(l * 100) };
  }
  M.parseColor = parseColor; M.ratio = ratio; M.hex = hex; M.hsl = hsl; M.over = over;

  function frames() { return Array.prototype.slice.call(document.querySelectorAll(".frame")); }
  function sceneOf(frame) { return frame.getAttribute("data-scene"); }
  function cls(el) { return (el.className && el.className.baseVal === undefined ? el.className : "") || el.tagName.toLowerCase(); }
  function r1(v) { return Math.round(v * 10) / 10; }
  function rel(rect, frame) {
    var f = frame.getBoundingClientRect();
    return { x: r1(rect.left - f.left), y: r1(rect.top - f.top), w: r1(rect.width), h: r1(rect.height) };
  }

  /* The ground behind an element: its ancestors' fills, composited, up to the frame. */
  function groundOf(el, includeSelf) {
    var stack = [];
    var n = includeSelf ? el : el.parentElement;
    while (n && n.nodeType === 1) {
      var bg = parseColor(getComputedStyle(n).backgroundColor);
      if (bg && bg.a > 0) { stack.push(bg); if (bg.a >= 1) break; }
      if (n.classList.contains("frame")) break;
      n = n.parentElement;
    }
    var base = { r: 255, g: 255, b: 255, a: 1 };
    for (var i = stack.length - 1; i >= 0; i--) base = over(stack[i], base);
    return base;
  }
  M.groundOf = groundOf;

  function opacityOf(el, stop) {
    var o = 1, n = el;
    while (n && n.nodeType === 1 && n !== stop) { o *= parseFloat(getComputedStyle(n).opacity); n = n.parentElement; }
    return o;
  }

  function textNodes(root) {
    var out = [], w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null), n;
    while ((n = w.nextNode())) if (n.nodeValue.trim()) out.push(n);
    return out;
  }
  function rectsOf(node) {
    var r = document.createRange(); r.selectNodeContents(node);
    return Array.prototype.slice.call(r.getClientRects()).filter(function (x) { return x.width > 0 && x.height > 0; });
  }
  function visible(el) {
    var n = el;
    while (n && n.nodeType === 1) { var cs = getComputedStyle(n); if (cs.display === "none" || cs.visibility === "hidden") return false; n = n.parentElement; }
    return true;
  }
  function behindScrim(el, frame) { return !!frame.querySelector(".f-scrim") && !el.closest(".f-layer") && !!el.closest(".f-root"); }

  /* 1. Text contrast: every text node in the direction's page, colour against the ground behind it. */
  M.textContrast = function () {
    var rows = [];
    frames().forEach(function (frame) {
      var root = frame.querySelector(".f-root"); if (!root) return;
      textNodes(root).forEach(function (t) {
        var el = t.parentElement; if (!visible(el)) return;
        if (!rectsOf(t).length) return;
        var cs = getComputedStyle(el);
        var fg = parseColor(cs.color), bg = groundOf(el, true);
        var op = opacityOf(el, root);
        var fgc = over({ r: fg.r, g: fg.g, b: fg.b, a: fg.a * op }, bg);
        var size = parseFloat(cs.fontSize), weight = parseInt(cs.fontWeight, 10);
        var large = size >= 24 || (size >= 18.66 && weight >= 700);
        rows.push({ scene: sceneOf(frame), el: cls(el), text: t.nodeValue.trim().slice(0, 40), size: size, weight: weight,
          fg: hex(fgc), bg: hex(bg), ratio: Math.round(ratio(fgc, bg) * 100) / 100, need: large ? 3 : 4.5, scrim: behindScrim(el, frame),
          family: cs.fontFamily.split(",")[0].replace(/"/g, "") });
      });
    });
    return rows;
  };

  /* Summary of text contrast: distinct (class, fg, bg, size, weight) with the lowest ratio, and failures. */
  M.textContrastSummary = function () {
    var rows = M.textContrast().filter(function (r) { return !r.scrim; });
    var by = {};
    rows.forEach(function (r) {
      var k = [r.el, r.fg, r.bg, r.size, r.weight].join("|");
      if (!by[k]) by[k] = { el: r.el, fg: r.fg, bg: r.bg, size: r.size, weight: r.weight, ratio: r.ratio, need: r.need, n: 0, scenes: {}, sample: r.text, family: r.family };
      by[k].n++; by[k].scenes[r.scene] = 1;
    });
    var list = Object.keys(by).map(function (k) { var v = by[k]; v.scenes = Object.keys(v.scenes).length; return v; });
    list.sort(function (a, b) { return a.ratio - b.ratio; });
    return { nodes: rows.length, distinct: list.length, fails: list.filter(function (v) { return v.ratio < v.need; }), lowest: list.slice(0, 14) };
  };

  /* 2. Touch targets. */
  M.targets = function () {
    var out = { all: [], small: [], close: [] };
    frames().forEach(function (frame) {
      var root = frame.querySelector(".f-root"); if (!root) return;
      var els = Array.prototype.slice.call(root.querySelectorAll("[role=button], .f-press, .f-field"));
      var items = els.filter(visible).map(function (el) {
        var r = el.getBoundingClientRect();
        return { el: el, rect: r, inLayer: !!el.closest(".f-layer"), name: (el.getAttribute("data-press") || cls(el)) + " <" + cls(el).split(" ").slice(-1)[0] + ">" };
      });
      items.forEach(function (it) {
        var q = rel(it.rect, frame);
        out.all.push({ scene: sceneOf(frame), name: it.name, w: q.w, h: q.h, x: q.x, y: q.y, layer: it.inLayer });
        if (q.w < 48 || q.h < 48) out.small.push({ scene: sceneOf(frame), name: it.name, w: q.w, h: q.h });
      });
      var layerOpen = !!frame.querySelector(".f-layer");
      for (var i = 0; i < items.length; i++) for (var j = i + 1; j < items.length; j++) {
        var a = items[i], b = items[j];
        if (a.inLayer !== b.inLayer) continue;
        if (layerOpen && !a.inLayer) continue;
        var dx = Math.max(0, Math.max(a.rect.left, b.rect.left) - Math.min(a.rect.right, b.rect.right));
        var dy = Math.max(0, Math.max(a.rect.top, b.rect.top) - Math.min(a.rect.bottom, b.rect.bottom));
        var gap = dx > 0 && dy > 0 ? Math.sqrt(dx * dx + dy * dy) : Math.max(dx, dy);
        if (gap < 8) out.close.push({ scene: sceneOf(frame), a: a.name, b: b.name, dx: r1(dx), dy: r1(dy), gap: r1(gap) });
      }
    });
    return out;
  };

  /* 3. Clipped, outside the frame, or covered text. */
  M.clipping = function () {
    var out = { outsideFrame: [], clipped: [], covered: [] };
    frames().forEach(function (frame) {
      var root = frame.querySelector(".f-root"); if (!root) return;
      var page = root.getBoundingClientRect();
      var overlays = Array.prototype.slice.call(root.querySelectorAll(".f-card, .f-standing, .f-below")).map(function (o) { return { el: o, rect: o.getBoundingClientRect() }; });
      textNodes(root).forEach(function (t) {
        var el = t.parentElement; if (!visible(el)) return;
        var rects = rectsOf(t); if (!rects.length) return;
        var scene = sceneOf(frame), label = cls(el) + ": " + t.nodeValue.trim().slice(0, 34);
        rects.forEach(function (r, idx) {
          if (r.left < page.left - 0.5 || r.right > page.right + 0.5 || r.top < page.top - 0.5 || r.bottom > page.bottom + 0.5) {
            out.outsideFrame.push({ scene: scene, what: label, rect: rel(r, frame) });
          }
          var n = el;
          while (n && n !== root.parentElement) {
            var cs = getComputedStyle(n);
            if (cs.overflow !== "visible" || cs.overflowX !== "visible" || cs.overflowY !== "visible") {
              var c = n.getBoundingClientRect();
              var cutL = c.left - r.left, cutR = r.right - c.right, cutT = c.top - r.top, cutB = r.bottom - c.bottom;
              if (cutL > 0.6 || cutR > 0.6 || cutT > 0.6 || cutB > 0.6) {
                out.clipped.push({ scene: scene, what: label, by: cls(n).split(" ").slice(0, 2).join("."), line: idx,
                  cut: { l: r1(Math.max(0, cutL)), r: r1(Math.max(0, cutR)), t: r1(Math.max(0, cutT)), b: r1(Math.max(0, cutB)) }, gone: r.bottom <= c.top || r.top >= c.bottom || r.right <= c.left || r.left >= c.right });
                break;
              }
            }
            n = n.parentElement;
          }
          overlays.forEach(function (o) {
            if (o.el.contains(el)) return;
            if (el.closest(".f-layer")) return;
            if (el.closest(".f-card, .f-standing, .f-below")) return;
            var ix = Math.min(r.right, o.rect.right) - Math.max(r.left, o.rect.left);
            var iy = Math.min(r.bottom, o.rect.bottom) - Math.max(r.top, o.rect.top);
            if (ix > 0.5 && iy > 0.5) out.covered.push({ scene: scene, what: label, by: cls(o.el).split(" ")[0], line: idx, overlap: { w: r1(ix), h: r1(iy) } });
          });
        });
      });
      // boxes whose own content overflows them
      Array.prototype.slice.call(root.querySelectorAll("*")).forEach(function (el) {
        if (!visible(el)) return;
        var cs = getComputedStyle(el);
        if (cs.overflow === "visible") return;
        if (el.scrollWidth > el.clientWidth + 1 || el.scrollHeight > el.clientHeight + 1) {
          out.clipped.push({ scene: sceneOf(frame), what: "box " + cls(el).split(" ").slice(0, 3).join("."), scroll: [el.scrollWidth, el.scrollHeight], client: [el.clientWidth, el.clientHeight] });
        }
      });
    });
    return out;
  };

  /* 4. Heights and the layout. */
  M.layout = function () {
    return frames().map(function (frame) {
      var root = frame.querySelector(".f-root"); if (!root) return { scene: sceneOf(frame), none: true };
      function h(sel) { var e = root.querySelector(sel); return e ? rel(e.getBoundingClientRect(), frame) : null; }
      var top = h(".f-top"), convo = h(".f-convo"), comp = h(".f-composer"), card = h(".f-card"), standing = h(".f-standing"), below = h(".f-below");
      var convoEl = root.querySelector(".f-convo"), cr = convoEl ? convoEl.getBoundingClientRect() : null;
      var overlays = Array.prototype.slice.call(root.querySelectorAll(".f-card, .f-standing, .f-below")).map(function (o) { return o.getBoundingClientRect(); });
      var msgs = Array.prototype.slice.call(root.querySelectorAll(".f-scroll .f-text, .f-scroll .f-dline"));
      var full = 0, part = 0, coveredN = 0, gone = 0, newestCovered = null;
      msgs.forEach(function (m, i) {
        var r = m.getBoundingClientRect();
        if (r.bottom <= cr.top + 0.5) { gone++; return; }
        var cov = overlays.some(function (o) { return Math.min(r.right, o.right) - Math.max(r.left, o.left) > 0.5 && Math.min(r.bottom, o.bottom) - Math.max(r.top, o.top) > 0.5; });
        if (r.top < cr.top - 0.5) part++;
        else if (cov) coveredN++;
        else full++;
        if (i === msgs.length - 1) newestCovered = cov;
      });
      var lefts = {};
      Array.prototype.slice.call(root.querySelectorAll(".f-scroll .f-text, .f-scroll .f-dtext, .f-scroll .f-run-name, .f-scroll .f-status")).forEach(function (e) {
        var k = cls(e).split(" ")[0] + "@" + r1(e.getBoundingClientRect().left - frame.getBoundingClientRect().left); lefts[k] = (lefts[k] || 0) + 1;
      });
      return { scene: sceneOf(frame), page: rel(root.getBoundingClientRect(), frame), top: top, convo: convo, composer: comp, card: card, standing: standing, below: below,
        msgs: { total: msgs.length, fullyShown: full, cutAtTop: part, underOverlay: coveredN, scrolledOut: gone, newestUnderOverlay: newestCovered }, lefts: lefts };
    });
  };

  /* 5. Colour census: every colour drawn, with hue and saturation, and what wears it. */
  M.colours = function () {
    var by = {};
    function note(c, what, scene, kind) {
      if (!c || c.a === 0) return;
      var k = hex(c) + (c.a < 1 ? "@" + c.a : "");
      if (!by[k]) { var q = hsl(c); by[k] = { colour: k, h: q.h, s: q.s, l: q.l, uses: {}, scenes: {} }; }
      by[k].uses[kind + ":" + what] = (by[k].uses[kind + ":" + what] || 0) + 1; by[k].scenes[scene] = 1;
    }
    frames().forEach(function (frame) {
      var root = frame.querySelector(".f-root"); if (!root) return;
      var scene = sceneOf(frame);
      Array.prototype.slice.call(root.querySelectorAll("*")).concat([root]).forEach(function (el) {
        if (!visible(el)) return;
        var cs = getComputedStyle(el), name = cls(el).split(" ").filter(function (c) { return !/^f-hue-\d|^f-fam-/.test(c); }).slice(0, 2).join(".");
        note(parseColor(cs.backgroundColor), name, scene, "fill");
        ["Top", "Right", "Bottom", "Left"].forEach(function (s) { if (parseFloat(cs["border" + s + "Width"]) > 0) note(parseColor(cs["border" + s + "Color"]), name, scene, "edge"); });
        var hasText = Array.prototype.some.call(el.childNodes, function (n) { return n.nodeType === 3 && n.nodeValue.trim(); });
        if (hasText) note(parseColor(cs.color), name, scene, "text");
        if (cs.boxShadow && cs.boxShadow !== "none") note(parseColor(cs.boxShadow), name, scene, "shadow");
      });
    });
    return Object.keys(by).map(function (k) { var v = by[k]; v.scenes = Object.keys(v.scenes).length; v.uses = Object.keys(v.uses).map(function (u) { return u + " x" + v.uses[u]; }); return v; })
      .sort(function (a, b) { return b.s - a.s; });
  };

  /* 6. Marks: each mark's hue against its ground, and its cut-outs against the ground they imitate. */
  M.marks = function () {
    var by = {};
    frames().forEach(function (frame) {
      var root = frame.querySelector(".f-root"); if (!root) return;
      Array.prototype.slice.call(root.querySelectorAll(".f-mark")).forEach(function (mk) {
        if (!visible(mk) || behindScrim(mk, frame)) return;
        var tile = mk.querySelector(".f-tile"), cs = getComputedStyle(tile);
        var variant = (/f-v-(\w+)/.exec(mk.className) || [])[1], fam = (/f-fam-(\w+)/.exec(mk.className) || [])[1], hue = (/f-hue-(\d)/.exec(mk.className) || [])[1];
        var ground = groundOf(mk, false);
        var fill = parseColor(cs.backgroundColor), edge = parseColor(cs.borderTopColor), bw = parseFloat(cs.borderTopWidth);
        var op = opacityOf(tile, root);
        var paint = fill && fill.a > 0 ? fill : edge;
        var painted = over({ r: paint.r, g: paint.g, b: paint.b, a: paint.a * op }, ground);
        var cut = mk.querySelector(".f-fig-r"), cutC = cut ? parseColor(getComputedStyle(cut).backgroundColor) : null;
        var where = (mk.parentElement.closest(".f-tag, .f-who, .f-card, .f-standing, .f-sheet, .f-run-head, .f-line, .f-dline, .f-family-head, .f-entry") || mk.parentElement);
        var k = [cls(where).split(" ").slice(0, 2).join("."), variant, hue, hex(ground), mk.classList.contains("f-mark-ink") ? "ink" : "", op].join("|");
        if (!by[k]) by[k] = { where: cls(where).split(" ").slice(0, 2).join("."), variant: variant, hue: hue, size: r1(mk.getBoundingClientRect().width), ground: hex(ground), paint: hex(painted), opacity: op,
          borderWidth: bw, ratio: Math.round(ratio(painted, ground) * 100) / 100, cut: cutC ? hex(cutC) : null, cutMatchesGround: cutC ? hex(cutC) === hex(ground) : null, n: 0, fams: {} };
        by[k].n++; by[k].fams[fam] = 1;
      });
    });
    return Object.keys(by).map(function (k) { var v = by[k]; v.fams = Object.keys(v.fams).join(","); return v; }).sort(function (a, b) { return a.ratio - b.ratio; });
  };

  /* 7. Pressables: the look against the ground beside it, and whether the corner's colour is the ground's. */
  M.presses = function () {
    var by = {};
    frames().forEach(function (frame) {
      var root = frame.querySelector(".f-root"); if (!root) return;
      Array.prototype.slice.call(root.querySelectorAll(".f-press, .f-field, .f-tag-still")).forEach(function (p) {
        if (!visible(p) || behindScrim(p, frame)) return;
        var cs = getComputedStyle(p), ground = groundOf(p, false);
        var fill = parseColor(cs.backgroundColor), hasFill = fill && fill.a > 0;
        var edgeW = Math.max(parseFloat(cs.borderTopWidth), parseFloat(cs.borderBottomWidth)), edge = parseColor(parseFloat(cs.borderTopWidth) > 0 ? cs.borderTopColor : cs.borderBottomColor);
        var clip = p.querySelector(":scope > .f-clip"), clipC = clip ? parseColor(getComputedStyle(clip).backgroundColor) : null;
        var label = p.querySelector(".f-press-label"), lc = label ? parseColor(getComputedStyle(label).color) : null;
        var kind = cls(p).split(" ").filter(function (c) { return !/^f-hue-/.test(c); }).join(".");
        var hue = (/f-hue-(\d)/.exec(p.className) || [])[1];
        var k = [kind, hue, hex(ground)].join("|");
        if (!by[k]) by[k] = { kind: kind, hue: hue, ground: hex(ground), fill: hasFill ? hex(fill) : null, fillVsGround: hasFill ? Math.round(ratio(fill, ground) * 100) / 100 : null,
          edge: edgeW > 0 ? hex(edge) + " " + edgeW + "px " + (parseFloat(cs.borderTopWidth) > 0 ? cs.borderTopStyle : cs.borderBottomStyle) : null, edgeVsGround: edgeW > 0 ? Math.round(ratio(edge, ground) * 100) / 100 : null,
          clip: clipC ? hex(clipC) : null, clipIsGround: clipC ? hex(clipC) === hex(ground) : null,
          label: lc ? hex(lc) : null, labelVsFill: lc ? Math.round(ratio(lc, hasFill ? fill : ground) * 100) / 100 : null, n: 0, scenes: {} };
        by[k].n++; by[k].scenes[sceneOf(frame)] = 1;
      });
    });
    return Object.keys(by).map(function (k) { var v = by[k]; v.scenes = Object.keys(v.scenes).join(","); return v; });
  };

  /* 8. Small marks that carry meaning: pips, ticks, slots, rules, arrows, the dial, the unknown squares. */
  M.smallMarks = function () {
    var sel = ".f-pip, .f-tick, .f-slot, .f-slot-cross, .f-arrow-bar, .f-arrow-head, .f-dial, .f-dial-north, .f-needle-bar, .f-needle-head, .f-unknown, .f-strike, .f-cross, .f-half, .f-caret, .f-blank, .f-top, .f-composer, .f-card, .f-standing, .f-sheet, .f-family-head, .f-species, .f-another, .f-sighting";
    var by = {};
    frames().forEach(function (frame) {
      var root = frame.querySelector(".f-root"); if (!root) return;
      Array.prototype.slice.call(root.querySelectorAll(sel)).forEach(function (e) {
        if (!visible(e) || behindScrim(e, frame)) return;
        var cs = getComputedStyle(e), ground = groundOf(e, false), op = opacityOf(e, root);
        var fill = parseColor(cs.backgroundColor), hasFill = fill && fill.a > 0;
        var sides = ["Top", "Right", "Bottom", "Left"].filter(function (s) { return parseFloat(cs["border" + s + "Width"]) > 0; });
        var edge = sides.length ? parseColor(cs["border" + sides[0] + "Color"]) : null;
        var r = e.getBoundingClientRect();
        var name = cls(e).split(" ").filter(function (c) { return !/^f-hue-/.test(c); }).join(".");
        var k = [name, hasFill ? hex(fill) : "", edge ? hex(edge) : "", hex(ground), op].join("|");
        if (!by[k]) by[k] = { what: name, w: r1(r.width), h: r1(r.height), ground: hex(ground), fill: hasFill ? hex(fill) : null, fillVsGround: hasFill ? Math.round(ratio(over({ r: fill.r, g: fill.g, b: fill.b, a: fill.a * op }, ground), ground) * 100) / 100 : null,
          edge: edge ? hex(edge) + " " + cs["border" + sides[0] + "Width"] + " " + cs["border" + sides[0] + "Style"] + " (" + sides.length + " sides)" : null,
          edgeVsGround: edge ? Math.round(ratio(over({ r: edge.r, g: edge.g, b: edge.b, a: edge.a * op }, ground), ground) * 100) / 100 : null, n: 0 };
        by[k].n++;
      });
    });
    return Object.keys(by).map(function (k) { return by[k]; });
  };

  /* 9. Words: every string drawn, and whether the model holds it. */
  M.words = function () {
    var strangers = {};
    frames().forEach(function (frame, i) {
      var root = frame.querySelector(".f-root"); if (!root) return;
      var scene = window.SCENES.filter(function (s) { return s.name === sceneOf(frame); })[0];
      var model = window.pageModel(scene), held = [];
      (function walk(v) {
        if (v === null || v === undefined) return;
        if (typeof v === "string" || typeof v === "number") held.push(String(v));
        else if (typeof v === "object") Object.keys(v).forEach(function (k) { walk(v[k]); });
      })(model);
      textNodes(root).forEach(function (t) {
        if (!visible(t.parentElement)) return;
        var s = t.nodeValue.trim();
        var ok = held.some(function (h) { return h === s || h.indexOf(s) >= 0; });
        if (!ok) { var k = s + "  <" + cls(t.parentElement) + ">"; strangers[k] = (strangers[k] || []); strangers[k].push(sceneOf(frame)); }
      });
    });
    return Object.keys(strangers).map(function (k) { return { text: k, scenes: strangers[k].filter(function (v, i, a) { return a.indexOf(v) === i; }).join(",") }; });
  };

  /* 10. Type census. */
  M.type = function () {
    var by = {};
    M.textContrast().forEach(function (r) {
      var k = [r.family, r.size, r.weight, r.el.split(" ")[0]].join("|");
      if (!by[k]) by[k] = { family: r.family, size: r.size, weight: r.weight, el: r.el.split(" ")[0], n: 0, sample: r.text };
      by[k].n++;
    });
    return Object.keys(by).map(function (k) { return by[k]; }).sort(function (a, b) { return a.size - b.size; });
  };

  window.__m = M;
})();
