/*
 * The critic's experiments on direction f, outside what the scaffold draws:
 * the page at 320 wide (B14), at 206 wide (a 412 screen at 200 % web zoom,
 * B13), and the 40-character test name as the reader's own name. Each is
 * drawn by the direction's own render into an extra frame added to the sheet
 * page in the browser only. Nothing on disk is changed.
 */
(function () {
  "use strict";
  var X = {};
  var LONG = "Antidisestablishmentarian Hippopotamus 2";

  function clone(v) { return JSON.parse(JSON.stringify(v)); }
  function sceneNamed(name) { return window.SCENES.filter(function (s) { return s.name === name; })[0]; }
  function modelOf(name) { return clone(window.pageModel(sceneNamed(name))); }

  function host() {
    var h = document.getElementById("critic-tests");
    if (!h) {
      h = document.createElement("div");
      h.id = "critic-tests";
      h.style.cssText = "display:flex;flex-wrap:wrap;gap:40px 32px;margin-top:60px;align-items:flex-start";
      document.body.appendChild(h);
    }
    return h;
  }

  /* Draws one model in a frame of the given width and height; label becomes its data-scene. */
  X.draw = function (label, model, width, height, appearance, keyboard) {
    var env = { appearance: appearance || "light", width: width, height: height, insets: { top: 40, bottom: keyboard ? 0 : 24 }, keyboardHeight: keyboard ? 300 : 0 };
    var frame = document.createElement("div");
    frame.className = "frame";
    frame.setAttribute("data-scene", label);
    frame.setAttribute("data-appearance", env.appearance);
    frame.style.width = width + "px";
    frame.style.height = height + "px";
    var page = document.createElement("div");
    page.className = "frame-page";
    page.style.width = width + "px";
    page.style.height = height + "px";
    var holder = document.createElement("div");
    holder.className = "dir-f";
    holder.setAttribute("data-appearance", env.appearance);
    holder.appendChild(window.DIRECTIONS.f.render(model, env));
    page.appendChild(holder);
    frame.appendChild(page);
    host().appendChild(frame);
    return frame;
  };

  /* The long-names room with the 40-character name made the reader's own. */
  X.longReaderModel = function (open) {
    var m = modelOf("long-names");
    var target = m.room.members.filter(function (x) { return x.nickname === LONG; })[0];
    m.room.members.forEach(function (x) {
      if (x.isReader) { x.isReader = false; x.label = x.nickname + (x.isAway ? x.label.slice(x.nickname.length).replace(" (you)", "") : ""); }
    });
    target.isReader = true;
    target.label = target.nickname + " (you)";
    m.room.readerNickname = target.nickname;
    m.room.readerNameParts = clone(target.nameParts);
    m.room.readerCue = target.cue;
    m.messages.forEach(function (msg) {
      var own = msg.memberKey === target.memberKey;
      if (msg.isOwn && !own) { msg.isOwn = false; msg.senderNickname = "Curious Otter"; msg.senderNameParts = { adjective: "Curious", animal: "Otter", number: null }; msg.senderCue = 0; msg.memberKey = "was-reader"; }
      else if (own) { msg.isOwn = true; }
    });
    if (m.sayNew.youAre) m.sayNew.youAre = "You are " + LONG + " here.";
    m.ui.open = open || null;
    return m;
  };

  /* The moved scene with the 40-character name as the name the person had before and has now. */
  X.longMovedModel = function () {
    var m = modelOf("moved");
    m.previous.readerNickname = LONG;
    m.previous.readerNameParts = { adjective: "Antidisestablishmentarian", animal: "Hippopotamus", number: "2" };
    m.room.readerNickname = LONG;
    m.room.readerNameParts = { adjective: "Antidisestablishmentarian", animal: "Hippopotamus", number: "2" };
    return m;
  };

  X.modelOf = modelOf;
  X.clear = function () { var h = document.getElementById("critic-tests"); if (h) h.remove(); };
  window.__x = X;
})();
