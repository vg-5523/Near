/*
 * The phone frame and the two pages' start. A page calls
 * window.startPage("sheet") or window.startPage("one").
 *
 * A direction is loaded from <d>/direction.js and <d>/direction.css and
 * registers window.DIRECTIONS[d] = { name, render(model, env) }. render returns
 * one DOM element for the whole page inside the frame. While it runs, the
 * clock, the browser's light or dark setting and the network throw, so a
 * direction that reaches for them is drawn as an error.
 */
(function () {
  "use strict";

  var SCREEN = { width: 412, height: 915 };
  var INSETS = { top: 40, bottom: 24 };
  var KEYBOARD_HEIGHT = 300;
  var APPEARANCES = ["light", "dark"];

  window.DIRECTIONS = window.DIRECTIONS || {};

  /**
   * A short hash of what a direction is handed: the scenes together with
   * pageModel of every scene (FNV-1a, 32 bits, of their JSON), as 8 hex
   * digits. A scene whose model throws is hashed as its error's message.
   */
  function dataHash(scenes) {
    var models = scenes.map(function (scene) {
      try {
        return window.pageModel(scene);
      } catch (caught) {
        return { modelError: String(caught && caught.message ? caught.message : caught) };
      }
    });
    var text = JSON.stringify({ scenes: scenes, models: models });
    var h = 0x811c9dc5;
    for (var i = 0; i < text.length; i += 1) {
      h ^= text.charCodeAt(i);
      h = Math.imul(h, 0x01000193) >>> 0;
    }
    return ("00000000" + h.toString(16)).slice(-8);
  }

  function el(tag, className, text) {
    var node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  }

  function deepFreeze(value) {
    if (value && typeof value === "object" && !Object.isFrozen(value)) {
      Object.freeze(value);
      Object.keys(value).forEach(function (k) { deepFreeze(value[k]); });
    }
    return value;
  }

  /**
   * Runs fn with the things a direction may not use made to throw: the clock,
   * the browser's media settings, the network, and any work that would run
   * after render returns (timers, animation frames, observers).
   */
  function guarded(fn) {
    var forbid = function (what) {
      return function () { throw new Error("A direction may not use " + what + "."); };
    };
    var RealDate = window.Date;
    // new Date(x) with an argument still works; with none, or Date() called
    // as a function, it reads the clock and throws.
    var GuardDate = function () {
      if (!(this instanceof GuardDate) || arguments.length === 0) {
        throw new Error("A direction may not use the clock (new Date() or Date()).");
      }
      var args = [null].concat(Array.prototype.slice.call(arguments));
      return new (Function.prototype.bind.apply(RealDate, args))();
    };
    GuardDate.prototype = RealDate.prototype;
    GuardDate.UTC = RealDate.UTC;
    GuardDate.parse = RealDate.parse;
    GuardDate.now = forbid("the clock (Date.now)");
    var NAMES = ["matchMedia", "fetch", "XMLHttpRequest", "setTimeout", "setInterval", "requestAnimationFrame",
      "MutationObserver", "ResizeObserver", "IntersectionObserver"];
    var WHAT = {
      matchMedia: "the browser's media settings (matchMedia)",
      fetch: "the network (fetch)",
      XMLHttpRequest: "the network (XMLHttpRequest)",
      setTimeout: "work after render (setTimeout)",
      setInterval: "work after render (setInterval)",
      requestAnimationFrame: "work after render (requestAnimationFrame)",
      MutationObserver: "work after render (MutationObserver)",
      ResizeObserver: "work after render (ResizeObserver)",
      IntersectionObserver: "work after render (IntersectionObserver)",
    };
    var saved = {};
    NAMES.forEach(function (name) {
      saved[name] = window[name];
      window[name] = forbid(WHAT[name]);
    });
    window.Date = GuardDate;
    var hadOwnNow = Object.prototype.hasOwnProperty.call(performance, "now");
    var savedNow = performance.now;
    Object.defineProperty(performance, "now", { value: forbid("the clock (performance.now)"), configurable: true, writable: true });
    try {
      return fn();
    } finally {
      window.Date = RealDate;
      NAMES.forEach(function (name) {
        window[name] = saved[name];
      });
      if (hadOwnNow) Object.defineProperty(performance, "now", { value: savedNow, configurable: true, writable: true });
      else delete performance.now;
    }
  }

  /** One frame: the scene drawn by the direction, or a red box with the error. Returns { node, error }. */
  function drawFrame(scene, dirKey, direction, appearance) {
    var frame = el("div", "frame");
    frame.setAttribute("data-appearance", appearance);
    frame.setAttribute("data-scene", scene.name);
    var keyboard = scene.isKeyboardOpen ? KEYBOARD_HEIGHT : 0;
    var pageHeight = SCREEN.height - keyboard;
    var page = el("div", "frame-page");
    page.style.height = pageHeight + "px";
    var error = null;
    var clock = "";
    try {
      clock = window.formatTimeOfDay(scene.nowMs, false);
      var env = deepFreeze({
        appearance: appearance,
        width: SCREEN.width,
        height: pageHeight,
        insets: { top: INSETS.top, bottom: keyboard > 0 ? 0 : INSETS.bottom },
        keyboardHeight: keyboard,
      });
      var model = window.pageModel(scene);
      var node = guarded(function () { return direction.render(model, env); });
      if (!(node instanceof Node)) throw new Error("render returned " + String(node) + ", not one DOM element.");
      var holder = el("div", "dir-" + dirKey);
      holder.setAttribute("data-appearance", appearance);
      holder.appendChild(node);
      page.appendChild(holder);
    } catch (caught) {
      error = caught && caught.message ? caught.message : String(caught);
      page.textContent = "";
      var box = el("div", "frame-error", "This scene threw while drawing.\n\n" + error + (caught && caught.stack ? "\n\n" + caught.stack : ""));
      page.appendChild(box);
    }
    frame.appendChild(page);
    frame.appendChild(el("div", "frame-strip", clock));
    if (keyboard > 0) frame.appendChild(el("div", "frame-keyboard", "keyboard"));
    return { node: frame, error: error };
  }

  function params() {
    var search = new URLSearchParams(window.location.search);
    return { d: search.get("d"), scene: search.get("scene"), appearance: search.get("appearance") };
  }

  function addressError(sentence) {
    var root = document.documentElement;
    root.setAttribute("data-address-error", sentence);
    var p = el("p", "address-error", sentence);
    document.body.textContent = "";
    document.body.appendChild(p);
    root.setAttribute("data-ready", "true");
  }

  function loadDirection(d, done, fail) {
    var css = document.createElement("link");
    css.rel = "stylesheet";
    css.href = d + "/direction.css";
    document.head.appendChild(css);
    var script = document.createElement("script");
    script.src = d + "/direction.js";
    script.onload = function () {
      if (!window.DIRECTIONS[d] || typeof window.DIRECTIONS[d].render !== "function") {
        fail('The folder "' + d + '" has a direction.js that did not register window.DIRECTIONS.' + d + " with a render function.");
        return;
      }
      done(window.DIRECTIONS[d]);
    };
    script.onerror = function () {
      fail('There is no direction "' + d + '": ' + d + "/direction.js could not be loaded. The directions are a, b, c, d, e and f.");
    };
    document.head.appendChild(script);
  }

  function header(dirKey, direction, appearance, count, hash, extra) {
    var root = document.documentElement;
    root.setAttribute("data-direction", dirKey);
    root.setAttribute("data-appearance", appearance);
    root.setAttribute("data-scenes", String(count));
    root.setAttribute("data-hash", hash);
    var head = el("div", "sheet-head");
    head.appendChild(el("h1", null, "Direction " + dirKey + " (" + direction.name + ") · " + appearance + (extra ? " · " + extra : "")));
    head.appendChild(el("p", null, String(count) + " scenes · data (scenes and models) " + hash + " · frame 412 × 915, insets 40 top and 24 bottom"));
    return head;
  }

  function checkBox(problems) {
    document.documentElement.setAttribute("data-check", String(problems.length));
    if (problems.length === 0) return null;
    var box = el("div", "sheet-check", problems.length + " broken scene rule" + (problems.length === 1 ? "" : "s") + ": these scenes are not ones the app can reach.");
    var list = el("ul");
    problems.forEach(function (p) { list.appendChild(el("li", null, p)); });
    box.appendChild(list);
    return box;
  }

  function finish(errors) {
    var root = document.documentElement;
    root.setAttribute("data-error", errors.join(","));
    var ready = function () { root.setAttribute("data-ready", "true"); };
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(ready, ready);
    else ready();
  }

  window.startPage = function (mode) {
    var p = params();
    var root = document.documentElement;
    if (!Array.isArray(window.SCENES)) {
      addressError("The scenes did not load: shared/scenes.js is missing or broken.");
      return;
    }
    if (!p.d) {
      addressError("The address names no direction. Add ?d= and one of a, b, c, d, e or f.");
      return;
    }
    if (!/^[a-z0-9-]+$/.test(p.d)) {
      addressError('There is no direction "' + p.d + '". The directions are a, b, c, d, e and f.');
      return;
    }
    var appearance = p.appearance === null ? "light" : p.appearance;
    if (APPEARANCES.indexOf(appearance) < 0) {
      addressError('There is no appearance "' + appearance + '". The appearances are light and dark.');
      return;
    }
    root.setAttribute("data-appearance", appearance);
    var scenes = window.SCENES;
    if (mode === "one") {
      if (!p.scene) {
        addressError("The address names no scene. Add &scene= and one of: " + scenes.map(function (s) { return s.name; }).join(", ") + ".");
        return;
      }
      scenes = scenes.filter(function (s) { return s.name === p.scene; });
      if (scenes.length === 0) {
        addressError('There is no scene "' + p.scene + '". The scenes are: ' + window.SCENES.map(function (s) { return s.name; }).join(", ") + ".");
        return;
      }
    }
    var problems = window.checkScenes(window.SCENES);
    loadDirection(p.d, function (direction) {
      var hash = dataHash(window.SCENES);
      document.body.textContent = "";
      document.body.appendChild(header(p.d, direction, appearance, window.SCENES.length, hash, mode === "one" ? "scene " + scenes[0].name : null));
      var box = checkBox(problems);
      if (box) document.body.appendChild(box);
      var errors = [];
      if (mode === "one") {
        var drawn = drawFrame(scenes[0], p.d, direction, appearance);
        if (drawn.error) errors.push(scenes[0].name);
        document.body.appendChild(drawn.node);
      } else {
        var grid = el("div", "sheet-grid");
        scenes.forEach(function (scene, i) {
          var cell = el("div", "sheet-cell");
          var drawnOne = drawFrame(scene, p.d, direction, appearance);
          if (drawnOne.error) errors.push(scene.name);
          cell.appendChild(drawnOne.node);
          var caption = el("div", "sheet-caption");
          caption.appendChild(el("b", null, String(i + 1) + ". " + scene.name));
          caption.appendChild(document.createTextNode(" · " + scene.about));
          cell.appendChild(caption);
          grid.appendChild(cell);
        });
        document.body.appendChild(grid);
      }
      finish(errors);
    }, addressError);
  };

  // The same parts, read by compare.html's shared/compare.js. Nothing above uses this.
  window.ScaffoldFrame = {
    APPEARANCES: APPEARANCES,
    el: el,
    dataHash: dataHash,
    drawFrame: drawFrame,
    loadDirection: loadDirection,
    addressError: addressError,
    checkBox: checkBox,
    finish: finish,
  };
})();
