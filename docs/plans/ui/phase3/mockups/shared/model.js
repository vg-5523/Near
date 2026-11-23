/*
 * window.pageModel(scene): the facts a page may show for one scene, with
 * every rule the app's own code decides already decided, and every sentence
 * the app would show, word for word from apps/mobile/src/wording.ts on main
 * (commit a5b93f4). A direction draws this and decides nothing.
 *
 * Each rule below names the file it is ported from. Every time is written by
 * the one formatter, formatTimeOfDay, which has its locale and time zone
 * fixed, so the pictures do not depend on the machine that takes them.
 */
(function () {
  "use strict";

  // ---- times and distances: apps/mobile/src/lib/format.ts ------------------
  // The app writes a time with the phone's own locale (toLocaleTimeString);
  // here the locale and zone are fixed so every picture reads the same.
  var TIME_LOCALE = "en-GB";
  var TIME_ZONE = "UTC";
  var withSeconds = new Intl.DateTimeFormat(TIME_LOCALE, {
    hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: false, timeZone: TIME_ZONE,
  });
  var withoutSeconds = new Intl.DateTimeFormat(TIME_LOCALE, {
    hour: "2-digit", minute: "2-digit", hour12: false, timeZone: TIME_ZONE,
  });
  /** The one time formatter: a time of day, with seconds as the app writes them, or without for the status strip. */
  function formatTimeOfDay(epochMs, showSeconds) {
    return (showSeconds === false ? withoutSeconds : withSeconds).format(new Date(epochMs));
  }
  var formatTime = function (epochMs) {
    return formatTimeOfDay(epochMs, true);
  };
  // format.ts, formatDistance.
  function formatDistance(metres) {
    return metres < 1000 ? String(metres) + " m" : String(metres / 1000) + " km";
  }

  // ---- the wording: apps/mobile/src/wording.ts --------------------------------
  var REACH_CAP_M = 1000; // packages/shared/src/protocol/reach.ts
  // wording.ts, roomReach.
  function roomReach(reachM) {
    if (reachM === null) return "";
    if (reachM >= REACH_CAP_M) return " that reaches " + formatDistance(REACH_CAP_M) + " or more from you,";
    return " that reaches about " + formatDistance(reachM) + " from you,";
  }
  var READER_MARK = " (you)";
  var SAY = {
    "connection.connected": function () { return "Connected to the server."; },
    "connection.reconnecting": function () { return "Connecting to the server…"; },
    "connection.offline": function () { return "No connection to the server. The app keeps trying."; },
    "connection.replaced": function () { return "This user is open somewhere else, in another tab or on another device. Reload the app to use it here."; },
    "connection.stopped": function () { return "The server closed the connection. Reload the app to connect again."; },
    "chat.title": function () { return "Proximity chat"; },
    "chat.waiting": function () { return "Finding out which room you are in…"; },
    "chat.unknownRoom": function () { return "Which room you are in is not known: the app has not been able to report your position."; },
    "chat.noRoom": function () { return "You are not in a room. A room forms when someone else with the app is near you."; },
    "chat.room": function (v) { return "In a room of " + String(v.memberCount) + roomReach(v.reachM) + " since " + formatTime(v.beganAtMs) + "."; },
    "chat.member": function (v) { return v.nickname + (v.isReader ? READER_MARK : "") + (v.isAway ? " (away)" : ""); },
    "chat.noMessages": function () { return "No messages yet. Only messages sent while you are in this room appear here."; },
    "chat.from": function (v) { return v.nickname + (v.isOwn ? READER_MARK : "") + " · " + formatTime(v.sentAtMs); },
    "chat.pending": function () { return "Sending…"; },
    "chat.sent": function () { return "Sent."; },
    "chat.notDelivered": function () { return "The server did not answer in time. The message may or may not have been delivered."; },
    "chat.refused.NO_ROOM": function () { return "Not sent: you are not in a room."; },
    "chat.refused.WRONG_ROOM": function () { return "Not sent: your room changed before the message arrived."; },
    "chat.refused.EMPTY": function () { return "Not sent: the message is empty."; },
    "chat.refused.TOO_LONG": function () { return "Not sent: the message is too long."; },
    "chat.refused.INVALID_PAYLOAD": function () { return "Not sent: the server refused the message as malformed."; },
    "chat.refused.INTERNAL": function () { return "Not sent: the server failed while handling the message."; },
    "chat.refused.UNKNOWN_REQUEST": function () { return "Not sent: the app and the server are different versions."; },
    "chat.you": function (v) { return "Your nickname in this room: " + v.nickname; },
    "chat.another": function () { return "Another nickname"; },
    "chat.another.NO_ROOM": function () { return "No new nickname: you are not in a room."; },
    "chat.another.WRONG_ROOM": function () { return "No new nickname: your room changed before the request arrived."; },
    "chat.another.NO_MORE": function () { return "No new nickname: you have changed it as many times as one room allows."; },
    "chat.another.INVALID_PAYLOAD": function () { return "No new nickname: the server refused the request as malformed."; },
    "chat.another.INTERNAL": function () { return "No new nickname: the server failed while handling the request."; },
    "chat.another.UNKNOWN_REQUEST": function () { return "No new nickname: the app and the server are different versions."; },
    "chat.another.notDelivered": function () { return "The server did not answer in time. Your nickname may or may not have changed."; },
    "chat.composer": function () { return "Message"; },
    "chat.send": function () { return "Send"; },
    "report.starting": function () { return "Finding your position…"; },
    "report.refused": function () { return "The server refused the position report. The app and the server may be different versions."; },
    "report.notDelivered": function () { return "The server did not answer the last position report in time. The app keeps trying."; },
    "report.permissionRefused": function () { return "Location permission was refused, so there is no position to report. Set a made-up position on the debug screen."; },
    "report.unavailable": function () { return "The device could not find its position. The app tries again by itself; a made-up position can be set on the debug screen."; },
  };
  function say(code, values) {
    var sentence = SAY[code];
    if (!sentence) throw new Error("No sentence for " + code);
    return sentence(values);
  }

  // ---- rules ------------------------------------------------------------------
  // apps/mobile/src/lib/socketClient.ts, isConnectionStopped.
  function isConnectionStopped(state) {
    return state === "replaced" || state === "stopped";
  }

  // apps/mobile/src/hooks/useConnection.ts, connectionWords. The app's variant
  // is given as a tone: normal (body), quiet (caption), warning, danger.
  var CONNECTION_TONE = { connected: "normal", reconnecting: "quiet", offline: "warning", replaced: "danger", stopped: "danger" };

  // apps/mobile/src/screens/ChatScreen.tsx, reportWords: nothing when the
  // report went well, and nothing for stopped, which the connection's line says.
  function reportText(kind) {
    switch (kind) {
      case "reported": return null;
      case "stopped": return null;
      case "starting": return say("report.starting");
      // These two are replaced by the lead's words (../words.md, "Location"):
      // the app's own send the person to the debug screen.
      case "permissionRefused": return NEW_WORDS.reportPermissionRefused;
      case "unavailable": return NEW_WORDS.reportUnavailable;
      case "notDelivered": return say("report.notDelivered");
      case "refused": return say("report.refused");
      default: throw new Error("Unknown report kind " + kind);
    }
  }
  // ChatScreen.tsx, isRoomStateComing.
  function isRoomStateComing(kind) {
    return kind === "starting" || kind === "reported" || kind === "notDelivered";
  }

  // apps/mobile/src/lib/memberList.ts, memberChips: the room's own order; the reader never away.
  function memberChips(room, you) {
    return room.members.map(function (member) {
      var isReader = member.memberKey === you;
      var chip = { memberKey: member.memberKey, nickname: member.nickname, isReader: isReader, isAway: !isReader && !member.isLive };
      chip.label = say("chat.member", chip);
      return chip;
    });
  }
  // memberList.ts, readerNickname.
  function readerNickname(room, you) {
    for (var i = 0; i < room.members.length; i += 1) {
      if (room.members[i].memberKey === you) return room.members[i].nickname;
    }
    return null;
  }
  // memberList.ts, senderNickname: the last nickname seen for the sender in
  // this room, which is the nickname now while they are a member; otherwise
  // the one the message arrived with. The scene's seenNicknames is the
  // memory rememberNicknames keeps for the current room.
  function senderNickname(message, seen, roomId) {
    if (roomId !== message.roomId) return message.nickname;
    return Object.prototype.hasOwnProperty.call(seen, message.memberKey) ? seen[message.memberKey] : message.nickname;
  }

  // apps/mobile/src/lib/sendChoice.ts, chooseSend and canPressSend. The app
  // has a server in every scene, so the connection state is never null here.
  var MAX_TEXT_TRANSPORT_LENGTH = 2500; // packages/shared/src/protocol/messages.ts
  function chooseSend(text, roomId, connectionState) {
    if (isConnectionStopped(connectionState) || roomId === null) return "unavailable";
    var length = Array.from(text).length;
    if (length === 0) return "empty";
    return length > MAX_TEXT_TRANSPORT_LENGTH ? "tooLong" : "send";
  }
  function canPressSend(choice) {
    return choice === "send" || choice === "tooLong";
  }

  // apps/mobile/src/lib/nicknameChoice.ts, canAskAnother and resultTone.
  function canAskAnother(roomId, connectionState, another) {
    return roomId !== null && !isConnectionStopped(connectionState) && !another.asking && !another.noMoreHere;
  }
  function resultTone(result) {
    return result === "notDelivered" ? "warning" : "refusal";
  }

  // ChatScreen.tsx, Entry: the sentence under each line, and its tone.
  // ../words.md, retry: a not-delivered line, and a refusal a second try could
  // cure. Also false while the connection has stopped, when nothing can be
  // sent (the builder's addition: a control that cannot work is off).
  var RETRY_CODES = ["WRONG_ROOM", "INTERNAL"];
  function mayRetry(line, isStopped) {
    if (isStopped) return false;
    return line.kind === "notDelivered" || (line.kind === "refused" && RETRY_CODES.indexOf(line.code) >= 0);
  }

  function lineModel(line, seen, roomId, isStopped, cues, joinedFrom) {
    if (line.kind === "delivered") {
      var m = line.message;
      // In a merge that joins, the conversation of the room before carries on
      // under each sender's name as it is now (the owner's decision, 2026-11-14).
      var nickname = senderNickname(m, seen, joinedFrom !== null && m.roomId === joinedFrom ? m.roomId : roomId);
      return {
        key: m.id,
        kind: "delivered",
        isOwn: line.isOwn,
        memberKey: m.memberKey,
        senderNickname: nickname,
        time: formatTime(m.sentAtMs),
        timeShort: formatTimeOfDay(m.sentAtMs, false),
        text: m.text,
        from: say("chat.from", { nickname: nickname, sentAtMs: m.sentAtMs, isOwn: line.isOwn }),
        status: null,
        // The sender's cue number in this room, from the scene's cues, so someone who left still has theirs.
        senderCue: cues && Object.prototype.hasOwnProperty.call(cues, m.memberKey) ? cues[m.memberKey] : null,
        senderNameParts: nameParts(nickname),
      };
    }
    var status;
    if (line.kind === "pending") status = { kind: "pending", text: say("chat.pending"), tone: "quiet" };
    else if (line.kind === "sent") status = { kind: "sent", text: say("chat.sent"), tone: "quiet" };
    else if (line.kind === "notDelivered") status = { kind: "notDelivered", text: say("chat.notDelivered"), tone: "warning" };
    else if (line.kind === "refused") status = { kind: "refused", code: line.code, text: say("chat.refused." + line.code), tone: "danger" };
    else throw new Error("Unknown line kind " + line.kind);
    // The app shows no name and no time on its own unsent lines: it holds no time for them.
    status.mayRetry = mayRetry(line, isStopped);
    return { key: line.token, kind: line.kind, isOwn: true, memberKey: null, senderNickname: null, time: null, text: line.text, from: null, status: status };
  }

  // A name as the server makes it (apps/server/src/rooms/nicknameStore.ts,
  // makeNickname): "<adjective> <animal>", with " <number>" added from 2 up
  // when the pair is taken. Split at its spaces: the first word, the second,
  // and a last word of digits as the number.
  function nameParts(name) {
    if (name === null || name === undefined) return null;
    var words = name.split(" ");
    var hasNumber = words.length === 3 && /^[1-9][0-9]*$/.test(words[2]);
    return {
      adjective: words[0],
      animal: hasNumber || words.length === 2 ? words[1] : words.slice(1).join(" "),
      number: hasNumber ? Number(words[2]) : null,
    };
  }

  // How long the room has existed, in words (the builder's rule; the app has
  // no such sentence): under a minute in whole seconds; under an hour in
  // minutes, rounded to the nearest; from an hour in hours and minutes, the
  // minutes rounded to the nearest and left out at 0.
  function plural(n, one, many) {
    return n === 1 ? "1 " + one : String(n) + " " + many;
  }
  // From a day: days and hours, the hours rounded to the nearest and left out
  // at 0 ("3 days 4 hours"); from a week: weeks and days, the days rounded to
  // the nearest and left out at 0 ("1 week 2 days").
  function longAge(minutes) {
    var totalHours = Math.round(minutes / 60);
    if (totalHours < 7 * 24) {
      var days = Math.floor(totalHours / 24);
      var hours = totalHours - days * 24;
      return plural(days, "day", "days") + (hours === 0 ? "" : " " + plural(hours, "hour", "hours"));
    }
    var totalDays = Math.round(totalHours / 24);
    var weeks = Math.floor(totalDays / 7);
    var rest = totalDays - weeks * 7;
    return plural(weeks, "week", "weeks") + (rest === 0 ? "" : " " + plural(rest, "day", "days"));
  }

  function ageText(ms) {
    var seconds = Math.max(0, Math.floor(ms / 1000));
    if (seconds < 60) return seconds === 1 ? "1 second" : String(seconds) + " seconds";
    var minutes = Math.round(seconds / 60);
    if (minutes < 60) return minutes === 1 ? "1 minute" : String(minutes) + " minutes";
    if (minutes >= 24 * 60) return longAge(minutes);
    var hours = Math.floor(minutes / 60);
    var rest = minutes - hours * 60;
    var h = hours === 1 ? "1 hour" : String(hours) + " hours";
    return rest === 0 ? h : h + " " + (rest === 1 ? "1 minute" : String(rest) + " minutes");
  }

  function cueOf(key, cues) {
    return cues && Object.prototype.hasOwnProperty.call(cues, key) ? cues[key] : null;
  }

  function nameOf(key, seen) {
    return Object.prototype.hasOwnProperty.call(seen, key) ? seen[key] : null;
  }

  function deepFreeze(value) {
    if (value && typeof value === "object" && !Object.isFrozen(value)) {
      Object.freeze(value);
      Object.keys(value).forEach(function (k) { deepFreeze(value[k]); });
    }
    return value;
  }

  window.formatTimeOfDay = formatTimeOfDay;

  // ---- the lead's new words for the pictures: ../words.md --------------------
  // None of these is in the app. Each key is filled in for the scene, or null
  // where its "When" in words.md does not hold.
  var NEW_WORDS = {
    reportPermissionRefused: "The app can't put you in a room without your location. You can allow it in your phone's settings.",
    reportUnavailable: "Your phone couldn't find where it is. The app keeps trying.",
  };
  function count(n, one, many) {
    return n === 1 ? one : String(n) + " " + many;
  }
  /** "Calm Heron", "Calm Heron and Lucky Wren", or from three up "5 people". */
  function whoChanged(people) {
    if (people.length === 1) return people[0].nickname;
    if (people.length === 2) return people[0].nickname + " and " + people[1].nickname;
    return String(people.length) + " people";
  }
  function sayNew(scene, model, room) {
    var rs = scene.roomState;
    var reason = rs ? rs.reason : null;
    var ui = scene.ui;
    var isBefore = ui.step === "beforeLocation";
    var hasMerged = rs !== null && reason === "members" && rs.roomsEndedInto > 0;
    var isEntered = reason === "entered" && room !== null;
    var change = model.change;
    var newBelow = ui.readingOlder ? ui.readingOlder.newBelow : 0;
    var others = room ? room.memberCount - 1 : 0;
    return {
      // Before the location question: scene before-location (ui.step).
      introWhat: isBefore ? "This app puts you in a chat with the people around you." : null,
      introLocation: isBefore ? "It uses your location to find who is near. People in your room see a made-up name for you and roughly how big the room is. Nobody is shown where you are." : null,
      introContinue: isBefore ? "Continue" : null,
      // Location.
      openSettings: scene.report.kind === "permissionRefused" ? "Open settings" : null,
      // The room.
      roomHere: room ? String(room.liveCount) + " here" : null,
      roomAway: room && room.awayCount > 0 ? String(room.awayCount) + " away" : null,
      roomReach: room && room.reachM !== null ? (room.reachIsAtCap ? "Reaches " + room.reachText + " or more from you" : "Reaches about " + room.reachText + " from you") : null,
      roomAlone: room && room.memberCount === 1 ? "Nobody else is in this room right now. A message would reach nobody." : null,
      youAre: room ? "You are " + room.readerNickname + " here." : null,
      membersTitle: room ? count(room.memberCount, "1 person in this room", "people in this room") : null,
      nameNote: room ? "The app gives everyone a name for each room. It changes when your room does." : null,
      close: "Close",
      // Changes.
      // words.md gives no words for entering a room of one; null then (the builder's).
      joined: isEntered && scene.previous === null && others > 0 ? "You're in a room with " + count(others, "one other person", "other people") + "." : null,
      moved: isEntered && scene.previous !== null && scene.merge !== "joinedOlder" ? "You're in a different room now. Messages from the room before aren't shown here." : null,
      newName: isEntered && scene.previous !== null && scene.merge !== "joinedOlder" ? "Your name here is " + room.readerNickname + "." : null,
      // ../words.md, "A merge that joins": the reader's room was absorbed into an older one.
      joinedOlder: scene.merge === "joinedOlder" && room
        ? "Your room joined an older room." + (scene.previous.readerNickname !== room.readerNickname
          ? " Someone there was already " + scene.previous.readerNickname + ", so you are now " + room.readerNickname + "."
          : "")
        : null,
      arrived: reason === "members" && change.arrived.length > 0 && !hasMerged ? whoChanged(change.arrived) + " arrived." : null,
      left: reason === "members" && change.left.length > 0 ? whoChanged(change.left) + " left." : null,
      // ../words.md, "A merge that joins": one room joined the reader's. words.md has no words for more than one at once.
      merged: hasMerged && rs.roomsEndedInto === 1 ? "A room of " + String(change.arrived.length) + " joined yours." : null,
      roomEnded: reason === "left" ? "You're no longer in a room. The people you were with aren't near you now." : null,
      nameChanged: ui.nameJustChanged && room ? "You are now " + room.readerNickname + "." : null,
      // While a request for another name is on its way (scene.anotherName.asking).
      nameAsking: room && scene.anotherName.asking ? "Getting another name…" : null,
      // Messages and the composer.
      retry: model.messages.some(function (m) { return m.status !== null && m.status.mayRetry; }) ? "Try again" : null,
      newBelow: newBelow > 0 ? count(newBelow, "1 new message", "new messages") : null,
      composerNoRoom: room === null && !model.connection.isStopped ? "You can write when you're in a room." : null,
      composerStopped: model.connection.isStopped ? "Nothing can be sent from here." : null,
      useHere: scene.connection === "replaced" ? "Use it here" : null,
      // The nearest room (../words.md, nearestGroup): only with no room and a nearest group in the scene.
      nearestGroup: room === null && scene.nearest && scene.nearest.isNextArea ? "The nearest room is in the next area over, a few kilometres from you." : null,
    };
  }

  window.pageModel = function (scene) {
    var rs = scene.roomState;
    var room = rs ? rs.room : null;
    var roomId = room ? room.id : null;
    var you = rs ? rs.you : null;
    var seen = scene.seenNicknames || {};
    var isStopped = isConnectionStopped(scene.connection);

    var roomModel = null;
    if (room !== null) {
      var readerName = readerNickname(room, you);
      roomModel = {
        memberCount: room.members.length,
        reachM: rs.reachM,
        // The distance as wording.ts writes it inside chat.room; null with no number.
        reachText: rs.reachM === null ? null : (rs.reachM >= REACH_CAP_M ? formatDistance(REACH_CAP_M) : formatDistance(rs.reachM)),
        reachIsAtCap: rs.reachM !== null && rs.reachM >= REACH_CAP_M,
        beganAt: formatTime(room.beganAtMs),
        beganAtShort: formatTimeOfDay(room.beganAtMs, false),
        readerNickname: readerName,
        members: memberChips(room, you),
      };
      // The reader counts as live, as memberChips never shows them away.
      roomModel.liveCount = roomModel.members.filter(function (c) { return !c.isAway; }).length;
      roomModel.awayCount = roomModel.members.length - roomModel.liveCount;
      // The room's id as the server gives it, "<serverStartMs>-<counter>": a
      // different room always has a different id (spec 002 rule 7).
      roomModel.id = room.id;
      // Cue numbers (the lead's call, 2026-11-14): given by the server with each name, never twice in a room.
      roomModel.members.forEach(function (chip) { chip.cue = scene.cues[chip.memberKey]; });
      roomModel.readerCue = scene.cues[you];
      roomModel.members.forEach(function (chip) { chip.nameParts = nameParts(chip.nickname); });
      roomModel.readerNameParts = nameParts(readerName);
      roomModel.ageMs = scene.nowMs - room.beganAtMs;
      roomModel.ageText = ageText(roomModel.ageMs);
      // The room's name, from a stand-in scheme (notHeldToday, roomName).
      roomModel.name = scene.roomName;
    }

    var choice = chooseSend(scene.draft, roomId, scene.connection);
    var another = null;
    if (room !== null) {
      var outcome = scene.anotherName.lastOutcome;
      another = {
        mayPress: canAskAnother(roomId, scene.connection, scene.anotherName),
        isAsking: scene.anotherName.asking,
        result: outcome === null ? null : { code: outcome, text: say("chat.another." + outcome), tone: resultTone(outcome) },
        // Changes of name left in this room, 0 to 3. Not told to the phone today (notHeldToday, changesLeft).
        changesLeft: scene.anotherName.changesLeft,
      };
    }

    var model = {
      // The scene's present, for the status strip.
      clock: formatTimeOfDay(scene.nowMs, false),
      connection: { state: scene.connection, tone: CONNECTION_TONE[scene.connection], isStopped: isStopped },
      report: { kind: scene.report.kind },
      room: roomModel,
      // What the phone is told at this change and keeps for no longer than this
      // room state. Nothing in wording.ts says it: showing it needs new words.
      change: rs === null ? null : {
        reason: rs.reason,
        arrived: rs.arrived.map(function (k) { return { memberKey: k, nickname: nameOf(k, seen), cue: cueOf(k, scene.cues) }; }),
        left: rs.left.map(function (k) { return { memberKey: k, nickname: nameOf(k, seen), cue: cueOf(k, scene.cues) }; }),
        roomsEndedInto: rs.roomsEndedInto,
      },
      messages: scene.lines.map(function (line) {
        return lineModel(line, seen, roomId, isStopped, scene.cues, scene.merge === "joinedOlder" && scene.previous ? scene.previous.roomId : null);
      }),
      composer: {
        draft: scene.draft,
        // sendChoice.ts: whether anything can be sent at all, and whether Send may be pressed for this draft.
        maySend: choice !== "unavailable",
        canPressSend: canPressSend(choice),
        choice: choice,
      },
      another: another,
      isKeyboardOpen: scene.isKeyboardOpen,
      // Every sentence the page may show, from wording.ts. null where the app shows nothing.
      say: {
        title: say("chat.title"),
        connection: say("connection." + scene.connection),
        // ../words.md: nothing is reported or awaited before the location question.
        report: scene.ui.step === "beforeLocation" ? null : reportText(scene.report.kind),
        // ChatScreen.tsx, noStateText: before any room state.
        noRoomState: rs !== null || scene.ui.step === "beforeLocation" ? null : (!isStopped && isRoomStateComing(scene.report.kind) ? say("chat.waiting") : say("chat.unknownRoom")),
        noRoom: rs !== null && room === null ? say("chat.noRoom") : null,
        room: room === null ? null : say("chat.room", { beganAtMs: room.beganAtMs, memberCount: room.members.length, reachM: rs.reachM }),
        readerNickname: room === null ? null : say("chat.you", { nickname: roomModel.readerNickname }),
        // ChatScreen.tsx: shown in a room with no lines.
        noMessages: room !== null && scene.lines.length === 0 ? say("chat.noMessages") : null,
        another: room === null ? null : say("chat.another"),
        composerLabel: say("chat.composer"),
        send: say("chat.send"),
      },
      notHeldToday: scene.notHeldToday,
      // The page's own state (../phase2/structure.md); the only thing a
      // direction may read about which scene it is drawing.
      ui: scene.ui,
      // The room the reader had before this change, or null.
      previous: scene.previous === null ? null : Object.assign({}, scene.previous, { readerNameParts: nameParts(scene.previous.readerNickname) }),
      // Where the nearest room is, roughly, for a person with no room: the
      // owner's idea of 2026-11-14, not built (notHeldToday, nearestGroup).
      nearest: scene.nearest,
      // How many messages the phone has dropped from the front of this
      // conversation since the reader joined it: the log keeps the newest 300
      // (messageLog.ts, MAX_LOG_ENTRIES). Not counted by the app today.
      messagesDroppedBefore: scene.droppedBefore,
      // How the reader's room came out of a merge that joins: null, "joinedYours" or "joinedOlder".
      merge: scene.merge,
    };
    model.sayNew = sayNew(scene, model, roomModel);
    return deepFreeze(model);
  };
})();
