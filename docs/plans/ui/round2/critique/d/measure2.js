/*
 * The critic's second measuring script for direction d. Read-only towards the
 * designer's files: it draws copies in this browser page only.
 *
 * 1. marksAlike(size): takes the first 18 members' marks from the members-open
 *    frame (one of each kind, in cue order), redraws each from its computed
 *    geometry into an SVG at 8 times its size, reads the pixels back, and
 *    compares every pair on a grid of one cell per layout pixel.
 * 2. tryModel(sceneName, change): hands the direction's own render a copy of a
 *    scene's model with something changed (a longer name, an older room) and
 *    measures the result. The copy is drawn off to the side of this page.
 */
(function () {
  "use strict";
  var T = {};

  function partHtml(part, scale) {
    var cs = getComputedStyle(part);
    var keys = ["left", "top", "width", "height", "backgroundColor", "borderTopWidth", "borderRightWidth", "borderBottomWidth", "borderLeftWidth",
      "borderTopColor", "borderRightColor", "borderBottomColor", "borderLeftColor", "borderTopLeftRadius", "borderTopRightRadius", "borderBottomLeftRadius", "borderBottomRightRadius", "transform", "transformOrigin"];
    var css = "position:absolute;box-sizing:border-box;border-style:solid;";
    keys.forEach(function (k) {
      var v = cs[k];
      // every colour becomes black: only the shape is compared
      if (/Color$/.test(k)) v = /rgba\(0, 0, 0, 0\)|transparent/.test(v) ? "transparent" : "#000";
      css += k.replace(/[A-Z]/g, function (c) { return "-" + c.toLowerCase(); }) + ":" + v + ";";
    });
    return '<div style="' + css + '"></div>';
  }

  function raster(markEl, size, cells) {
    var scale = 8;
    var inner = Array.prototype.map.call(markEl.querySelectorAll(".d-mkp"), function (p) { return partHtml(p, scale); }).join("");
    var px = size * scale;
    var svg = '<svg xmlns="http://www.w3.org/2000/svg" width="' + px + '" height="' + px + '" viewBox="0 0 ' + size + " " + size + '">' +
      '<foreignObject x="0" y="0" width="' + size + '" height="' + size + '"><div xmlns="http://www.w3.org/1999/xhtml" style="position:relative;width:' + size + "px;height:" + size + 'px;">' + inner + "</div></foreignObject></svg>";
    return new Promise(function (resolve, reject) {
      var img = new Image();
      img.onload = function () {
        var c = document.createElement("canvas");
        c.width = px; c.height = px;
        var g = c.getContext("2d");
        g.fillStyle = "#fff"; g.fillRect(0, 0, px, px);
        g.drawImage(img, 0, 0, px, px);
        var data;
        try { data = g.getImageData(0, 0, px, px).data; } catch (e) { reject(e); return; }
        var grid = [];
        var per = px / cells;
        for (var y = 0; y < cells; y += 1) for (var x = 0; x < cells; x += 1) {
          var sum = 0, n = 0;
          for (var yy = Math.floor(y * per); yy < Math.floor((y + 1) * per); yy += 1) for (var xx = Math.floor(x * per); xx < Math.floor((x + 1) * per); xx += 1) {
            sum += 1 - data[(yy * px + xx) * 4] / 255; n += 1;
          }
          grid.push(sum / n);
        }
        resolve(grid);
      };
      img.onerror = function () { reject(new Error("the SVG did not load")); };
      img.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
    });
  }

  function variants(grid, n) {
    function at(x, y) { return grid[y * n + x]; }
    var out = { same: grid, mirror: [], flip: [], turn: [] };
    for (var y = 0; y < n; y += 1) for (var x = 0; x < n; x += 1) {
      out.mirror.push(at(n - 1 - x, y));
      out.flip.push(at(x, n - 1 - y));
      out.turn.push(at(y, n - 1 - x));
    }
    return out;
  }
  function differ(a, b) {
    var d = 0, u = 0;
    for (var i = 0; i < a.length; i += 1) { d += Math.abs(a[i] - b[i]); u += Math.max(a[i], b[i]); }
    return u === 0 ? 0 : d / u;
  }

  T.marksAlike = function (size) {
    var frame = document.querySelector('.frame[data-scene="members-open"]');
    var rows = Array.prototype.slice.call(frame.querySelectorAll(".d-roll-row")).slice(0, 18);
    var marks = rows.map(function (r) { var m = r.querySelector(".d-mk"); return { kind: m.className.replace("d-mk d-mk-", "").replace(" d-mk-away", ""), el: m }; });
    var srcSize = parseFloat(marks[0].el.style.width);
    return Promise.all(marks.map(function (m) { return raster(m.el, srcSize, size); })).then(function (grids) {
      var pairs = [];
      for (var i = 0; i < grids.length; i += 1) for (var j = i + 1; j < grids.length; j += 1) {
        var v = variants(grids[j], size);
        pairs.push({ a: marks[i].kind, b: marks[j].kind, differ: +differ(grids[i], v.same).toFixed(2), mirrored: +Math.min(differ(grids[i], v.mirror), differ(grids[i], v.flip), differ(grids[i], v.turn)).toFixed(2) });
      }
      pairs.sort(function (p, q) { return p.differ - q.differ; });
      var ink = marks.map(function (m, i) { return m.kind + " " + Math.round(100 * grids[i].reduce(function (s, v) { return s + v; }, 0) / grids[i].length) + "%"; });
      return { kinds: marks.map(function (m) { return m.kind; }), drawnAt: srcSize, comparedOn: size + "x" + size, ink: ink, closest: pairs.slice(0, 12), closestIfTurned: pairs.slice().sort(function (p, q) { return p.mirrored - q.mirrored; }).slice(0, 8) };
    });
  };

  // ---------------------------------------------------------------- a changed model
  T.tryModel = function (sceneName, change, appearance) {
    var scene = window.SCENES.filter(function (s) { return s.name === sceneName; })[0];
    var model = JSON.parse(JSON.stringify(window.pageModel(scene)));
    model = change(model) || model;
    var keyboard = scene.isKeyboardOpen ? 300 : 0;
    var env = { appearance: appearance || "light", width: 412, height: 915 - keyboard, insets: { top: 40, bottom: keyboard ? 0 : 24 }, keyboardHeight: keyboard };
    var node = window.DIRECTIONS.d.render(model, env);
    var host = document.getElementById("critic-host");
    if (!host) { host = document.createElement("div"); host.id = "critic-host"; host.style.cssText = "display:flex;gap:32px;margin-top:40px;flex-wrap:wrap"; document.body.appendChild(host); }
    var frame = document.createElement("div"); frame.className = "frame"; frame.setAttribute("data-appearance", env.appearance); frame.setAttribute("data-scene", "critic:" + sceneName);
    frame.style.flex = "0 0 auto";
    var page = document.createElement("div"); page.className = "frame-page"; page.style.height = env.height + "px";
    var holder = document.createElement("div"); holder.className = "dir-d"; holder.setAttribute("data-appearance", env.appearance);
    holder.appendChild(node); page.appendChild(holder); frame.appendChild(page); host.appendChild(frame);
    return frame;
  };
  T.replaceName = function (model, from, to) {
    return JSON.parse(JSON.stringify(model).split(from).join(to));
  };
  T.box = function (frame, sel) {
    var e = frame.querySelector(sel); if (!e) return null;
    var r = e.getBoundingClientRect(), f = frame.getBoundingClientRect();
    return { x: +(r.left - f.left).toFixed(1), y: +(r.top - f.top).toFixed(1), w: +r.width.toFixed(1), h: +r.height.toFixed(1), right: +(r.right - f.left).toFixed(1), bottom: +(r.bottom - f.top).toFixed(1) };
  };
  T.textBox = function (frame, sel) {
    var e = frame.querySelector(sel); if (!e) return null;
    var range = document.createRange(); range.selectNodeContents(e);
    var r = range.getBoundingClientRect(), f = frame.getBoundingClientRect();
    return { x: +(r.left - f.left).toFixed(1), y: +(r.top - f.top).toFixed(1), w: +r.width.toFixed(1), h: +r.height.toFixed(1), right: +(r.right - f.left).toFixed(1), bottom: +(r.bottom - f.top).toFixed(1), lines: range.getClientRects().length };
  };

  window.__t = T;
})();
