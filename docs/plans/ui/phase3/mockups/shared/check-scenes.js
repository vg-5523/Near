/*
 * The rules every scene must keep so that the real app could reach it.
 * `window.checkScenes(scenes)` returns one line for every broken rule, as
 * "<scene>: <rule>"; an empty list means every scene passed. The pages run it
 * on load and print what it returns at the top, in red.
 *
 * Each rule names where it comes from. Needs shared/words.js loaded first.
 */
(function () {
  "use strict";

  var CONNECTIONS = ["connected", "reconnecting", "offline", "replaced", "stopped"];
  // apps/mobile/src/lib/positionKeeper.ts, ReportStatus (the brief's six kinds;
  // "refused" and "notConfigured" exist in the app and are left out of the scenes).
  var REPORT_KINDS = ["starting", "reported", "permissionRefused", "unavailable", "notDelivered", "stopped"];
  // packages/shared/src/protocol/rooms.ts, ROOM_STATE_REASONS.
  var REASONS = ["reply", "entered", "members", "left"];
  // packages/shared/src/protocol/messages.ts, messageSend.codes, plus COMMON_CODES in common.ts.
  var SEND_CODES = ["NO_ROOM", "WRONG_ROOM", "EMPTY", "TOO_LONG", "INVALID_PAYLOAD", "INTERNAL", "UNKNOWN_REQUEST"];
  var ANOTHER_SHOWN = [null, "NO_MORE", "notDelivered"];
  var LINE_KINDS = ["delivered", "pending", "sent", "refused", "notDelivered"];

  var MEMBER_KEY = /^m[0-9]{1,15}$/; // rooms.ts, memberKeySchema
  var SERVER_ID = /^[0-9]{1,16}-[0-9]{1,15}$/; // common.ts, serverCounterIdSchema
  var TOKEN = /^[A-Za-z0-9_-]{1,64}$/; // messages.ts, messageTokenSchema
  var NAME_SHAPE = /^([A-Z][a-z]+) ([A-Z][a-z]+)( [2-9]| [1-9][0-9]+)?$/; // nicknameStore.ts, makeNickname
  var MAX_NICKNAME_LENGTH = 40; // rooms.ts
  var ROOM_NAME = /^(Alfa|Bravo|Delta|Echo|Foxtrot|Golf|Kilo|Tango|Uniform|X-ray) ([1-9]|[1-9][0-9])$/; // ../words.md, "A room's name"
  var ROOM_NUMBERS_LEFT_OUT = ["69", "88"]; // the lead's default, 2026-11-14
  var MAX_MESSAGE_LENGTH = 500; // spec 002 settings; the server's limit
  var MAX_TEXT_TRANSPORT_LENGTH = 2500; // messages.ts
  var MAX_LOG_ENTRIES = 300; // apps/mobile/src/lib/messageLog.ts
  var REACH_STEP_M = 50; // spec 003, the lead's default
  var REACH_CAP_M = 1000; // protocol/reach.ts

  function codePoints(text) {
    return Array.from(text).length;
  }
  function keyNumber(key) {
    return Number(key.slice(1));
  }
  function isTime(value) {
    return typeof value === "number" && Number.isInteger(value) && value >= 0;
  }
  function isStopped(connection) {
    return connection === "replaced" || connection === "stopped";
  }

  function checkName(name, problems, where, allowed) {
    if (typeof name !== "string" || codePoints(name) < 1 || codePoints(name) > MAX_NICKNAME_LENGTH) {
      problems.push(where + ' nickname "' + name + '" is not 1 to 40 code points (rooms.ts, nicknameSchema)');
      return;
    }
    if (allowed.indexOf(name) >= 0) {
      return;
    }
    var match = NAME_SHAPE.exec(name);
    if (match === null) {
      problems.push(where + ' nickname "' + name + '" is not "Adjective Animal" with an optional number from 2 (nicknameStore.ts)');
      return;
    }
    var words = window.NICKNAME_WORDS;
    if (words.adjectives.indexOf(match[1]) < 0 || words.animals.indexOf(match[2]) < 0) {
      problems.push(where + ' nickname "' + name + '" uses a word not in the server\'s lists (nicknameWords.ts) and is not in namesBeyondTodaysLists');
    }
  }

  function checkRoom(s, rs, p) {
    var room = rs.room;
    if (!SERVER_ID.test(room.id)) p.push("room id " + room.id + " is not <startMs>-<counter> (common.ts)");
    if (!isTime(room.beganAtMs)) p.push("room beganAtMs is not a whole time (common.ts, timeMsSchema)");
    if (room.beganAtMs > s.nowMs) p.push("room began after the scene's present");
    if (Number(room.id.split("-")[0]) > room.beganAtMs) p.push("room id's server start is after the room began (spec 002 rule 7)");
    if (!Array.isArray(room.members) || room.members.length < 1) {
      p.push("a room has no members (spec 002 rule 6f: an empty room ends)");
      return;
    }
    var keys = {};
    var names = {};
    var last = -1;
    var outOfOrder = false;
    room.members.forEach(function (m) {
      if (!MEMBER_KEY.test(m.memberKey)) p.push("member key " + m.memberKey + " is not m<digits> (rooms.ts)");
      if (keys[m.memberKey]) p.push("member key " + m.memberKey + " appears twice");
      keys[m.memberKey] = true;
      if (names[m.nickname]) p.push('nickname "' + m.nickname + '" is held by two members (spec 004 rule 1)');
      names[m.nickname] = true;
      if (typeof m.isLive !== "boolean") p.push("member " + m.memberKey + " has no isLive");
      if (keyNumber(m.memberKey) <= last && !outOfOrder) {
        outOfOrder = true;
        p.push("members are not in member-key order, by the key's number (zones/rooms.md)");
      }
      last = keyNumber(m.memberKey);
      checkName(m.nickname, p, "member " + m.memberKey, s.namesBeyondTodaysLists || []);
    });
    if (!keys[rs.you]) p.push("the reader " + rs.you + " is not a member of their room (spec 002 case 26)");
    // reach.ts and spec 003: null with one member, else a whole multiple of the step from one step to the cap.
    if (room.members.length === 1) {
      if (rs.reachM !== null) p.push("reachM is not null for a room of one (spec 003)");
    } else if (
      typeof rs.reachM !== "number" || !Number.isInteger(rs.reachM) || rs.reachM % REACH_STEP_M !== 0 ||
      rs.reachM < REACH_STEP_M || rs.reachM > REACH_CAP_M
    ) {
      p.push("reachM " + rs.reachM + " is not a whole multiple of 50 from 50 to 1000 (spec 003)");
    }
    rs.arrived.forEach(function (k) {
      if (!keys[k]) p.push("arrived " + k + " is not a member now");
    });
    rs.left.forEach(function (k) {
      if (keys[k]) p.push("left " + k + " is still a member");
      if (!s.seenNicknames || !s.seenNicknames[k]) p.push("left " + k + " has no seen nickname, though the app saw them in this room");
    });
    // memberList.ts, rememberNicknames: every member's nickname now is the one seen.
    room.members.forEach(function (m) {
      if (!s.seenNicknames || s.seenNicknames[m.memberKey] !== m.nickname) {
        p.push("seenNicknames does not hold " + m.memberKey + ' as "' + m.nickname + '" (memberList.ts, rememberNicknames)');
      }
    });
    return keys;
  }

  function checkRoomState(s, p) {
    var rs = s.roomState;
    if (rs === null) {
      if (Object.keys(s.seenNicknames || {}).length > 0) p.push("seenNicknames is not empty with no room state");
      return null;
    }
    if (REASONS.indexOf(rs.reason) < 0) p.push("reason " + rs.reason + " is not one of " + REASONS.join(", "));
    if (!MEMBER_KEY.test(rs.you)) p.push("you " + rs.you + " is not a member key (spec 002 case 26)");
    if (!Array.isArray(rs.arrived) || !Array.isArray(rs.left) || !Number.isInteger(rs.roomsEndedInto) || rs.roomsEndedInto < 0) {
      p.push("arrived, left and roomsEndedInto are missing or malformed (rooms.ts)");
      return null;
    }
    // rooms.ts: all three are empty or zero unless the reason is members.
    if (rs.reason !== "members" && (rs.arrived.length > 0 || rs.left.length > 0 || rs.roomsEndedInto > 0)) {
      p.push("arrived, left or roomsEndedInto is not empty though the reason is " + rs.reason + " (rooms.ts)");
    }
    // spec 002 rule 9: a room that ended into this one brought at least one member.
    if (rs.roomsEndedInto > 0 && rs.arrived.length === 0) p.push("roomsEndedInto is above zero with nobody arrived (spec 002 rule 9)");
    if (rs.reason === "left" && rs.room !== null) p.push("reason left with a room (spec 002 rule 8)");
    if ((rs.reason === "entered" || rs.reason === "members") && rs.room === null) p.push("reason " + rs.reason + " with no room (spec 002 rule 8)");
    if (rs.room === null) {
      if (rs.reachM !== null) p.push("reachM is not null with no room (spec 003)");
      if (Object.keys(s.seenNicknames || {}).length > 0) p.push("seenNicknames is not empty with no room (memberList.ts, rememberNicknames)");
      return null;
    }
    return checkRoom(s, rs, p);
  }

  function checkLines(s, p) {
    var rs = s.roomState;
    var roomId = rs && rs.room ? rs.room.id : null;
    if (!Array.isArray(s.lines)) {
      p.push("lines is not a list");
      return;
    }
    // messageLog.ts: the log is emptied at a change of room and holds nothing with no room.
    if (roomId === null && s.lines.length > 0) p.push("lines with no room (messageLog.ts: the log is empty with no room)");
    if (s.lines.length > MAX_LOG_ENTRIES) p.push("more than 300 lines (messageLog.ts, MAX_LOG_ENTRIES)");
    var ids = {};
    var tokens = {};
    var lastSent = 0;
    s.lines.forEach(function (line, i) {
      var where = "line " + (i + 1) + ": ";
      if (LINE_KINDS.indexOf(line.kind) < 0) {
        p.push(where + "kind " + line.kind + " is not one the log holds");
        return;
      }
      if (line.kind === "delivered") {
        var m = line.message;
        if (!SERVER_ID.test(m.id)) p.push(where + "message id " + m.id + " is not <startMs>-<counter>");
        if (ids[m.id]) p.push(where + "message id " + m.id + " appears twice (spec 002: never delivered twice)");
        ids[m.id] = true;
        // In a merge that joins, the reader's earlier conversation carries on: lines up to the merge may be of the room before.
        var isEarlier = s.merge === "joinedOlder" && s.previous && m.roomId === s.previous.roomId && i <= indexOfMessage(s, s.ui.mergeAfterKey);
        if (m.roomId !== roomId && !isEarlier) p.push(where + "message of another room (messageLog.ts drops it)");
        if (!MEMBER_KEY.test(m.memberKey)) p.push(where + "sender key " + m.memberKey + " is not a member key");
        if (!TOKEN.test(m.token)) p.push(where + "token is not 1 to 64 of A-Z a-z 0-9 _ -");
        if (!isTime(m.sentAtMs)) p.push(where + "sentAtMs is not a whole time");
        if (rs && rs.room && m.sentAtMs < rs.room.beganAtMs) p.push(where + "sent before the room began");
        if (m.sentAtMs > s.nowMs) p.push(where + "sent after the scene's present");
        if (m.sentAtMs < lastSent) p.push(where + "sent earlier than the line before (the server's clock only rises)");
        lastSent = m.sentAtMs;
        var n = codePoints(m.text);
        if (n < 1 || n > MAX_MESSAGE_LENGTH) p.push(where + "a delivered text of " + n + " code points (spec 002 rules 11 and 12)");
        checkName(m.nickname, p, where + "sent as", s.namesBeyondTodaysLists || []);
        // messageLog.ts and spec 002 case 26: own exactly when the key is the reader's.
        if (line.isOwn !== (rs !== null && m.memberKey === rs.you)) p.push(where + "isOwn is not (memberKey === you) (spec 002 case 26)");
        if (Number(m.id.split("-")[0]) !== Number(roomId.split("-")[0])) p.push(where + "message id is from another server run than the room");
      } else {
        if (!TOKEN.test(line.token)) p.push(where + "token is not 1 to 64 of A-Z a-z 0-9 _ -");
        if (tokens[line.token]) p.push(where + "token " + line.token + " appears twice");
        tokens[line.token] = true;
        var len = codePoints(line.text);
        if (len < 1 || len > MAX_TEXT_TRANSPORT_LENGTH) p.push(where + "own text of " + len + " code points (sendChoice.ts lets 1 to 2500 go)");
        if (line.kind === "refused") {
          if (SEND_CODES.indexOf(line.code) < 0) p.push(where + "refusal code " + line.code + " is not one of message:send's");
          if (line.code === "TOO_LONG" && len <= MAX_MESSAGE_LENGTH) p.push(where + "refused TOO_LONG with " + len + " code points");
          if (line.code === "EMPTY") p.push(where + "refused EMPTY cannot be reached: Send is off for an empty text (sendChoice.ts)");
        }
        if (line.kind === "pending" && isStopped(s.connection)) p.push(where + "still sending on a connection that has stopped (the transport fails pending requests)");
      }
    });
  }

  function checkAnother(s, p) {
    var a = s.anotherName;
    if (!a || typeof a.mayPress !== "boolean" || typeof a.asking !== "boolean" || typeof a.noMoreHere !== "boolean") {
      p.push("anotherName needs mayPress, asking and noMoreHere");
      return;
    }
    if (ANOTHER_SHOWN.indexOf(a.lastOutcome) < 0) p.push("anotherName.lastOutcome " + a.lastOutcome + " is not none, NO_MORE or notDelivered");
    var roomId = s.roomState && s.roomState.room ? s.roomState.room.id : null;
    // nicknameChoice.ts, canAskAnother.
    var canAsk = roomId !== null && !isStopped(s.connection) && !a.asking && !a.noMoreHere;
    if (a.mayPress !== canAsk) p.push("anotherName.mayPress is " + a.mayPress + " but nicknameChoice.ts, canAskAnother, gives " + canAsk);
    // nicknameChoice.ts, shownResult: NO_MORE is shown exactly in a room said no more for.
    if ((a.lastOutcome === "NO_MORE") !== a.noMoreHere) p.push("anotherName shows NO_MORE exactly when noMoreHere (nicknameChoice.ts, shownResult)");
    if (roomId === null && (a.asking || a.noMoreHere || a.lastOutcome !== null)) p.push("anotherName has a state with no room (the control is shown only in a room)");
    if (a.asking && isStopped(s.connection)) p.push("a request on its way on a connection that has stopped");
    // Name changes left: 0 to NICKNAME_CHANGES_PER_ROOM (3, spec 004) in a room, null with none.
    if (roomId === null) {
      if (a.changesLeft !== null) p.push("anotherName.changesLeft is set with no room");
    } else {
      if (!Number.isInteger(a.changesLeft) || a.changesLeft < 0 || a.changesLeft > 3) p.push("anotherName.changesLeft is not a whole number from 0 to 3");
      if (a.noMoreHere && a.changesLeft !== 0) p.push("the server said no more, but anotherName.changesLeft is " + a.changesLeft);
      if (s.ui && s.ui.nameJustChanged && a.changesLeft > 2) p.push("the name just changed, so at most 2 changes are left");
    }
  }

  // The page's own state, not the server's: the structure's states that the
  // app's data alone cannot show (../phase2/structure.md).
  var UI_STEPS = [null, "beforeLocation"];
  var UI_OPEN = [null, "members", "name"];
  function indexOfMessage(s, key) {
    var found = -1;
    s.lines.forEach(function (line, i) {
      if (line.kind === "delivered" && line.message.id === key) found = i;
    });
    return found;
  }

  function checkUi(s, p) {
    var ui = s.ui;
    if (!ui || typeof ui !== "object") {
      p.push("ui is missing: { step, open, readingOlder, nameJustChanged }");
      return;
    }
    var known = ["step", "open", "readingOlder", "nameJustChanged", "mergeAfterKey"];
    Object.keys(ui).forEach(function (k) {
      if (known.indexOf(k) < 0) p.push("ui has an unknown field " + k);
    });
    var room = s.roomState && s.roomState.room ? s.roomState.room : null;
    if (UI_STEPS.indexOf(ui.step) < 0) p.push("ui.step " + ui.step + " is not null or beforeLocation");
    if (ui.step === "beforeLocation") {
      if (s.roomState !== null) p.push("ui.step beforeLocation with a room state: nothing has been reported before the question");
      if (s.report.kind !== "starting") p.push("ui.step beforeLocation with the report " + s.report.kind + ": no position has been asked for yet");
    }
    if (UI_OPEN.indexOf(ui.open) < 0) p.push("ui.open " + ui.open + " is not null, members or name");
    if (ui.open !== null && room === null) p.push("ui.open " + ui.open + " with no room: both open only in a room");
    if (typeof ui.nameJustChanged !== "boolean") p.push("ui.nameJustChanged is not true or false");
    if (ui.nameJustChanged && (room === null || s.roomState.reason !== "members" || s.roomState.arrived.length > 0 || s.roomState.left.length > 0)) {
      p.push("ui.nameJustChanged needs reason members with nobody arrived or left: a change of name arrives that way (spec 004)");
    }
    // A merge that joins (the owner's decision, 2026-11-14): the line that marks
    // the moment comes after a real message, with the conversation going on after it.
    var MERGES = [null, "joinedYours", "joinedOlder"];
    if (MERGES.indexOf(s.merge) < 0) p.push("merge " + s.merge + " is not null, joinedYours or joinedOlder");
    if (ui.mergeAfterKey !== null && ui.mergeAfterKey !== undefined) {
      var mi = indexOfMessage(s, ui.mergeAfterKey);
      if (mi < 0) p.push("ui.mergeAfterKey " + ui.mergeAfterKey + " is not a delivered message's id in lines");
      else if (mi === s.lines.length - 1) p.push("ui.mergeAfterKey is the last line: nothing follows the merge");
      if (s.merge === null) p.push("ui.mergeAfterKey is set with no merge");
    } else if (s.merge !== null) {
      p.push("merge " + s.merge + " with no ui.mergeAfterKey");
    }
    if (s.merge === "joinedYours" && (!s.roomState || s.roomState.reason !== "members" || s.roomState.roomsEndedInto < 1)) p.push("merge joinedYours needs reason members and a room ended into this one");
    if (s.merge === "joinedOlder" && (!s.roomState || s.roomState.reason !== "entered" || !s.previous)) p.push("merge joinedOlder needs reason entered and the room before in previous");
    var ro = ui.readingOlder;
    if (ro !== null) {
      if (room === null) p.push("ui.readingOlder with no room");
      if (!ro || !Number.isInteger(ro.newBelow) || ro.newBelow < 1) {
        p.push("ui.readingOlder.newBelow is not a whole number from 1");
        return;
      }
      var at = -1;
      s.lines.forEach(function (line, i) {
        if (line.kind === "delivered" && line.message.id === ro.lastSeenKey) at = i;
      });
      if (at < 0) p.push("ui.readingOlder.lastSeenKey " + ro.lastSeenKey + " is not a delivered message's id in lines");
      else if (s.lines.length - 1 - at !== ro.newBelow) p.push("ui.readingOlder.newBelow is " + ro.newBelow + " but " + (s.lines.length - 1 - at) + " lines follow lastSeenKey");
      else if (s.lines.slice(at + 1).some(function (l) { return l.kind !== "delivered" || l.isOwn; })) p.push("ui.readingOlder: a line below the last seen one is the reader's own, which would scroll the list to it");
      // Which messages are in view: first up to last, none after the last one seen.
      var first = indexOfMessage(s, ro.firstKeyInView);
      var last = indexOfMessage(s, ro.lastKeyInView);
      if (first < 0 || last < 0) p.push("ui.readingOlder.firstKeyInView and lastKeyInView must each be a delivered message's id in lines");
      else if (first > last || last > at) p.push("ui.readingOlder: the messages in view must run first to last, and end at or before the last one seen");
    }
  }

  function checkPrevious(s, p) {
    var prev = s.previous;
    if (prev === null) return;
    if (!prev || !SERVER_ID.test(prev.roomId)) {
      p.push("previous.roomId is not <startMs>-<counter>");
      return;
    }
    var rs = s.roomState;
    if (!rs || (rs.reason !== "entered" && rs.reason !== "left")) p.push("previous is set but the reason is not entered or left: only a change of room has a room before");
    if (rs && rs.room && rs.room.id === prev.roomId) p.push("previous.roomId is the room the reader is in now");
    checkName(prev.readerNickname, p, "previous", s.namesBeyondTodaysLists || []);
    if (!Number.isInteger(prev.readerCue) || prev.readerCue < 0) p.push("previous.readerCue is not a whole number from 0");
    // docs/specs/004-room-names.md, rule 5 as built: at a direct move, never the name held in the room left.
    if (rs && rs.room) {
      var now = null;
      rs.room.members.forEach(function (m) { if (m.memberKey === rs.you) now = m.nickname; });
      // At a merge that joins, the reader keeps their name unless the older room already held it (the owner, 2026-11-14).
      if (now === prev.readerNickname && s.merge !== "joinedOlder") p.push("the reader kept their name across a move (spec 004, rule 5: a new name in every room)");
    }
  }

  // Cue numbers (the lead's call, 2026-11-14): the server gives each member a
  // number with their name, never twice in a room.
  function checkCues(s, p) {
    var room = s.roomState && s.roomState.room ? s.roomState.room : null;
    if (room === null) {
      if (s.cues !== null) p.push("cues is set with no room");
      return;
    }
    if (!s.cues || typeof s.cues !== "object") {
      p.push("cues is missing in a scene with a room");
      return;
    }
    var need = room.members.map(function (m) { return m.memberKey; }).concat(Object.keys(s.seenNicknames || {}));
    s.lines.forEach(function (line) {
      if (line.kind === "delivered") need.push(line.message.memberKey);
    });
    need.forEach(function (key) {
      var n = s.cues[key];
      if (typeof n !== "number" || !Number.isInteger(n) || n < 0) p.push("member " + key + " has no cue number (a whole number from 0)");
    });
    // An arrival takes the lowest number nobody in the scene holds, so the
    // numbers stay below the member count unless people left in this scene.
    var largest = -1;
    Object.keys(s.cues).forEach(function (key) { if (s.cues[key] > largest) largest = s.cues[key]; });
    if (s.roomState.left.length === 0 && largest >= room.members.length) {
      p.push("the largest cue number is " + largest + " in a room of " + room.members.length + " with nobody left in this scene");
    }
    var byNumber = {};
    Object.keys(s.cues).forEach(function (key) {
      var n = s.cues[key];
      if (Object.prototype.hasOwnProperty.call(byNumber, n)) p.push("cue " + n + " is held by " + byNumber[n] + " and " + key);
      byNumber[n] = key;
    });
  }

  // The nearest room: the owner's idea of 2026-11-14, not built. Only with no room.
  function checkNearest(s, p) {
    var n = s.nearest;
    if (n === null) return;
    if (!n || typeof n !== "object") {
      p.push("nearest is not an object or null");
      return;
    }
    if (s.roomState === null || s.roomState.room !== null) p.push("nearest is set, but only a person told they have no room has one");
    // The owner's decision of 2026-11-14: told only by squares of about 3 km, never a distance, a direction or a head count.
    var allowed = ["areaKm", "isNextArea", "roomCount"];
    Object.keys(n).forEach(function (k) {
      if (allowed.indexOf(k) < 0) p.push("nearest holds " + k + ": it may hold only areaKm, isNextArea and roomCount, never a distance or a direction");
    });
    if (n.areaKm !== 3) p.push("nearest.areaKm is not 3");
    if (typeof n.isNextArea !== "boolean") p.push("nearest.isNextArea is not true or false");
    if (!Number.isInteger(n.roomCount) || n.roomCount < 1) p.push("nearest.roomCount is not a whole number from 1");
  }

  function checkScene(s) {
    var p = [];
    if (typeof s.name !== "string" || !/^[a-z0-9-]+$/.test(s.name)) p.push("name is missing or not lower-case words with hyphens");
    if (typeof s.about !== "string" || s.about.length === 0) p.push("about is missing");
    if (!isTime(s.nowMs)) p.push("nowMs is not a whole time");
    if (CONNECTIONS.indexOf(s.connection) < 0) p.push("connection " + s.connection + " is not one of " + CONNECTIONS.join(", "));
    if (!s.report || REPORT_KINDS.indexOf(s.report.kind) < 0) p.push("report kind is not one of " + REPORT_KINDS.join(", "));
    // positionKeeper.ts: a report ends as stopped only when the connection has stopped, and it never starts again.
    if (s.report && s.report.kind === "stopped" && !isStopped(s.connection)) p.push("report stopped on a connection that has not stopped (positionKeeper.ts)");
    if (s.report && s.report.kind === "reported" && s.roomState === null) p.push("report reported with no room state: a report's reply is a room state (spec 002 rule 3)");
    if (s.roomState !== undefined) checkRoomState(s, p);
    else p.push("roomState is missing (null before any is known)");
    checkLines(s, p);
    checkAnother(s, p);
    if (typeof s.draft !== "string" || codePoints(s.draft) > MAX_TEXT_TRANSPORT_LENGTH) p.push("draft is not text of at most 2500 code points (the composer's maxLength)");
    if (typeof s.isKeyboardOpen !== "boolean") p.push("isKeyboardOpen is not true or false");
    checkUi(s, p);
    checkPrevious(s, p);
    checkCues(s, p);
    checkNearest(s, p);
    // Messages dropped from the front: a whole number from 0, and above 0 only when the log is full (messageLog.ts, MAX_LOG_ENTRIES).
    if (typeof s.droppedBefore !== "number" || !Number.isInteger(s.droppedBefore) || s.droppedBefore < 0) {
      p.push("droppedBefore " + s.droppedBefore + " is not a whole number from 0");
    } else if (s.droppedBefore > 0 && s.lines.length < MAX_LOG_ENTRIES) {
      p.push("droppedBefore is " + s.droppedBefore + " but the scene holds " + s.lines.length + " messages: the log drops none before it holds 300");
    }
    var hasRoom = Boolean(s.roomState && s.roomState.room);
    if (hasRoom && (typeof s.roomName !== "string" || s.roomName.trim() === "")) p.push("roomName is missing in a scene with a room");
    if (!hasRoom && s.roomName !== null) p.push("roomName is set with no room");
    if (s.previous && (typeof s.previous.name !== "string" || s.previous.name === "")) p.push("previous.name is missing");
    // A room's name is a call sign: a word of the radio alphabet and a number from 1 to 99 other than 69 and 88 (the owner's scheme, 2026-11-14; ../words.md).
    [["roomName", s.roomName], ["previous.name", s.previous ? s.previous.name : null]].forEach(function (pair) {
      if (typeof pair[1] === "string" && (!ROOM_NAME.test(pair[1]) || ROOM_NUMBERS_LEFT_OUT.indexOf(pair[1].split(" ")[1]) >= 0)) p.push(pair[0] + ' "' + pair[1] + '" is not one of the ten words, a space and a number from 1 to 99 other than 69 and 88');
    });
    if (s.previous && hasRoom && s.previous.name === s.roomName) p.push("previous.name is the name of the room the reader is in now");
    if (!Array.isArray(s.notHeldToday)) p.push("notHeldToday is not a list");
    else s.notHeldToday.forEach(function (n) {
      if (!n.fact || !n.wouldTake) p.push("a notHeldToday item has no fact or no wouldTake");
    });
    return p;
  }

  window.checkScenes = function (scenes) {
    var out = [];
    var seen = {};
    if (!Array.isArray(scenes) || scenes.length === 0) return ["SCENES is missing or empty"];
    scenes.forEach(function (s, i) {
      var label = (s && s.name) || "scene " + (i + 1);
      if (seen[label]) out.push(label + ": two scenes have this name");
      seen[label] = true;
      var problems;
      try {
        problems = checkScene(s);
      } catch (error) {
        problems = ["the check itself failed on this scene: " + String(error && error.message ? error.message : error)];
      }
      problems.forEach(function (problem) {
        out.push(label + ": " + problem);
      });
    });
    // One name per room id, in every scene of that room and in previous.
    var roomNames = {};
    scenes.forEach(function (s) {
      var pairs = [];
      if (s && s.roomState && s.roomState.room) pairs.push([s.roomState.room.id, s.roomName]);
      if (s && s.previous) pairs.push([s.previous.roomId, s.previous.name]);
      pairs.forEach(function (pair) {
        if (Object.prototype.hasOwnProperty.call(roomNames, pair[0]) && roomNames[pair[0]].name !== pair[1]) {
          out.push(s.name + ': room ' + pair[0] + ' is "' + pair[1] + '" but "' + roomNames[pair[0]].name + '" in ' + roomNames[pair[0]].scene);
        } else if (!Object.prototype.hasOwnProperty.call(roomNames, pair[0])) {
          roomNames[pair[0]] = { name: pair[1], scene: s.name };
        }
      });
    });
    // The same key in two scenes of one room has the same cue number; so does
    // the reader's number in a scene's previous room.
    var given = {};
    scenes.forEach(function (s) {
      var room = s && s.roomState && s.roomState.room;
      if (!room || !s.cues) return;
      var mine = given[room.id] || (given[room.id] = {});
      Object.keys(s.cues).forEach(function (key) {
        if (Object.prototype.hasOwnProperty.call(mine, key) && mine[key].n !== s.cues[key]) {
          out.push(s.name + ": cue of " + key + " is " + s.cues[key] + " but " + mine[key].n + " in " + mine[key].scene + ", the same room");
        } else if (!Object.prototype.hasOwnProperty.call(mine, key)) {
          mine[key] = { n: s.cues[key], scene: s.name };
        }
      });
    });
    scenes.forEach(function (s) {
      if (!s || !s.previous || !s.roomState) return;
      var there = given[s.previous.roomId];
      var you = s.roomState.you;
      if (there && Object.prototype.hasOwnProperty.call(there, you) && there[you].n !== s.previous.readerCue) {
        out.push(s.name + ": previous.readerCue is " + s.previous.readerCue + " but the reader's cue in that room is " + there[you].n);
      }
    });
    return out;
  };
})();
