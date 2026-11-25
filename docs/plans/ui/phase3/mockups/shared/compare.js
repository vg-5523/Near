/*
 * compare.html: directions side by side, from the same scene.
 * window.startCompare() reads ?dirs=<letters>&scene=<name>|all&appearance=light|dark.
 * dirs is one to six direction folders, comma-separated, drawn in that order;
 * left out, it is a,b,c.
 *
 * It uses the frame of shared/frame.js unchanged (window.ScaffoldFrame), so a
 * frame here is drawn exactly as on sheet.html and one.html. A direction that
 * throws in a scene draws a red box in that frame and is listed in data-error
 * as scene:letter; a direction that cannot be loaded is an address error.
 */
(function () {
  "use strict";

  var DEFAULT_DIRS = ["a", "b", "c"];
  var FRAME_WIDTH = 412;
  var GAP = 28;
  var MARGIN = 24;
  var F = window.ScaffoldFrame;

  /** Loads the directions in turn; calls done with them, or fail with a sentence. */
  function loadAll(letters, done, fail) {
    var loaded = {};
    var i = 0;
    function next() {
      if (i >= letters.length) {
        done(loaded);
        return;
      }
      var letter = letters[i];
      i += 1;
      F.loadDirection(letter, function (direction) {
        loaded[letter] = direction;
        next();
      }, fail);
    }
    next();
  }

  /** The directions the address names, or a sentence saying what is wrong with it. */
  function readDirs(value) {
    if (value === null) return { letters: DEFAULT_DIRS.slice() };
    var letters = value.split(",").map(function (x) { return x.trim(); });
    if (letters.length < 1 || letters.length > 6 || letters.some(function (x) { return x === ""; })) {
      return { error: 'dirs "' + value + '" must name one to six directions, comma-separated, such as dirs=d,e,f.' };
    }
    for (var i = 0; i < letters.length; i += 1) {
      if (!/^[a-z0-9-]+$/.test(letters[i])) return { error: 'There is no direction "' + letters[i] + '". The directions are a, b, c, d, e and f.' };
      if (letters.indexOf(letters[i]) !== i) return { error: 'dirs names "' + letters[i] + '" twice.' };
    }
    return { letters: letters };
  }

  window.startCompare = function () {
    var search = new URLSearchParams(window.location.search);
    var sceneName = search.get("scene");
    var appearance = search.get("appearance") === null ? "light" : search.get("appearance");
    var root = document.documentElement;
    var names = (window.SCENES || []).map(function (s) { return s.name; });
    if (!Array.isArray(window.SCENES)) {
      F.addressError("The scenes did not load: shared/scenes.js is missing or broken.");
      return;
    }
    var dirs = readDirs(search.get("dirs"));
    if (dirs.error) {
      F.addressError(dirs.error);
      return;
    }
    var letters = dirs.letters;
    if (F.APPEARANCES.indexOf(appearance) < 0) {
      F.addressError('There is no appearance "' + appearance + '". The appearances are light and dark.');
      return;
    }
    if (!sceneName) {
      F.addressError("The address names no scene. Add ?scene=all or ?scene= and one of: " + names.join(", ") + ".");
      return;
    }
    var scenes = sceneName === "all" ? window.SCENES : window.SCENES.filter(function (s) { return s.name === sceneName; });
    if (scenes.length === 0) {
      F.addressError('There is no scene "' + sceneName + '". Use all, or one of: ' + names.join(", ") + ".");
      return;
    }
    var innerWidth = letters.length * FRAME_WIDTH + (letters.length - 1) * GAP;
    root.setAttribute("data-appearance", appearance);
    root.setAttribute("data-scene", sceneName);
    root.setAttribute("data-directions", letters.join(","));
    var problems = window.checkScenes(window.SCENES);
    loadAll(letters, function (loaded) {
      var hash = F.dataHash(window.SCENES);
      root.setAttribute("data-scenes", String(window.SCENES.length));
      root.setAttribute("data-hash", hash);
      document.body.textContent = "";
      document.body.style.width = innerWidth + "px";
      var head = F.el("div", "sheet-head");
      head.appendChild(F.el("h1", null, "Directions " + letters.join(", ") + " · " + appearance + " · scene " + sceneName));
      head.appendChild(F.el("p", null, String(window.SCENES.length) + " scenes · data (scenes and models) " + hash + " · frame 412 × 915, insets 40 top and 24 bottom"));
      document.body.appendChild(head);
      var box = F.checkBox(problems);
      if (box) document.body.appendChild(box);
      var errors = [];
      scenes.forEach(function (scene) {
        var row = F.el("section", "compare-row");
        row.setAttribute("data-scene", scene.name);
        var rowHead = F.el("div", "compare-row-head");
        rowHead.appendChild(F.el("b", null, String(window.SCENES.indexOf(scene) + 1) + ". " + scene.name));
        rowHead.appendChild(document.createTextNode(" · " + scene.about));
        row.appendChild(rowHead);
        var cells = F.el("div", "compare-cells");
        letters.forEach(function (letter) {
          var cell = F.el("div", "compare-cell");
          cell.setAttribute("data-letter", letter);
          var direction = loaded[letter];
          var drawn = F.drawFrame(scene, letter, direction, appearance);
          if (drawn.error) errors.push(scene.name + ":" + letter);
          cell.appendChild(drawn.node);
          var caption = F.el("div", "sheet-caption");
          caption.appendChild(F.el("b", null, letter.toUpperCase()));
          caption.appendChild(document.createTextNode(" · " + direction.name));
          cell.appendChild(caption);
          cells.appendChild(cell);
        });
        row.appendChild(cells);
        document.body.appendChild(row);
      });
      root.setAttribute("data-width", String(innerWidth + 2 * MARGIN));
      F.finish(errors);
    }, F.addressError);
  };
})();
