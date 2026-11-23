/*
 * The critic's probes for direction e. Loaded by a script tag into one.html in
 * the critic's own browser tab. It draws the direction again from a copy of a
 * scene's model with one fact changed (an older room, a longer silence, a long
 * name, a narrower screen), so that what the scenes do not show can be measured.
 * It writes nothing to disk and changes no file; the frames it adds exist only
 * in this tab.
 */
(function () {
  "use strict";
  var P = (window.PROBE = {});

  function copy(v) { return JSON.parse(JSON.stringify(v)); }

  /** Clears the tab's page and makes a row to hold probe frames. */
  P.reset = function (zoom) {
    document.body.textContent = "";
    document.body.style.padding = "8px";
    var row = document.createElement("div");
    row.id = "probe-row";
    row.style.cssText = "display:flex;gap:16px;align-items:flex-start;flex-wrap:wrap;zoom:" + (zoom || 1);
    document.body.appendChild(row);
    return true;
  };

  /**
   * Draws one frame. opts: scene, appearance, width (412), keyboard (false),
   * change(model) to alter the copy of the model, label.
   */
  P.frame = function (opts) {
    var scene = window.SCENES.filter(function (s) { return s.name === opts.scene; })[0];
    var model = copy(window.pageModel(scene));
    if (opts.change) opts.change(model);
    var width = opts.width || 412;
    var kb = opts.keyboard === undefined ? !!scene.isKeyboardOpen : opts.keyboard;
    var height = 915 - (kb ? 300 : 0);
    var env = { appearance: opts.appearance || "light", width: width, height: height, insets: { top: 40, bottom: kb ? 0 : 24 }, keyboardHeight: kb ? 300 : 0 };
    var node = window.DIRECTIONS.e.render(model, env);
    var cell = document.createElement("div");
    cell.style.width = width + "px";
    var frame = document.createElement("div");
    frame.className = "frame";
    frame.setAttribute("data-appearance", env.appearance);
    frame.setAttribute("data-scene", opts.label || opts.scene);
    frame.style.width = width + "px";
    frame.style.height = "915px";
    var page = document.createElement("div");
    page.className = "frame-page";
    page.style.width = width + "px";
    page.style.height = height + "px";
    var holder = document.createElement("div");
    holder.className = "dir-e";
    holder.setAttribute("data-appearance", env.appearance);
    holder.appendChild(node);
    page.appendChild(holder);
    frame.appendChild(page);
    cell.appendChild(frame);
    var cap = document.createElement("div");
    cap.style.cssText = "font:12px/1.3 system-ui;margin-top:4px;color:#333";
    cap.textContent = "probe: " + (opts.label || opts.scene) + " (" + width + " wide, " + env.appearance + ")";
    cell.appendChild(cap);
    document.getElementById("probe-row").appendChild(cell);
    return frame;
  };

  function r1(v) { return Math.round(v * 10) / 10; }

  /** What hangs outside its box, what is cut, and the main sizes, for one probe frame. */
  P.report = function (frame) {
    var fr = frame.getBoundingClientRect();
    var z = fr.width / parseFloat(frame.style.width);
    function box(el) { var r = el.getBoundingClientRect(); return { x: r1((r.left - fr.left) / z), y: r1((r.top - fr.top) / z), w: r1(r.width / z), h: r1(r.height / z), r: r1((r.right - fr.left) / z), b: r1((r.bottom - fr.top) / z) }; }
    function q(sel) { return frame.querySelector(sel); }
    function all(sel) { return Array.prototype.slice.call(frame.querySelectorAll(sel)); }
    var out = { label: frame.getAttribute("data-scene"), width: parseFloat(frame.style.width) };
    var bar = q(".e-bar"), strata = q(".e-strata");
    if (bar) out.bar = box(bar);
    if (strata) {
      var bars = all(".e-strata .e-hbar").map(box);
      out.rungs = { attr: strata.getAttribute("data-rungs"), bars: bars.length, strataBottom: box(strata).b, lowestBarBottom: bars.length ? Math.max.apply(null, bars.map(function (b) { return b.b; })) : null, outsideTheBar: bars.filter(function (b) { return b.b > box(strata).b + 0.5; }).length, heights: bars.map(function (b) { return b.h; }).join(",") };
    }
    out.lineWidth = q(".e-page") ? q(".e-page").getAttribute("data-line-width") : null;
    out.main = q(".e-main") ? box(q(".e-main")) : null;
    out.silences = all(".e-silence").map(function (s) { var b = box(s); return s.getAttribute("data-silence-min") + " min: " + b.h + " px at y " + b.y + ", " + s.querySelectorAll(".e-hbar-tick").length + " ticks"; });
    var msgs = all(".e-msg");
    if (out.main) {
      var vis = msgs.filter(function (m) { var b = box(m); return b.y >= out.main.y - 0.5 && b.b <= out.main.b + 0.5; }).length;
      out.msgs = { total: msgs.length, fullyInView: vis };
    }
    // Text that is cut by a clipping box or runs out of the frame.
    var cuts = [];
    var walker = document.createTreeWalker(frame, NodeFilter.SHOW_TEXT);
    var n;
    while ((n = walker.nextNode())) {
      if (!n.nodeValue.trim()) continue;
      var el = n.parentElement;
      if (el.closest(".e-transcript") && !el.closest(".e-none")) continue;
      var range = document.createRange(); range.selectNodeContents(n);
      var rects = Array.prototype.filter.call(range.getClientRects(), function (r) { return r.width > 0.5; });
      if (!rects.length) continue;
      var L = 1e9, T = 1e9, R = -1e9, B = -1e9;
      rects.forEach(function (r) { L = Math.min(L, r.left); T = Math.min(T, r.top); R = Math.max(R, r.right); B = Math.max(B, r.bottom); });
      var worst = { amount: 0 };
      var a = el;
      while (a && a !== frame.parentElement) {
        var cs = getComputedStyle(a);
        if (a === frame || cs.overflowX !== "visible" || cs.overflowY !== "visible") {
          var ar = a.getBoundingClientRect();
          var over = Math.max(ar.left - L, R - ar.right, ar.top - T, B - ar.bottom);
          if (over > worst.amount) worst = { amount: over, by: (a.className || a.tagName).toString().split(" ")[0], side: (R - ar.right === over ? "right" : B - ar.bottom === over ? "bottom" : ar.left - L === over ? "left" : "top") };
        }
        a = a.parentElement;
      }
      if (worst.amount > 0.6) cuts.push((el.className || el.tagName).toString().split(" ")[0] + " \"" + n.nodeValue.trim().slice(0, 34) + "\" cut " + r1(worst.amount / z) + " px at the " + worst.side + " by " + worst.by + " (" + rects.length + " lines)");
    }
    out.cut = cuts;
    out.press = all("[data-press]").map(function (p) { var b = box(p); return p.getAttribute("data-press") + " " + b.w + "x" + b.h + " at " + b.x + "," + b.y; });
    var name = q(".e-you-are");
    if (name) out.nameSentence = { lines: Math.round(name.getBoundingClientRect().height / z / 17), scrollH: name.scrollHeight, clientH: name.clientHeight, clipped: name.scrollHeight > name.clientHeight + 1 };
    var facts = q(".e-facts");
    if (facts) out.facts = { scrollW: facts.scrollWidth, clientW: facts.clientWidth, reachClipped: q(".e-reach") ? q(".e-reach").scrollWidth > q(".e-reach").clientWidth + 1 : null };
    return out;
  };
  P.loaded = true;
})();
