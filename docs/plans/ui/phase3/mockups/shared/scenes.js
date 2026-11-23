/*
 * The scenes every direction is drawn from: plain data, in order. Written by
 * tools/make-scenes.js; change that script and run it again rather than
 * editing this file by hand. Every time is a number of epoch milliseconds;
 * nothing reads the real clock. Checked by shared/check-scenes.js.
 */
window.SCENES = [
 {
  "name": "before-location",
  "about": "The first open, before the system's location question has been asked.",
  "nowMs": 1794674400000,
  "connection": "connected",
  "report": {
   "kind": "starting"
  },
  "roomState": null,
  "seenNicknames": {},
  "lines": [],
  "anotherName": {
   "mayPress": false,
   "asking": false,
   "noMoreHere": false,
   "lastOutcome": null,
   "changesLeft": null
  },
  "draft": "",
  "isKeyboardOpen": false,
  "namesBeyondTodaysLists": [],
  "notHeldToday": [
   {
    "name": "beforeLocation",
    "fact": "A step that says what the app does before the system's location question is asked.",
    "wouldTake": "The app showing this step first; today the position keeper asks for the permission at once when the chat screen opens (apps/mobile/src/lib/positionKeeper.ts, open)."
   }
  ],
  "ui": {
   "step": "beforeLocation",
   "open": null,
   "readingOlder": null,
   "nameJustChanged": false,
   "mergeAfterKey": null
  },
  "merge": null,
  "droppedBefore": 0,
  "previous": null,
  "nearest": null,
  "roomName": null,
  "cues": null
 },
 {
  "name": "finding-position",
  "about": "Just opened: the connection is still opening and the app is looking for its position.",
  "nowMs": 1794674400000,
  "connection": "reconnecting",
  "report": {
   "kind": "starting"
  },
  "roomState": null,
  "seenNicknames": {},
  "lines": [],
  "anotherName": {
   "mayPress": false,
   "asking": false,
   "noMoreHere": false,
   "lastOutcome": null,
   "changesLeft": null
  },
  "draft": "",
  "isKeyboardOpen": false,
  "namesBeyondTodaysLists": [],
  "notHeldToday": [
   {
    "name": "lookingOrReporting",
    "fact": "Whether the phone is still looking for its position or has found it and its first report is on its way.",
    "wouldTake": "The position keeper telling the two apart; its status stays starting until the first report ends (apps/mobile/src/lib/positionKeeper.ts)."
   }
  ],
  "ui": {
   "step": null,
   "open": null,
   "readingOlder": null,
   "nameJustChanged": false,
   "mergeAfterKey": null
  },
  "merge": null,
  "droppedBefore": 0,
  "previous": null,
  "nearest": null,
  "roomName": null,
  "cues": null
 },
 {
  "name": "permission-refused",
  "about": "The person refused the location permission, so no report can go.",
  "nowMs": 1794674400000,
  "connection": "connected",
  "report": {
   "kind": "permissionRefused"
  },
  "roomState": null,
  "seenNicknames": {},
  "lines": [],
  "anotherName": {
   "mayPress": false,
   "asking": false,
   "noMoreHere": false,
   "lastOutcome": null,
   "changesLeft": null
  },
  "draft": "",
  "isKeyboardOpen": false,
  "namesBeyondTodaysLists": [],
  "notHeldToday": [
   {
    "name": "openSettings",
    "fact": "A way from the app to the phone's settings after location was refused.",
    "wouldTake": "The app opening the system's settings page; today it has no control for it."
   }
  ],
  "ui": {
   "step": null,
   "open": null,
   "readingOlder": null,
   "nameJustChanged": false,
   "mergeAfterKey": null
  },
  "merge": null,
  "droppedBefore": 0,
  "previous": null,
  "nearest": null,
  "roomName": null,
  "cues": null
 },
 {
  "name": "no-position",
  "about": "The phone could not find its position; the app keeps trying by itself.",
  "nowMs": 1794674400000,
  "connection": "connected",
  "report": {
   "kind": "unavailable"
  },
  "roomState": null,
  "seenNicknames": {},
  "lines": [],
  "anotherName": {
   "mayPress": false,
   "asking": false,
   "noMoreHere": false,
   "lastOutcome": null,
   "changesLeft": null
  },
  "draft": "",
  "isKeyboardOpen": false,
  "namesBeyondTodaysLists": [],
  "notHeldToday": [],
  "ui": {
   "step": null,
   "open": null,
   "readingOlder": null,
   "nameJustChanged": false,
   "mergeAfterKey": null
  },
  "merge": null,
  "droppedBefore": 0,
  "previous": null,
  "nearest": null,
  "roomName": null,
  "cues": null
 },
 {
  "name": "finding-room",
  "about": "Connected and the first report is on its way; no room state has come yet. The app shows this exactly as it shows finding-position, apart from the connection.",
  "nowMs": 1794674400000,
  "connection": "connected",
  "report": {
   "kind": "starting"
  },
  "roomState": null,
  "seenNicknames": {},
  "lines": [],
  "anotherName": {
   "mayPress": false,
   "asking": false,
   "noMoreHere": false,
   "lastOutcome": null,
   "changesLeft": null
  },
  "draft": "",
  "isKeyboardOpen": false,
  "namesBeyondTodaysLists": [],
  "notHeldToday": [
   {
    "name": "lookingOrReporting",
    "fact": "Whether the phone is still looking for its position or has found it and its first report is on its way.",
    "wouldTake": "The position keeper telling the two apart; its status stays starting until the first report ends (apps/mobile/src/lib/positionKeeper.ts)."
   }
  ],
  "ui": {
   "step": null,
   "open": null,
   "readingOlder": null,
   "nameJustChanged": false,
   "mergeAfterKey": null
  },
  "merge": null,
  "droppedBefore": 0,
  "previous": null,
  "nearest": null,
  "roomName": null,
  "cues": null
 },
 {
  "name": "no-room",
  "about": "Told there is no room: nobody with the app is near.",
  "nowMs": 1794674400000,
  "connection": "connected",
  "report": {
   "kind": "reported"
  },
  "roomState": {
   "reason": "reply",
   "you": "m14",
   "room": null,
   "arrived": [],
   "left": [],
   "roomsEndedInto": 0,
   "reachM": null
  },
  "seenNicknames": {},
  "lines": [],
  "anotherName": {
   "mayPress": false,
   "asking": false,
   "noMoreHere": false,
   "lastOutcome": null,
   "changesLeft": null
  },
  "draft": "",
  "isKeyboardOpen": false,
  "namesBeyondTodaysLists": [],
  "notHeldToday": [
   {
    "name": "nearestGroup",
    "fact": "Whether there is a room in the next area over, by squares of about 3 km, never a distance or a direction (model.nearest).",
    "wouldTake": "The owner's decision of 2026-11-14, not built: nothing in the app or the server works it out."
   }
  ],
  "ui": {
   "step": null,
   "open": null,
   "readingOlder": null,
   "nameJustChanged": false,
   "mergeAfterKey": null
  },
  "merge": null,
  "droppedBefore": 0,
  "previous": null,
  "nearest": {
   "areaKm": 3,
   "isNextArea": true,
   "roomCount": 1
  },
  "roomName": null,
  "cues": null
 },
 {
  "name": "quiet-two",
  "about": "Just entered a room of 2 that began 20 seconds ago; nothing said yet.",
  "nowMs": 1794674400000,
  "connection": "connected",
  "report": {
   "kind": "reported"
  },
  "roomState": {
   "reason": "entered",
   "you": "m14",
   "room": {
    "id": "1794387600000-41",
    "beganAtMs": 1794674380000,
    "members": [
     {
      "memberKey": "m6",
      "nickname": "Lucky Heron",
      "isLive": true
     },
     {
      "memberKey": "m14",
      "nickname": "Curious Otter",
      "isLive": true
     }
    ]
   },
   "arrived": [],
   "left": [],
   "roomsEndedInto": 0,
   "reachM": 50
  },
  "seenNicknames": {
   "m6": "Lucky Heron",
   "m14": "Curious Otter"
  },
  "lines": [],
  "anotherName": {
   "mayPress": true,
   "asking": false,
   "noMoreHere": false,
   "lastOutcome": null,
   "changesLeft": 3
  },
  "draft": "",
  "isKeyboardOpen": false,
  "namesBeyondTodaysLists": [],
  "notHeldToday": [
   {
    "name": "cueNumber",
    "fact": "A cue number given by the server with each name.",
    "wouldTake": "A protocol change: the server giving each member a number with their name, never twice in a room while a free one is left, and keeping the numbers given in each room as it keeps the names."
   },
   {
    "name": "roomAge",
    "fact": "How long the room has existed, in words (model.room.ageText).",
    "wouldTake": "A sentence of the app's own and the phone's clock; the app shows only the time the room began."
   },
   {
    "name": "changesLeft",
    "fact": "How many name changes are left in this room.",
    "wouldTake": "A protocol change: only the server counts them (NICKNAME_CHANGES_PER_ROOM, 3). The mockups give it as model.another.changesLeft."
   },
   {
    "name": "roomName",
    "fact": "A name for the room (model.room.name): a call sign, a word of the radio alphabet and a number from 1 to 99 other than 69 and 88.",
    "wouldTake": "A room has no name today: the server would give one with the room. The scheme is the owner's (2026-11-14); the ten words and the numbers left out are the lead's default."
   }
  ],
  "ui": {
   "step": null,
   "open": null,
   "readingOlder": null,
   "nameJustChanged": false,
   "mergeAfterKey": null
  },
  "merge": null,
  "droppedBefore": 0,
  "previous": null,
  "cues": {
   "m6": 0,
   "m14": 1
  },
  "nearest": null,
  "roomName": "Golf 9"
 },
 {
  "name": "old-room",
  "about": "A room of 5 that began three days and four hours ago, with a slow conversation: eight messages over two hours, with a 40-minute and a 9-minute silence.",
  "nowMs": 1794674400000,
  "connection": "connected",
  "report": {
   "kind": "reported"
  },
  "roomState": {
   "reason": "reply",
   "you": "m14",
   "room": {
    "id": "1794387600000-3",
    "beganAtMs": 1794400800000,
    "members": [
     {
      "memberKey": "m1",
      "nickname": "Patient Owl",
      "isLive": true
     },
     {
      "memberKey": "m7",
      "nickname": "Wistful Tapir",
      "isLive": false
     },
     {
      "memberKey": "m10",
      "nickname": "Quiet Swan",
      "isLive": true
     },
     {
      "memberKey": "m14",
      "nickname": "Steady Lark",
      "isLive": true
     },
     {
      "memberKey": "m18",
      "nickname": "Mellow Yak",
      "isLive": false
     }
    ]
   },
   "arrived": [],
   "left": [],
   "roomsEndedInto": 0,
   "reachM": 100
  },
  "seenNicknames": {
   "m1": "Patient Owl",
   "m7": "Wistful Tapir",
   "m10": "Quiet Swan",
   "m14": "Steady Lark",
   "m18": "Mellow Yak"
  },
  "lines": [
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-476",
     "sentAtMs": 1794667270000,
     "roomId": "1794387600000-3",
     "memberKey": "m1",
     "nickname": "Patient Owl",
     "text": "anyone know if the café upstairs is open today",
     "token": "TRnZ2ayTWetWLiEUdRPGhz"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-477",
     "sentAtMs": 1794667470000,
     "roomId": "1794387600000-3",
     "memberKey": "m10",
     "nickname": "Quiet Swan",
     "text": "it is, till 6",
     "token": "O2tKC5r42awhR9SLaKPSM1"
    }
   },
   {
    "kind": "delivered",
    "isOwn": true,
    "message": {
     "id": "1794387600000-478",
     "sentAtMs": 1794667925000,
     "roomId": "1794387600000-3",
     "memberKey": "m14",
     "nickname": "Steady Lark",
     "text": "the window seats are free",
     "token": "33R0nJoy2Eh9W91mp3T19V"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-479",
     "sentAtMs": 1794670325000,
     "roomId": "1794387600000-3",
     "memberKey": "m7",
     "nickname": "Wistful Tapir",
     "text": "is the wifi down for everyone or just me",
     "token": "zlHGWc0VCdeYTQcA659RUX"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-480",
     "sentAtMs": 1794670600000,
     "roomId": "1794387600000-3",
     "memberKey": "m1",
     "nickname": "Patient Owl",
     "text": "just tried, it's down",
     "token": "OaWS9hIpYBeYRXctHuqyE-"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-481",
     "sentAtMs": 1794671900000,
     "roomId": "1794387600000-3",
     "memberKey": "m18",
     "nickname": "Mellow Yak",
     "text": "back up now",
     "token": "fMszj-9oE77UDn9TUNs6X6"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-482",
     "sentAtMs": 1794672440000,
     "roomId": "1794387600000-3",
     "memberKey": "m10",
     "nickname": "Quiet Swan",
     "text": "they're closing the top floor early",
     "token": "29e0cSiPrQ9sY80YOs2KOO"
    }
   },
   {
    "kind": "delivered",
    "isOwn": true,
    "message": {
     "id": "1794387600000-483",
     "sentAtMs": 1794673905000,
     "roomId": "1794387600000-3",
     "memberKey": "m14",
     "nickname": "Steady Lark",
     "text": "thanks, moving down",
     "token": "cT7VbH3T6H7P5x703ZggX_"
    }
   }
  ],
  "anotherName": {
   "mayPress": true,
   "asking": false,
   "noMoreHere": false,
   "lastOutcome": null,
   "changesLeft": 3
  },
  "draft": "",
  "isKeyboardOpen": false,
  "namesBeyondTodaysLists": [],
  "notHeldToday": [
   {
    "name": "cueNumber",
    "fact": "A cue number given by the server with each name.",
    "wouldTake": "A protocol change: the server giving each member a number with their name, never twice in a room while a free one is left, and keeping the numbers given in each room as it keeps the names."
   },
   {
    "name": "roomAge",
    "fact": "How long the room has existed, in words (model.room.ageText).",
    "wouldTake": "A sentence of the app's own and the phone's clock; the app shows only the time the room began."
   },
   {
    "name": "changesLeft",
    "fact": "How many name changes are left in this room.",
    "wouldTake": "A protocol change: only the server counts them (NICKNAME_CHANGES_PER_ROOM, 3). The mockups give it as model.another.changesLeft."
   },
   {
    "name": "roomName",
    "fact": "A name for the room (model.room.name): a call sign, a word of the radio alphabet and a number from 1 to 99 other than 69 and 88.",
    "wouldTake": "A room has no name today: the server would give one with the room. The scheme is the owner's (2026-11-14); the ten words and the numbers left out are the lead's default."
   }
  ],
  "ui": {
   "step": null,
   "open": null,
   "readingOlder": null,
   "nameJustChanged": false,
   "mergeAfterKey": null
  },
  "merge": null,
  "droppedBefore": 0,
  "previous": null,
  "cues": {
   "m1": 0,
   "m7": 1,
   "m10": 2,
   "m14": 3,
   "m18": 4
  },
  "nearest": null,
  "roomName": "Tango 3"
 },
 {
  "name": "busy-twelve",
  "about": "A room of 12, one of them away, with 25 messages among six members; the reader's last message is still on its way.",
  "nowMs": 1794674400000,
  "connection": "connected",
  "report": {
   "kind": "reported"
  },
  "roomState": {
   "reason": "reply",
   "you": "m14",
   "room": {
    "id": "1794387600000-37",
    "beganAtMs": 1794672130000,
    "members": [
     {
      "memberKey": "m3",
      "nickname": "Breezy Falcon",
      "isLive": true
     },
     {
      "memberKey": "m5",
      "nickname": "Calm Heron",
      "isLive": true
     },
     {
      "memberKey": "m8",
      "nickname": "Jaunty Lemur",
      "isLive": true
     },
     {
      "memberKey": "m9",
      "nickname": "Zippy Gecko",
      "isLive": true
     },
     {
      "memberKey": "m11",
      "nickname": "Mellow Capybara",
      "isLive": true
     },
     {
      "memberKey": "m12",
      "nickname": "Quirky Narwhal",
      "isLive": true
     },
     {
      "memberKey": "m14",
      "nickname": "Curious Otter",
      "isLive": true
     },
     {
      "memberKey": "m17",
      "nickname": "Sunny Kestrel",
      "isLive": true
     },
     {
      "memberKey": "m19",
      "nickname": "Gentle Ibex",
      "isLive": true
     },
     {
      "memberKey": "m22",
      "nickname": "Plucky Wombat",
      "isLive": true
     },
     {
      "memberKey": "m25",
      "nickname": "Steady Puffin",
      "isLive": false
     },
     {
      "memberKey": "m27",
      "nickname": "Whimsical Tapir",
      "isLive": true
     }
    ]
   },
   "arrived": [],
   "left": [],
   "roomsEndedInto": 0,
   "reachM": 150
  },
  "seenNicknames": {
   "m3": "Breezy Falcon",
   "m5": "Calm Heron",
   "m8": "Jaunty Lemur",
   "m9": "Zippy Gecko",
   "m11": "Mellow Capybara",
   "m12": "Quirky Narwhal",
   "m14": "Curious Otter",
   "m17": "Sunny Kestrel",
   "m19": "Gentle Ibex",
   "m22": "Plucky Wombat",
   "m25": "Steady Puffin",
   "m27": "Whimsical Tapir"
  },
  "lines": [
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-401",
     "sentAtMs": 1794673264000,
     "roomId": "1794387600000-37",
     "memberKey": "m3",
     "nickname": "Breezy Falcon",
     "text": "anyone else here for the light show thing?",
     "token": "IYwMPNvavJBFDdl1nxNOth"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-402",
     "sentAtMs": 1794673299000,
     "roomId": "1794387600000-37",
     "memberKey": "m11",
     "nickname": "Mellow Capybara",
     "text": "yes!! been here since 4",
     "token": "ogVdIL0UMz2FR4940AQAGs"
    }
   },
   {
    "kind": "delivered",
    "isOwn": true,
    "message": {
     "id": "1794387600000-403",
     "sentAtMs": 1794673322000,
     "roomId": "1794387600000-37",
     "memberKey": "m14",
     "nickname": "Curious Otter",
     "text": "same, came straight from practice",
     "token": "hMnU5mY8RuF2dhHpdJc0pb"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-404",
     "sentAtMs": 1794673395000,
     "roomId": "1794387600000-37",
     "memberKey": "m17",
     "nickname": "Sunny Kestrel",
     "text": "is it actually starting at 5 or is that a rumour",
     "token": "rAkGj6z9BkWPlZKSji3C4J"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-405",
     "sentAtMs": 1794673428000,
     "roomId": "1794387600000-37",
     "memberKey": "m8",
     "nickname": "Jaunty Lemur",
     "text": "5:30 i think",
     "token": "4rmslXxBqQoP6l5wRSsL9m"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-406",
     "sentAtMs": 1794673435000,
     "roomId": "1794387600000-37",
     "memberKey": "m8",
     "nickname": "Jaunty Lemur",
     "text": "they were still testing the projectors on the library wall",
     "token": "oelKI_eDfCHyDbgy_mkvDk"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-407",
     "sentAtMs": 1794673441000,
     "roomId": "1794387600000-37",
     "memberKey": "m8",
     "nickname": "Jaunty Lemur",
     "text": "it looked amazing even half working",
     "token": "2z6UnoDSZIcAFB-_P8yT0p"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-408",
     "sentAtMs": 1794673530000,
     "roomId": "1794387600000-37",
     "memberKey": "m22",
     "nickname": "Plucky Wombat",
     "text": "lineup is here https://citylights.example.org/programme",
     "token": "nyQb6fvvpAYTnQeTgBY-E_"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-409",
     "sentAtMs": 1794673572000,
     "roomId": "1794387600000-37",
     "memberKey": "m3",
     "nickname": "Breezy Falcon",
     "text": "oh they've got the drumline at 6",
     "token": "EFC_92bqIBrr4B8WJ705LQ"
    }
   },
   {
    "kind": "delivered",
    "isOwn": true,
    "message": {
     "id": "1794387600000-410",
     "sentAtMs": 1794673600000,
     "roomId": "1794387600000-37",
     "memberKey": "m14",
     "nickname": "Curious Otter",
     "text": "wait the school drumline?",
     "token": "7R75GcqXacVqNGcLpmN99n"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-411",
     "sentAtMs": 1794673611000,
     "roomId": "1794387600000-37",
     "memberKey": "m3",
     "nickname": "Breezy Falcon",
     "text": "yeah ours",
     "token": "j3Q-QiVB8nInh8jWL1AoTd"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-412",
     "sentAtMs": 1794673713000,
     "roomId": "1794387600000-37",
     "memberKey": "m11",
     "nickname": "Mellow Capybara",
     "text": "ok so for anyone who hasn't been before: the best spot is the steps by the fountain, not the lawn. the lawn fills up first because it's closest to the food trucks, but you can't see the top half of the library wall from there and that's where most of the projection happens. also bring a jacket, it gets cold fast once the sun's down, and the hot chocolate stand always runs out by about seven, so go early.",
     "token": "MLxKG-nShVXfoYeoaWma7z"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-413",
     "sentAtMs": 1794673742000,
     "roomId": "1794387600000-37",
     "memberKey": "m17",
     "nickname": "Sunny Kestrel",
     "text": "legend",
     "token": "q_u7Ff4D6GrkAF-8ZGR-SZ"
    }
   },
   {
    "kind": "delivered",
    "isOwn": true,
    "message": {
     "id": "1794387600000-414",
     "sentAtMs": 1794673760000,
     "roomId": "1794387600000-37",
     "memberKey": "m14",
     "nickname": "Curious Otter",
     "text": "the fountain steps it is",
     "token": "JuCJIRDtXbxdbcD0DM1H3R"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-415",
     "sentAtMs": 1794673865000,
     "roomId": "1794387600000-37",
     "memberKey": "m22",
     "nickname": "Plucky Wombat",
     "text": "are the food trucks open yet",
     "token": "l4pEJ01KoaxxRzmQNqlRxC"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-416",
     "sentAtMs": 1794673900000,
     "roomId": "1794387600000-37",
     "memberKey": "m8",
     "nickname": "Jaunty Lemur",
     "text": "the dumpling one is",
     "token": "x83rmK1-AJSDHlOlNLCgIY"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-417",
     "sentAtMs": 1794673923000,
     "roomId": "1794387600000-37",
     "memberKey": "m17",
     "nickname": "Sunny Kestrel",
     "text": "queue is already huge",
     "token": "OYLavLUR-Qt0_GJegkk80H"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-418",
     "sentAtMs": 1794674058000,
     "roomId": "1794387600000-37",
     "memberKey": "m3",
     "nickname": "Breezy Falcon",
     "text": "someone save me a spot on the steps pls",
     "token": "ZbGO6kCAIWP5zZcLFTD50k"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-419",
     "sentAtMs": 1794674081000,
     "roomId": "1794387600000-37",
     "memberKey": "m11",
     "nickname": "Mellow Capybara",
     "text": "got you, left side",
     "token": "esxUTq4kbV9D3wSbhzSKSm"
    }
   },
   {
    "kind": "delivered",
    "isOwn": true,
    "message": {
     "id": "1794387600000-420",
     "sentAtMs": 1794674109000,
     "roomId": "1794387600000-37",
     "memberKey": "m14",
     "nickname": "Curious Otter",
     "text": "where's the hot chocolate stand",
     "token": "47GfriH4_GkJm2x9YyzTQK"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-421",
     "sentAtMs": 1794674137000,
     "roomId": "1794387600000-37",
     "memberKey": "m22",
     "nickname": "Plucky Wombat",
     "text": "behind the bike racks",
     "token": "8UidjJeBwktcKiLLQnNzE_"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-422",
     "sentAtMs": 1794674212000,
     "roomId": "1794387600000-37",
     "memberKey": "m17",
     "nickname": "Sunny Kestrel",
     "text": "omw",
     "token": "mixuloIeWsMiSSbvrecvFK"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-423",
     "sentAtMs": 1794674306000,
     "roomId": "1794387600000-37",
     "memberKey": "m8",
     "nickname": "Jaunty Lemur",
     "text": "projectors are on!!",
     "token": "CG21537CGk0wkjO8UEptnn"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-424",
     "sentAtMs": 1794674351000,
     "roomId": "1794387600000-37",
     "memberKey": "m3",
     "nickname": "Breezy Falcon",
     "text": "it's starting early??",
     "token": "xmBsyg1huV8DqRYZmAXur8"
    }
   },
   {
    "kind": "pending",
    "token": "CbZAun5jgL4tWi3aBRDFVC",
    "text": "coming over now, save me a step too"
   }
  ],
  "anotherName": {
   "mayPress": true,
   "asking": false,
   "noMoreHere": false,
   "lastOutcome": null,
   "changesLeft": 3
  },
  "draft": "",
  "isKeyboardOpen": false,
  "namesBeyondTodaysLists": [],
  "notHeldToday": [
   {
    "name": "ownLineTime",
    "fact": "A time on the reader's own unsent line (sending, sent, refused, not delivered).",
    "wouldTake": "The message log keeping the time each own line was made; it keeps none today (apps/mobile/src/lib/messageLog.ts)."
   },
   {
    "name": "newBelow",
    "fact": "How many messages arrived below while the reader was reading older ones.",
    "wouldTake": "The list following the reader's scroll position and counting; today every new message scrolls the list to its end."
   },
   {
    "name": "reachedHowMany",
    "fact": "How many members a message actually reached.",
    "wouldTake": "A protocol change: the server does not say how many connected members it delivered to."
   },
   {
    "name": "lengthLeft",
    "fact": "How many characters are left before the 500-character limit.",
    "wouldTake": "The app holding the server's MAX_MESSAGE_LENGTH; today it learns of the limit only from a refusal."
   },
   {
    "name": "cueNumber",
    "fact": "A cue number given by the server with each name.",
    "wouldTake": "A protocol change: the server giving each member a number with their name, never twice in a room while a free one is left, and keeping the numbers given in each room as it keeps the names."
   },
   {
    "name": "roomAge",
    "fact": "How long the room has existed, in words (model.room.ageText).",
    "wouldTake": "A sentence of the app's own and the phone's clock; the app shows only the time the room began."
   },
   {
    "name": "changesLeft",
    "fact": "How many name changes are left in this room.",
    "wouldTake": "A protocol change: only the server counts them (NICKNAME_CHANGES_PER_ROOM, 3). The mockups give it as model.another.changesLeft."
   },
   {
    "name": "roomName",
    "fact": "A name for the room (model.room.name): a call sign, a word of the radio alphabet and a number from 1 to 99 other than 69 and 88.",
    "wouldTake": "A room has no name today: the server would give one with the room. The scheme is the owner's (2026-11-14); the ten words and the numbers left out are the lead's default."
   }
  ],
  "ui": {
   "step": null,
   "open": null,
   "readingOlder": null,
   "nameJustChanged": false,
   "mergeAfterKey": null
  },
  "merge": null,
  "droppedBefore": 0,
  "previous": null,
  "cues": {
   "m3": 0,
   "m5": 1,
   "m8": 2,
   "m9": 3,
   "m11": 4,
   "m12": 5,
   "m14": 6,
   "m17": 7,
   "m19": 8,
   "m22": 9,
   "m25": 10,
   "m27": 11
  },
  "nearest": null,
  "roomName": "Kilo 7"
 },
 {
  "name": "busy-twelve-older",
  "about": "The busy room with the person scrolled back: the first eight messages are in view, and three arrived below.",
  "nowMs": 1794674400000,
  "connection": "connected",
  "report": {
   "kind": "reported"
  },
  "roomState": {
   "reason": "reply",
   "you": "m14",
   "room": {
    "id": "1794387600000-37",
    "beganAtMs": 1794672130000,
    "members": [
     {
      "memberKey": "m3",
      "nickname": "Breezy Falcon",
      "isLive": true
     },
     {
      "memberKey": "m5",
      "nickname": "Calm Heron",
      "isLive": true
     },
     {
      "memberKey": "m8",
      "nickname": "Jaunty Lemur",
      "isLive": true
     },
     {
      "memberKey": "m9",
      "nickname": "Zippy Gecko",
      "isLive": true
     },
     {
      "memberKey": "m11",
      "nickname": "Mellow Capybara",
      "isLive": true
     },
     {
      "memberKey": "m12",
      "nickname": "Quirky Narwhal",
      "isLive": true
     },
     {
      "memberKey": "m14",
      "nickname": "Curious Otter",
      "isLive": true
     },
     {
      "memberKey": "m17",
      "nickname": "Sunny Kestrel",
      "isLive": true
     },
     {
      "memberKey": "m19",
      "nickname": "Gentle Ibex",
      "isLive": true
     },
     {
      "memberKey": "m22",
      "nickname": "Plucky Wombat",
      "isLive": true
     },
     {
      "memberKey": "m25",
      "nickname": "Steady Puffin",
      "isLive": false
     },
     {
      "memberKey": "m27",
      "nickname": "Whimsical Tapir",
      "isLive": true
     }
    ]
   },
   "arrived": [],
   "left": [],
   "roomsEndedInto": 0,
   "reachM": 150
  },
  "seenNicknames": {
   "m3": "Breezy Falcon",
   "m5": "Calm Heron",
   "m8": "Jaunty Lemur",
   "m9": "Zippy Gecko",
   "m11": "Mellow Capybara",
   "m12": "Quirky Narwhal",
   "m14": "Curious Otter",
   "m17": "Sunny Kestrel",
   "m19": "Gentle Ibex",
   "m22": "Plucky Wombat",
   "m25": "Steady Puffin",
   "m27": "Whimsical Tapir"
  },
  "lines": [
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-401",
     "sentAtMs": 1794673264000,
     "roomId": "1794387600000-37",
     "memberKey": "m3",
     "nickname": "Breezy Falcon",
     "text": "anyone else here for the light show thing?",
     "token": "IYwMPNvavJBFDdl1nxNOth"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-402",
     "sentAtMs": 1794673299000,
     "roomId": "1794387600000-37",
     "memberKey": "m11",
     "nickname": "Mellow Capybara",
     "text": "yes!! been here since 4",
     "token": "ogVdIL0UMz2FR4940AQAGs"
    }
   },
   {
    "kind": "delivered",
    "isOwn": true,
    "message": {
     "id": "1794387600000-403",
     "sentAtMs": 1794673322000,
     "roomId": "1794387600000-37",
     "memberKey": "m14",
     "nickname": "Curious Otter",
     "text": "same, came straight from practice",
     "token": "hMnU5mY8RuF2dhHpdJc0pb"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-404",
     "sentAtMs": 1794673395000,
     "roomId": "1794387600000-37",
     "memberKey": "m17",
     "nickname": "Sunny Kestrel",
     "text": "is it actually starting at 5 or is that a rumour",
     "token": "rAkGj6z9BkWPlZKSji3C4J"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-405",
     "sentAtMs": 1794673428000,
     "roomId": "1794387600000-37",
     "memberKey": "m8",
     "nickname": "Jaunty Lemur",
     "text": "5:30 i think",
     "token": "4rmslXxBqQoP6l5wRSsL9m"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-406",
     "sentAtMs": 1794673435000,
     "roomId": "1794387600000-37",
     "memberKey": "m8",
     "nickname": "Jaunty Lemur",
     "text": "they were still testing the projectors on the library wall",
     "token": "oelKI_eDfCHyDbgy_mkvDk"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-407",
     "sentAtMs": 1794673441000,
     "roomId": "1794387600000-37",
     "memberKey": "m8",
     "nickname": "Jaunty Lemur",
     "text": "it looked amazing even half working",
     "token": "2z6UnoDSZIcAFB-_P8yT0p"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-408",
     "sentAtMs": 1794673530000,
     "roomId": "1794387600000-37",
     "memberKey": "m22",
     "nickname": "Plucky Wombat",
     "text": "lineup is here https://citylights.example.org/programme",
     "token": "nyQb6fvvpAYTnQeTgBY-E_"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-409",
     "sentAtMs": 1794673572000,
     "roomId": "1794387600000-37",
     "memberKey": "m3",
     "nickname": "Breezy Falcon",
     "text": "oh they've got the drumline at 6",
     "token": "EFC_92bqIBrr4B8WJ705LQ"
    }
   },
   {
    "kind": "delivered",
    "isOwn": true,
    "message": {
     "id": "1794387600000-410",
     "sentAtMs": 1794673600000,
     "roomId": "1794387600000-37",
     "memberKey": "m14",
     "nickname": "Curious Otter",
     "text": "wait the school drumline?",
     "token": "7R75GcqXacVqNGcLpmN99n"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-411",
     "sentAtMs": 1794673611000,
     "roomId": "1794387600000-37",
     "memberKey": "m3",
     "nickname": "Breezy Falcon",
     "text": "yeah ours",
     "token": "j3Q-QiVB8nInh8jWL1AoTd"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-412",
     "sentAtMs": 1794673713000,
     "roomId": "1794387600000-37",
     "memberKey": "m11",
     "nickname": "Mellow Capybara",
     "text": "ok so for anyone who hasn't been before: the best spot is the steps by the fountain, not the lawn. the lawn fills up first because it's closest to the food trucks, but you can't see the top half of the library wall from there and that's where most of the projection happens. also bring a jacket, it gets cold fast once the sun's down, and the hot chocolate stand always runs out by about seven, so go early.",
     "token": "MLxKG-nShVXfoYeoaWma7z"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-413",
     "sentAtMs": 1794673742000,
     "roomId": "1794387600000-37",
     "memberKey": "m17",
     "nickname": "Sunny Kestrel",
     "text": "legend",
     "token": "q_u7Ff4D6GrkAF-8ZGR-SZ"
    }
   },
   {
    "kind": "delivered",
    "isOwn": true,
    "message": {
     "id": "1794387600000-414",
     "sentAtMs": 1794673760000,
     "roomId": "1794387600000-37",
     "memberKey": "m14",
     "nickname": "Curious Otter",
     "text": "the fountain steps it is",
     "token": "JuCJIRDtXbxdbcD0DM1H3R"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-415",
     "sentAtMs": 1794673865000,
     "roomId": "1794387600000-37",
     "memberKey": "m22",
     "nickname": "Plucky Wombat",
     "text": "are the food trucks open yet",
     "token": "l4pEJ01KoaxxRzmQNqlRxC"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-416",
     "sentAtMs": 1794673900000,
     "roomId": "1794387600000-37",
     "memberKey": "m8",
     "nickname": "Jaunty Lemur",
     "text": "the dumpling one is",
     "token": "x83rmK1-AJSDHlOlNLCgIY"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-417",
     "sentAtMs": 1794673923000,
     "roomId": "1794387600000-37",
     "memberKey": "m17",
     "nickname": "Sunny Kestrel",
     "text": "queue is already huge",
     "token": "OYLavLUR-Qt0_GJegkk80H"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-418",
     "sentAtMs": 1794674058000,
     "roomId": "1794387600000-37",
     "memberKey": "m3",
     "nickname": "Breezy Falcon",
     "text": "someone save me a spot on the steps pls",
     "token": "ZbGO6kCAIWP5zZcLFTD50k"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-419",
     "sentAtMs": 1794674081000,
     "roomId": "1794387600000-37",
     "memberKey": "m11",
     "nickname": "Mellow Capybara",
     "text": "got you, left side",
     "token": "esxUTq4kbV9D3wSbhzSKSm"
    }
   },
   {
    "kind": "delivered",
    "isOwn": true,
    "message": {
     "id": "1794387600000-420",
     "sentAtMs": 1794674109000,
     "roomId": "1794387600000-37",
     "memberKey": "m14",
     "nickname": "Curious Otter",
     "text": "where's the hot chocolate stand",
     "token": "47GfriH4_GkJm2x9YyzTQK"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-421",
     "sentAtMs": 1794674137000,
     "roomId": "1794387600000-37",
     "memberKey": "m22",
     "nickname": "Plucky Wombat",
     "text": "behind the bike racks",
     "token": "8UidjJeBwktcKiLLQnNzE_"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-422",
     "sentAtMs": 1794674212000,
     "roomId": "1794387600000-37",
     "memberKey": "m17",
     "nickname": "Sunny Kestrel",
     "text": "omw",
     "token": "mixuloIeWsMiSSbvrecvFK"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-423",
     "sentAtMs": 1794674306000,
     "roomId": "1794387600000-37",
     "memberKey": "m8",
     "nickname": "Jaunty Lemur",
     "text": "projectors are on!!",
     "token": "CG21537CGk0wkjO8UEptnn"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-424",
     "sentAtMs": 1794674351000,
     "roomId": "1794387600000-37",
     "memberKey": "m3",
     "nickname": "Breezy Falcon",
     "text": "it's starting early??",
     "token": "xmBsyg1huV8DqRYZmAXur8"
    }
   }
  ],
  "anotherName": {
   "mayPress": true,
   "asking": false,
   "noMoreHere": false,
   "lastOutcome": null,
   "changesLeft": 3
  },
  "draft": "",
  "isKeyboardOpen": false,
  "namesBeyondTodaysLists": [],
  "notHeldToday": [
   {
    "name": "newBelow",
    "fact": "How many messages arrived below while the reader was reading older ones.",
    "wouldTake": "The list following the reader's scroll position and counting; today every new message scrolls the list to its end."
   },
   {
    "name": "cueNumber",
    "fact": "A cue number given by the server with each name.",
    "wouldTake": "A protocol change: the server giving each member a number with their name, never twice in a room while a free one is left, and keeping the numbers given in each room as it keeps the names."
   },
   {
    "name": "roomAge",
    "fact": "How long the room has existed, in words (model.room.ageText).",
    "wouldTake": "A sentence of the app's own and the phone's clock; the app shows only the time the room began."
   },
   {
    "name": "changesLeft",
    "fact": "How many name changes are left in this room.",
    "wouldTake": "A protocol change: only the server counts them (NICKNAME_CHANGES_PER_ROOM, 3). The mockups give it as model.another.changesLeft."
   },
   {
    "name": "roomName",
    "fact": "A name for the room (model.room.name): a call sign, a word of the radio alphabet and a number from 1 to 99 other than 69 and 88.",
    "wouldTake": "A room has no name today: the server would give one with the room. The scheme is the owner's (2026-11-14); the ten words and the numbers left out are the lead's default."
   }
  ],
  "ui": {
   "step": null,
   "open": null,
   "readingOlder": {
    "newBelow": 3,
    "lastSeenKey": "1794387600000-421",
    "firstKeyInView": "1794387600000-401",
    "lastKeyInView": "1794387600000-408"
   },
   "nameJustChanged": false,
   "mergeAfterKey": null
  },
  "merge": null,
  "droppedBefore": 0,
  "previous": null,
  "cues": {
   "m3": 0,
   "m5": 1,
   "m8": 2,
   "m9": 3,
   "m11": 4,
   "m12": 5,
   "m14": 6,
   "m17": 7,
   "m19": 8,
   "m22": 9,
   "m25": 10,
   "m27": 11
  },
  "nearest": null,
  "roomName": "Kilo 7"
 },
 {
  "name": "evening-ninety-nine",
  "about": "The busy room at its 99th message, about an hour on; the reader is at the newest, and nothing has been dropped.",
  "nowMs": 1794675335428,
  "connection": "connected",
  "report": {
   "kind": "reported"
  },
  "roomState": {
   "reason": "reply",
   "you": "m14",
   "room": {
    "id": "1794387600000-37",
    "beganAtMs": 1794672130000,
    "members": [
     {
      "memberKey": "m3",
      "nickname": "Breezy Falcon",
      "isLive": true
     },
     {
      "memberKey": "m5",
      "nickname": "Calm Heron",
      "isLive": true
     },
     {
      "memberKey": "m8",
      "nickname": "Jaunty Lemur",
      "isLive": true
     },
     {
      "memberKey": "m9",
      "nickname": "Zippy Gecko",
      "isLive": true
     },
     {
      "memberKey": "m11",
      "nickname": "Mellow Capybara",
      "isLive": true
     },
     {
      "memberKey": "m12",
      "nickname": "Quirky Narwhal",
      "isLive": true
     },
     {
      "memberKey": "m14",
      "nickname": "Curious Otter",
      "isLive": true
     },
     {
      "memberKey": "m17",
      "nickname": "Sunny Kestrel",
      "isLive": true
     },
     {
      "memberKey": "m19",
      "nickname": "Gentle Ibex",
      "isLive": true
     },
     {
      "memberKey": "m22",
      "nickname": "Plucky Wombat",
      "isLive": true
     },
     {
      "memberKey": "m25",
      "nickname": "Steady Puffin",
      "isLive": false
     },
     {
      "memberKey": "m27",
      "nickname": "Whimsical Tapir",
      "isLive": true
     }
    ]
   },
   "arrived": [],
   "left": [],
   "roomsEndedInto": 0,
   "reachM": 150
  },
  "seenNicknames": {
   "m3": "Breezy Falcon",
   "m5": "Calm Heron",
   "m8": "Jaunty Lemur",
   "m9": "Zippy Gecko",
   "m11": "Mellow Capybara",
   "m12": "Quirky Narwhal",
   "m14": "Curious Otter",
   "m17": "Sunny Kestrel",
   "m19": "Gentle Ibex",
   "m22": "Plucky Wombat",
   "m25": "Steady Puffin",
   "m27": "Whimsical Tapir"
  },
  "lines": [
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-401",
     "sentAtMs": 1794673264000,
     "roomId": "1794387600000-37",
     "memberKey": "m3",
     "nickname": "Breezy Falcon",
     "text": "anyone else here for the light show thing?",
     "token": "IYwMPNvavJBFDdl1nxNOth"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-402",
     "sentAtMs": 1794673299000,
     "roomId": "1794387600000-37",
     "memberKey": "m11",
     "nickname": "Mellow Capybara",
     "text": "yes!! been here since 4",
     "token": "ogVdIL0UMz2FR4940AQAGs"
    }
   },
   {
    "kind": "delivered",
    "isOwn": true,
    "message": {
     "id": "1794387600000-403",
     "sentAtMs": 1794673322000,
     "roomId": "1794387600000-37",
     "memberKey": "m14",
     "nickname": "Curious Otter",
     "text": "same, came straight from practice",
     "token": "hMnU5mY8RuF2dhHpdJc0pb"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-404",
     "sentAtMs": 1794673395000,
     "roomId": "1794387600000-37",
     "memberKey": "m17",
     "nickname": "Sunny Kestrel",
     "text": "is it actually starting at 5 or is that a rumour",
     "token": "rAkGj6z9BkWPlZKSji3C4J"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-405",
     "sentAtMs": 1794673428000,
     "roomId": "1794387600000-37",
     "memberKey": "m8",
     "nickname": "Jaunty Lemur",
     "text": "5:30 i think",
     "token": "4rmslXxBqQoP6l5wRSsL9m"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-406",
     "sentAtMs": 1794673435000,
     "roomId": "1794387600000-37",
     "memberKey": "m8",
     "nickname": "Jaunty Lemur",
     "text": "they were still testing the projectors on the library wall",
     "token": "oelKI_eDfCHyDbgy_mkvDk"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-407",
     "sentAtMs": 1794673441000,
     "roomId": "1794387600000-37",
     "memberKey": "m8",
     "nickname": "Jaunty Lemur",
     "text": "it looked amazing even half working",
     "token": "2z6UnoDSZIcAFB-_P8yT0p"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-408",
     "sentAtMs": 1794673530000,
     "roomId": "1794387600000-37",
     "memberKey": "m22",
     "nickname": "Plucky Wombat",
     "text": "lineup is here https://citylights.example.org/programme",
     "token": "nyQb6fvvpAYTnQeTgBY-E_"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-409",
     "sentAtMs": 1794673572000,
     "roomId": "1794387600000-37",
     "memberKey": "m3",
     "nickname": "Breezy Falcon",
     "text": "oh they've got the drumline at 6",
     "token": "EFC_92bqIBrr4B8WJ705LQ"
    }
   },
   {
    "kind": "delivered",
    "isOwn": true,
    "message": {
     "id": "1794387600000-410",
     "sentAtMs": 1794673600000,
     "roomId": "1794387600000-37",
     "memberKey": "m14",
     "nickname": "Curious Otter",
     "text": "wait the school drumline?",
     "token": "7R75GcqXacVqNGcLpmN99n"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-411",
     "sentAtMs": 1794673611000,
     "roomId": "1794387600000-37",
     "memberKey": "m3",
     "nickname": "Breezy Falcon",
     "text": "yeah ours",
     "token": "j3Q-QiVB8nInh8jWL1AoTd"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-412",
     "sentAtMs": 1794673713000,
     "roomId": "1794387600000-37",
     "memberKey": "m11",
     "nickname": "Mellow Capybara",
     "text": "ok so for anyone who hasn't been before: the best spot is the steps by the fountain, not the lawn. the lawn fills up first because it's closest to the food trucks, but you can't see the top half of the library wall from there and that's where most of the projection happens. also bring a jacket, it gets cold fast once the sun's down, and the hot chocolate stand always runs out by about seven, so go early.",
     "token": "MLxKG-nShVXfoYeoaWma7z"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-413",
     "sentAtMs": 1794673742000,
     "roomId": "1794387600000-37",
     "memberKey": "m17",
     "nickname": "Sunny Kestrel",
     "text": "legend",
     "token": "q_u7Ff4D6GrkAF-8ZGR-SZ"
    }
   },
   {
    "kind": "delivered",
    "isOwn": true,
    "message": {
     "id": "1794387600000-414",
     "sentAtMs": 1794673760000,
     "roomId": "1794387600000-37",
     "memberKey": "m14",
     "nickname": "Curious Otter",
     "text": "the fountain steps it is",
     "token": "JuCJIRDtXbxdbcD0DM1H3R"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-415",
     "sentAtMs": 1794673865000,
     "roomId": "1794387600000-37",
     "memberKey": "m22",
     "nickname": "Plucky Wombat",
     "text": "are the food trucks open yet",
     "token": "l4pEJ01KoaxxRzmQNqlRxC"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-416",
     "sentAtMs": 1794673900000,
     "roomId": "1794387600000-37",
     "memberKey": "m8",
     "nickname": "Jaunty Lemur",
     "text": "the dumpling one is",
     "token": "x83rmK1-AJSDHlOlNLCgIY"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-417",
     "sentAtMs": 1794673923000,
     "roomId": "1794387600000-37",
     "memberKey": "m17",
     "nickname": "Sunny Kestrel",
     "text": "queue is already huge",
     "token": "OYLavLUR-Qt0_GJegkk80H"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-418",
     "sentAtMs": 1794674058000,
     "roomId": "1794387600000-37",
     "memberKey": "m3",
     "nickname": "Breezy Falcon",
     "text": "someone save me a spot on the steps pls",
     "token": "ZbGO6kCAIWP5zZcLFTD50k"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-419",
     "sentAtMs": 1794674081000,
     "roomId": "1794387600000-37",
     "memberKey": "m11",
     "nickname": "Mellow Capybara",
     "text": "got you, left side",
     "token": "esxUTq4kbV9D3wSbhzSKSm"
    }
   },
   {
    "kind": "delivered",
    "isOwn": true,
    "message": {
     "id": "1794387600000-420",
     "sentAtMs": 1794674109000,
     "roomId": "1794387600000-37",
     "memberKey": "m14",
     "nickname": "Curious Otter",
     "text": "where's the hot chocolate stand",
     "token": "47GfriH4_GkJm2x9YyzTQK"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-421",
     "sentAtMs": 1794674137000,
     "roomId": "1794387600000-37",
     "memberKey": "m22",
     "nickname": "Plucky Wombat",
     "text": "behind the bike racks",
     "token": "8UidjJeBwktcKiLLQnNzE_"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-422",
     "sentAtMs": 1794674212000,
     "roomId": "1794387600000-37",
     "memberKey": "m17",
     "nickname": "Sunny Kestrel",
     "text": "omw",
     "token": "mixuloIeWsMiSSbvrecvFK"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-423",
     "sentAtMs": 1794674306000,
     "roomId": "1794387600000-37",
     "memberKey": "m8",
     "nickname": "Jaunty Lemur",
     "text": "projectors are on!!",
     "token": "CG21537CGk0wkjO8UEptnn"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-424",
     "sentAtMs": 1794674351000,
     "roomId": "1794387600000-37",
     "memberKey": "m3",
     "nickname": "Breezy Falcon",
     "text": "it's starting early??",
     "token": "xmBsyg1huV8DqRYZmAXur8"
    }
   },
   {
    "kind": "delivered",
    "isOwn": true,
    "message": {
     "id": "1794387600000-505",
     "sentAtMs": 1794674370455,
     "roomId": "1794387600000-37",
     "memberKey": "m14",
     "nickname": "Curious Otter",
     "text": "anyone want to split chips",
     "token": "gItCU21F0heCLkiq4T8-nY"
    }
   },
   {
    "kind": "delivered",
    "isOwn": true,
    "message": {
     "id": "1794387600000-506",
     "sentAtMs": 1794674375458,
     "roomId": "1794387600000-37",
     "memberKey": "m14",
     "nickname": "Curious Otter",
     "text": "if anyone gets lost, meet by the bike racks behind the hot chocolate stand, not the fountain, everyone says the fountain and then nobody can find anyone",
     "token": "8rwoCfN9Y-13ZdgZC1gThv"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-507",
     "sentAtMs": 1794674380461,
     "roomId": "1794387600000-37",
     "memberKey": "m22",
     "nickname": "Plucky Wombat",
     "text": "who took the photo of the drummer",
     "token": "WwSuYFL7YSDNWI4M2fFtpr"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-508",
     "sentAtMs": 1794674397693,
     "roomId": "1794387600000-37",
     "memberKey": "m22",
     "nickname": "Plucky Wombat",
     "text": "same",
     "token": "zZxI1_EfW8a4vpWe_pqOCh"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-509",
     "sentAtMs": 1794674413813,
     "roomId": "1794387600000-37",
     "memberKey": "m17",
     "nickname": "Sunny Kestrel",
     "text": "is the last bus still 22:40",
     "token": "MzS4AZjpgR1JgUZ04Thn9B"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-510",
     "sentAtMs": 1794674423263,
     "roomId": "1794387600000-37",
     "memberKey": "m11",
     "nickname": "Mellow Capybara",
     "text": "8:30 I think",
     "token": "tG72KctRfmZs7Fv1pN6C0-"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-511",
     "sentAtMs": 1794674434936,
     "roomId": "1794387600000-37",
     "memberKey": "m11",
     "nickname": "Mellow Capybara",
     "text": "look up, the tower",
     "token": "mDGniRPcNYnnx3bo0NoVct"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-512",
     "sentAtMs": 1794674439939,
     "roomId": "1794387600000-37",
     "memberKey": "m11",
     "nickname": "Mellow Capybara",
     "text": "thanks!!",
     "token": "J_Z1YzPQZXbNU8RVrbsW3n"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-513",
     "sentAtMs": 1794674449945,
     "roomId": "1794387600000-37",
     "memberKey": "m3",
     "nickname": "Breezy Falcon",
     "text": "lost my friends, anyone seen a red scarf",
     "token": "aI-LJnfJnNp5IDZ8OXy6z0"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-514",
     "sentAtMs": 1794674460506,
     "roomId": "1794387600000-37",
     "memberKey": "m8",
     "nickname": "Jaunty Lemur",
     "text": "the projector guy waved at us",
     "token": "E6rI_1cOZmAxgT92MqRtJ1"
    }
   },
   {
    "kind": "delivered",
    "isOwn": true,
    "message": {
     "id": "1794387600000-515",
     "sentAtMs": 1794674475514,
     "roomId": "1794387600000-37",
     "memberKey": "m14",
     "nickname": "Curious Otter",
     "text": "look up, the tower",
     "token": "1w_eY5d_jM5-UmsTiencPB"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-516",
     "sentAtMs": 1794674489966,
     "roomId": "1794387600000-37",
     "memberKey": "m22",
     "nickname": "Plucky Wombat",
     "text": "the queue for the dumpling truck is finally short",
     "token": "iyBQP4kGTvbgPrDb5wz8aE"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-517",
     "sentAtMs": 1794674499416,
     "roomId": "1794387600000-37",
     "memberKey": "m22",
     "nickname": "Plucky Wombat",
     "text": "lol",
     "token": "nfAX_zEtj-A1_uds_RGRPS"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-518",
     "sentAtMs": 1794674518871,
     "roomId": "1794387600000-37",
     "memberKey": "m3",
     "nickname": "Breezy Falcon",
     "text": "whoa",
     "token": "fGVdySBL066hffWAoiXyc7"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-519",
     "sentAtMs": 1794674539994,
     "roomId": "1794387600000-37",
     "memberKey": "m11",
     "nickname": "Mellow Capybara",
     "text": "whoa",
     "token": "-ZkMkwviOWlhWblmwejqqt"
    }
   },
   {
    "kind": "delivered",
    "isOwn": true,
    "message": {
     "id": "1794387600000-520",
     "sentAtMs": 1794674542217,
     "roomId": "1794387600000-37",
     "memberKey": "m14",
     "nickname": "Curious Otter",
     "text": "same",
     "token": "Ra89PgTvCW5awdY3i4hMK9"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-521",
     "sentAtMs": 1794674565563,
     "roomId": "1794387600000-37",
     "memberKey": "m17",
     "nickname": "Sunny Kestrel",
     "text": "x2",
     "token": "m0YzoHlMyREuslkBWkTdJX"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-522",
     "sentAtMs": 1794674585018,
     "roomId": "1794387600000-37",
     "memberKey": "m22",
     "nickname": "Plucky Wombat",
     "text": "my feet hurt",
     "token": "JDryZrtvAUtJ6Eo8CrC2hk"
    }
   },
   {
    "kind": "delivered",
    "isOwn": true,
    "message": {
     "id": "1794387600000-523",
     "sentAtMs": 1794674597803,
     "roomId": "1794387600000-37",
     "memberKey": "m14",
     "nickname": "Curious Otter",
     "text": "omw back",
     "token": "LG8vn6wtsq7OrRDGHkV1EY"
    }
   },
   {
    "kind": "delivered",
    "isOwn": true,
    "message": {
     "id": "1794387600000-524",
     "sentAtMs": 1794674603918,
     "roomId": "1794387600000-37",
     "memberKey": "m14",
     "nickname": "Curious Otter",
     "text": "can't hear anything over the drums",
     "token": "lWQK8qCQBNWTXuXx2DuF5x"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-525",
     "sentAtMs": 1794674625041,
     "roomId": "1794387600000-37",
     "memberKey": "m22",
     "nickname": "Plucky Wombat",
     "text": "hot chocolate stand is open again",
     "token": "RIjXMZOGMQp525eg9u-x2-"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-526",
     "sentAtMs": 1794674646720,
     "roomId": "1794387600000-37",
     "memberKey": "m22",
     "nickname": "Plucky Wombat",
     "text": "has anyone seen the projection on the clock tower",
     "token": "iX0BSO0vuhTHKTScAu5yMn"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-527",
     "sentAtMs": 1794674662840,
     "roomId": "1794387600000-37",
     "memberKey": "m22",
     "nickname": "Plucky Wombat",
     "text": "anyone near the gate",
     "token": "-yfhTzdnHUeBiM1U8VzL4N"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-528",
     "sentAtMs": 1794674671178,
     "roomId": "1794387600000-37",
     "memberKey": "m11",
     "nickname": "Mellow Capybara",
     "text": "8:30 I think",
     "token": "rnbmIym_5_ffJnm_sK7MYZ"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-529",
     "sentAtMs": 1794674687854,
     "roomId": "1794387600000-37",
     "memberKey": "m11",
     "nickname": "Mellow Capybara",
     "text": "who took the photo of the drummer",
     "token": "QR1tTr7goyB8rNq0r8sy4N"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-530",
     "sentAtMs": 1794674690077,
     "roomId": "1794387600000-37",
     "memberKey": "m22",
     "nickname": "Plucky Wombat",
     "text": "worth staying",
     "token": "BOp-b0Y_lcyOlbxYH358Xu"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-531",
     "sentAtMs": 1794674706197,
     "roomId": "1794387600000-37",
     "memberKey": "m17",
     "nickname": "Sunny Kestrel",
     "text": "can't believe it's nearly 8",
     "token": "00LodvmrdfpSsRUgZBXIL5"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-532",
     "sentAtMs": 1794674728432,
     "roomId": "1794387600000-37",
     "memberKey": "m17",
     "nickname": "Sunny Kestrel",
     "text": "look up, the tower",
     "token": "J5h3HmMg3Xtc6aRb477tfr"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-533",
     "sentAtMs": 1794674731767,
     "roomId": "1794387600000-37",
     "memberKey": "m11",
     "nickname": "Mellow Capybara",
     "text": "hot chocolate stand is open again",
     "token": "rcWECCKb3tlhYCfl_SN_tj"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-534",
     "sentAtMs": 1794674746219,
     "roomId": "1794387600000-37",
     "memberKey": "m22",
     "nickname": "Plucky Wombat",
     "text": "8 or 8:30?",
     "token": "xjWYHNihfXJdTA2s420Xdy"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-535",
     "sentAtMs": 1794674762895,
     "roomId": "1794387600000-37",
     "memberKey": "m3",
     "nickname": "Breezy Falcon",
     "text": "can't hear anything over the drums",
     "token": "KqAm71-DoRx9zp5cC7oW40"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-536",
     "sentAtMs": 1794674772345,
     "roomId": "1794387600000-37",
     "memberKey": "m11",
     "nickname": "Mellow Capybara",
     "text": "ok so the plan: we stay for the 8:30 show, then walk to the main road together for the bus, because last year half of us missed it",
     "token": "KWsmnVkK5yIbplu8t8FMCt"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-537",
     "sentAtMs": 1794674789021,
     "roomId": "1794387600000-37",
     "memberKey": "m11",
     "nickname": "Mellow Capybara",
     "text": "if anyone gets lost, meet by the bike racks behind the hot chocolate stand, not the fountain, everyone says the fountain and then nobody can find anyone",
     "token": "6G0YfAmJ4e-p-EACr25r9f"
    }
   },
   {
    "kind": "delivered",
    "isOwn": true,
    "message": {
     "id": "1794387600000-538",
     "sentAtMs": 1794674808476,
     "roomId": "1794387600000-37",
     "memberKey": "m14",
     "nickname": "Curious Otter",
     "text": "on it",
     "token": "RDCvJ1s4Fv1TKI5EBho_LQ"
    }
   },
   {
    "kind": "delivered",
    "isOwn": true,
    "message": {
     "id": "1794387600000-539",
     "sentAtMs": 1794674814035,
     "roomId": "1794387600000-37",
     "memberKey": "m14",
     "nickname": "Curious Otter",
     "text": "look up, the tower",
     "token": "Q8hvKIV3JsEOYHQzfnBO1L"
    }
   },
   {
    "kind": "delivered",
    "isOwn": true,
    "message": {
     "id": "1794387600000-540",
     "sentAtMs": 1794674831267,
     "roomId": "1794387600000-37",
     "memberKey": "m14",
     "nickname": "Curious Otter",
     "text": "same",
     "token": "3KKhwHR8XTUCvRGuJb_zFa"
    }
   },
   {
    "kind": "delivered",
    "isOwn": true,
    "message": {
     "id": "1794387600000-541",
     "sentAtMs": 1794674845164,
     "roomId": "1794387600000-37",
     "memberKey": "m14",
     "nickname": "Curious Otter",
     "text": "ok",
     "token": "-gAHIIbWoh6xK9IfLfqPsM"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-542",
     "sentAtMs": 1794674864063,
     "roomId": "1794387600000-37",
     "memberKey": "m3",
     "nickname": "Breezy Falcon",
     "text": "anyone want to split chips",
     "token": "CrEe-0oMXKbwan4ALxpXzH"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-543",
     "sentAtMs": 1794674886298,
     "roomId": "1794387600000-37",
     "memberKey": "m11",
     "nickname": "Mellow Capybara",
     "text": "that was unreal",
     "token": "LZ2dnmLU7mG6iqjzlEkKWh"
    }
   },
   {
    "kind": "delivered",
    "isOwn": true,
    "message": {
     "id": "1794387600000-544",
     "sentAtMs": 1794674888521,
     "roomId": "1794387600000-37",
     "memberKey": "m14",
     "nickname": "Curious Otter",
     "text": "yes, from the main road",
     "token": "UI78-fEco9XnQLKPffvJjo"
    }
   },
   {
    "kind": "delivered",
    "isOwn": true,
    "message": {
     "id": "1794387600000-545",
     "sentAtMs": 1794674906865,
     "roomId": "1794387600000-37",
     "memberKey": "m14",
     "nickname": "Curious Otter",
     "text": "who took the photo of the drummer",
     "token": "aRPGNh6egLsKabX8ZoGuAc"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-546",
     "sentAtMs": 1794674911312,
     "roomId": "1794387600000-37",
     "memberKey": "m17",
     "nickname": "Sunny Kestrel",
     "text": "who took the photo of the drummer",
     "token": "3MyuP-5PYYkFGX36W2qzck"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-547",
     "sentAtMs": 1794674928544,
     "roomId": "1794387600000-37",
     "memberKey": "m22",
     "nickname": "Plucky Wombat",
     "text": "who's still by the fountain",
     "token": "WhFvqrrVP1RFWlVqS06Ieb"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-548",
     "sentAtMs": 1794674942441,
     "roomId": "1794387600000-37",
     "memberKey": "m11",
     "nickname": "Mellow Capybara",
     "text": "ok that was the best part",
     "token": "qH8KbzSyIf02UqWco20dLX"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-549",
     "sentAtMs": 1794674954670,
     "roomId": "1794387600000-37",
     "memberKey": "m17",
     "nickname": "Sunny Kestrel",
     "text": "ok",
     "token": "eNWkEHyoHr-bfFDEW53_Pr"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-550",
     "sentAtMs": 1794674958005,
     "roomId": "1794387600000-37",
     "memberKey": "m17",
     "nickname": "Sunny Kestrel",
     "text": "that's so good",
     "token": "Lvq2FMc9pANCn9FC5L0_qG"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-551",
     "sentAtMs": 1794674979684,
     "roomId": "1794387600000-37",
     "memberKey": "m22",
     "nickname": "Plucky Wombat",
     "text": "lol",
     "token": "y7TFPE3ymzVRcFVQHcIme7"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-552",
     "sentAtMs": 1794674991357,
     "roomId": "1794387600000-37",
     "memberKey": "m3",
     "nickname": "Breezy Falcon",
     "text": "the queue for the dumpling truck is finally short",
     "token": "Zx7LJGx4XS2cO6YzpBnOpI"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-553",
     "sentAtMs": 1794675009701,
     "roomId": "1794387600000-37",
     "memberKey": "m8",
     "nickname": "Jaunty Lemur",
     "text": "yes, from the main road",
     "token": "4UT8mXxI3JhrcQ9jlFyhUx"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-554",
     "sentAtMs": 1794675015816,
     "roomId": "1794387600000-37",
     "memberKey": "m8",
     "nickname": "Jaunty Lemur",
     "text": "anyone want to split chips",
     "token": "IrlImSRJK2A1ohN_XRIF-v"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-555",
     "sentAtMs": 1794675032492,
     "roomId": "1794387600000-37",
     "memberKey": "m8",
     "nickname": "Jaunty Lemur",
     "text": "my feet hurt",
     "token": "qEPnDcYbwtT788hmDWMYr8"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-556",
     "sentAtMs": 1794675038051,
     "roomId": "1794387600000-37",
     "memberKey": "m22",
     "nickname": "Plucky Wombat",
     "text": "ok that was the best part",
     "token": "YgxzOASRFTUkiGrbJV1cEr"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-557",
     "sentAtMs": 1794675043610,
     "roomId": "1794387600000-37",
     "memberKey": "m22",
     "nickname": "Plucky Wombat",
     "text": "it ran out last year by 7",
     "token": "U-mv_zk1jyZq0o2MZLQPHN"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-558",
     "sentAtMs": 1794675045833,
     "roomId": "1794387600000-37",
     "memberKey": "m22",
     "nickname": "Plucky Wombat",
     "text": "can't hear anything over the drums",
     "token": "8eJ-2k1Ku21kCygWhIgeT9"
    }
   },
   {
    "kind": "delivered",
    "isOwn": true,
    "message": {
     "id": "1794387600000-559",
     "sentAtMs": 1794675060285,
     "roomId": "1794387600000-37",
     "memberKey": "m14",
     "nickname": "Curious Otter",
     "text": "they just announced one more show at 8",
     "token": "HeBvPVXqwJEq0UoGd5M3U_"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-560",
     "sentAtMs": 1794675080296,
     "roomId": "1794387600000-37",
     "memberKey": "m3",
     "nickname": "Breezy Falcon",
     "text": "I'm by the bike racks",
     "token": "av1BrNJJqBz-dVthOA9PYr"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-561",
     "sentAtMs": 1794675103086,
     "roomId": "1794387600000-37",
     "memberKey": "m3",
     "nickname": "Breezy Falcon",
     "text": "does anyone have a charger",
     "token": "HP_T9FjnECA3DrBJGF-ZWe"
    }
   },
   {
    "kind": "delivered",
    "isOwn": true,
    "message": {
     "id": "1794387600000-562",
     "sentAtMs": 1794675120874,
     "roomId": "1794387600000-37",
     "memberKey": "m14",
     "nickname": "Curious Otter",
     "text": "they just announced one more show at 8",
     "token": "HIWaLGb0zrRFZE998nWMhE"
    }
   },
   {
    "kind": "delivered",
    "isOwn": true,
    "message": {
     "id": "1794387600000-563",
     "sentAtMs": 1794675134215,
     "roomId": "1794387600000-37",
     "memberKey": "m14",
     "nickname": "Curious Otter",
     "text": "anyone near the gate",
     "token": "hRQ93Xtz--kg-hJ1l3myPh"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-564",
     "sentAtMs": 1794675139218,
     "roomId": "1794387600000-37",
     "memberKey": "m22",
     "nickname": "Plucky Wombat",
     "text": "my feet hurt",
     "token": "RqLMW9tCgWUfVsxMGVneCy"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-565",
     "sentAtMs": 1794675145333,
     "roomId": "1794387600000-37",
     "memberKey": "m3",
     "nickname": "Breezy Falcon",
     "text": "send it",
     "token": "ghsvJoY3re-rS9v_jM-PWp"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-566",
     "sentAtMs": 1794675166456,
     "roomId": "1794387600000-37",
     "memberKey": "m3",
     "nickname": "Breezy Falcon",
     "text": "yeah she's by the steps",
     "token": "366o_xO3hRU6lc0jhWXihm"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-567",
     "sentAtMs": 1794675183688,
     "roomId": "1794387600000-37",
     "memberKey": "m11",
     "nickname": "Mellow Capybara",
     "text": "can't believe it's nearly 8",
     "token": "FzAbDBrr2CijFbnc5g9GlK"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-568",
     "sentAtMs": 1794675196473,
     "roomId": "1794387600000-37",
     "memberKey": "m3",
     "nickname": "Breezy Falcon",
     "text": "does anyone have a charger",
     "token": "O2i4C5LQub2Esu3rIbQb7n"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-569",
     "sentAtMs": 1794675200920,
     "roomId": "1794387600000-37",
     "memberKey": "m22",
     "nickname": "Plucky Wombat",
     "text": "if anyone gets lost, meet by the bike racks behind the hot chocolate stand, not the fountain, everyone says the fountain and then nobody can find anyone",
     "token": "PgP0P_s2LM8lmkVCxn9X6E"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-570",
     "sentAtMs": 1794675223710,
     "roomId": "1794387600000-37",
     "memberKey": "m22",
     "nickname": "Plucky Wombat",
     "text": "that was unreal",
     "token": "jrQs9W1bjPmCPz8sQupeGJ"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-571",
     "sentAtMs": 1794675225378,
     "roomId": "1794387600000-37",
     "memberKey": "m22",
     "nickname": "Plucky Wombat",
     "text": "x2",
     "token": "RDnvrA__vjDJqf0JlaJGOh"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-572",
     "sentAtMs": 1794675232048,
     "roomId": "1794387600000-37",
     "memberKey": "m22",
     "nickname": "Plucky Wombat",
     "text": "yeah she's by the steps",
     "token": "aG8bVctAju1b-knQS2uceK"
    }
   },
   {
    "kind": "delivered",
    "isOwn": true,
    "message": {
     "id": "1794387600000-573",
     "sentAtMs": 1794675248168,
     "roomId": "1794387600000-37",
     "memberKey": "m14",
     "nickname": "Curious Otter",
     "text": "they're doing the encore",
     "token": "yPdWJ2t6dG3RrrqEvJivRQ"
    }
   },
   {
    "kind": "delivered",
    "isOwn": true,
    "message": {
     "id": "1794387600000-574",
     "sentAtMs": 1794675266512,
     "roomId": "1794387600000-37",
     "memberKey": "m14",
     "nickname": "Curious Otter",
     "text": "the drumline is so good this year",
     "token": "WsLirW7TgxqGOuiztVMlXT"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-575",
     "sentAtMs": 1794675286523,
     "roomId": "1794387600000-37",
     "memberKey": "m8",
     "nickname": "Jaunty Lemur",
     "text": "thanks!!",
     "token": "sqxiuPV3RKhzBnF22blGXa"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-576",
     "sentAtMs": 1794675304311,
     "roomId": "1794387600000-37",
     "memberKey": "m8",
     "nickname": "Jaunty Lemur",
     "text": "the drumline is so good this year",
     "token": "SyHZ_YY9GIDWpmP5pJPMjm"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-577",
     "sentAtMs": 1794675306534,
     "roomId": "1794387600000-37",
     "memberKey": "m11",
     "nickname": "Mellow Capybara",
     "text": "yeah she's by the steps",
     "token": "1kiyTLCbTjygl3AlzMZd82"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-578",
     "sentAtMs": 1794675311537,
     "roomId": "1794387600000-37",
     "memberKey": "m11",
     "nickname": "Mellow Capybara",
     "text": "anyone near the gate",
     "token": "U-DsyLZK6PzhAYlDc6O2Ii"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-579",
     "sentAtMs": 1794675315428,
     "roomId": "1794387600000-37",
     "memberKey": "m11",
     "nickname": "Mellow Capybara",
     "text": "8:30 I think",
     "token": "0y82cxSMyfX9ScMTIMeC0v"
    }
   }
  ],
  "anotherName": {
   "mayPress": true,
   "asking": false,
   "noMoreHere": false,
   "lastOutcome": null,
   "changesLeft": 3
  },
  "draft": "",
  "isKeyboardOpen": false,
  "namesBeyondTodaysLists": [],
  "notHeldToday": [
   {
    "name": "reachedHowMany",
    "fact": "How many members a message actually reached.",
    "wouldTake": "A protocol change: the server does not say how many connected members it delivered to."
   },
   {
    "name": "cueNumber",
    "fact": "A cue number given by the server with each name.",
    "wouldTake": "A protocol change: the server giving each member a number with their name, never twice in a room while a free one is left, and keeping the numbers given in each room as it keeps the names."
   },
   {
    "name": "roomAge",
    "fact": "How long the room has existed, in words (model.room.ageText).",
    "wouldTake": "A sentence of the app's own and the phone's clock; the app shows only the time the room began."
   },
   {
    "name": "changesLeft",
    "fact": "How many name changes are left in this room.",
    "wouldTake": "A protocol change: only the server counts them (NICKNAME_CHANGES_PER_ROOM, 3). The mockups give it as model.another.changesLeft."
   },
   {
    "name": "roomName",
    "fact": "A name for the room (model.room.name): a call sign, a word of the radio alphabet and a number from 1 to 99 other than 69 and 88.",
    "wouldTake": "A room has no name today: the server would give one with the room. The scheme is the owner's (2026-11-14); the ten words and the numbers left out are the lead's default."
   }
  ],
  "ui": {
   "step": null,
   "open": null,
   "readingOlder": null,
   "nameJustChanged": false,
   "mergeAfterKey": null
  },
  "merge": null,
  "droppedBefore": 0,
  "previous": null,
  "cues": {
   "m3": 0,
   "m5": 1,
   "m8": 2,
   "m9": 3,
   "m11": 4,
   "m12": 5,
   "m14": 6,
   "m17": 7,
   "m19": 8,
   "m22": 9,
   "m25": 10,
   "m27": 11
  },
  "nearest": null,
  "roomName": "Kilo 7"
 },
 {
  "name": "long-conversation",
  "about": "The busy room three hours on: 512 messages since the reader joined, the newest 300 kept, the most the app keeps, and 212 dropped before them; the reader is at the newest.",
  "nowMs": 1794685200000,
  "connection": "connected",
  "report": {
   "kind": "reported"
  },
  "roomState": {
   "reason": "reply",
   "you": "m14",
   "room": {
    "id": "1794387600000-37",
    "beganAtMs": 1794672130000,
    "members": [
     {
      "memberKey": "m3",
      "nickname": "Breezy Falcon",
      "isLive": true
     },
     {
      "memberKey": "m5",
      "nickname": "Calm Heron",
      "isLive": true
     },
     {
      "memberKey": "m8",
      "nickname": "Jaunty Lemur",
      "isLive": true
     },
     {
      "memberKey": "m9",
      "nickname": "Zippy Gecko",
      "isLive": true
     },
     {
      "memberKey": "m11",
      "nickname": "Mellow Capybara",
      "isLive": true
     },
     {
      "memberKey": "m12",
      "nickname": "Quirky Narwhal",
      "isLive": true
     },
     {
      "memberKey": "m14",
      "nickname": "Curious Otter",
      "isLive": true
     },
     {
      "memberKey": "m17",
      "nickname": "Sunny Kestrel",
      "isLive": true
     },
     {
      "memberKey": "m19",
      "nickname": "Gentle Ibex",
      "isLive": true
     },
     {
      "memberKey": "m22",
      "nickname": "Plucky Wombat",
      "isLive": true
     },
     {
      "memberKey": "m25",
      "nickname": "Steady Puffin",
      "isLive": false
     },
     {
      "memberKey": "m27",
      "nickname": "Whimsical Tapir",
      "isLive": true
     }
    ]
   },
   "arrived": [],
   "left": [],
   "roomsEndedInto": 0,
   "reachM": 150
  },
  "seenNicknames": {
   "m3": "Breezy Falcon",
   "m5": "Calm Heron",
   "m8": "Jaunty Lemur",
   "m9": "Zippy Gecko",
   "m11": "Mellow Capybara",
   "m12": "Quirky Narwhal",
   "m14": "Curious Otter",
   "m17": "Sunny Kestrel",
   "m19": "Gentle Ibex",
   "m22": "Plucky Wombat",
   "m25": "Steady Puffin",
   "m27": "Whimsical Tapir"
  },
  "lines": [
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-693",
     "sentAtMs": 1794676727880,
     "roomId": "1794387600000-37",
     "memberKey": "m11",
     "nickname": "Mellow Capybara",
     "text": "that's so good",
     "token": "5k6S087n4-ZpYibCdKtUIT"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-694",
     "sentAtMs": 1794676748447,
     "roomId": "1794387600000-37",
     "memberKey": "m22",
     "nickname": "Plucky Wombat",
     "text": "send it",
     "token": "ZC9pgrtoxriVWuFWIeF2tF"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-695",
     "sentAtMs": 1794676756785,
     "roomId": "1794387600000-37",
     "memberKey": "m22",
     "nickname": "Plucky Wombat",
     "text": "hot chocolate stand is open again",
     "token": "X5pxveNcTjnYCkv2841Uy6"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-696",
     "sentAtMs": 1794676760676,
     "roomId": "1794387600000-37",
     "memberKey": "m17",
     "nickname": "Sunny Kestrel",
     "text": "ok that was the best part",
     "token": "sHXf8-jua5d9xhATa7LtMf"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-697",
     "sentAtMs": 1794676779575,
     "roomId": "1794387600000-37",
     "memberKey": "m17",
     "nickname": "Sunny Kestrel",
     "text": "lol",
     "token": "Ib-EaZpaPVvQMlTewh55EE"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-698",
     "sentAtMs": 1794676781243,
     "roomId": "1794387600000-37",
     "memberKey": "m22",
     "nickname": "Plucky Wombat",
     "text": "send it",
     "token": "ZUFbegkHoI-Fqqp_jCPFX1"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-699",
     "sentAtMs": 1794676798475,
     "roomId": "1794387600000-37",
     "memberKey": "m22",
     "nickname": "Plucky Wombat",
     "text": "anyone want to split chips",
     "token": "ziHNAwsBm7jRtqKQjoniKi"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-700",
     "sentAtMs": 1794676821821,
     "roomId": "1794387600000-37",
     "memberKey": "m3",
     "nickname": "Breezy Falcon",
     "text": "anyone near the gate",
     "token": "KS2Nh25l562J11QFRux3YY"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-701",
     "sentAtMs": 1794676843500,
     "roomId": "1794387600000-37",
     "memberKey": "m17",
     "nickname": "Sunny Kestrel",
     "text": "yeah she's by the steps",
     "token": "9mWqkmkW2DJ_IPZnbAgVx-"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-702",
     "sentAtMs": 1794676856285,
     "roomId": "1794387600000-37",
     "memberKey": "m8",
     "nickname": "Jaunty Lemur",
     "text": "omw back",
     "token": "74LkH9N67L-zzCsfg5MVUB"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-703",
     "sentAtMs": 1794676872961,
     "roomId": "1794387600000-37",
     "memberKey": "m17",
     "nickname": "Sunny Kestrel",
     "text": "my feet hurt",
     "token": "5kRXhnYZ5HrDJg8QhnlTci"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-704",
     "sentAtMs": 1794676890193,
     "roomId": "1794387600000-37",
     "memberKey": "m17",
     "nickname": "Sunny Kestrel",
     "text": "that's so good",
     "token": "Jhvdqi8TOZRtmcgkCFueAJ"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-705",
     "sentAtMs": 1794676906869,
     "roomId": "1794387600000-37",
     "memberKey": "m11",
     "nickname": "Mellow Capybara",
     "text": "it ran out last year by 7",
     "token": "oTYAvTc880bxdv_nNZjST9"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-706",
     "sentAtMs": 1794676923545,
     "roomId": "1794387600000-37",
     "memberKey": "m3",
     "nickname": "Breezy Falcon",
     "text": "yes, from the main road",
     "token": "RLUYNYC_sd1hKB7PkATzby"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-707",
     "sentAtMs": 1794676940777,
     "roomId": "1794387600000-37",
     "memberKey": "m3",
     "nickname": "Breezy Falcon",
     "text": "on it",
     "token": "BVHN5wmknuYTDq1ykAldW9"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-708",
     "sentAtMs": 1794676951338,
     "roomId": "1794387600000-37",
     "memberKey": "m8",
     "nickname": "Jaunty Lemur",
     "text": "worth staying",
     "token": "3sYHFsjv0bu_IM7f_Xioz8"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-709",
     "sentAtMs": 1794676953561,
     "roomId": "1794387600000-37",
     "memberKey": "m8",
     "nickname": "Jaunty Lemur",
     "text": "ok so the plan: we stay for the 8:30 show, then walk to the main road together for the bus, because last year half of us missed it",
     "token": "EdCwgvkXmn9EAXRpyA6eXH"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-710",
     "sentAtMs": 1794676971349,
     "roomId": "1794387600000-37",
     "memberKey": "m11",
     "nickname": "Mellow Capybara",
     "text": "same",
     "token": "Ro6lmx-cUbxhoEhNG9l-kr"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-711",
     "sentAtMs": 1794676989137,
     "roomId": "1794387600000-37",
     "memberKey": "m8",
     "nickname": "Jaunty Lemur",
     "text": "it ran out last year by 7",
     "token": "uTcapKpsrig7XE1ZO-9GeA"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-712",
     "sentAtMs": 1794676994696,
     "roomId": "1794387600000-37",
     "memberKey": "m8",
     "nickname": "Jaunty Lemur",
     "text": "yes, from the main road",
     "token": "gzWqIBb3ockqf63Z1nD99M"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-713",
     "sentAtMs": 1794677016375,
     "roomId": "1794387600000-37",
     "memberKey": "m3",
     "nickname": "Breezy Falcon",
     "text": "look up, the tower",
     "token": "8mVc9x_n8cCGvApZ7XL8Q4"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-714",
     "sentAtMs": 1794677021934,
     "roomId": "1794387600000-37",
     "memberKey": "m3",
     "nickname": "Breezy Falcon",
     "text": "anyone near the gate",
     "token": "TWES4726UIsh12qKS5z5z6"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-715",
     "sentAtMs": 1794677023602,
     "roomId": "1794387600000-37",
     "memberKey": "m3",
     "nickname": "Breezy Falcon",
     "text": "honestly the best bit was when the projection turned the whole library into an aquarium and the drumline started at exactly the same moment, I don't think that was an accident",
     "token": "1-Q0vazcg2VZoSo_xUqRZF"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-716",
     "sentAtMs": 1794677035831,
     "roomId": "1794387600000-37",
     "memberKey": "m22",
     "nickname": "Plucky Wombat",
     "text": "that's so good",
     "token": "F98tVY0fRgVdpWaibAEUC6"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-717",
     "sentAtMs": 1794677040278,
     "roomId": "1794387600000-37",
     "memberKey": "m22",
     "nickname": "Plucky Wombat",
     "text": "yes, from the main road",
     "token": "MwnwpbF97VD9qCzoutJT-W"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-718",
     "sentAtMs": 1794677053619,
     "roomId": "1794387600000-37",
     "memberKey": "m3",
     "nickname": "Breezy Falcon",
     "text": "hot chocolate stand is open again",
     "token": "6_pvpTalfX_tf2iBdvxxj9"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-719",
     "sentAtMs": 1794677076409,
     "roomId": "1794387600000-37",
     "memberKey": "m8",
     "nickname": "Jaunty Lemur",
     "text": "anyone want to split chips",
     "token": "wfp9z33Hwu1HlqmnOHuSkS"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-720",
     "sentAtMs": 1794677081412,
     "roomId": "1794387600000-37",
     "memberKey": "m8",
     "nickname": "Jaunty Lemur",
     "text": "whoa",
     "token": "EtHoqF6pxd7SJgB26pvIuA"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-721",
     "sentAtMs": 1794677104202,
     "roomId": "1794387600000-37",
     "memberKey": "m17",
     "nickname": "Sunny Kestrel",
     "text": "yeah she's by the steps",
     "token": "VpxLaJawLvAppNOUJry-BE"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-722",
     "sentAtMs": 1794677124213,
     "roomId": "1794387600000-37",
     "memberKey": "m22",
     "nickname": "Plucky Wombat",
     "text": "who took the photo of the drummer",
     "token": "N-ZfADjflsSgdlOss3n0ZB"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-723",
     "sentAtMs": 1794677133107,
     "roomId": "1794387600000-37",
     "memberKey": "m8",
     "nickname": "Jaunty Lemur",
     "text": "ok",
     "token": "UL9IBGZkzJiFkTa868Wr3O"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-724",
     "sentAtMs": 1794677151451,
     "roomId": "1794387600000-37",
     "memberKey": "m17",
     "nickname": "Sunny Kestrel",
     "text": "who's still by the fountain",
     "token": "bYRs2mHg61DtB_sVZyjmP3"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-725",
     "sentAtMs": 1794677167571,
     "roomId": "1794387600000-37",
     "memberKey": "m3",
     "nickname": "Breezy Falcon",
     "text": "who took the photo of the drummer",
     "token": "7d52rbMXdXMlWQnTjZG7XA"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-726",
     "sentAtMs": 1794677183135,
     "roomId": "1794387600000-37",
     "memberKey": "m17",
     "nickname": "Sunny Kestrel",
     "text": "hot chocolate stand is open again",
     "token": "5_sJwKW24Bunwy4qnwVzwB"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-727",
     "sentAtMs": 1794677197032,
     "roomId": "1794387600000-37",
     "memberKey": "m8",
     "nickname": "Jaunty Lemur",
     "text": "it's getting cold",
     "token": "6o9x8F0_89VEgrDBQ_-Dcn"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-728",
     "sentAtMs": 1794677215376,
     "roomId": "1794387600000-37",
     "memberKey": "m8",
     "nickname": "Jaunty Lemur",
     "text": "it ran out last year by 7",
     "token": "_oqGTkE5gno2M-0FrwwgoI"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-729",
     "sentAtMs": 1794677222046,
     "roomId": "1794387600000-37",
     "memberKey": "m8",
     "nickname": "Jaunty Lemur",
     "text": "does anyone have a charger",
     "token": "RCCjB9ep2ei3nkecz6kEoI"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-730",
     "sentAtMs": 1794677231496,
     "roomId": "1794387600000-37",
     "memberKey": "m11",
     "nickname": "Mellow Capybara",
     "text": "whoa",
     "token": "nJryCvBtHUYBmTYkDokNPY"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-731",
     "sentAtMs": 1794677252063,
     "roomId": "1794387600000-37",
     "memberKey": "m11",
     "nickname": "Mellow Capybara",
     "text": "whoa",
     "token": "YX3zfpswBvZ9Pd4aP4r3g1"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-732",
     "sentAtMs": 1794677267071,
     "roomId": "1794387600000-37",
     "memberKey": "m11",
     "nickname": "Mellow Capybara",
     "text": "who took the photo of the drummer",
     "token": "XNGCW4zrKyneicCinLqsA0"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-733",
     "sentAtMs": 1794677272074,
     "roomId": "1794387600000-37",
     "memberKey": "m3",
     "nickname": "Breezy Falcon",
     "text": "8 or 8:30?",
     "token": "nMZJY0Cr8xapvsV3sn_yBq"
    }
   },
   {
    "kind": "delivered",
    "isOwn": true,
    "message": {
     "id": "1794387600000-734",
     "sentAtMs": 1794677288194,
     "roomId": "1794387600000-37",
     "memberKey": "m14",
     "nickname": "Curious Otter",
     "text": "anyone want to split chips",
     "token": "ibcw_0Te1rVxW6_gfYUlUp"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-735",
     "sentAtMs": 1794677289862,
     "roomId": "1794387600000-37",
     "memberKey": "m11",
     "nickname": "Mellow Capybara",
     "text": "my feet hurt",
     "token": "OM-4LyEwkWwnqfW4l0W2n-"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-736",
     "sentAtMs": 1794677298756,
     "roomId": "1794387600000-37",
     "memberKey": "m11",
     "nickname": "Mellow Capybara",
     "text": "that's so good",
     "token": "0AxeK_einO6WvJEe64kqYP"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-737",
     "sentAtMs": 1794677307650,
     "roomId": "1794387600000-37",
     "memberKey": "m11",
     "nickname": "Mellow Capybara",
     "text": "that was unreal",
     "token": "8dOTSs7JgJcLRYME_X1Q-Y"
    }
   },
   {
    "kind": "delivered",
    "isOwn": true,
    "message": {
     "id": "1794387600000-738",
     "sentAtMs": 1794677315432,
     "roomId": "1794387600000-37",
     "memberKey": "m14",
     "nickname": "Curious Otter",
     "text": "send it",
     "token": "_eCNMDjNH23IDy5ErU-nof"
    }
   },
   {
    "kind": "delivered",
    "isOwn": true,
    "message": {
     "id": "1794387600000-739",
     "sentAtMs": 1794677322658,
     "roomId": "1794387600000-37",
     "memberKey": "m14",
     "nickname": "Curious Otter",
     "text": "same",
     "token": "hsLQ72Jp-LjjThYUcoup1d"
    }
   },
   {
    "kind": "delivered",
    "isOwn": true,
    "message": {
     "id": "1794387600000-740",
     "sentAtMs": 1794677332664,
     "roomId": "1794387600000-37",
     "memberKey": "m14",
     "nickname": "Curious Otter",
     "text": "found a bench on the left side",
     "token": "v9UBhGvykU4ateEXDYm_zH"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-741",
     "sentAtMs": 1794677349340,
     "roomId": "1794387600000-37",
     "memberKey": "m8",
     "nickname": "Jaunty Lemur",
     "text": "x2",
     "token": "6SOpNY2gw_tUV4kJmkPsAz"
    }
   },
   {
    "kind": "delivered",
    "isOwn": true,
    "message": {
     "id": "1794387600000-742",
     "sentAtMs": 1794677367128,
     "roomId": "1794387600000-37",
     "memberKey": "m14",
     "nickname": "Curious Otter",
     "text": "this was the best one",
     "token": "Z1h7ml4u8mytT18bk2mnzK"
    }
   },
   {
    "kind": "delivered",
    "isOwn": true,
    "message": {
     "id": "1794387600000-743",
     "sentAtMs": 1794677385472,
     "roomId": "1794387600000-37",
     "memberKey": "m14",
     "nickname": "Curious Otter",
     "text": "I'm leaving at 9",
     "token": "4rAefIqJdQRgF8_Co4MYIF"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-744",
     "sentAtMs": 1794677408262,
     "roomId": "1794387600000-37",
     "memberKey": "m3",
     "nickname": "Breezy Falcon",
     "text": "brb",
     "token": "Il03Ug2phd3FQwpRb5JYCp"
    }
   },
   {
    "kind": "delivered",
    "isOwn": true,
    "message": {
     "id": "1794387600000-745",
     "sentAtMs": 1794679808262,
     "roomId": "1794387600000-37",
     "memberKey": "m14",
     "nickname": "Curious Otter",
     "text": "is the last bus still 22:40",
     "token": "LznJYZl_trvpUeZ2HPT1d4"
    }
   },
   {
    "kind": "delivered",
    "isOwn": true,
    "message": {
     "id": "1794387600000-746",
     "sentAtMs": 1794679819379,
     "roomId": "1794387600000-37",
     "memberKey": "m14",
     "nickname": "Curious Otter",
     "text": "who took the photo of the drummer",
     "token": "4Q3_6ZVMH5JZZJuKLZbBgG"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-747",
     "sentAtMs": 1794679842725,
     "roomId": "1794387600000-37",
     "memberKey": "m17",
     "nickname": "Sunny Kestrel",
     "text": "they're doing the encore",
     "token": "eDWuY8Sv7OYx31h-PjunTE"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-748",
     "sentAtMs": 1794679848284,
     "roomId": "1794387600000-37",
     "memberKey": "m17",
     "nickname": "Sunny Kestrel",
     "text": "hot chocolate stand is open again",
     "token": "9i6JOgBaIoD8-Eyc7Uu6fS"
    }
   },
   {
    "kind": "delivered",
    "isOwn": true,
    "message": {
     "id": "1794387600000-749",
     "sentAtMs": 1794679867183,
     "roomId": "1794387600000-37",
     "memberKey": "m14",
     "nickname": "Curious Otter",
     "text": "ahaha yes",
     "token": "bg3mFbZTtEp5c5q4S3VQqu"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-750",
     "sentAtMs": 1794679887750,
     "roomId": "1794387600000-37",
     "memberKey": "m3",
     "nickname": "Breezy Falcon",
     "text": "they just announced one more show at 8",
     "token": "ANvHdZSzBVp24ck3WknKh5"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-751",
     "sentAtMs": 1794679891641,
     "roomId": "1794387600000-37",
     "memberKey": "m11",
     "nickname": "Mellow Capybara",
     "text": "same",
     "token": "KqRYR1L6APj5x8D-tW4MZo"
    }
   },
   {
    "kind": "delivered",
    "isOwn": true,
    "message": {
     "id": "1794387600000-752",
     "sentAtMs": 1794679906093,
     "roomId": "1794387600000-37",
     "memberKey": "m14",
     "nickname": "Curious Otter",
     "text": "has anyone seen the projection on the clock tower",
     "token": "7dM429w65YFP0BItf3DxxP"
    }
   },
   {
    "kind": "delivered",
    "isOwn": true,
    "message": {
     "id": "1794387600000-753",
     "sentAtMs": 1794679918322,
     "roomId": "1794387600000-37",
     "memberKey": "m14",
     "nickname": "Curious Otter",
     "text": "lost my friends, anyone seen a red scarf",
     "token": "Ieu30LsLb1qQj4EFoDEgDK"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-754",
     "sentAtMs": 1794679937221,
     "roomId": "1794387600000-37",
     "memberKey": "m11",
     "nickname": "Mellow Capybara",
     "text": "whoa",
     "token": "DJpjT2wqbR6BNpIslXphld"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-755",
     "sentAtMs": 1794679948338,
     "roomId": "1794387600000-37",
     "memberKey": "m11",
     "nickname": "Mellow Capybara",
     "text": "same",
     "token": "G616W0jJ0wQo8lk4ChnJUu"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-756",
     "sentAtMs": 1794679971128,
     "roomId": "1794387600000-37",
     "memberKey": "m11",
     "nickname": "Mellow Capybara",
     "text": "send it",
     "token": "GikW-IaTH68-Cvnip0kOiC"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-757",
     "sentAtMs": 1794679992251,
     "roomId": "1794387600000-37",
     "memberKey": "m11",
     "nickname": "Mellow Capybara",
     "text": "dumplings please",
     "token": "ctv-2zCgvyHc2T1nAAlq_L"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-758",
     "sentAtMs": 1794680007259,
     "roomId": "1794387600000-37",
     "memberKey": "m11",
     "nickname": "Mellow Capybara",
     "text": "honestly the best bit was when the projection turned the whole library into an aquarium and the drumline started at exactly the same moment, I don't think that was an accident",
     "token": "E0bTaEo26pPhNB1fdL71p0"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-759",
     "sentAtMs": 1794680018932,
     "roomId": "1794387600000-37",
     "memberKey": "m3",
     "nickname": "Breezy Falcon",
     "text": "ok",
     "token": "UTeTRpEucWxJZDsanlR5NO"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-760",
     "sentAtMs": 1794680032273,
     "roomId": "1794387600000-37",
     "memberKey": "m22",
     "nickname": "Plucky Wombat",
     "text": "the drumline is so good this year",
     "token": "EG8Tv2xst2t_7spPHUCCET"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-761",
     "sentAtMs": 1794680051728,
     "roomId": "1794387600000-37",
     "memberKey": "m22",
     "nickname": "Plucky Wombat",
     "text": "the projector guy waved at us",
     "token": "caHp_ahuPIcEJRHUOG-v8P"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-762",
     "sentAtMs": 1794680058398,
     "roomId": "1794387600000-37",
     "memberKey": "m22",
     "nickname": "Plucky Wombat",
     "text": "x2",
     "token": "vv9nlOJWTWFKbq_9j1iKWf"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-763",
     "sentAtMs": 1794680065624,
     "roomId": "1794387600000-37",
     "memberKey": "m8",
     "nickname": "Jaunty Lemur",
     "text": "yes, from the main road",
     "token": "kWBT5bHH3deyjuZuNViYIk"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-764",
     "sentAtMs": 1794680078965,
     "roomId": "1794387600000-37",
     "memberKey": "m8",
     "nickname": "Jaunty Lemur",
     "text": "ok",
     "token": "NxMHZGj10d49VpGgMfQPl5"
    }
   },
   {
    "kind": "delivered",
    "isOwn": true,
    "message": {
     "id": "1794387600000-765",
     "sentAtMs": 1794680101200,
     "roomId": "1794387600000-37",
     "memberKey": "m14",
     "nickname": "Curious Otter",
     "text": "omw back",
     "token": "rI2iK-xYUehLsyjNNGaxtI"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-766",
     "sentAtMs": 1794680118988,
     "roomId": "1794387600000-37",
     "memberKey": "m3",
     "nickname": "Breezy Falcon",
     "text": "anyone near the gate",
     "token": "OzpelTaTl9mmxpNio60V3k"
    }
   },
   {
    "kind": "delivered",
    "isOwn": true,
    "message": {
     "id": "1794387600000-767",
     "sentAtMs": 1794680133440,
     "roomId": "1794387600000-37",
     "memberKey": "m14",
     "nickname": "Curious Otter",
     "text": "that's so good",
     "token": "bJ6TYZ7OSaysfbqBfO7rRI"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-768",
     "sentAtMs": 1794680135663,
     "roomId": "1794387600000-37",
     "memberKey": "m17",
     "nickname": "Sunny Kestrel",
     "text": "worth staying",
     "token": "21v49BUEO5tlCMHpVE9YlT"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-769",
     "sentAtMs": 1794680156786,
     "roomId": "1794387600000-37",
     "memberKey": "m17",
     "nickname": "Sunny Kestrel",
     "text": "ahaha yes",
     "token": "12gItqJMWthQTkcvCDLueo"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-770",
     "sentAtMs": 1794680159009,
     "roomId": "1794387600000-37",
     "memberKey": "m17",
     "nickname": "Sunny Kestrel",
     "text": "the drumline is so good this year",
     "token": "79l3hpG0QRVdxF-Yky4qOt"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-771",
     "sentAtMs": 1794680162344,
     "roomId": "1794387600000-37",
     "memberKey": "m8",
     "nickname": "Jaunty Lemur",
     "text": "can't believe it's nearly 8",
     "token": "OcjHPfMwmubbchIamaebMw"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-772",
     "sentAtMs": 1794680177352,
     "roomId": "1794387600000-37",
     "memberKey": "m8",
     "nickname": "Jaunty Lemur",
     "text": "same",
     "token": "itFDNq1Gy6R3AXlBSEc7tt"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-773",
     "sentAtMs": 1794680195140,
     "roomId": "1794387600000-37",
     "memberKey": "m3",
     "nickname": "Breezy Falcon",
     "text": "look up, the tower",
     "token": "jSCZCXlrOQprJL5WDIlp4y"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-774",
     "sentAtMs": 1794680200699,
     "roomId": "1794387600000-37",
     "memberKey": "m3",
     "nickname": "Breezy Falcon",
     "text": "can't believe it's nearly 8",
     "token": "qQOdYrujmTYgzsR_gLqvnq"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-775",
     "sentAtMs": 1794680210705,
     "roomId": "1794387600000-37",
     "memberKey": "m8",
     "nickname": "Jaunty Lemur",
     "text": "lol",
     "token": "2Tr-dFOsRhogXT6QfI5N2x"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-776",
     "sentAtMs": 1794680218487,
     "roomId": "1794387600000-37",
     "memberKey": "m8",
     "nickname": "Jaunty Lemur",
     "text": "yes, from the main road",
     "token": "lMmSCL0GzaHQuA4r65WV6q"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-777",
     "sentAtMs": 1794680231272,
     "roomId": "1794387600000-37",
     "memberKey": "m8",
     "nickname": "Jaunty Lemur",
     "text": "honestly the best bit was when the projection turned the whole library into an aquarium and the drumline started at exactly the same moment, I don't think that was an accident",
     "token": "ZhPHusN4farhn2DHXAoj7T"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-778",
     "sentAtMs": 1794680232940,
     "roomId": "1794387600000-37",
     "memberKey": "m8",
     "nickname": "Jaunty Lemur",
     "text": "it's getting cold",
     "token": "WGF9TLyfiggb6zUTib0tuG"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-779",
     "sentAtMs": 1794680251284,
     "roomId": "1794387600000-37",
     "memberKey": "m8",
     "nickname": "Jaunty Lemur",
     "text": "who took the photo of the drummer",
     "token": "a2dPQZAFpICHJKAiDjo59c"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-780",
     "sentAtMs": 1794680269072,
     "roomId": "1794387600000-37",
     "memberKey": "m8",
     "nickname": "Jaunty Lemur",
     "text": "yeah she's by the steps",
     "token": "oXh-BV3MD6XG9ewnrl-Prv"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-781",
     "sentAtMs": 1794680277410,
     "roomId": "1794387600000-37",
     "memberKey": "m22",
     "nickname": "Plucky Wombat",
     "text": "8:30 I think",
     "token": "_mbjgJPTGPAHHL3lDwhdnf"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-782",
     "sentAtMs": 1794680285192,
     "roomId": "1794387600000-37",
     "memberKey": "m8",
     "nickname": "Jaunty Lemur",
     "text": "ok so the plan: we stay for the 8:30 show, then walk to the main road together for the bus, because last year half of us missed it",
     "token": "yqPo9fs8oWwNrAu7njZFUD"
    }
   },
   {
    "kind": "delivered",
    "isOwn": true,
    "message": {
     "id": "1794387600000-783",
     "sentAtMs": 1794680295753,
     "roomId": "1794387600000-37",
     "memberKey": "m14",
     "nickname": "Curious Otter",
     "text": "send it",
     "token": "nr1l2mWuv_EshE6Yqryrej"
    }
   },
   {
    "kind": "delivered",
    "isOwn": true,
    "message": {
     "id": "1794387600000-784",
     "sentAtMs": 1794680314652,
     "roomId": "1794387600000-37",
     "memberKey": "m14",
     "nickname": "Curious Otter",
     "text": "they're doing the encore",
     "token": "OOxEavkxfg4Y3wO_vhIwc4"
    }
   },
   {
    "kind": "delivered",
    "isOwn": true,
    "message": {
     "id": "1794387600000-785",
     "sentAtMs": 1794680323546,
     "roomId": "1794387600000-37",
     "memberKey": "m14",
     "nickname": "Curious Otter",
     "text": "the drumline is so good this year",
     "token": "mXT1xP4r85xhGlfkIBBAwT"
    }
   },
   {
    "kind": "delivered",
    "isOwn": true,
    "message": {
     "id": "1794387600000-786",
     "sentAtMs": 1794680332996,
     "roomId": "1794387600000-37",
     "memberKey": "m14",
     "nickname": "Curious Otter",
     "text": "anyone want to split chips",
     "token": "cfEbsxC9GmGbV0bJ_hQRu0"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-787",
     "sentAtMs": 1794680339666,
     "roomId": "1794387600000-37",
     "memberKey": "m3",
     "nickname": "Breezy Falcon",
     "text": "whoa",
     "token": "K5g3ZL_Qgys8U7iTVTGuNb"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-788",
     "sentAtMs": 1794680360233,
     "roomId": "1794387600000-37",
     "memberKey": "m3",
     "nickname": "Breezy Falcon",
     "text": "on it",
     "token": "KtyzvlPLNEnjlhyh4jLBeX"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-789",
     "sentAtMs": 1794680380800,
     "roomId": "1794387600000-37",
     "memberKey": "m3",
     "nickname": "Breezy Falcon",
     "text": "lost my friends, anyone seen a red scarf",
     "token": "d9TbWDFgBdAxzJvMl-mhqM"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-790",
     "sentAtMs": 1794680400255,
     "roomId": "1794387600000-37",
     "memberKey": "m17",
     "nickname": "Sunny Kestrel",
     "text": "dumplings please",
     "token": "_yR5NnZ3GW3whUPnXmZq5L"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-791",
     "sentAtMs": 1794680420266,
     "roomId": "1794387600000-37",
     "memberKey": "m17",
     "nickname": "Sunny Kestrel",
     "text": "8 or 8:30?",
     "token": "292mrqC2zYcjPJJ-PbdOJt"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-792",
     "sentAtMs": 1794680426381,
     "roomId": "1794387600000-37",
     "memberKey": "m17",
     "nickname": "Sunny Kestrel",
     "text": "if anyone gets lost, meet by the bike racks behind the hot chocolate stand, not the fountain, everyone says the fountain and then nobody can find anyone",
     "token": "I83JhnulnIiKH6EiCk31az"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-793",
     "sentAtMs": 1794680439166,
     "roomId": "1794387600000-37",
     "memberKey": "m17",
     "nickname": "Sunny Kestrel",
     "text": "if anyone gets lost, meet by the bike racks behind the hot chocolate stand, not the fountain, everyone says the fountain and then nobody can find anyone",
     "token": "LjQq3m-RuwG0ovaeK41oFA"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-794",
     "sentAtMs": 1794680451395,
     "roomId": "1794387600000-37",
     "memberKey": "m11",
     "nickname": "Mellow Capybara",
     "text": "the drumline is so good this year",
     "token": "F9tWrRsQy4iofBW-VHuGx4"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-795",
     "sentAtMs": 1794680458065,
     "roomId": "1794387600000-37",
     "memberKey": "m11",
     "nickname": "Mellow Capybara",
     "text": "if anyone gets lost, meet by the bike racks behind the hot chocolate stand, not the fountain, everyone says the fountain and then nobody can find anyone",
     "token": "JfAWjLgz2AIw2BYcb5tJOY"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-796",
     "sentAtMs": 1794680477520,
     "roomId": "1794387600000-37",
     "memberKey": "m11",
     "nickname": "Mellow Capybara",
     "text": "that was unreal",
     "token": "PUFGm_Fzst0XVi1GQjf9RG"
    }
   },
   {
    "kind": "delivered",
    "isOwn": true,
    "message": {
     "id": "1794387600000-797",
     "sentAtMs": 1794680499755,
     "roomId": "1794387600000-37",
     "memberKey": "m14",
     "nickname": "Curious Otter",
     "text": "can't believe it's nearly 8",
     "token": "2X6ytcTs7CWKH6cS59z1Ho"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-798",
     "sentAtMs": 1794680523101,
     "roomId": "1794387600000-37",
     "memberKey": "m17",
     "nickname": "Sunny Kestrel",
     "text": "ok",
     "token": "QAQD_I-A0-MHS_lMyTghxG"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-799",
     "sentAtMs": 1794680534218,
     "roomId": "1794387600000-37",
     "memberKey": "m17",
     "nickname": "Sunny Kestrel",
     "text": "worth staying",
     "token": "5UXyRK4pIe3aXu5N_QB1jX"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-800",
     "sentAtMs": 1794680542000,
     "roomId": "1794387600000-37",
     "memberKey": "m11",
     "nickname": "Mellow Capybara",
     "text": "found a bench on the left side",
     "token": "BvQEKaqkZ-Feuo8L-3ILuD"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-801",
     "sentAtMs": 1794680556452,
     "roomId": "1794387600000-37",
     "memberKey": "m8",
     "nickname": "Jaunty Lemur",
     "text": "same",
     "token": "nrMmoMwM3KBKEefvPzJhUT"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-802",
     "sentAtMs": 1794680564790,
     "roomId": "1794387600000-37",
     "memberKey": "m8",
     "nickname": "Jaunty Lemur",
     "text": "honestly the best bit was when the projection turned the whole library into an aquarium and the drumline started at exactly the same moment, I don't think that was an accident",
     "token": "_DNbtA54bYFr_eMN5eZFEv"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-803",
     "sentAtMs": 1794680572016,
     "roomId": "1794387600000-37",
     "memberKey": "m3",
     "nickname": "Breezy Falcon",
     "text": "anyone want to split chips",
     "token": "-kIgvkXhL-KhcYYkxIYWUP"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-804",
     "sentAtMs": 1794680575351,
     "roomId": "1794387600000-37",
     "memberKey": "m22",
     "nickname": "Plucky Wombat",
     "text": "they just announced one more show at 8",
     "token": "GsZmzY6MKqpPjaK4sNUo-a"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-805",
     "sentAtMs": 1794680598141,
     "roomId": "1794387600000-37",
     "memberKey": "m22",
     "nickname": "Plucky Wombat",
     "text": "has anyone seen the projection on the clock tower",
     "token": "Y-5Py2A8tfq2-lQZqnJvpB"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-806",
     "sentAtMs": 1794680607035,
     "roomId": "1794387600000-37",
     "memberKey": "m17",
     "nickname": "Sunny Kestrel",
     "text": "ok",
     "token": "N6ruCNTDR3BbN8HCo62aVH"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-807",
     "sentAtMs": 1794680613150,
     "roomId": "1794387600000-37",
     "memberKey": "m11",
     "nickname": "Mellow Capybara",
     "text": "yeah she's by the steps",
     "token": "BnDtm-jWM37MqSdkQQ12V6"
    }
   },
   {
    "kind": "delivered",
    "isOwn": true,
    "message": {
     "id": "1794387600000-808",
     "sentAtMs": 1794680618153,
     "roomId": "1794387600000-37",
     "memberKey": "m14",
     "nickname": "Curious Otter",
     "text": "send it",
     "token": "fv-oUG5umAtFgWtWWHna74"
    }
   },
   {
    "kind": "delivered",
    "isOwn": true,
    "message": {
     "id": "1794387600000-809",
     "sentAtMs": 1794680629826,
     "roomId": "1794387600000-37",
     "memberKey": "m14",
     "nickname": "Curious Otter",
     "text": "honestly the best bit was when the projection turned the whole library into an aquarium and the drumline started at exactly the same moment, I don't think that was an accident",
     "token": "_ztnT8JZ7A8eXjoB6PO84g"
    }
   },
   {
    "kind": "delivered",
    "isOwn": true,
    "message": {
     "id": "1794387600000-810",
     "sentAtMs": 1794680648170,
     "roomId": "1794387600000-37",
     "memberKey": "m14",
     "nickname": "Curious Otter",
     "text": "it ran out last year by 7",
     "token": "iVPPN3-JQkJdwEVIUCpMEC"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-811",
     "sentAtMs": 1794680660399,
     "roomId": "1794387600000-37",
     "memberKey": "m3",
     "nickname": "Breezy Falcon",
     "text": "dumplings please",
     "token": "ENTe7fj_nNHZtKHKqLn8Jy"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-812",
     "sentAtMs": 1794680668737,
     "roomId": "1794387600000-37",
     "memberKey": "m3",
     "nickname": "Breezy Falcon",
     "text": "has anyone seen the projection on the clock tower",
     "token": "8KprmN8kUnznXx67StwNnt"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-813",
     "sentAtMs": 1794680682634,
     "roomId": "1794387600000-37",
     "memberKey": "m11",
     "nickname": "Mellow Capybara",
     "text": "is the last bus still 22:40",
     "token": "uAClSIzlGWHDF4Ht2s6NE1"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-814",
     "sentAtMs": 1794680690416,
     "roomId": "1794387600000-37",
     "memberKey": "m11",
     "nickname": "Mellow Capybara",
     "text": "my feet hurt",
     "token": "rT8ZKHtXjpraukYk4Z8Yri"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-815",
     "sentAtMs": 1794680705424,
     "roomId": "1794387600000-37",
     "memberKey": "m8",
     "nickname": "Jaunty Lemur",
     "text": "I'm going to get food, want anything",
     "token": "UnTaAl-yqFFm-VPdhHhQb0"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-816",
     "sentAtMs": 1794680724323,
     "roomId": "1794387600000-37",
     "memberKey": "m17",
     "nickname": "Sunny Kestrel",
     "text": "anyone want to split chips",
     "token": "ta1rTU6PDiyF0vK0mE7kOm"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-817",
     "sentAtMs": 1794680746558,
     "roomId": "1794387600000-37",
     "memberKey": "m17",
     "nickname": "Sunny Kestrel",
     "text": "the queue for the dumpling truck is finally short",
     "token": "Dkqj5xhkuvZbctI1DonHEm"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-818",
     "sentAtMs": 1794680753784,
     "roomId": "1794387600000-37",
     "memberKey": "m17",
     "nickname": "Sunny Kestrel",
     "text": "x2",
     "token": "m8T0QKS16-c5Wk9Plg9Cyy"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-819",
     "sentAtMs": 1794680763234,
     "roomId": "1794387600000-37",
     "memberKey": "m3",
     "nickname": "Breezy Falcon",
     "text": "lol",
     "token": "IxhvqMf454xN4Xk2QMaxcF"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-820",
     "sentAtMs": 1794680779354,
     "roomId": "1794387600000-37",
     "memberKey": "m3",
     "nickname": "Breezy Falcon",
     "text": "who took the photo of the drummer",
     "token": "kLicvb5KglQZhVx-lJXiBZ"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-821",
     "sentAtMs": 1794680801589,
     "roomId": "1794387600000-37",
     "memberKey": "m3",
     "nickname": "Breezy Falcon",
     "text": "on it",
     "token": "k5BI7dkl1gmKIEPd9xEax8"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-822",
     "sentAtMs": 1794680823268,
     "roomId": "1794387600000-37",
     "memberKey": "m3",
     "nickname": "Breezy Falcon",
     "text": "same",
     "token": "DvWVLi2r4n4h5lT23cocig"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-823",
     "sentAtMs": 1794680842723,
     "roomId": "1794387600000-37",
     "memberKey": "m3",
     "nickname": "Breezy Falcon",
     "text": "same",
     "token": "LQrx0Rs_Va3TuMpchk1ter"
    }
   },
   {
    "kind": "delivered",
    "isOwn": true,
    "message": {
     "id": "1794387600000-824",
     "sentAtMs": 1794680859399,
     "roomId": "1794387600000-37",
     "memberKey": "m14",
     "nickname": "Curious Otter",
     "text": "hot chocolate stand is open again",
     "token": "hJV20TvPAQzsEpIeStNUGa"
    }
   },
   {
    "kind": "delivered",
    "isOwn": true,
    "message": {
     "id": "1794387600000-825",
     "sentAtMs": 1794680877743,
     "roomId": "1794387600000-37",
     "memberKey": "m14",
     "nickname": "Curious Otter",
     "text": "look up, the tower",
     "token": "_RN1MDTdHHbv0z94XoQ-Um"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-826",
     "sentAtMs": 1794680881634,
     "roomId": "1794387600000-37",
     "memberKey": "m3",
     "nickname": "Breezy Falcon",
     "text": "the drumline is so good this year",
     "token": "_GzVbyVq4qwP5eEautijGp"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-827",
     "sentAtMs": 1794680887193,
     "roomId": "1794387600000-37",
     "memberKey": "m3",
     "nickname": "Breezy Falcon",
     "text": "I'm by the bike racks",
     "token": "UHlTMOHd4H_2jlSSMOvqtj"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-828",
     "sentAtMs": 1794680898866,
     "roomId": "1794387600000-37",
     "memberKey": "m8",
     "nickname": "Jaunty Lemur",
     "text": "same",
     "token": "FX5WsWuSqrf5ju4H9HsdzY"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-829",
     "sentAtMs": 1794680910539,
     "roomId": "1794387600000-37",
     "memberKey": "m22",
     "nickname": "Plucky Wombat",
     "text": "look up, the tower",
     "token": "LVM-iPiwE1n2z84TNbyuqj"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-830",
     "sentAtMs": 1794680912207,
     "roomId": "1794387600000-37",
     "memberKey": "m22",
     "nickname": "Plucky Wombat",
     "text": "same",
     "token": "2SzV8PD97jro9CNCjxbpAf"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-831",
     "sentAtMs": 1794680926104,
     "roomId": "1794387600000-37",
     "memberKey": "m3",
     "nickname": "Breezy Falcon",
     "text": "x2",
     "token": "eS_iaZQ3QrTEOJuuYJ2tD8"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-832",
     "sentAtMs": 1794680946115,
     "roomId": "1794387600000-37",
     "memberKey": "m3",
     "nickname": "Breezy Falcon",
     "text": "I'm going to get food, want anything",
     "token": "bccUKIDihvYrSHhw_0ZhCQ"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-833",
     "sentAtMs": 1794680966682,
     "roomId": "1794387600000-37",
     "memberKey": "m8",
     "nickname": "Jaunty Lemur",
     "text": "yeah she's by the steps",
     "token": "BnyJbbiGi7BUQZnlyLiEyO"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-834",
     "sentAtMs": 1794680984470,
     "roomId": "1794387600000-37",
     "memberKey": "m8",
     "nickname": "Jaunty Lemur",
     "text": "lol",
     "token": "XWCshORTiZ3WgpgXLrg4ye"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-835",
     "sentAtMs": 1794682484470,
     "roomId": "1794387600000-37",
     "memberKey": "m3",
     "nickname": "Breezy Falcon",
     "text": "battery at 9%",
     "token": "wz5pPgvYtn6J5OMKYGLZh7"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-836",
     "sentAtMs": 1794682488361,
     "roomId": "1794387600000-37",
     "memberKey": "m3",
     "nickname": "Breezy Falcon",
     "text": "same",
     "token": "KF_6vv6uX1fj7J0OHKFyfO"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-837",
     "sentAtMs": 1794682501702,
     "roomId": "1794387600000-37",
     "memberKey": "m3",
     "nickname": "Breezy Falcon",
     "text": "8:30 I think",
     "token": "puktA-O17hlfzz37YOvf3g"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-838",
     "sentAtMs": 1794682505593,
     "roomId": "1794387600000-37",
     "memberKey": "m3",
     "nickname": "Breezy Falcon",
     "text": "send it",
     "token": "5JFR_G5Ut5oYAptil4Ndm7"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-839",
     "sentAtMs": 1794682510596,
     "roomId": "1794387600000-37",
     "memberKey": "m8",
     "nickname": "Jaunty Lemur",
     "text": "the light thing on the library just turned into fish??",
     "token": "D20Roj7cUfN3EfH930QINi"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-840",
     "sentAtMs": 1794682533386,
     "roomId": "1794387600000-37",
     "memberKey": "m22",
     "nickname": "Plucky Wombat",
     "text": "ok that was the best part",
     "token": "yk2UvjF87ww5Wsv9Lam9G1"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-841",
     "sentAtMs": 1794682555621,
     "roomId": "1794387600000-37",
     "memberKey": "m22",
     "nickname": "Plucky Wombat",
     "text": "that was unreal",
     "token": "ADBTjJaLDzkXM6mKwAvq0V"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-842",
     "sentAtMs": 1794682573965,
     "roomId": "1794387600000-37",
     "memberKey": "m8",
     "nickname": "Jaunty Lemur",
     "text": "yes, from the main road",
     "token": "VtYU25NsYF8Ax7MoOVglzx"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-843",
     "sentAtMs": 1794682590085,
     "roomId": "1794387600000-37",
     "memberKey": "m8",
     "nickname": "Jaunty Lemur",
     "text": "the queue for the dumpling truck is finally short",
     "token": "7sfs2_GZSEITnV3q32l_BD"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-844",
     "sentAtMs": 1794682605649,
     "roomId": "1794387600000-37",
     "memberKey": "m17",
     "nickname": "Sunny Kestrel",
     "text": "can't hear anything over the drums",
     "token": "YstDhc4W3vFrzrR8QKbtBr"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-845",
     "sentAtMs": 1794682616766,
     "roomId": "1794387600000-37",
     "memberKey": "m17",
     "nickname": "Sunny Kestrel",
     "text": "my feet hurt",
     "token": "rVR9wgU4qsjzy1aTCjMWKK"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-846",
     "sentAtMs": 1794682628995,
     "roomId": "1794387600000-37",
     "memberKey": "m17",
     "nickname": "Sunny Kestrel",
     "text": "I'm by the bike racks",
     "token": "-sH-3-kv8U-A2zFonxO_lv"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-847",
     "sentAtMs": 1794682631218,
     "roomId": "1794387600000-37",
     "memberKey": "m17",
     "nickname": "Sunny Kestrel",
     "text": "ahaha yes",
     "token": "aF2p0R0vT0pji6vrO51FpR"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-848",
     "sentAtMs": 1794682646782,
     "roomId": "1794387600000-37",
     "memberKey": "m3",
     "nickname": "Breezy Falcon",
     "text": "on it",
     "token": "4vLD_r4wChhzNAh2U0_1no"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-849",
     "sentAtMs": 1794682654008,
     "roomId": "1794387600000-37",
     "memberKey": "m3",
     "nickname": "Breezy Falcon",
     "text": "they're doing the encore",
     "token": "Ydc5xUvvzeJJ0jcR_zkgsb"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-850",
     "sentAtMs": 1794682676243,
     "roomId": "1794387600000-37",
     "memberKey": "m17",
     "nickname": "Sunny Kestrel",
     "text": "x2",
     "token": "VityeyoWrwKm9JJcGszTJx"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-851",
     "sentAtMs": 1794682687916,
     "roomId": "1794387600000-37",
     "memberKey": "m8",
     "nickname": "Jaunty Lemur",
     "text": "anyone want to split chips",
     "token": "HlibYBP36dgBta_1RuZ0Bq"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-852",
     "sentAtMs": 1794682706815,
     "roomId": "1794387600000-37",
     "memberKey": "m11",
     "nickname": "Mellow Capybara",
     "text": "found a bench on the left side",
     "token": "Ubcn8ONOIbF9ZxayiaxAsy"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-853",
     "sentAtMs": 1794682717932,
     "roomId": "1794387600000-37",
     "memberKey": "m8",
     "nickname": "Jaunty Lemur",
     "text": "is the last bus still 22:40",
     "token": "dbYUWF7PCpCaLM3q0nCllR"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-854",
     "sentAtMs": 1794682740167,
     "roomId": "1794387600000-37",
     "memberKey": "m3",
     "nickname": "Breezy Falcon",
     "text": "ok",
     "token": "RNqLuMqVhcmmjth6A9N4os"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-855",
     "sentAtMs": 1794682760734,
     "roomId": "1794387600000-37",
     "memberKey": "m3",
     "nickname": "Breezy Falcon",
     "text": "yes, from the main road",
     "token": "dYCTA9OVp0a_MnCQQ6gpgL"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-856",
     "sentAtMs": 1794682782413,
     "roomId": "1794387600000-37",
     "memberKey": "m3",
     "nickname": "Breezy Falcon",
     "text": "x2",
     "token": "sHeYjw8oRNrGr8SoIfhHsz"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-857",
     "sentAtMs": 1794682799089,
     "roomId": "1794387600000-37",
     "memberKey": "m11",
     "nickname": "Mellow Capybara",
     "text": "look up, the tower",
     "token": "hbGb6iN7T7oAVHq5rJthp-"
    }
   },
   {
    "kind": "delivered",
    "isOwn": true,
    "message": {
     "id": "1794387600000-858",
     "sentAtMs": 1794682815765,
     "roomId": "1794387600000-37",
     "memberKey": "m14",
     "nickname": "Curious Otter",
     "text": "lol",
     "token": "OAiXsezyNS5uVYZtUUALcK"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-859",
     "sentAtMs": 1794682832997,
     "roomId": "1794387600000-37",
     "memberKey": "m22",
     "nickname": "Plucky Wombat",
     "text": "lol",
     "token": "sxWIo0s92nu82BvmJWk7sI"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-860",
     "sentAtMs": 1794682855787,
     "roomId": "1794387600000-37",
     "memberKey": "m22",
     "nickname": "Plucky Wombat",
     "text": "8:30 I think",
     "token": "BdQkceWlaPJBZyuhFZBArK"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-861",
     "sentAtMs": 1794682866904,
     "roomId": "1794387600000-37",
     "memberKey": "m3",
     "nickname": "Breezy Falcon",
     "text": "it's getting cold",
     "token": "PWOu9hp_lK4LK2tC1EcWwK"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-862",
     "sentAtMs": 1794682879133,
     "roomId": "1794387600000-37",
     "memberKey": "m3",
     "nickname": "Breezy Falcon",
     "text": "dumplings please",
     "token": "JWPe6Nufqr7t9lEgaiid6H"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-863",
     "sentAtMs": 1794682889694,
     "roomId": "1794387600000-37",
     "memberKey": "m11",
     "nickname": "Mellow Capybara",
     "text": "battery at 9%",
     "token": "4keN0CLW2kMi37GlqFICHO"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-864",
     "sentAtMs": 1794682893585,
     "roomId": "1794387600000-37",
     "memberKey": "m11",
     "nickname": "Mellow Capybara",
     "text": "whoa",
     "token": "RjFMwTvXeG0K8a7VngsiNh"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-865",
     "sentAtMs": 1794682909149,
     "roomId": "1794387600000-37",
     "memberKey": "m8",
     "nickname": "Jaunty Lemur",
     "text": "who's still by the fountain",
     "token": "ynUmnL6vJd0y4XhypPrVAb"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-866",
     "sentAtMs": 1794682929160,
     "roomId": "1794387600000-37",
     "memberKey": "m11",
     "nickname": "Mellow Capybara",
     "text": "the queue for the dumpling truck is finally short",
     "token": "vtady3G4ARiujyA8a1eNGV"
    }
   },
   {
    "kind": "delivered",
    "isOwn": true,
    "message": {
     "id": "1794387600000-867",
     "sentAtMs": 1794682931383,
     "roomId": "1794387600000-37",
     "memberKey": "m14",
     "nickname": "Curious Otter",
     "text": "can't believe it's nearly 8",
     "token": "2ytIyyqc5VO3cuSPNFBbZn"
    }
   },
   {
    "kind": "delivered",
    "isOwn": true,
    "message": {
     "id": "1794387600000-868",
     "sentAtMs": 1794682946947,
     "roomId": "1794387600000-37",
     "memberKey": "m14",
     "nickname": "Curious Otter",
     "text": "ok",
     "token": "qUai69K8xVz-sIy8kJhk2f"
    }
   },
   {
    "kind": "delivered",
    "isOwn": true,
    "message": {
     "id": "1794387600000-869",
     "sentAtMs": 1794682961399,
     "roomId": "1794387600000-37",
     "memberKey": "m14",
     "nickname": "Curious Otter",
     "text": "worth staying",
     "token": "4omE2JSVbZUNYUOW7ZN34i"
    }
   },
   {
    "kind": "delivered",
    "isOwn": true,
    "message": {
     "id": "1794387600000-870",
     "sentAtMs": 1794682971405,
     "roomId": "1794387600000-37",
     "memberKey": "m14",
     "nickname": "Curious Otter",
     "text": "lol",
     "token": "wPwXDdvRS3Vtnq_yJKQ6iO"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-871",
     "sentAtMs": 1794682978631,
     "roomId": "1794387600000-37",
     "memberKey": "m22",
     "nickname": "Plucky Wombat",
     "text": "is the last bus still 22:40",
     "token": "9ht5586Zq3O6WyCTHv8tbc"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-872",
     "sentAtMs": 1794682998086,
     "roomId": "1794387600000-37",
     "memberKey": "m22",
     "nickname": "Plucky Wombat",
     "text": "omw back",
     "token": "fpVSSl-cBYSir_h2u5D4pA"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-873",
     "sentAtMs": 1794683012538,
     "roomId": "1794387600000-37",
     "memberKey": "m8",
     "nickname": "Jaunty Lemur",
     "text": "omw back",
     "token": "WJhTOIXczGITkLogM4mxuj"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-874",
     "sentAtMs": 1794683027546,
     "roomId": "1794387600000-37",
     "memberKey": "m22",
     "nickname": "Plucky Wombat",
     "text": "ok",
     "token": "t-EN7N8_bEK6l36a_cZi9J"
    }
   },
   {
    "kind": "delivered",
    "isOwn": true,
    "message": {
     "id": "1794387600000-875",
     "sentAtMs": 1794683042554,
     "roomId": "1794387600000-37",
     "memberKey": "m14",
     "nickname": "Curious Otter",
     "text": "can't hear anything over the drums",
     "token": "UiEZyMLdpAZTeL49VARii_"
    }
   },
   {
    "kind": "delivered",
    "isOwn": true,
    "message": {
     "id": "1794387600000-876",
     "sentAtMs": 1794683059786,
     "roomId": "1794387600000-37",
     "memberKey": "m14",
     "nickname": "Curious Otter",
     "text": "8 or 8:30?",
     "token": "SFkTeUWpRzi_VwmXylv4VO"
    }
   },
   {
    "kind": "delivered",
    "isOwn": true,
    "message": {
     "id": "1794387600000-877",
     "sentAtMs": 1794683071459,
     "roomId": "1794387600000-37",
     "memberKey": "m14",
     "nickname": "Curious Otter",
     "text": "can't hear anything over the drums",
     "token": "bm1BNTt7oa-hA9jRXqvb1-"
    }
   },
   {
    "kind": "delivered",
    "isOwn": true,
    "message": {
     "id": "1794387600000-878",
     "sentAtMs": 1794683074238,
     "roomId": "1794387600000-37",
     "memberKey": "m14",
     "nickname": "Curious Otter",
     "text": "the light thing on the library just turned into fish??",
     "token": "EzIaA-0VDJ40UTy-AYpKth"
    }
   },
   {
    "kind": "delivered",
    "isOwn": true,
    "message": {
     "id": "1794387600000-879",
     "sentAtMs": 1794683094805,
     "roomId": "1794387600000-37",
     "memberKey": "m14",
     "nickname": "Curious Otter",
     "text": "they're doing the encore",
     "token": "QrcdwtrAuQYrrfMAHhBSiA"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-880",
     "sentAtMs": 1794683112593,
     "roomId": "1794387600000-37",
     "memberKey": "m17",
     "nickname": "Sunny Kestrel",
     "text": "my feet hurt",
     "token": "1S5LG1w9sBDBjEdzm6vDhR"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-881",
     "sentAtMs": 1794683126490,
     "roomId": "1794387600000-37",
     "memberKey": "m11",
     "nickname": "Mellow Capybara",
     "text": "this was the best one",
     "token": "UCob0VouebppCD-qsmlnYo"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-882",
     "sentAtMs": 1794683130937,
     "roomId": "1794387600000-37",
     "memberKey": "m3",
     "nickname": "Breezy Falcon",
     "text": "I'm leaving at 9",
     "token": "u8mFjlJIHbr2wNMI-rJiPB"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-883",
     "sentAtMs": 1794683138719,
     "roomId": "1794387600000-37",
     "memberKey": "m11",
     "nickname": "Mellow Capybara",
     "text": "x2",
     "token": "ZRY7oC_l1atlutAXsNN4VF"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-884",
     "sentAtMs": 1794683146501,
     "roomId": "1794387600000-37",
     "memberKey": "m8",
     "nickname": "Jaunty Lemur",
     "text": "lol",
     "token": "bdx6kieO8xLjJ05y_nif9H"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-885",
     "sentAtMs": 1794683159286,
     "roomId": "1794387600000-37",
     "memberKey": "m8",
     "nickname": "Jaunty Lemur",
     "text": "does anyone have a charger",
     "token": "o1VarB0ojmDWUKv1gXLdE1"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-886",
     "sentAtMs": 1794683174850,
     "roomId": "1794387600000-37",
     "memberKey": "m8",
     "nickname": "Jaunty Lemur",
     "text": "send it",
     "token": "sheXFk1yebT1mLouYwRBRt"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-887",
     "sentAtMs": 1794683183744,
     "roomId": "1794387600000-37",
     "memberKey": "m8",
     "nickname": "Jaunty Lemur",
     "text": "omw back",
     "token": "aNrD6tv7iEMSj0WfSfRLzt"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-888",
     "sentAtMs": 1794683185967,
     "roomId": "1794387600000-37",
     "memberKey": "m8",
     "nickname": "Jaunty Lemur",
     "text": "same",
     "token": "UjXekT0C5NiYc-NfG271nc"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-889",
     "sentAtMs": 1794683190970,
     "roomId": "1794387600000-37",
     "memberKey": "m22",
     "nickname": "Plucky Wombat",
     "text": "battery at 9%",
     "token": "iSBQTTqRyQrgJ7E6ZlBRCo"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-890",
     "sentAtMs": 1794683198752,
     "roomId": "1794387600000-37",
     "memberKey": "m22",
     "nickname": "Plucky Wombat",
     "text": "found a bench on the left side",
     "token": "XxIxF7Y7ZTQ2bVpTcSV7T1"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-891",
     "sentAtMs": 1794683218763,
     "roomId": "1794387600000-37",
     "memberKey": "m22",
     "nickname": "Plucky Wombat",
     "text": "my feet hurt",
     "token": "uXwHNv-66x4I20qTY8p3tR"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-892",
     "sentAtMs": 1794683239886,
     "roomId": "1794387600000-37",
     "memberKey": "m22",
     "nickname": "Plucky Wombat",
     "text": "that's so good",
     "token": "ZWmsVYQ777PVWUmPdBAb9N"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-893",
     "sentAtMs": 1794683256562,
     "roomId": "1794387600000-37",
     "memberKey": "m22",
     "nickname": "Plucky Wombat",
     "text": "battery at 9%",
     "token": "2Wajr80MxHoWjG3UzIQoLj"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-894",
     "sentAtMs": 1794683276573,
     "roomId": "1794387600000-37",
     "memberKey": "m17",
     "nickname": "Sunny Kestrel",
     "text": "lost my friends, anyone seen a red scarf",
     "token": "hyLVk_PD3cDr3LL_7b47ya"
    }
   },
   {
    "kind": "delivered",
    "isOwn": true,
    "message": {
     "id": "1794387600000-895",
     "sentAtMs": 1794683283799,
     "roomId": "1794387600000-37",
     "memberKey": "m14",
     "nickname": "Curious Otter",
     "text": "8 or 8:30?",
     "token": "E3Q2t4qr-LlJPsCB8mNpma"
    }
   },
   {
    "kind": "delivered",
    "isOwn": true,
    "message": {
     "id": "1794387600000-896",
     "sentAtMs": 1794683294360,
     "roomId": "1794387600000-37",
     "memberKey": "m14",
     "nickname": "Curious Otter",
     "text": "this was the best one",
     "token": "eGN5QsBZdsyRuXjdEKGv6b"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-897",
     "sentAtMs": 1794683303254,
     "roomId": "1794387600000-37",
     "memberKey": "m8",
     "nickname": "Jaunty Lemur",
     "text": "dumplings please",
     "token": "p_ScSSit-cx2rLPS4wmBB2"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-898",
     "sentAtMs": 1794683305477,
     "roomId": "1794387600000-37",
     "memberKey": "m8",
     "nickname": "Jaunty Lemur",
     "text": "can't believe it's nearly 8",
     "token": "u9DsNoSyzr_R4ua-O1W71a"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-899",
     "sentAtMs": 1794683310480,
     "roomId": "1794387600000-37",
     "memberKey": "m17",
     "nickname": "Sunny Kestrel",
     "text": "that's so good",
     "token": "91WaEbovf486ICw3VlgK5m"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-900",
     "sentAtMs": 1794683318262,
     "roomId": "1794387600000-37",
     "memberKey": "m17",
     "nickname": "Sunny Kestrel",
     "text": "dumplings please",
     "token": "pLPrT7AY04j7axeyw1uJcy"
    }
   },
   {
    "kind": "delivered",
    "isOwn": true,
    "message": {
     "id": "1794387600000-901",
     "sentAtMs": 1794683336050,
     "roomId": "1794387600000-37",
     "memberKey": "m14",
     "nickname": "Curious Otter",
     "text": "dumplings please",
     "token": "A516_lU_mfDr-RNKCYGz_l"
    }
   },
   {
    "kind": "delivered",
    "isOwn": true,
    "message": {
     "id": "1794387600000-902",
     "sentAtMs": 1794683358840,
     "roomId": "1794387600000-37",
     "memberKey": "m14",
     "nickname": "Curious Otter",
     "text": "honestly the best bit was when the projection turned the whole library into an aquarium and the drumline started at exactly the same moment, I don't think that was an accident",
     "token": "gPb0wgrEwfOwcQPlIMI9QK"
    }
   },
   {
    "kind": "delivered",
    "isOwn": true,
    "message": {
     "id": "1794387600000-903",
     "sentAtMs": 1794683378295,
     "roomId": "1794387600000-37",
     "memberKey": "m14",
     "nickname": "Curious Otter",
     "text": "look up, the tower",
     "token": "kfFsqqkZSoo8sD4am-umE-"
    }
   },
   {
    "kind": "delivered",
    "isOwn": true,
    "message": {
     "id": "1794387600000-904",
     "sentAtMs": 1794683387189,
     "roomId": "1794387600000-37",
     "memberKey": "m14",
     "nickname": "Curious Otter",
     "text": "anyone near the gate",
     "token": "MTawFL4UKJ1I4wTF-JQy60"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-905",
     "sentAtMs": 1794683399418,
     "roomId": "1794387600000-37",
     "memberKey": "m11",
     "nickname": "Mellow Capybara",
     "text": "send it",
     "token": "NWXMIGcA6memC4v0oadzaM"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-906",
     "sentAtMs": 1794683402753,
     "roomId": "1794387600000-37",
     "memberKey": "m8",
     "nickname": "Jaunty Lemur",
     "text": "is the last bus still 22:40",
     "token": "3IvQ3MgmeaehZCEYWWL-pi"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-907",
     "sentAtMs": 1794683423320,
     "roomId": "1794387600000-37",
     "memberKey": "m17",
     "nickname": "Sunny Kestrel",
     "text": "ahaha yes",
     "token": "4JY74VvE2Q8JVp5OWQgbqx"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-908",
     "sentAtMs": 1794683427211,
     "roomId": "1794387600000-37",
     "memberKey": "m17",
     "nickname": "Sunny Kestrel",
     "text": "it ran out last year by 7",
     "token": "h3NLsM00OnLCN4aiJaLw-x"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-909",
     "sentAtMs": 1794683432214,
     "roomId": "1794387600000-37",
     "memberKey": "m8",
     "nickname": "Jaunty Lemur",
     "text": "the light thing on the library just turned into fish??",
     "token": "t3_rMem-wX_yQLIquC5BF_"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-910",
     "sentAtMs": 1794683453893,
     "roomId": "1794387600000-37",
     "memberKey": "m3",
     "nickname": "Breezy Falcon",
     "text": "my feet hurt",
     "token": "LtbC_2ZaIQFs9bNSnrDG7Z"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-911",
     "sentAtMs": 1794683465010,
     "roomId": "1794387600000-37",
     "memberKey": "m22",
     "nickname": "Plucky Wombat",
     "text": "if anyone gets lost, meet by the bike racks behind the hot chocolate stand, not the fountain, everyone says the fountain and then nobody can find anyone",
     "token": "ZFa_Xpm20yknlZ46say1ft"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-912",
     "sentAtMs": 1794683487800,
     "roomId": "1794387600000-37",
     "memberKey": "m8",
     "nickname": "Jaunty Lemur",
     "text": "thanks!!",
     "token": "s4I6oVB4JAmbu8le-5x6AU"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-913",
     "sentAtMs": 1794683499473,
     "roomId": "1794387600000-37",
     "memberKey": "m8",
     "nickname": "Jaunty Lemur",
     "text": "thanks!!",
     "token": "EMtH94dRcIVPqYY3W1sUfr"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-914",
     "sentAtMs": 1794683501696,
     "roomId": "1794387600000-37",
     "memberKey": "m8",
     "nickname": "Jaunty Lemur",
     "text": "I'm leaving at 9",
     "token": "tkhIHjt3F2aYoSKhSFkhB0"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-915",
     "sentAtMs": 1794684221696,
     "roomId": "1794387600000-37",
     "memberKey": "m8",
     "nickname": "Jaunty Lemur",
     "text": "the light thing on the library just turned into fish??",
     "token": "71VvnAA7ipTQNNdEcBwuUf"
    }
   },
   {
    "kind": "delivered",
    "isOwn": true,
    "message": {
     "id": "1794387600000-916",
     "sentAtMs": 1794684230590,
     "roomId": "1794387600000-37",
     "memberKey": "m14",
     "nickname": "Curious Otter",
     "text": "yes, from the main road",
     "token": "bB3kwazWXb92EwJSSGCAGD"
    }
   },
   {
    "kind": "delivered",
    "isOwn": true,
    "message": {
     "id": "1794387600000-917",
     "sentAtMs": 1794684240040,
     "roomId": "1794387600000-37",
     "memberKey": "m14",
     "nickname": "Curious Otter",
     "text": "ok",
     "token": "Zmx86E2m5InOTUFTyEmEO7"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-918",
     "sentAtMs": 1794684258384,
     "roomId": "1794387600000-37",
     "memberKey": "m8",
     "nickname": "Jaunty Lemur",
     "text": "yes, from the main road",
     "token": "arKkAoz7ZbMzCGVn307N8T"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-919",
     "sentAtMs": 1794684261719,
     "roomId": "1794387600000-37",
     "memberKey": "m11",
     "nickname": "Mellow Capybara",
     "text": "on it",
     "token": "VsZj9piIt1x0LudZy1zU6n"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-920",
     "sentAtMs": 1794684268945,
     "roomId": "1794387600000-37",
     "memberKey": "m11",
     "nickname": "Mellow Capybara",
     "text": "thanks!!",
     "token": "rl2JPCE_erxkAFWbSERLq9"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-921",
     "sentAtMs": 1794684280618,
     "roomId": "1794387600000-37",
     "memberKey": "m11",
     "nickname": "Mellow Capybara",
     "text": "that's so good",
     "token": "g-SsH8o8oLRqEzGCOv24rJ"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-922",
     "sentAtMs": 1794684302853,
     "roomId": "1794387600000-37",
     "memberKey": "m11",
     "nickname": "Mellow Capybara",
     "text": "hot chocolate stand is open again",
     "token": "xv2CU3YVuWk6dKwGjLUTpw"
    }
   },
   {
    "kind": "delivered",
    "isOwn": true,
    "message": {
     "id": "1794387600000-923",
     "sentAtMs": 1794684320085,
     "roomId": "1794387600000-37",
     "memberKey": "m14",
     "nickname": "Curious Otter",
     "text": "hot chocolate stand is open again",
     "token": "759xKB4GUgcmINnP2CtaP9"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-924",
     "sentAtMs": 1794684341764,
     "roomId": "1794387600000-37",
     "memberKey": "m3",
     "nickname": "Breezy Falcon",
     "text": "it ran out last year by 7",
     "token": "ePAWKxTF0VXoCwDzdO7Acf"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-925",
     "sentAtMs": 1794684350658,
     "roomId": "1794387600000-37",
     "memberKey": "m22",
     "nickname": "Plucky Wombat",
     "text": "the light thing on the library just turned into fish??",
     "token": "TgKvdWe_Hh71sof974ggW0"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-926",
     "sentAtMs": 1794684352326,
     "roomId": "1794387600000-37",
     "memberKey": "m17",
     "nickname": "Sunny Kestrel",
     "text": "worth staying",
     "token": "sdhaBop3XN4Aa4XDd-HYex"
    }
   },
   {
    "kind": "delivered",
    "isOwn": true,
    "message": {
     "id": "1794387600000-927",
     "sentAtMs": 1794684355661,
     "roomId": "1794387600000-37",
     "memberKey": "m14",
     "nickname": "Curious Otter",
     "text": "same",
     "token": "sHGU_vTXYp-cbjdbUZA8kM"
    }
   },
   {
    "kind": "delivered",
    "isOwn": true,
    "message": {
     "id": "1794387600000-928",
     "sentAtMs": 1794684357884,
     "roomId": "1794387600000-37",
     "memberKey": "m14",
     "nickname": "Curious Otter",
     "text": "dumplings please",
     "token": "epVRTJ-pt679mMD_sAayLw"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-929",
     "sentAtMs": 1794684367334,
     "roomId": "1794387600000-37",
     "memberKey": "m8",
     "nickname": "Jaunty Lemur",
     "text": "the queue for the dumpling truck is finally short",
     "token": "LtlfnED2r0fqK6dDXRdlaL"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-930",
     "sentAtMs": 1794684380675,
     "roomId": "1794387600000-37",
     "memberKey": "m8",
     "nickname": "Jaunty Lemur",
     "text": "has anyone seen the projection on the clock tower",
     "token": "7KtiKedM_mqwyKAobb8is4"
    }
   },
   {
    "kind": "delivered",
    "isOwn": true,
    "message": {
     "id": "1794387600000-931",
     "sentAtMs": 1794684401798,
     "roomId": "1794387600000-37",
     "memberKey": "m14",
     "nickname": "Curious Otter",
     "text": "look up, the tower",
     "token": "yevf1jFpc0F9xI3lnEP2K-"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-932",
     "sentAtMs": 1794684420142,
     "roomId": "1794387600000-37",
     "memberKey": "m3",
     "nickname": "Breezy Falcon",
     "text": "brb",
     "token": "bW5dhPD1TBiILCafHDMgWR"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-933",
     "sentAtMs": 1794684426812,
     "roomId": "1794387600000-37",
     "memberKey": "m3",
     "nickname": "Breezy Falcon",
     "text": "ahaha yes",
     "token": "YZyaEyDk9BL52n1SX6ylAL"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-934",
     "sentAtMs": 1794684442932,
     "roomId": "1794387600000-37",
     "memberKey": "m11",
     "nickname": "Mellow Capybara",
     "text": "anyone want to split chips",
     "token": "SVq0_fO2hBjOn--IlamFMs"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-935",
     "sentAtMs": 1794684462387,
     "roomId": "1794387600000-37",
     "memberKey": "m11",
     "nickname": "Mellow Capybara",
     "text": "on it",
     "token": "TKuemunDAKcvEg-WetbmI0"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-936",
     "sentAtMs": 1794684485177,
     "roomId": "1794387600000-37",
     "memberKey": "m8",
     "nickname": "Jaunty Lemur",
     "text": "yeah she's by the steps",
     "token": "ZQAkMVYU_kaPqX56nkaVzm"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-937",
     "sentAtMs": 1794684502409,
     "roomId": "1794387600000-37",
     "memberKey": "m8",
     "nickname": "Jaunty Lemur",
     "text": "battery at 9%",
     "token": "jW4YEMdtWO2AWsmWhVCCPR"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-938",
     "sentAtMs": 1794684524088,
     "roomId": "1794387600000-37",
     "memberKey": "m17",
     "nickname": "Sunny Kestrel",
     "text": "look up, the tower",
     "token": "dPeQLjcqLFP3HJdkhMF0IS"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-939",
     "sentAtMs": 1794684536317,
     "roomId": "1794387600000-37",
     "memberKey": "m17",
     "nickname": "Sunny Kestrel",
     "text": "this was the best one",
     "token": "XV-Vi0NmZUXPFq8IdiqoHB"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-940",
     "sentAtMs": 1794684542432,
     "roomId": "1794387600000-37",
     "memberKey": "m17",
     "nickname": "Sunny Kestrel",
     "text": "whoa",
     "token": "TylqQNK7OenpekwlrjCSmJ"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-941",
     "sentAtMs": 1794684545767,
     "roomId": "1794387600000-37",
     "memberKey": "m3",
     "nickname": "Breezy Falcon",
     "text": "whoa",
     "token": "_FUkNQpJ-z5-2hOYIcyGgI"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-942",
     "sentAtMs": 1794684549102,
     "roomId": "1794387600000-37",
     "memberKey": "m17",
     "nickname": "Sunny Kestrel",
     "text": "found a bench on the left side",
     "token": "NK1els7VhOPGMDHL9q8mCT"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-943",
     "sentAtMs": 1794684561887,
     "roomId": "1794387600000-37",
     "memberKey": "m17",
     "nickname": "Sunny Kestrel",
     "text": "who took the photo of the drummer",
     "token": "8CyCduWbyrwutQFwptQqyt"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-944",
     "sentAtMs": 1794684572448,
     "roomId": "1794387600000-37",
     "memberKey": "m11",
     "nickname": "Mellow Capybara",
     "text": "battery at 9%",
     "token": "Akc2ZnF2AmHcJx9aMaDcal"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-945",
     "sentAtMs": 1794684583565,
     "roomId": "1794387600000-37",
     "memberKey": "m17",
     "nickname": "Sunny Kestrel",
     "text": "has anyone seen the projection on the clock tower",
     "token": "xVvt5syqSop9NXpscVuW9P"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-946",
     "sentAtMs": 1794684601353,
     "roomId": "1794387600000-37",
     "memberKey": "m17",
     "nickname": "Sunny Kestrel",
     "text": "x2",
     "token": "fGyQVWpvU0bJUb50cKsGxe"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-947",
     "sentAtMs": 1794684614694,
     "roomId": "1794387600000-37",
     "memberKey": "m17",
     "nickname": "Sunny Kestrel",
     "text": "ahaha yes",
     "token": "VimRx8Ke1EB4OaSBKmQ6Xr"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-948",
     "sentAtMs": 1794684632482,
     "roomId": "1794387600000-37",
     "memberKey": "m17",
     "nickname": "Sunny Kestrel",
     "text": "thanks!!",
     "token": "TpXxfLV39MDh1hBopd_abZ"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-949",
     "sentAtMs": 1794684655272,
     "roomId": "1794387600000-37",
     "memberKey": "m8",
     "nickname": "Jaunty Lemur",
     "text": "found a bench on the left side",
     "token": "HsDlMdXlMCf4fyHQZN3Mba"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-950",
     "sentAtMs": 1794684657495,
     "roomId": "1794387600000-37",
     "memberKey": "m8",
     "nickname": "Jaunty Lemur",
     "text": "found a bench on the left side",
     "token": "9FQhEozyizX2BmyytpCH_e"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-951",
     "sentAtMs": 1794684665833,
     "roomId": "1794387600000-37",
     "memberKey": "m8",
     "nickname": "Jaunty Lemur",
     "text": "lol",
     "token": "3dR9jVM0tZfAJFOhHRuXHn"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-952",
     "sentAtMs": 1794684668056,
     "roomId": "1794387600000-37",
     "memberKey": "m8",
     "nickname": "Jaunty Lemur",
     "text": "anyone near the gate",
     "token": "2MLJ6FHOZPUEejMIUebaei"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-953",
     "sentAtMs": 1794684681953,
     "roomId": "1794387600000-37",
     "memberKey": "m11",
     "nickname": "Mellow Capybara",
     "text": "the light thing on the library just turned into fish??",
     "token": "20uR678jhUl07kqCHp3UFl"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-954",
     "sentAtMs": 1794684689179,
     "roomId": "1794387600000-37",
     "memberKey": "m8",
     "nickname": "Jaunty Lemur",
     "text": "look up, the tower",
     "token": "LgXcthn-02QVCLZ7c6W4Dg"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-955",
     "sentAtMs": 1794684705855,
     "roomId": "1794387600000-37",
     "memberKey": "m17",
     "nickname": "Sunny Kestrel",
     "text": "x2",
     "token": "zUdj58p5025XvllT3KjmoQ"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-956",
     "sentAtMs": 1794684723643,
     "roomId": "1794387600000-37",
     "memberKey": "m22",
     "nickname": "Plucky Wombat",
     "text": "yes, from the main road",
     "token": "oxtFGpRaswfFGqL7kUkcmG"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-957",
     "sentAtMs": 1794684734760,
     "roomId": "1794387600000-37",
     "memberKey": "m22",
     "nickname": "Plucky Wombat",
     "text": "ahaha yes",
     "token": "8HRGkNpaoyiiXyiCIZPVqC"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-958",
     "sentAtMs": 1794684739207,
     "roomId": "1794387600000-37",
     "memberKey": "m22",
     "nickname": "Plucky Wombat",
     "text": "lol",
     "token": "PZVI55cr80O-2buXXmEjCQ"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-959",
     "sentAtMs": 1794684750880,
     "roomId": "1794387600000-37",
     "memberKey": "m22",
     "nickname": "Plucky Wombat",
     "text": "ahaha yes",
     "token": "PYPvvoSp8h_miMnQOf_pDm"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-960",
     "sentAtMs": 1794684773115,
     "roomId": "1794387600000-37",
     "memberKey": "m8",
     "nickname": "Jaunty Lemur",
     "text": "hot chocolate stand is open again",
     "token": "4MYKDMyQFxhhwJP_8kM4Pk"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-961",
     "sentAtMs": 1794684793126,
     "roomId": "1794387600000-37",
     "memberKey": "m17",
     "nickname": "Sunny Kestrel",
     "text": "anyone near the gate",
     "token": "rxACaE7Dm7JcwiYiMXloCG"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-962",
     "sentAtMs": 1794684816472,
     "roomId": "1794387600000-37",
     "memberKey": "m11",
     "nickname": "Mellow Capybara",
     "text": "can't believe it's nearly 8",
     "token": "8PG52THbpVZmYEuIT_6X_Q"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-963",
     "sentAtMs": 1794684825366,
     "roomId": "1794387600000-37",
     "memberKey": "m22",
     "nickname": "Plucky Wombat",
     "text": "it's getting cold",
     "token": "yzTu8z5aIx0I3gQbZXuBWC"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-964",
     "sentAtMs": 1794684840374,
     "roomId": "1794387600000-37",
     "memberKey": "m11",
     "nickname": "Mellow Capybara",
     "text": "they're doing the encore",
     "token": "j52ZTxsOx-04t1TZPFS7Kr"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-965",
     "sentAtMs": 1794684850935,
     "roomId": "1794387600000-37",
     "memberKey": "m8",
     "nickname": "Jaunty Lemur",
     "text": "ok that was the best part",
     "token": "ERHizy0Hv11gpNJEY4XmRD"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-966",
     "sentAtMs": 1794684864832,
     "roomId": "1794387600000-37",
     "memberKey": "m8",
     "nickname": "Jaunty Lemur",
     "text": "does anyone have a charger",
     "token": "31ntvZMRg0KhwzRtI-9dYj"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-967",
     "sentAtMs": 1794684878729,
     "roomId": "1794387600000-37",
     "memberKey": "m3",
     "nickname": "Breezy Falcon",
     "text": "is the last bus still 22:40",
     "token": "iJFWpHvkRMLdLxeD_62gQd"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-968",
     "sentAtMs": 1794684893737,
     "roomId": "1794387600000-37",
     "memberKey": "m11",
     "nickname": "Mellow Capybara",
     "text": "omw back",
     "token": "o6oYiVeDJ0c6m8UHfOam6x"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-969",
     "sentAtMs": 1794684898740,
     "roomId": "1794387600000-37",
     "memberKey": "m3",
     "nickname": "Breezy Falcon",
     "text": "if anyone gets lost, meet by the bike racks behind the hot chocolate stand, not the fountain, everyone says the fountain and then nobody can find anyone",
     "token": "zsgiZmIDwAdkTpMP3WHpvF"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-970",
     "sentAtMs": 1794684912081,
     "roomId": "1794387600000-37",
     "memberKey": "m3",
     "nickname": "Breezy Falcon",
     "text": "lol",
     "token": "uWGt0OUNInqtuJ8LUiKnP4"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-971",
     "sentAtMs": 1794684929869,
     "roomId": "1794387600000-37",
     "memberKey": "m17",
     "nickname": "Sunny Kestrel",
     "text": "can't hear anything over the drums",
     "token": "a1dX5oJ0yE4F4E4H560YRN"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-972",
     "sentAtMs": 1794684946545,
     "roomId": "1794387600000-37",
     "memberKey": "m22",
     "nickname": "Plucky Wombat",
     "text": "yes, from the main road",
     "token": "ax5AFKm8v54L1v4Kp4sKVL"
    }
   },
   {
    "kind": "delivered",
    "isOwn": true,
    "message": {
     "id": "1794387600000-973",
     "sentAtMs": 1794684964889,
     "roomId": "1794387600000-37",
     "memberKey": "m14",
     "nickname": "Curious Otter",
     "text": "hot chocolate stand is open again",
     "token": "2Wiem_sO3HMxLLysxwRdTp"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-974",
     "sentAtMs": 1794684966557,
     "roomId": "1794387600000-37",
     "memberKey": "m3",
     "nickname": "Breezy Falcon",
     "text": "x2",
     "token": "ZjXjchMk_VWb9btKMGqZ2Q"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-975",
     "sentAtMs": 1794684987124,
     "roomId": "1794387600000-37",
     "memberKey": "m3",
     "nickname": "Breezy Falcon",
     "text": "dumplings please",
     "token": "GOdskBx7ZIRHL_kK8_faDm"
    }
   },
   {
    "kind": "delivered",
    "isOwn": true,
    "message": {
     "id": "1794387600000-976",
     "sentAtMs": 1794684994906,
     "roomId": "1794387600000-37",
     "memberKey": "m14",
     "nickname": "Curious Otter",
     "text": "they just announced one more show at 8",
     "token": "qmP_XmqIDd6IwFuPpavfiT"
    }
   },
   {
    "kind": "delivered",
    "isOwn": true,
    "message": {
     "id": "1794387600000-977",
     "sentAtMs": 1794685016585,
     "roomId": "1794387600000-37",
     "memberKey": "m14",
     "nickname": "Curious Otter",
     "text": "can't believe it's nearly 8",
     "token": "lqCufEGBSDRV1StjZWmTHr"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-978",
     "sentAtMs": 1794685035484,
     "roomId": "1794387600000-37",
     "memberKey": "m11",
     "nickname": "Mellow Capybara",
     "text": "it's getting cold",
     "token": "9FPywmVHJHcXQOHjzn2y4p"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-979",
     "sentAtMs": 1794685038819,
     "roomId": "1794387600000-37",
     "memberKey": "m17",
     "nickname": "Sunny Kestrel",
     "text": "x2",
     "token": "32pDSQxGKI8QD6bAWTtvDA"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-980",
     "sentAtMs": 1794685042154,
     "roomId": "1794387600000-37",
     "memberKey": "m17",
     "nickname": "Sunny Kestrel",
     "text": "has anyone seen the projection on the clock tower",
     "token": "M70JOmxUjlCozWDpQAxP-a"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-981",
     "sentAtMs": 1794685064389,
     "roomId": "1794387600000-37",
     "memberKey": "m17",
     "nickname": "Sunny Kestrel",
     "text": "brb",
     "token": "vG-YTzBVA7c17FIKPFn8mp"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-982",
     "sentAtMs": 1794685082177,
     "roomId": "1794387600000-37",
     "memberKey": "m11",
     "nickname": "Mellow Capybara",
     "text": "ahaha yes",
     "token": "Nx5pI5FelhIq4CW74GnhVV"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-983",
     "sentAtMs": 1794685084956,
     "roomId": "1794387600000-37",
     "memberKey": "m11",
     "nickname": "Mellow Capybara",
     "text": "can't believe it's nearly 8",
     "token": "g-QuKu96O5ZR4mg4JNzm1g"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-984",
     "sentAtMs": 1794685088847,
     "roomId": "1794387600000-37",
     "memberKey": "m8",
     "nickname": "Jaunty Lemur",
     "text": "ok that was the best part",
     "token": "uyNDIIMrC9FOlJsH-MQGz8"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-985",
     "sentAtMs": 1794685098297,
     "roomId": "1794387600000-37",
     "memberKey": "m22",
     "nickname": "Plucky Wombat",
     "text": "x2",
     "token": "A3n2G7FHKxVyL2_du-51Nq"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-986",
     "sentAtMs": 1794685102188,
     "roomId": "1794387600000-37",
     "memberKey": "m22",
     "nickname": "Plucky Wombat",
     "text": "x2",
     "token": "vlYIFKNMwNB2hKmoHIOkL7"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-987",
     "sentAtMs": 1794685111638,
     "roomId": "1794387600000-37",
     "memberKey": "m3",
     "nickname": "Breezy Falcon",
     "text": "anyone near the gate",
     "token": "M5wjPteJScaWqY5Mn67F7u"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-988",
     "sentAtMs": 1794685115529,
     "roomId": "1794387600000-37",
     "memberKey": "m11",
     "nickname": "Mellow Capybara",
     "text": "dumplings please",
     "token": "LgJs39BumYelqVLe5WY9np"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-989",
     "sentAtMs": 1794685126090,
     "roomId": "1794387600000-37",
     "memberKey": "m22",
     "nickname": "Plucky Wombat",
     "text": "8:30 I think",
     "token": "i2OJm2tRFvNqgpOe2ifUOO"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-990",
     "sentAtMs": 1794685145545,
     "roomId": "1794387600000-37",
     "memberKey": "m22",
     "nickname": "Plucky Wombat",
     "text": "it ran out last year by 7",
     "token": "j7CxfSu79LWw89EHcWrdCN"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-991",
     "sentAtMs": 1794685163333,
     "roomId": "1794387600000-37",
     "memberKey": "m17",
     "nickname": "Sunny Kestrel",
     "text": "battery at 9%",
     "token": "m_tBGX2a53T8iotmFFwoAG"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-992",
     "sentAtMs": 1794685170000,
     "roomId": "1794387600000-37",
     "memberKey": "m17",
     "nickname": "Sunny Kestrel",
     "text": "ahaha yes",
     "token": "rQ5gxzl1meoo778C8Cm8aG"
    }
   }
  ],
  "anotherName": {
   "mayPress": true,
   "asking": false,
   "noMoreHere": false,
   "lastOutcome": null,
   "changesLeft": 3
  },
  "draft": "",
  "isKeyboardOpen": false,
  "namesBeyondTodaysLists": [],
  "notHeldToday": [
   {
    "name": "reachedHowMany",
    "fact": "How many members a message actually reached.",
    "wouldTake": "A protocol change: the server does not say how many connected members it delivered to."
   },
   {
    "name": "dropped",
    "fact": "How many messages were dropped from the front of the conversation (model.messagesDroppedBefore): the app keeps the newest 300 and drops the rest without a word.",
    "wouldTake": "The message log counting what it dropped (apps/mobile/src/lib/messageLog.ts, MAX_LOG_ENTRIES); today nothing counts them."
   },
   {
    "name": "cueNumber",
    "fact": "A cue number given by the server with each name.",
    "wouldTake": "A protocol change: the server giving each member a number with their name, never twice in a room while a free one is left, and keeping the numbers given in each room as it keeps the names."
   },
   {
    "name": "roomAge",
    "fact": "How long the room has existed, in words (model.room.ageText).",
    "wouldTake": "A sentence of the app's own and the phone's clock; the app shows only the time the room began."
   },
   {
    "name": "changesLeft",
    "fact": "How many name changes are left in this room.",
    "wouldTake": "A protocol change: only the server counts them (NICKNAME_CHANGES_PER_ROOM, 3). The mockups give it as model.another.changesLeft."
   },
   {
    "name": "roomName",
    "fact": "A name for the room (model.room.name): a call sign, a word of the radio alphabet and a number from 1 to 99 other than 69 and 88.",
    "wouldTake": "A room has no name today: the server would give one with the room. The scheme is the owner's (2026-11-14); the ten words and the numbers left out are the lead's default."
   }
  ],
  "ui": {
   "step": null,
   "open": null,
   "readingOlder": null,
   "nameJustChanged": false,
   "mergeAfterKey": null
  },
  "merge": null,
  "droppedBefore": 212,
  "previous": null,
  "cues": {
   "m3": 0,
   "m5": 1,
   "m8": 2,
   "m9": 3,
   "m11": 4,
   "m12": 5,
   "m14": 6,
   "m17": 7,
   "m19": 8,
   "m22": 9,
   "m25": 10,
   "m27": 11
  },
  "nearest": null,
  "roomName": "Kilo 7"
 },
 {
  "name": "long-conversation-older",
  "about": "The same long conversation with the reader scrolled back so that the view ends at the 117th kept message, while six new ones arrived below.",
  "nowMs": 1794685200000,
  "connection": "connected",
  "report": {
   "kind": "reported"
  },
  "roomState": {
   "reason": "reply",
   "you": "m14",
   "room": {
    "id": "1794387600000-37",
    "beganAtMs": 1794672130000,
    "members": [
     {
      "memberKey": "m3",
      "nickname": "Breezy Falcon",
      "isLive": true
     },
     {
      "memberKey": "m5",
      "nickname": "Calm Heron",
      "isLive": true
     },
     {
      "memberKey": "m8",
      "nickname": "Jaunty Lemur",
      "isLive": true
     },
     {
      "memberKey": "m9",
      "nickname": "Zippy Gecko",
      "isLive": true
     },
     {
      "memberKey": "m11",
      "nickname": "Mellow Capybara",
      "isLive": true
     },
     {
      "memberKey": "m12",
      "nickname": "Quirky Narwhal",
      "isLive": true
     },
     {
      "memberKey": "m14",
      "nickname": "Curious Otter",
      "isLive": true
     },
     {
      "memberKey": "m17",
      "nickname": "Sunny Kestrel",
      "isLive": true
     },
     {
      "memberKey": "m19",
      "nickname": "Gentle Ibex",
      "isLive": true
     },
     {
      "memberKey": "m22",
      "nickname": "Plucky Wombat",
      "isLive": true
     },
     {
      "memberKey": "m25",
      "nickname": "Steady Puffin",
      "isLive": false
     },
     {
      "memberKey": "m27",
      "nickname": "Whimsical Tapir",
      "isLive": true
     }
    ]
   },
   "arrived": [],
   "left": [],
   "roomsEndedInto": 0,
   "reachM": 150
  },
  "seenNicknames": {
   "m3": "Breezy Falcon",
   "m5": "Calm Heron",
   "m8": "Jaunty Lemur",
   "m9": "Zippy Gecko",
   "m11": "Mellow Capybara",
   "m12": "Quirky Narwhal",
   "m14": "Curious Otter",
   "m17": "Sunny Kestrel",
   "m19": "Gentle Ibex",
   "m22": "Plucky Wombat",
   "m25": "Steady Puffin",
   "m27": "Whimsical Tapir"
  },
  "lines": [
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-693",
     "sentAtMs": 1794676727880,
     "roomId": "1794387600000-37",
     "memberKey": "m11",
     "nickname": "Mellow Capybara",
     "text": "that's so good",
     "token": "5k6S087n4-ZpYibCdKtUIT"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-694",
     "sentAtMs": 1794676748447,
     "roomId": "1794387600000-37",
     "memberKey": "m22",
     "nickname": "Plucky Wombat",
     "text": "send it",
     "token": "ZC9pgrtoxriVWuFWIeF2tF"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-695",
     "sentAtMs": 1794676756785,
     "roomId": "1794387600000-37",
     "memberKey": "m22",
     "nickname": "Plucky Wombat",
     "text": "hot chocolate stand is open again",
     "token": "X5pxveNcTjnYCkv2841Uy6"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-696",
     "sentAtMs": 1794676760676,
     "roomId": "1794387600000-37",
     "memberKey": "m17",
     "nickname": "Sunny Kestrel",
     "text": "ok that was the best part",
     "token": "sHXf8-jua5d9xhATa7LtMf"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-697",
     "sentAtMs": 1794676779575,
     "roomId": "1794387600000-37",
     "memberKey": "m17",
     "nickname": "Sunny Kestrel",
     "text": "lol",
     "token": "Ib-EaZpaPVvQMlTewh55EE"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-698",
     "sentAtMs": 1794676781243,
     "roomId": "1794387600000-37",
     "memberKey": "m22",
     "nickname": "Plucky Wombat",
     "text": "send it",
     "token": "ZUFbegkHoI-Fqqp_jCPFX1"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-699",
     "sentAtMs": 1794676798475,
     "roomId": "1794387600000-37",
     "memberKey": "m22",
     "nickname": "Plucky Wombat",
     "text": "anyone want to split chips",
     "token": "ziHNAwsBm7jRtqKQjoniKi"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-700",
     "sentAtMs": 1794676821821,
     "roomId": "1794387600000-37",
     "memberKey": "m3",
     "nickname": "Breezy Falcon",
     "text": "anyone near the gate",
     "token": "KS2Nh25l562J11QFRux3YY"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-701",
     "sentAtMs": 1794676843500,
     "roomId": "1794387600000-37",
     "memberKey": "m17",
     "nickname": "Sunny Kestrel",
     "text": "yeah she's by the steps",
     "token": "9mWqkmkW2DJ_IPZnbAgVx-"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-702",
     "sentAtMs": 1794676856285,
     "roomId": "1794387600000-37",
     "memberKey": "m8",
     "nickname": "Jaunty Lemur",
     "text": "omw back",
     "token": "74LkH9N67L-zzCsfg5MVUB"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-703",
     "sentAtMs": 1794676872961,
     "roomId": "1794387600000-37",
     "memberKey": "m17",
     "nickname": "Sunny Kestrel",
     "text": "my feet hurt",
     "token": "5kRXhnYZ5HrDJg8QhnlTci"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-704",
     "sentAtMs": 1794676890193,
     "roomId": "1794387600000-37",
     "memberKey": "m17",
     "nickname": "Sunny Kestrel",
     "text": "that's so good",
     "token": "Jhvdqi8TOZRtmcgkCFueAJ"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-705",
     "sentAtMs": 1794676906869,
     "roomId": "1794387600000-37",
     "memberKey": "m11",
     "nickname": "Mellow Capybara",
     "text": "it ran out last year by 7",
     "token": "oTYAvTc880bxdv_nNZjST9"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-706",
     "sentAtMs": 1794676923545,
     "roomId": "1794387600000-37",
     "memberKey": "m3",
     "nickname": "Breezy Falcon",
     "text": "yes, from the main road",
     "token": "RLUYNYC_sd1hKB7PkATzby"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-707",
     "sentAtMs": 1794676940777,
     "roomId": "1794387600000-37",
     "memberKey": "m3",
     "nickname": "Breezy Falcon",
     "text": "on it",
     "token": "BVHN5wmknuYTDq1ykAldW9"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-708",
     "sentAtMs": 1794676951338,
     "roomId": "1794387600000-37",
     "memberKey": "m8",
     "nickname": "Jaunty Lemur",
     "text": "worth staying",
     "token": "3sYHFsjv0bu_IM7f_Xioz8"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-709",
     "sentAtMs": 1794676953561,
     "roomId": "1794387600000-37",
     "memberKey": "m8",
     "nickname": "Jaunty Lemur",
     "text": "ok so the plan: we stay for the 8:30 show, then walk to the main road together for the bus, because last year half of us missed it",
     "token": "EdCwgvkXmn9EAXRpyA6eXH"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-710",
     "sentAtMs": 1794676971349,
     "roomId": "1794387600000-37",
     "memberKey": "m11",
     "nickname": "Mellow Capybara",
     "text": "same",
     "token": "Ro6lmx-cUbxhoEhNG9l-kr"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-711",
     "sentAtMs": 1794676989137,
     "roomId": "1794387600000-37",
     "memberKey": "m8",
     "nickname": "Jaunty Lemur",
     "text": "it ran out last year by 7",
     "token": "uTcapKpsrig7XE1ZO-9GeA"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-712",
     "sentAtMs": 1794676994696,
     "roomId": "1794387600000-37",
     "memberKey": "m8",
     "nickname": "Jaunty Lemur",
     "text": "yes, from the main road",
     "token": "gzWqIBb3ockqf63Z1nD99M"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-713",
     "sentAtMs": 1794677016375,
     "roomId": "1794387600000-37",
     "memberKey": "m3",
     "nickname": "Breezy Falcon",
     "text": "look up, the tower",
     "token": "8mVc9x_n8cCGvApZ7XL8Q4"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-714",
     "sentAtMs": 1794677021934,
     "roomId": "1794387600000-37",
     "memberKey": "m3",
     "nickname": "Breezy Falcon",
     "text": "anyone near the gate",
     "token": "TWES4726UIsh12qKS5z5z6"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-715",
     "sentAtMs": 1794677023602,
     "roomId": "1794387600000-37",
     "memberKey": "m3",
     "nickname": "Breezy Falcon",
     "text": "honestly the best bit was when the projection turned the whole library into an aquarium and the drumline started at exactly the same moment, I don't think that was an accident",
     "token": "1-Q0vazcg2VZoSo_xUqRZF"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-716",
     "sentAtMs": 1794677035831,
     "roomId": "1794387600000-37",
     "memberKey": "m22",
     "nickname": "Plucky Wombat",
     "text": "that's so good",
     "token": "F98tVY0fRgVdpWaibAEUC6"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-717",
     "sentAtMs": 1794677040278,
     "roomId": "1794387600000-37",
     "memberKey": "m22",
     "nickname": "Plucky Wombat",
     "text": "yes, from the main road",
     "token": "MwnwpbF97VD9qCzoutJT-W"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-718",
     "sentAtMs": 1794677053619,
     "roomId": "1794387600000-37",
     "memberKey": "m3",
     "nickname": "Breezy Falcon",
     "text": "hot chocolate stand is open again",
     "token": "6_pvpTalfX_tf2iBdvxxj9"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-719",
     "sentAtMs": 1794677076409,
     "roomId": "1794387600000-37",
     "memberKey": "m8",
     "nickname": "Jaunty Lemur",
     "text": "anyone want to split chips",
     "token": "wfp9z33Hwu1HlqmnOHuSkS"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-720",
     "sentAtMs": 1794677081412,
     "roomId": "1794387600000-37",
     "memberKey": "m8",
     "nickname": "Jaunty Lemur",
     "text": "whoa",
     "token": "EtHoqF6pxd7SJgB26pvIuA"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-721",
     "sentAtMs": 1794677104202,
     "roomId": "1794387600000-37",
     "memberKey": "m17",
     "nickname": "Sunny Kestrel",
     "text": "yeah she's by the steps",
     "token": "VpxLaJawLvAppNOUJry-BE"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-722",
     "sentAtMs": 1794677124213,
     "roomId": "1794387600000-37",
     "memberKey": "m22",
     "nickname": "Plucky Wombat",
     "text": "who took the photo of the drummer",
     "token": "N-ZfADjflsSgdlOss3n0ZB"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-723",
     "sentAtMs": 1794677133107,
     "roomId": "1794387600000-37",
     "memberKey": "m8",
     "nickname": "Jaunty Lemur",
     "text": "ok",
     "token": "UL9IBGZkzJiFkTa868Wr3O"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-724",
     "sentAtMs": 1794677151451,
     "roomId": "1794387600000-37",
     "memberKey": "m17",
     "nickname": "Sunny Kestrel",
     "text": "who's still by the fountain",
     "token": "bYRs2mHg61DtB_sVZyjmP3"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-725",
     "sentAtMs": 1794677167571,
     "roomId": "1794387600000-37",
     "memberKey": "m3",
     "nickname": "Breezy Falcon",
     "text": "who took the photo of the drummer",
     "token": "7d52rbMXdXMlWQnTjZG7XA"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-726",
     "sentAtMs": 1794677183135,
     "roomId": "1794387600000-37",
     "memberKey": "m17",
     "nickname": "Sunny Kestrel",
     "text": "hot chocolate stand is open again",
     "token": "5_sJwKW24Bunwy4qnwVzwB"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-727",
     "sentAtMs": 1794677197032,
     "roomId": "1794387600000-37",
     "memberKey": "m8",
     "nickname": "Jaunty Lemur",
     "text": "it's getting cold",
     "token": "6o9x8F0_89VEgrDBQ_-Dcn"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-728",
     "sentAtMs": 1794677215376,
     "roomId": "1794387600000-37",
     "memberKey": "m8",
     "nickname": "Jaunty Lemur",
     "text": "it ran out last year by 7",
     "token": "_oqGTkE5gno2M-0FrwwgoI"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-729",
     "sentAtMs": 1794677222046,
     "roomId": "1794387600000-37",
     "memberKey": "m8",
     "nickname": "Jaunty Lemur",
     "text": "does anyone have a charger",
     "token": "RCCjB9ep2ei3nkecz6kEoI"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-730",
     "sentAtMs": 1794677231496,
     "roomId": "1794387600000-37",
     "memberKey": "m11",
     "nickname": "Mellow Capybara",
     "text": "whoa",
     "token": "nJryCvBtHUYBmTYkDokNPY"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-731",
     "sentAtMs": 1794677252063,
     "roomId": "1794387600000-37",
     "memberKey": "m11",
     "nickname": "Mellow Capybara",
     "text": "whoa",
     "token": "YX3zfpswBvZ9Pd4aP4r3g1"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-732",
     "sentAtMs": 1794677267071,
     "roomId": "1794387600000-37",
     "memberKey": "m11",
     "nickname": "Mellow Capybara",
     "text": "who took the photo of the drummer",
     "token": "XNGCW4zrKyneicCinLqsA0"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-733",
     "sentAtMs": 1794677272074,
     "roomId": "1794387600000-37",
     "memberKey": "m3",
     "nickname": "Breezy Falcon",
     "text": "8 or 8:30?",
     "token": "nMZJY0Cr8xapvsV3sn_yBq"
    }
   },
   {
    "kind": "delivered",
    "isOwn": true,
    "message": {
     "id": "1794387600000-734",
     "sentAtMs": 1794677288194,
     "roomId": "1794387600000-37",
     "memberKey": "m14",
     "nickname": "Curious Otter",
     "text": "anyone want to split chips",
     "token": "ibcw_0Te1rVxW6_gfYUlUp"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-735",
     "sentAtMs": 1794677289862,
     "roomId": "1794387600000-37",
     "memberKey": "m11",
     "nickname": "Mellow Capybara",
     "text": "my feet hurt",
     "token": "OM-4LyEwkWwnqfW4l0W2n-"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-736",
     "sentAtMs": 1794677298756,
     "roomId": "1794387600000-37",
     "memberKey": "m11",
     "nickname": "Mellow Capybara",
     "text": "that's so good",
     "token": "0AxeK_einO6WvJEe64kqYP"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-737",
     "sentAtMs": 1794677307650,
     "roomId": "1794387600000-37",
     "memberKey": "m11",
     "nickname": "Mellow Capybara",
     "text": "that was unreal",
     "token": "8dOTSs7JgJcLRYME_X1Q-Y"
    }
   },
   {
    "kind": "delivered",
    "isOwn": true,
    "message": {
     "id": "1794387600000-738",
     "sentAtMs": 1794677315432,
     "roomId": "1794387600000-37",
     "memberKey": "m14",
     "nickname": "Curious Otter",
     "text": "send it",
     "token": "_eCNMDjNH23IDy5ErU-nof"
    }
   },
   {
    "kind": "delivered",
    "isOwn": true,
    "message": {
     "id": "1794387600000-739",
     "sentAtMs": 1794677322658,
     "roomId": "1794387600000-37",
     "memberKey": "m14",
     "nickname": "Curious Otter",
     "text": "same",
     "token": "hsLQ72Jp-LjjThYUcoup1d"
    }
   },
   {
    "kind": "delivered",
    "isOwn": true,
    "message": {
     "id": "1794387600000-740",
     "sentAtMs": 1794677332664,
     "roomId": "1794387600000-37",
     "memberKey": "m14",
     "nickname": "Curious Otter",
     "text": "found a bench on the left side",
     "token": "v9UBhGvykU4ateEXDYm_zH"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-741",
     "sentAtMs": 1794677349340,
     "roomId": "1794387600000-37",
     "memberKey": "m8",
     "nickname": "Jaunty Lemur",
     "text": "x2",
     "token": "6SOpNY2gw_tUV4kJmkPsAz"
    }
   },
   {
    "kind": "delivered",
    "isOwn": true,
    "message": {
     "id": "1794387600000-742",
     "sentAtMs": 1794677367128,
     "roomId": "1794387600000-37",
     "memberKey": "m14",
     "nickname": "Curious Otter",
     "text": "this was the best one",
     "token": "Z1h7ml4u8mytT18bk2mnzK"
    }
   },
   {
    "kind": "delivered",
    "isOwn": true,
    "message": {
     "id": "1794387600000-743",
     "sentAtMs": 1794677385472,
     "roomId": "1794387600000-37",
     "memberKey": "m14",
     "nickname": "Curious Otter",
     "text": "I'm leaving at 9",
     "token": "4rAefIqJdQRgF8_Co4MYIF"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-744",
     "sentAtMs": 1794677408262,
     "roomId": "1794387600000-37",
     "memberKey": "m3",
     "nickname": "Breezy Falcon",
     "text": "brb",
     "token": "Il03Ug2phd3FQwpRb5JYCp"
    }
   },
   {
    "kind": "delivered",
    "isOwn": true,
    "message": {
     "id": "1794387600000-745",
     "sentAtMs": 1794679808262,
     "roomId": "1794387600000-37",
     "memberKey": "m14",
     "nickname": "Curious Otter",
     "text": "is the last bus still 22:40",
     "token": "LznJYZl_trvpUeZ2HPT1d4"
    }
   },
   {
    "kind": "delivered",
    "isOwn": true,
    "message": {
     "id": "1794387600000-746",
     "sentAtMs": 1794679819379,
     "roomId": "1794387600000-37",
     "memberKey": "m14",
     "nickname": "Curious Otter",
     "text": "who took the photo of the drummer",
     "token": "4Q3_6ZVMH5JZZJuKLZbBgG"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-747",
     "sentAtMs": 1794679842725,
     "roomId": "1794387600000-37",
     "memberKey": "m17",
     "nickname": "Sunny Kestrel",
     "text": "they're doing the encore",
     "token": "eDWuY8Sv7OYx31h-PjunTE"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-748",
     "sentAtMs": 1794679848284,
     "roomId": "1794387600000-37",
     "memberKey": "m17",
     "nickname": "Sunny Kestrel",
     "text": "hot chocolate stand is open again",
     "token": "9i6JOgBaIoD8-Eyc7Uu6fS"
    }
   },
   {
    "kind": "delivered",
    "isOwn": true,
    "message": {
     "id": "1794387600000-749",
     "sentAtMs": 1794679867183,
     "roomId": "1794387600000-37",
     "memberKey": "m14",
     "nickname": "Curious Otter",
     "text": "ahaha yes",
     "token": "bg3mFbZTtEp5c5q4S3VQqu"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-750",
     "sentAtMs": 1794679887750,
     "roomId": "1794387600000-37",
     "memberKey": "m3",
     "nickname": "Breezy Falcon",
     "text": "they just announced one more show at 8",
     "token": "ANvHdZSzBVp24ck3WknKh5"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-751",
     "sentAtMs": 1794679891641,
     "roomId": "1794387600000-37",
     "memberKey": "m11",
     "nickname": "Mellow Capybara",
     "text": "same",
     "token": "KqRYR1L6APj5x8D-tW4MZo"
    }
   },
   {
    "kind": "delivered",
    "isOwn": true,
    "message": {
     "id": "1794387600000-752",
     "sentAtMs": 1794679906093,
     "roomId": "1794387600000-37",
     "memberKey": "m14",
     "nickname": "Curious Otter",
     "text": "has anyone seen the projection on the clock tower",
     "token": "7dM429w65YFP0BItf3DxxP"
    }
   },
   {
    "kind": "delivered",
    "isOwn": true,
    "message": {
     "id": "1794387600000-753",
     "sentAtMs": 1794679918322,
     "roomId": "1794387600000-37",
     "memberKey": "m14",
     "nickname": "Curious Otter",
     "text": "lost my friends, anyone seen a red scarf",
     "token": "Ieu30LsLb1qQj4EFoDEgDK"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-754",
     "sentAtMs": 1794679937221,
     "roomId": "1794387600000-37",
     "memberKey": "m11",
     "nickname": "Mellow Capybara",
     "text": "whoa",
     "token": "DJpjT2wqbR6BNpIslXphld"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-755",
     "sentAtMs": 1794679948338,
     "roomId": "1794387600000-37",
     "memberKey": "m11",
     "nickname": "Mellow Capybara",
     "text": "same",
     "token": "G616W0jJ0wQo8lk4ChnJUu"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-756",
     "sentAtMs": 1794679971128,
     "roomId": "1794387600000-37",
     "memberKey": "m11",
     "nickname": "Mellow Capybara",
     "text": "send it",
     "token": "GikW-IaTH68-Cvnip0kOiC"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-757",
     "sentAtMs": 1794679992251,
     "roomId": "1794387600000-37",
     "memberKey": "m11",
     "nickname": "Mellow Capybara",
     "text": "dumplings please",
     "token": "ctv-2zCgvyHc2T1nAAlq_L"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-758",
     "sentAtMs": 1794680007259,
     "roomId": "1794387600000-37",
     "memberKey": "m11",
     "nickname": "Mellow Capybara",
     "text": "honestly the best bit was when the projection turned the whole library into an aquarium and the drumline started at exactly the same moment, I don't think that was an accident",
     "token": "E0bTaEo26pPhNB1fdL71p0"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-759",
     "sentAtMs": 1794680018932,
     "roomId": "1794387600000-37",
     "memberKey": "m3",
     "nickname": "Breezy Falcon",
     "text": "ok",
     "token": "UTeTRpEucWxJZDsanlR5NO"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-760",
     "sentAtMs": 1794680032273,
     "roomId": "1794387600000-37",
     "memberKey": "m22",
     "nickname": "Plucky Wombat",
     "text": "the drumline is so good this year",
     "token": "EG8Tv2xst2t_7spPHUCCET"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-761",
     "sentAtMs": 1794680051728,
     "roomId": "1794387600000-37",
     "memberKey": "m22",
     "nickname": "Plucky Wombat",
     "text": "the projector guy waved at us",
     "token": "caHp_ahuPIcEJRHUOG-v8P"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-762",
     "sentAtMs": 1794680058398,
     "roomId": "1794387600000-37",
     "memberKey": "m22",
     "nickname": "Plucky Wombat",
     "text": "x2",
     "token": "vv9nlOJWTWFKbq_9j1iKWf"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-763",
     "sentAtMs": 1794680065624,
     "roomId": "1794387600000-37",
     "memberKey": "m8",
     "nickname": "Jaunty Lemur",
     "text": "yes, from the main road",
     "token": "kWBT5bHH3deyjuZuNViYIk"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-764",
     "sentAtMs": 1794680078965,
     "roomId": "1794387600000-37",
     "memberKey": "m8",
     "nickname": "Jaunty Lemur",
     "text": "ok",
     "token": "NxMHZGj10d49VpGgMfQPl5"
    }
   },
   {
    "kind": "delivered",
    "isOwn": true,
    "message": {
     "id": "1794387600000-765",
     "sentAtMs": 1794680101200,
     "roomId": "1794387600000-37",
     "memberKey": "m14",
     "nickname": "Curious Otter",
     "text": "omw back",
     "token": "rI2iK-xYUehLsyjNNGaxtI"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-766",
     "sentAtMs": 1794680118988,
     "roomId": "1794387600000-37",
     "memberKey": "m3",
     "nickname": "Breezy Falcon",
     "text": "anyone near the gate",
     "token": "OzpelTaTl9mmxpNio60V3k"
    }
   },
   {
    "kind": "delivered",
    "isOwn": true,
    "message": {
     "id": "1794387600000-767",
     "sentAtMs": 1794680133440,
     "roomId": "1794387600000-37",
     "memberKey": "m14",
     "nickname": "Curious Otter",
     "text": "that's so good",
     "token": "bJ6TYZ7OSaysfbqBfO7rRI"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-768",
     "sentAtMs": 1794680135663,
     "roomId": "1794387600000-37",
     "memberKey": "m17",
     "nickname": "Sunny Kestrel",
     "text": "worth staying",
     "token": "21v49BUEO5tlCMHpVE9YlT"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-769",
     "sentAtMs": 1794680156786,
     "roomId": "1794387600000-37",
     "memberKey": "m17",
     "nickname": "Sunny Kestrel",
     "text": "ahaha yes",
     "token": "12gItqJMWthQTkcvCDLueo"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-770",
     "sentAtMs": 1794680159009,
     "roomId": "1794387600000-37",
     "memberKey": "m17",
     "nickname": "Sunny Kestrel",
     "text": "the drumline is so good this year",
     "token": "79l3hpG0QRVdxF-Yky4qOt"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-771",
     "sentAtMs": 1794680162344,
     "roomId": "1794387600000-37",
     "memberKey": "m8",
     "nickname": "Jaunty Lemur",
     "text": "can't believe it's nearly 8",
     "token": "OcjHPfMwmubbchIamaebMw"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-772",
     "sentAtMs": 1794680177352,
     "roomId": "1794387600000-37",
     "memberKey": "m8",
     "nickname": "Jaunty Lemur",
     "text": "same",
     "token": "itFDNq1Gy6R3AXlBSEc7tt"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-773",
     "sentAtMs": 1794680195140,
     "roomId": "1794387600000-37",
     "memberKey": "m3",
     "nickname": "Breezy Falcon",
     "text": "look up, the tower",
     "token": "jSCZCXlrOQprJL5WDIlp4y"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-774",
     "sentAtMs": 1794680200699,
     "roomId": "1794387600000-37",
     "memberKey": "m3",
     "nickname": "Breezy Falcon",
     "text": "can't believe it's nearly 8",
     "token": "qQOdYrujmTYgzsR_gLqvnq"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-775",
     "sentAtMs": 1794680210705,
     "roomId": "1794387600000-37",
     "memberKey": "m8",
     "nickname": "Jaunty Lemur",
     "text": "lol",
     "token": "2Tr-dFOsRhogXT6QfI5N2x"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-776",
     "sentAtMs": 1794680218487,
     "roomId": "1794387600000-37",
     "memberKey": "m8",
     "nickname": "Jaunty Lemur",
     "text": "yes, from the main road",
     "token": "lMmSCL0GzaHQuA4r65WV6q"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-777",
     "sentAtMs": 1794680231272,
     "roomId": "1794387600000-37",
     "memberKey": "m8",
     "nickname": "Jaunty Lemur",
     "text": "honestly the best bit was when the projection turned the whole library into an aquarium and the drumline started at exactly the same moment, I don't think that was an accident",
     "token": "ZhPHusN4farhn2DHXAoj7T"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-778",
     "sentAtMs": 1794680232940,
     "roomId": "1794387600000-37",
     "memberKey": "m8",
     "nickname": "Jaunty Lemur",
     "text": "it's getting cold",
     "token": "WGF9TLyfiggb6zUTib0tuG"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-779",
     "sentAtMs": 1794680251284,
     "roomId": "1794387600000-37",
     "memberKey": "m8",
     "nickname": "Jaunty Lemur",
     "text": "who took the photo of the drummer",
     "token": "a2dPQZAFpICHJKAiDjo59c"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-780",
     "sentAtMs": 1794680269072,
     "roomId": "1794387600000-37",
     "memberKey": "m8",
     "nickname": "Jaunty Lemur",
     "text": "yeah she's by the steps",
     "token": "oXh-BV3MD6XG9ewnrl-Prv"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-781",
     "sentAtMs": 1794680277410,
     "roomId": "1794387600000-37",
     "memberKey": "m22",
     "nickname": "Plucky Wombat",
     "text": "8:30 I think",
     "token": "_mbjgJPTGPAHHL3lDwhdnf"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-782",
     "sentAtMs": 1794680285192,
     "roomId": "1794387600000-37",
     "memberKey": "m8",
     "nickname": "Jaunty Lemur",
     "text": "ok so the plan: we stay for the 8:30 show, then walk to the main road together for the bus, because last year half of us missed it",
     "token": "yqPo9fs8oWwNrAu7njZFUD"
    }
   },
   {
    "kind": "delivered",
    "isOwn": true,
    "message": {
     "id": "1794387600000-783",
     "sentAtMs": 1794680295753,
     "roomId": "1794387600000-37",
     "memberKey": "m14",
     "nickname": "Curious Otter",
     "text": "send it",
     "token": "nr1l2mWuv_EshE6Yqryrej"
    }
   },
   {
    "kind": "delivered",
    "isOwn": true,
    "message": {
     "id": "1794387600000-784",
     "sentAtMs": 1794680314652,
     "roomId": "1794387600000-37",
     "memberKey": "m14",
     "nickname": "Curious Otter",
     "text": "they're doing the encore",
     "token": "OOxEavkxfg4Y3wO_vhIwc4"
    }
   },
   {
    "kind": "delivered",
    "isOwn": true,
    "message": {
     "id": "1794387600000-785",
     "sentAtMs": 1794680323546,
     "roomId": "1794387600000-37",
     "memberKey": "m14",
     "nickname": "Curious Otter",
     "text": "the drumline is so good this year",
     "token": "mXT1xP4r85xhGlfkIBBAwT"
    }
   },
   {
    "kind": "delivered",
    "isOwn": true,
    "message": {
     "id": "1794387600000-786",
     "sentAtMs": 1794680332996,
     "roomId": "1794387600000-37",
     "memberKey": "m14",
     "nickname": "Curious Otter",
     "text": "anyone want to split chips",
     "token": "cfEbsxC9GmGbV0bJ_hQRu0"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-787",
     "sentAtMs": 1794680339666,
     "roomId": "1794387600000-37",
     "memberKey": "m3",
     "nickname": "Breezy Falcon",
     "text": "whoa",
     "token": "K5g3ZL_Qgys8U7iTVTGuNb"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-788",
     "sentAtMs": 1794680360233,
     "roomId": "1794387600000-37",
     "memberKey": "m3",
     "nickname": "Breezy Falcon",
     "text": "on it",
     "token": "KtyzvlPLNEnjlhyh4jLBeX"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-789",
     "sentAtMs": 1794680380800,
     "roomId": "1794387600000-37",
     "memberKey": "m3",
     "nickname": "Breezy Falcon",
     "text": "lost my friends, anyone seen a red scarf",
     "token": "d9TbWDFgBdAxzJvMl-mhqM"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-790",
     "sentAtMs": 1794680400255,
     "roomId": "1794387600000-37",
     "memberKey": "m17",
     "nickname": "Sunny Kestrel",
     "text": "dumplings please",
     "token": "_yR5NnZ3GW3whUPnXmZq5L"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-791",
     "sentAtMs": 1794680420266,
     "roomId": "1794387600000-37",
     "memberKey": "m17",
     "nickname": "Sunny Kestrel",
     "text": "8 or 8:30?",
     "token": "292mrqC2zYcjPJJ-PbdOJt"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-792",
     "sentAtMs": 1794680426381,
     "roomId": "1794387600000-37",
     "memberKey": "m17",
     "nickname": "Sunny Kestrel",
     "text": "if anyone gets lost, meet by the bike racks behind the hot chocolate stand, not the fountain, everyone says the fountain and then nobody can find anyone",
     "token": "I83JhnulnIiKH6EiCk31az"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-793",
     "sentAtMs": 1794680439166,
     "roomId": "1794387600000-37",
     "memberKey": "m17",
     "nickname": "Sunny Kestrel",
     "text": "if anyone gets lost, meet by the bike racks behind the hot chocolate stand, not the fountain, everyone says the fountain and then nobody can find anyone",
     "token": "LjQq3m-RuwG0ovaeK41oFA"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-794",
     "sentAtMs": 1794680451395,
     "roomId": "1794387600000-37",
     "memberKey": "m11",
     "nickname": "Mellow Capybara",
     "text": "the drumline is so good this year",
     "token": "F9tWrRsQy4iofBW-VHuGx4"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-795",
     "sentAtMs": 1794680458065,
     "roomId": "1794387600000-37",
     "memberKey": "m11",
     "nickname": "Mellow Capybara",
     "text": "if anyone gets lost, meet by the bike racks behind the hot chocolate stand, not the fountain, everyone says the fountain and then nobody can find anyone",
     "token": "JfAWjLgz2AIw2BYcb5tJOY"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-796",
     "sentAtMs": 1794680477520,
     "roomId": "1794387600000-37",
     "memberKey": "m11",
     "nickname": "Mellow Capybara",
     "text": "that was unreal",
     "token": "PUFGm_Fzst0XVi1GQjf9RG"
    }
   },
   {
    "kind": "delivered",
    "isOwn": true,
    "message": {
     "id": "1794387600000-797",
     "sentAtMs": 1794680499755,
     "roomId": "1794387600000-37",
     "memberKey": "m14",
     "nickname": "Curious Otter",
     "text": "can't believe it's nearly 8",
     "token": "2X6ytcTs7CWKH6cS59z1Ho"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-798",
     "sentAtMs": 1794680523101,
     "roomId": "1794387600000-37",
     "memberKey": "m17",
     "nickname": "Sunny Kestrel",
     "text": "ok",
     "token": "QAQD_I-A0-MHS_lMyTghxG"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-799",
     "sentAtMs": 1794680534218,
     "roomId": "1794387600000-37",
     "memberKey": "m17",
     "nickname": "Sunny Kestrel",
     "text": "worth staying",
     "token": "5UXyRK4pIe3aXu5N_QB1jX"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-800",
     "sentAtMs": 1794680542000,
     "roomId": "1794387600000-37",
     "memberKey": "m11",
     "nickname": "Mellow Capybara",
     "text": "found a bench on the left side",
     "token": "BvQEKaqkZ-Feuo8L-3ILuD"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-801",
     "sentAtMs": 1794680556452,
     "roomId": "1794387600000-37",
     "memberKey": "m8",
     "nickname": "Jaunty Lemur",
     "text": "same",
     "token": "nrMmoMwM3KBKEefvPzJhUT"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-802",
     "sentAtMs": 1794680564790,
     "roomId": "1794387600000-37",
     "memberKey": "m8",
     "nickname": "Jaunty Lemur",
     "text": "honestly the best bit was when the projection turned the whole library into an aquarium and the drumline started at exactly the same moment, I don't think that was an accident",
     "token": "_DNbtA54bYFr_eMN5eZFEv"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-803",
     "sentAtMs": 1794680572016,
     "roomId": "1794387600000-37",
     "memberKey": "m3",
     "nickname": "Breezy Falcon",
     "text": "anyone want to split chips",
     "token": "-kIgvkXhL-KhcYYkxIYWUP"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-804",
     "sentAtMs": 1794680575351,
     "roomId": "1794387600000-37",
     "memberKey": "m22",
     "nickname": "Plucky Wombat",
     "text": "they just announced one more show at 8",
     "token": "GsZmzY6MKqpPjaK4sNUo-a"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-805",
     "sentAtMs": 1794680598141,
     "roomId": "1794387600000-37",
     "memberKey": "m22",
     "nickname": "Plucky Wombat",
     "text": "has anyone seen the projection on the clock tower",
     "token": "Y-5Py2A8tfq2-lQZqnJvpB"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-806",
     "sentAtMs": 1794680607035,
     "roomId": "1794387600000-37",
     "memberKey": "m17",
     "nickname": "Sunny Kestrel",
     "text": "ok",
     "token": "N6ruCNTDR3BbN8HCo62aVH"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-807",
     "sentAtMs": 1794680613150,
     "roomId": "1794387600000-37",
     "memberKey": "m11",
     "nickname": "Mellow Capybara",
     "text": "yeah she's by the steps",
     "token": "BnDtm-jWM37MqSdkQQ12V6"
    }
   },
   {
    "kind": "delivered",
    "isOwn": true,
    "message": {
     "id": "1794387600000-808",
     "sentAtMs": 1794680618153,
     "roomId": "1794387600000-37",
     "memberKey": "m14",
     "nickname": "Curious Otter",
     "text": "send it",
     "token": "fv-oUG5umAtFgWtWWHna74"
    }
   },
   {
    "kind": "delivered",
    "isOwn": true,
    "message": {
     "id": "1794387600000-809",
     "sentAtMs": 1794680629826,
     "roomId": "1794387600000-37",
     "memberKey": "m14",
     "nickname": "Curious Otter",
     "text": "honestly the best bit was when the projection turned the whole library into an aquarium and the drumline started at exactly the same moment, I don't think that was an accident",
     "token": "_ztnT8JZ7A8eXjoB6PO84g"
    }
   },
   {
    "kind": "delivered",
    "isOwn": true,
    "message": {
     "id": "1794387600000-810",
     "sentAtMs": 1794680648170,
     "roomId": "1794387600000-37",
     "memberKey": "m14",
     "nickname": "Curious Otter",
     "text": "it ran out last year by 7",
     "token": "iVPPN3-JQkJdwEVIUCpMEC"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-811",
     "sentAtMs": 1794680660399,
     "roomId": "1794387600000-37",
     "memberKey": "m3",
     "nickname": "Breezy Falcon",
     "text": "dumplings please",
     "token": "ENTe7fj_nNHZtKHKqLn8Jy"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-812",
     "sentAtMs": 1794680668737,
     "roomId": "1794387600000-37",
     "memberKey": "m3",
     "nickname": "Breezy Falcon",
     "text": "has anyone seen the projection on the clock tower",
     "token": "8KprmN8kUnznXx67StwNnt"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-813",
     "sentAtMs": 1794680682634,
     "roomId": "1794387600000-37",
     "memberKey": "m11",
     "nickname": "Mellow Capybara",
     "text": "is the last bus still 22:40",
     "token": "uAClSIzlGWHDF4Ht2s6NE1"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-814",
     "sentAtMs": 1794680690416,
     "roomId": "1794387600000-37",
     "memberKey": "m11",
     "nickname": "Mellow Capybara",
     "text": "my feet hurt",
     "token": "rT8ZKHtXjpraukYk4Z8Yri"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-815",
     "sentAtMs": 1794680705424,
     "roomId": "1794387600000-37",
     "memberKey": "m8",
     "nickname": "Jaunty Lemur",
     "text": "I'm going to get food, want anything",
     "token": "UnTaAl-yqFFm-VPdhHhQb0"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-816",
     "sentAtMs": 1794680724323,
     "roomId": "1794387600000-37",
     "memberKey": "m17",
     "nickname": "Sunny Kestrel",
     "text": "anyone want to split chips",
     "token": "ta1rTU6PDiyF0vK0mE7kOm"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-817",
     "sentAtMs": 1794680746558,
     "roomId": "1794387600000-37",
     "memberKey": "m17",
     "nickname": "Sunny Kestrel",
     "text": "the queue for the dumpling truck is finally short",
     "token": "Dkqj5xhkuvZbctI1DonHEm"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-818",
     "sentAtMs": 1794680753784,
     "roomId": "1794387600000-37",
     "memberKey": "m17",
     "nickname": "Sunny Kestrel",
     "text": "x2",
     "token": "m8T0QKS16-c5Wk9Plg9Cyy"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-819",
     "sentAtMs": 1794680763234,
     "roomId": "1794387600000-37",
     "memberKey": "m3",
     "nickname": "Breezy Falcon",
     "text": "lol",
     "token": "IxhvqMf454xN4Xk2QMaxcF"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-820",
     "sentAtMs": 1794680779354,
     "roomId": "1794387600000-37",
     "memberKey": "m3",
     "nickname": "Breezy Falcon",
     "text": "who took the photo of the drummer",
     "token": "kLicvb5KglQZhVx-lJXiBZ"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-821",
     "sentAtMs": 1794680801589,
     "roomId": "1794387600000-37",
     "memberKey": "m3",
     "nickname": "Breezy Falcon",
     "text": "on it",
     "token": "k5BI7dkl1gmKIEPd9xEax8"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-822",
     "sentAtMs": 1794680823268,
     "roomId": "1794387600000-37",
     "memberKey": "m3",
     "nickname": "Breezy Falcon",
     "text": "same",
     "token": "DvWVLi2r4n4h5lT23cocig"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-823",
     "sentAtMs": 1794680842723,
     "roomId": "1794387600000-37",
     "memberKey": "m3",
     "nickname": "Breezy Falcon",
     "text": "same",
     "token": "LQrx0Rs_Va3TuMpchk1ter"
    }
   },
   {
    "kind": "delivered",
    "isOwn": true,
    "message": {
     "id": "1794387600000-824",
     "sentAtMs": 1794680859399,
     "roomId": "1794387600000-37",
     "memberKey": "m14",
     "nickname": "Curious Otter",
     "text": "hot chocolate stand is open again",
     "token": "hJV20TvPAQzsEpIeStNUGa"
    }
   },
   {
    "kind": "delivered",
    "isOwn": true,
    "message": {
     "id": "1794387600000-825",
     "sentAtMs": 1794680877743,
     "roomId": "1794387600000-37",
     "memberKey": "m14",
     "nickname": "Curious Otter",
     "text": "look up, the tower",
     "token": "_RN1MDTdHHbv0z94XoQ-Um"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-826",
     "sentAtMs": 1794680881634,
     "roomId": "1794387600000-37",
     "memberKey": "m3",
     "nickname": "Breezy Falcon",
     "text": "the drumline is so good this year",
     "token": "_GzVbyVq4qwP5eEautijGp"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-827",
     "sentAtMs": 1794680887193,
     "roomId": "1794387600000-37",
     "memberKey": "m3",
     "nickname": "Breezy Falcon",
     "text": "I'm by the bike racks",
     "token": "UHlTMOHd4H_2jlSSMOvqtj"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-828",
     "sentAtMs": 1794680898866,
     "roomId": "1794387600000-37",
     "memberKey": "m8",
     "nickname": "Jaunty Lemur",
     "text": "same",
     "token": "FX5WsWuSqrf5ju4H9HsdzY"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-829",
     "sentAtMs": 1794680910539,
     "roomId": "1794387600000-37",
     "memberKey": "m22",
     "nickname": "Plucky Wombat",
     "text": "look up, the tower",
     "token": "LVM-iPiwE1n2z84TNbyuqj"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-830",
     "sentAtMs": 1794680912207,
     "roomId": "1794387600000-37",
     "memberKey": "m22",
     "nickname": "Plucky Wombat",
     "text": "same",
     "token": "2SzV8PD97jro9CNCjxbpAf"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-831",
     "sentAtMs": 1794680926104,
     "roomId": "1794387600000-37",
     "memberKey": "m3",
     "nickname": "Breezy Falcon",
     "text": "x2",
     "token": "eS_iaZQ3QrTEOJuuYJ2tD8"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-832",
     "sentAtMs": 1794680946115,
     "roomId": "1794387600000-37",
     "memberKey": "m3",
     "nickname": "Breezy Falcon",
     "text": "I'm going to get food, want anything",
     "token": "bccUKIDihvYrSHhw_0ZhCQ"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-833",
     "sentAtMs": 1794680966682,
     "roomId": "1794387600000-37",
     "memberKey": "m8",
     "nickname": "Jaunty Lemur",
     "text": "yeah she's by the steps",
     "token": "BnyJbbiGi7BUQZnlyLiEyO"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-834",
     "sentAtMs": 1794680984470,
     "roomId": "1794387600000-37",
     "memberKey": "m8",
     "nickname": "Jaunty Lemur",
     "text": "lol",
     "token": "XWCshORTiZ3WgpgXLrg4ye"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-835",
     "sentAtMs": 1794682484470,
     "roomId": "1794387600000-37",
     "memberKey": "m3",
     "nickname": "Breezy Falcon",
     "text": "battery at 9%",
     "token": "wz5pPgvYtn6J5OMKYGLZh7"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-836",
     "sentAtMs": 1794682488361,
     "roomId": "1794387600000-37",
     "memberKey": "m3",
     "nickname": "Breezy Falcon",
     "text": "same",
     "token": "KF_6vv6uX1fj7J0OHKFyfO"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-837",
     "sentAtMs": 1794682501702,
     "roomId": "1794387600000-37",
     "memberKey": "m3",
     "nickname": "Breezy Falcon",
     "text": "8:30 I think",
     "token": "puktA-O17hlfzz37YOvf3g"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-838",
     "sentAtMs": 1794682505593,
     "roomId": "1794387600000-37",
     "memberKey": "m3",
     "nickname": "Breezy Falcon",
     "text": "send it",
     "token": "5JFR_G5Ut5oYAptil4Ndm7"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-839",
     "sentAtMs": 1794682510596,
     "roomId": "1794387600000-37",
     "memberKey": "m8",
     "nickname": "Jaunty Lemur",
     "text": "the light thing on the library just turned into fish??",
     "token": "D20Roj7cUfN3EfH930QINi"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-840",
     "sentAtMs": 1794682533386,
     "roomId": "1794387600000-37",
     "memberKey": "m22",
     "nickname": "Plucky Wombat",
     "text": "ok that was the best part",
     "token": "yk2UvjF87ww5Wsv9Lam9G1"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-841",
     "sentAtMs": 1794682555621,
     "roomId": "1794387600000-37",
     "memberKey": "m22",
     "nickname": "Plucky Wombat",
     "text": "that was unreal",
     "token": "ADBTjJaLDzkXM6mKwAvq0V"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-842",
     "sentAtMs": 1794682573965,
     "roomId": "1794387600000-37",
     "memberKey": "m8",
     "nickname": "Jaunty Lemur",
     "text": "yes, from the main road",
     "token": "VtYU25NsYF8Ax7MoOVglzx"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-843",
     "sentAtMs": 1794682590085,
     "roomId": "1794387600000-37",
     "memberKey": "m8",
     "nickname": "Jaunty Lemur",
     "text": "the queue for the dumpling truck is finally short",
     "token": "7sfs2_GZSEITnV3q32l_BD"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-844",
     "sentAtMs": 1794682605649,
     "roomId": "1794387600000-37",
     "memberKey": "m17",
     "nickname": "Sunny Kestrel",
     "text": "can't hear anything over the drums",
     "token": "YstDhc4W3vFrzrR8QKbtBr"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-845",
     "sentAtMs": 1794682616766,
     "roomId": "1794387600000-37",
     "memberKey": "m17",
     "nickname": "Sunny Kestrel",
     "text": "my feet hurt",
     "token": "rVR9wgU4qsjzy1aTCjMWKK"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-846",
     "sentAtMs": 1794682628995,
     "roomId": "1794387600000-37",
     "memberKey": "m17",
     "nickname": "Sunny Kestrel",
     "text": "I'm by the bike racks",
     "token": "-sH-3-kv8U-A2zFonxO_lv"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-847",
     "sentAtMs": 1794682631218,
     "roomId": "1794387600000-37",
     "memberKey": "m17",
     "nickname": "Sunny Kestrel",
     "text": "ahaha yes",
     "token": "aF2p0R0vT0pji6vrO51FpR"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-848",
     "sentAtMs": 1794682646782,
     "roomId": "1794387600000-37",
     "memberKey": "m3",
     "nickname": "Breezy Falcon",
     "text": "on it",
     "token": "4vLD_r4wChhzNAh2U0_1no"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-849",
     "sentAtMs": 1794682654008,
     "roomId": "1794387600000-37",
     "memberKey": "m3",
     "nickname": "Breezy Falcon",
     "text": "they're doing the encore",
     "token": "Ydc5xUvvzeJJ0jcR_zkgsb"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-850",
     "sentAtMs": 1794682676243,
     "roomId": "1794387600000-37",
     "memberKey": "m17",
     "nickname": "Sunny Kestrel",
     "text": "x2",
     "token": "VityeyoWrwKm9JJcGszTJx"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-851",
     "sentAtMs": 1794682687916,
     "roomId": "1794387600000-37",
     "memberKey": "m8",
     "nickname": "Jaunty Lemur",
     "text": "anyone want to split chips",
     "token": "HlibYBP36dgBta_1RuZ0Bq"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-852",
     "sentAtMs": 1794682706815,
     "roomId": "1794387600000-37",
     "memberKey": "m11",
     "nickname": "Mellow Capybara",
     "text": "found a bench on the left side",
     "token": "Ubcn8ONOIbF9ZxayiaxAsy"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-853",
     "sentAtMs": 1794682717932,
     "roomId": "1794387600000-37",
     "memberKey": "m8",
     "nickname": "Jaunty Lemur",
     "text": "is the last bus still 22:40",
     "token": "dbYUWF7PCpCaLM3q0nCllR"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-854",
     "sentAtMs": 1794682740167,
     "roomId": "1794387600000-37",
     "memberKey": "m3",
     "nickname": "Breezy Falcon",
     "text": "ok",
     "token": "RNqLuMqVhcmmjth6A9N4os"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-855",
     "sentAtMs": 1794682760734,
     "roomId": "1794387600000-37",
     "memberKey": "m3",
     "nickname": "Breezy Falcon",
     "text": "yes, from the main road",
     "token": "dYCTA9OVp0a_MnCQQ6gpgL"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-856",
     "sentAtMs": 1794682782413,
     "roomId": "1794387600000-37",
     "memberKey": "m3",
     "nickname": "Breezy Falcon",
     "text": "x2",
     "token": "sHeYjw8oRNrGr8SoIfhHsz"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-857",
     "sentAtMs": 1794682799089,
     "roomId": "1794387600000-37",
     "memberKey": "m11",
     "nickname": "Mellow Capybara",
     "text": "look up, the tower",
     "token": "hbGb6iN7T7oAVHq5rJthp-"
    }
   },
   {
    "kind": "delivered",
    "isOwn": true,
    "message": {
     "id": "1794387600000-858",
     "sentAtMs": 1794682815765,
     "roomId": "1794387600000-37",
     "memberKey": "m14",
     "nickname": "Curious Otter",
     "text": "lol",
     "token": "OAiXsezyNS5uVYZtUUALcK"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-859",
     "sentAtMs": 1794682832997,
     "roomId": "1794387600000-37",
     "memberKey": "m22",
     "nickname": "Plucky Wombat",
     "text": "lol",
     "token": "sxWIo0s92nu82BvmJWk7sI"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-860",
     "sentAtMs": 1794682855787,
     "roomId": "1794387600000-37",
     "memberKey": "m22",
     "nickname": "Plucky Wombat",
     "text": "8:30 I think",
     "token": "BdQkceWlaPJBZyuhFZBArK"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-861",
     "sentAtMs": 1794682866904,
     "roomId": "1794387600000-37",
     "memberKey": "m3",
     "nickname": "Breezy Falcon",
     "text": "it's getting cold",
     "token": "PWOu9hp_lK4LK2tC1EcWwK"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-862",
     "sentAtMs": 1794682879133,
     "roomId": "1794387600000-37",
     "memberKey": "m3",
     "nickname": "Breezy Falcon",
     "text": "dumplings please",
     "token": "JWPe6Nufqr7t9lEgaiid6H"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-863",
     "sentAtMs": 1794682889694,
     "roomId": "1794387600000-37",
     "memberKey": "m11",
     "nickname": "Mellow Capybara",
     "text": "battery at 9%",
     "token": "4keN0CLW2kMi37GlqFICHO"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-864",
     "sentAtMs": 1794682893585,
     "roomId": "1794387600000-37",
     "memberKey": "m11",
     "nickname": "Mellow Capybara",
     "text": "whoa",
     "token": "RjFMwTvXeG0K8a7VngsiNh"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-865",
     "sentAtMs": 1794682909149,
     "roomId": "1794387600000-37",
     "memberKey": "m8",
     "nickname": "Jaunty Lemur",
     "text": "who's still by the fountain",
     "token": "ynUmnL6vJd0y4XhypPrVAb"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-866",
     "sentAtMs": 1794682929160,
     "roomId": "1794387600000-37",
     "memberKey": "m11",
     "nickname": "Mellow Capybara",
     "text": "the queue for the dumpling truck is finally short",
     "token": "vtady3G4ARiujyA8a1eNGV"
    }
   },
   {
    "kind": "delivered",
    "isOwn": true,
    "message": {
     "id": "1794387600000-867",
     "sentAtMs": 1794682931383,
     "roomId": "1794387600000-37",
     "memberKey": "m14",
     "nickname": "Curious Otter",
     "text": "can't believe it's nearly 8",
     "token": "2ytIyyqc5VO3cuSPNFBbZn"
    }
   },
   {
    "kind": "delivered",
    "isOwn": true,
    "message": {
     "id": "1794387600000-868",
     "sentAtMs": 1794682946947,
     "roomId": "1794387600000-37",
     "memberKey": "m14",
     "nickname": "Curious Otter",
     "text": "ok",
     "token": "qUai69K8xVz-sIy8kJhk2f"
    }
   },
   {
    "kind": "delivered",
    "isOwn": true,
    "message": {
     "id": "1794387600000-869",
     "sentAtMs": 1794682961399,
     "roomId": "1794387600000-37",
     "memberKey": "m14",
     "nickname": "Curious Otter",
     "text": "worth staying",
     "token": "4omE2JSVbZUNYUOW7ZN34i"
    }
   },
   {
    "kind": "delivered",
    "isOwn": true,
    "message": {
     "id": "1794387600000-870",
     "sentAtMs": 1794682971405,
     "roomId": "1794387600000-37",
     "memberKey": "m14",
     "nickname": "Curious Otter",
     "text": "lol",
     "token": "wPwXDdvRS3Vtnq_yJKQ6iO"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-871",
     "sentAtMs": 1794682978631,
     "roomId": "1794387600000-37",
     "memberKey": "m22",
     "nickname": "Plucky Wombat",
     "text": "is the last bus still 22:40",
     "token": "9ht5586Zq3O6WyCTHv8tbc"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-872",
     "sentAtMs": 1794682998086,
     "roomId": "1794387600000-37",
     "memberKey": "m22",
     "nickname": "Plucky Wombat",
     "text": "omw back",
     "token": "fpVSSl-cBYSir_h2u5D4pA"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-873",
     "sentAtMs": 1794683012538,
     "roomId": "1794387600000-37",
     "memberKey": "m8",
     "nickname": "Jaunty Lemur",
     "text": "omw back",
     "token": "WJhTOIXczGITkLogM4mxuj"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-874",
     "sentAtMs": 1794683027546,
     "roomId": "1794387600000-37",
     "memberKey": "m22",
     "nickname": "Plucky Wombat",
     "text": "ok",
     "token": "t-EN7N8_bEK6l36a_cZi9J"
    }
   },
   {
    "kind": "delivered",
    "isOwn": true,
    "message": {
     "id": "1794387600000-875",
     "sentAtMs": 1794683042554,
     "roomId": "1794387600000-37",
     "memberKey": "m14",
     "nickname": "Curious Otter",
     "text": "can't hear anything over the drums",
     "token": "UiEZyMLdpAZTeL49VARii_"
    }
   },
   {
    "kind": "delivered",
    "isOwn": true,
    "message": {
     "id": "1794387600000-876",
     "sentAtMs": 1794683059786,
     "roomId": "1794387600000-37",
     "memberKey": "m14",
     "nickname": "Curious Otter",
     "text": "8 or 8:30?",
     "token": "SFkTeUWpRzi_VwmXylv4VO"
    }
   },
   {
    "kind": "delivered",
    "isOwn": true,
    "message": {
     "id": "1794387600000-877",
     "sentAtMs": 1794683071459,
     "roomId": "1794387600000-37",
     "memberKey": "m14",
     "nickname": "Curious Otter",
     "text": "can't hear anything over the drums",
     "token": "bm1BNTt7oa-hA9jRXqvb1-"
    }
   },
   {
    "kind": "delivered",
    "isOwn": true,
    "message": {
     "id": "1794387600000-878",
     "sentAtMs": 1794683074238,
     "roomId": "1794387600000-37",
     "memberKey": "m14",
     "nickname": "Curious Otter",
     "text": "the light thing on the library just turned into fish??",
     "token": "EzIaA-0VDJ40UTy-AYpKth"
    }
   },
   {
    "kind": "delivered",
    "isOwn": true,
    "message": {
     "id": "1794387600000-879",
     "sentAtMs": 1794683094805,
     "roomId": "1794387600000-37",
     "memberKey": "m14",
     "nickname": "Curious Otter",
     "text": "they're doing the encore",
     "token": "QrcdwtrAuQYrrfMAHhBSiA"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-880",
     "sentAtMs": 1794683112593,
     "roomId": "1794387600000-37",
     "memberKey": "m17",
     "nickname": "Sunny Kestrel",
     "text": "my feet hurt",
     "token": "1S5LG1w9sBDBjEdzm6vDhR"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-881",
     "sentAtMs": 1794683126490,
     "roomId": "1794387600000-37",
     "memberKey": "m11",
     "nickname": "Mellow Capybara",
     "text": "this was the best one",
     "token": "UCob0VouebppCD-qsmlnYo"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-882",
     "sentAtMs": 1794683130937,
     "roomId": "1794387600000-37",
     "memberKey": "m3",
     "nickname": "Breezy Falcon",
     "text": "I'm leaving at 9",
     "token": "u8mFjlJIHbr2wNMI-rJiPB"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-883",
     "sentAtMs": 1794683138719,
     "roomId": "1794387600000-37",
     "memberKey": "m11",
     "nickname": "Mellow Capybara",
     "text": "x2",
     "token": "ZRY7oC_l1atlutAXsNN4VF"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-884",
     "sentAtMs": 1794683146501,
     "roomId": "1794387600000-37",
     "memberKey": "m8",
     "nickname": "Jaunty Lemur",
     "text": "lol",
     "token": "bdx6kieO8xLjJ05y_nif9H"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-885",
     "sentAtMs": 1794683159286,
     "roomId": "1794387600000-37",
     "memberKey": "m8",
     "nickname": "Jaunty Lemur",
     "text": "does anyone have a charger",
     "token": "o1VarB0ojmDWUKv1gXLdE1"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-886",
     "sentAtMs": 1794683174850,
     "roomId": "1794387600000-37",
     "memberKey": "m8",
     "nickname": "Jaunty Lemur",
     "text": "send it",
     "token": "sheXFk1yebT1mLouYwRBRt"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-887",
     "sentAtMs": 1794683183744,
     "roomId": "1794387600000-37",
     "memberKey": "m8",
     "nickname": "Jaunty Lemur",
     "text": "omw back",
     "token": "aNrD6tv7iEMSj0WfSfRLzt"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-888",
     "sentAtMs": 1794683185967,
     "roomId": "1794387600000-37",
     "memberKey": "m8",
     "nickname": "Jaunty Lemur",
     "text": "same",
     "token": "UjXekT0C5NiYc-NfG271nc"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-889",
     "sentAtMs": 1794683190970,
     "roomId": "1794387600000-37",
     "memberKey": "m22",
     "nickname": "Plucky Wombat",
     "text": "battery at 9%",
     "token": "iSBQTTqRyQrgJ7E6ZlBRCo"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-890",
     "sentAtMs": 1794683198752,
     "roomId": "1794387600000-37",
     "memberKey": "m22",
     "nickname": "Plucky Wombat",
     "text": "found a bench on the left side",
     "token": "XxIxF7Y7ZTQ2bVpTcSV7T1"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-891",
     "sentAtMs": 1794683218763,
     "roomId": "1794387600000-37",
     "memberKey": "m22",
     "nickname": "Plucky Wombat",
     "text": "my feet hurt",
     "token": "uXwHNv-66x4I20qTY8p3tR"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-892",
     "sentAtMs": 1794683239886,
     "roomId": "1794387600000-37",
     "memberKey": "m22",
     "nickname": "Plucky Wombat",
     "text": "that's so good",
     "token": "ZWmsVYQ777PVWUmPdBAb9N"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-893",
     "sentAtMs": 1794683256562,
     "roomId": "1794387600000-37",
     "memberKey": "m22",
     "nickname": "Plucky Wombat",
     "text": "battery at 9%",
     "token": "2Wajr80MxHoWjG3UzIQoLj"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-894",
     "sentAtMs": 1794683276573,
     "roomId": "1794387600000-37",
     "memberKey": "m17",
     "nickname": "Sunny Kestrel",
     "text": "lost my friends, anyone seen a red scarf",
     "token": "hyLVk_PD3cDr3LL_7b47ya"
    }
   },
   {
    "kind": "delivered",
    "isOwn": true,
    "message": {
     "id": "1794387600000-895",
     "sentAtMs": 1794683283799,
     "roomId": "1794387600000-37",
     "memberKey": "m14",
     "nickname": "Curious Otter",
     "text": "8 or 8:30?",
     "token": "E3Q2t4qr-LlJPsCB8mNpma"
    }
   },
   {
    "kind": "delivered",
    "isOwn": true,
    "message": {
     "id": "1794387600000-896",
     "sentAtMs": 1794683294360,
     "roomId": "1794387600000-37",
     "memberKey": "m14",
     "nickname": "Curious Otter",
     "text": "this was the best one",
     "token": "eGN5QsBZdsyRuXjdEKGv6b"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-897",
     "sentAtMs": 1794683303254,
     "roomId": "1794387600000-37",
     "memberKey": "m8",
     "nickname": "Jaunty Lemur",
     "text": "dumplings please",
     "token": "p_ScSSit-cx2rLPS4wmBB2"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-898",
     "sentAtMs": 1794683305477,
     "roomId": "1794387600000-37",
     "memberKey": "m8",
     "nickname": "Jaunty Lemur",
     "text": "can't believe it's nearly 8",
     "token": "u9DsNoSyzr_R4ua-O1W71a"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-899",
     "sentAtMs": 1794683310480,
     "roomId": "1794387600000-37",
     "memberKey": "m17",
     "nickname": "Sunny Kestrel",
     "text": "that's so good",
     "token": "91WaEbovf486ICw3VlgK5m"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-900",
     "sentAtMs": 1794683318262,
     "roomId": "1794387600000-37",
     "memberKey": "m17",
     "nickname": "Sunny Kestrel",
     "text": "dumplings please",
     "token": "pLPrT7AY04j7axeyw1uJcy"
    }
   },
   {
    "kind": "delivered",
    "isOwn": true,
    "message": {
     "id": "1794387600000-901",
     "sentAtMs": 1794683336050,
     "roomId": "1794387600000-37",
     "memberKey": "m14",
     "nickname": "Curious Otter",
     "text": "dumplings please",
     "token": "A516_lU_mfDr-RNKCYGz_l"
    }
   },
   {
    "kind": "delivered",
    "isOwn": true,
    "message": {
     "id": "1794387600000-902",
     "sentAtMs": 1794683358840,
     "roomId": "1794387600000-37",
     "memberKey": "m14",
     "nickname": "Curious Otter",
     "text": "honestly the best bit was when the projection turned the whole library into an aquarium and the drumline started at exactly the same moment, I don't think that was an accident",
     "token": "gPb0wgrEwfOwcQPlIMI9QK"
    }
   },
   {
    "kind": "delivered",
    "isOwn": true,
    "message": {
     "id": "1794387600000-903",
     "sentAtMs": 1794683378295,
     "roomId": "1794387600000-37",
     "memberKey": "m14",
     "nickname": "Curious Otter",
     "text": "look up, the tower",
     "token": "kfFsqqkZSoo8sD4am-umE-"
    }
   },
   {
    "kind": "delivered",
    "isOwn": true,
    "message": {
     "id": "1794387600000-904",
     "sentAtMs": 1794683387189,
     "roomId": "1794387600000-37",
     "memberKey": "m14",
     "nickname": "Curious Otter",
     "text": "anyone near the gate",
     "token": "MTawFL4UKJ1I4wTF-JQy60"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-905",
     "sentAtMs": 1794683399418,
     "roomId": "1794387600000-37",
     "memberKey": "m11",
     "nickname": "Mellow Capybara",
     "text": "send it",
     "token": "NWXMIGcA6memC4v0oadzaM"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-906",
     "sentAtMs": 1794683402753,
     "roomId": "1794387600000-37",
     "memberKey": "m8",
     "nickname": "Jaunty Lemur",
     "text": "is the last bus still 22:40",
     "token": "3IvQ3MgmeaehZCEYWWL-pi"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-907",
     "sentAtMs": 1794683423320,
     "roomId": "1794387600000-37",
     "memberKey": "m17",
     "nickname": "Sunny Kestrel",
     "text": "ahaha yes",
     "token": "4JY74VvE2Q8JVp5OWQgbqx"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-908",
     "sentAtMs": 1794683427211,
     "roomId": "1794387600000-37",
     "memberKey": "m17",
     "nickname": "Sunny Kestrel",
     "text": "it ran out last year by 7",
     "token": "h3NLsM00OnLCN4aiJaLw-x"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-909",
     "sentAtMs": 1794683432214,
     "roomId": "1794387600000-37",
     "memberKey": "m8",
     "nickname": "Jaunty Lemur",
     "text": "the light thing on the library just turned into fish??",
     "token": "t3_rMem-wX_yQLIquC5BF_"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-910",
     "sentAtMs": 1794683453893,
     "roomId": "1794387600000-37",
     "memberKey": "m3",
     "nickname": "Breezy Falcon",
     "text": "my feet hurt",
     "token": "LtbC_2ZaIQFs9bNSnrDG7Z"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-911",
     "sentAtMs": 1794683465010,
     "roomId": "1794387600000-37",
     "memberKey": "m22",
     "nickname": "Plucky Wombat",
     "text": "if anyone gets lost, meet by the bike racks behind the hot chocolate stand, not the fountain, everyone says the fountain and then nobody can find anyone",
     "token": "ZFa_Xpm20yknlZ46say1ft"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-912",
     "sentAtMs": 1794683487800,
     "roomId": "1794387600000-37",
     "memberKey": "m8",
     "nickname": "Jaunty Lemur",
     "text": "thanks!!",
     "token": "s4I6oVB4JAmbu8le-5x6AU"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-913",
     "sentAtMs": 1794683499473,
     "roomId": "1794387600000-37",
     "memberKey": "m8",
     "nickname": "Jaunty Lemur",
     "text": "thanks!!",
     "token": "EMtH94dRcIVPqYY3W1sUfr"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-914",
     "sentAtMs": 1794683501696,
     "roomId": "1794387600000-37",
     "memberKey": "m8",
     "nickname": "Jaunty Lemur",
     "text": "I'm leaving at 9",
     "token": "tkhIHjt3F2aYoSKhSFkhB0"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-915",
     "sentAtMs": 1794684221696,
     "roomId": "1794387600000-37",
     "memberKey": "m8",
     "nickname": "Jaunty Lemur",
     "text": "the light thing on the library just turned into fish??",
     "token": "71VvnAA7ipTQNNdEcBwuUf"
    }
   },
   {
    "kind": "delivered",
    "isOwn": true,
    "message": {
     "id": "1794387600000-916",
     "sentAtMs": 1794684230590,
     "roomId": "1794387600000-37",
     "memberKey": "m14",
     "nickname": "Curious Otter",
     "text": "yes, from the main road",
     "token": "bB3kwazWXb92EwJSSGCAGD"
    }
   },
   {
    "kind": "delivered",
    "isOwn": true,
    "message": {
     "id": "1794387600000-917",
     "sentAtMs": 1794684240040,
     "roomId": "1794387600000-37",
     "memberKey": "m14",
     "nickname": "Curious Otter",
     "text": "ok",
     "token": "Zmx86E2m5InOTUFTyEmEO7"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-918",
     "sentAtMs": 1794684258384,
     "roomId": "1794387600000-37",
     "memberKey": "m8",
     "nickname": "Jaunty Lemur",
     "text": "yes, from the main road",
     "token": "arKkAoz7ZbMzCGVn307N8T"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-919",
     "sentAtMs": 1794684261719,
     "roomId": "1794387600000-37",
     "memberKey": "m11",
     "nickname": "Mellow Capybara",
     "text": "on it",
     "token": "VsZj9piIt1x0LudZy1zU6n"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-920",
     "sentAtMs": 1794684268945,
     "roomId": "1794387600000-37",
     "memberKey": "m11",
     "nickname": "Mellow Capybara",
     "text": "thanks!!",
     "token": "rl2JPCE_erxkAFWbSERLq9"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-921",
     "sentAtMs": 1794684280618,
     "roomId": "1794387600000-37",
     "memberKey": "m11",
     "nickname": "Mellow Capybara",
     "text": "that's so good",
     "token": "g-SsH8o8oLRqEzGCOv24rJ"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-922",
     "sentAtMs": 1794684302853,
     "roomId": "1794387600000-37",
     "memberKey": "m11",
     "nickname": "Mellow Capybara",
     "text": "hot chocolate stand is open again",
     "token": "xv2CU3YVuWk6dKwGjLUTpw"
    }
   },
   {
    "kind": "delivered",
    "isOwn": true,
    "message": {
     "id": "1794387600000-923",
     "sentAtMs": 1794684320085,
     "roomId": "1794387600000-37",
     "memberKey": "m14",
     "nickname": "Curious Otter",
     "text": "hot chocolate stand is open again",
     "token": "759xKB4GUgcmINnP2CtaP9"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-924",
     "sentAtMs": 1794684341764,
     "roomId": "1794387600000-37",
     "memberKey": "m3",
     "nickname": "Breezy Falcon",
     "text": "it ran out last year by 7",
     "token": "ePAWKxTF0VXoCwDzdO7Acf"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-925",
     "sentAtMs": 1794684350658,
     "roomId": "1794387600000-37",
     "memberKey": "m22",
     "nickname": "Plucky Wombat",
     "text": "the light thing on the library just turned into fish??",
     "token": "TgKvdWe_Hh71sof974ggW0"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-926",
     "sentAtMs": 1794684352326,
     "roomId": "1794387600000-37",
     "memberKey": "m17",
     "nickname": "Sunny Kestrel",
     "text": "worth staying",
     "token": "sdhaBop3XN4Aa4XDd-HYex"
    }
   },
   {
    "kind": "delivered",
    "isOwn": true,
    "message": {
     "id": "1794387600000-927",
     "sentAtMs": 1794684355661,
     "roomId": "1794387600000-37",
     "memberKey": "m14",
     "nickname": "Curious Otter",
     "text": "same",
     "token": "sHGU_vTXYp-cbjdbUZA8kM"
    }
   },
   {
    "kind": "delivered",
    "isOwn": true,
    "message": {
     "id": "1794387600000-928",
     "sentAtMs": 1794684357884,
     "roomId": "1794387600000-37",
     "memberKey": "m14",
     "nickname": "Curious Otter",
     "text": "dumplings please",
     "token": "epVRTJ-pt679mMD_sAayLw"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-929",
     "sentAtMs": 1794684367334,
     "roomId": "1794387600000-37",
     "memberKey": "m8",
     "nickname": "Jaunty Lemur",
     "text": "the queue for the dumpling truck is finally short",
     "token": "LtlfnED2r0fqK6dDXRdlaL"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-930",
     "sentAtMs": 1794684380675,
     "roomId": "1794387600000-37",
     "memberKey": "m8",
     "nickname": "Jaunty Lemur",
     "text": "has anyone seen the projection on the clock tower",
     "token": "7KtiKedM_mqwyKAobb8is4"
    }
   },
   {
    "kind": "delivered",
    "isOwn": true,
    "message": {
     "id": "1794387600000-931",
     "sentAtMs": 1794684401798,
     "roomId": "1794387600000-37",
     "memberKey": "m14",
     "nickname": "Curious Otter",
     "text": "look up, the tower",
     "token": "yevf1jFpc0F9xI3lnEP2K-"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-932",
     "sentAtMs": 1794684420142,
     "roomId": "1794387600000-37",
     "memberKey": "m3",
     "nickname": "Breezy Falcon",
     "text": "brb",
     "token": "bW5dhPD1TBiILCafHDMgWR"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-933",
     "sentAtMs": 1794684426812,
     "roomId": "1794387600000-37",
     "memberKey": "m3",
     "nickname": "Breezy Falcon",
     "text": "ahaha yes",
     "token": "YZyaEyDk9BL52n1SX6ylAL"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-934",
     "sentAtMs": 1794684442932,
     "roomId": "1794387600000-37",
     "memberKey": "m11",
     "nickname": "Mellow Capybara",
     "text": "anyone want to split chips",
     "token": "SVq0_fO2hBjOn--IlamFMs"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-935",
     "sentAtMs": 1794684462387,
     "roomId": "1794387600000-37",
     "memberKey": "m11",
     "nickname": "Mellow Capybara",
     "text": "on it",
     "token": "TKuemunDAKcvEg-WetbmI0"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-936",
     "sentAtMs": 1794684485177,
     "roomId": "1794387600000-37",
     "memberKey": "m8",
     "nickname": "Jaunty Lemur",
     "text": "yeah she's by the steps",
     "token": "ZQAkMVYU_kaPqX56nkaVzm"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-937",
     "sentAtMs": 1794684502409,
     "roomId": "1794387600000-37",
     "memberKey": "m8",
     "nickname": "Jaunty Lemur",
     "text": "battery at 9%",
     "token": "jW4YEMdtWO2AWsmWhVCCPR"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-938",
     "sentAtMs": 1794684524088,
     "roomId": "1794387600000-37",
     "memberKey": "m17",
     "nickname": "Sunny Kestrel",
     "text": "look up, the tower",
     "token": "dPeQLjcqLFP3HJdkhMF0IS"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-939",
     "sentAtMs": 1794684536317,
     "roomId": "1794387600000-37",
     "memberKey": "m17",
     "nickname": "Sunny Kestrel",
     "text": "this was the best one",
     "token": "XV-Vi0NmZUXPFq8IdiqoHB"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-940",
     "sentAtMs": 1794684542432,
     "roomId": "1794387600000-37",
     "memberKey": "m17",
     "nickname": "Sunny Kestrel",
     "text": "whoa",
     "token": "TylqQNK7OenpekwlrjCSmJ"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-941",
     "sentAtMs": 1794684545767,
     "roomId": "1794387600000-37",
     "memberKey": "m3",
     "nickname": "Breezy Falcon",
     "text": "whoa",
     "token": "_FUkNQpJ-z5-2hOYIcyGgI"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-942",
     "sentAtMs": 1794684549102,
     "roomId": "1794387600000-37",
     "memberKey": "m17",
     "nickname": "Sunny Kestrel",
     "text": "found a bench on the left side",
     "token": "NK1els7VhOPGMDHL9q8mCT"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-943",
     "sentAtMs": 1794684561887,
     "roomId": "1794387600000-37",
     "memberKey": "m17",
     "nickname": "Sunny Kestrel",
     "text": "who took the photo of the drummer",
     "token": "8CyCduWbyrwutQFwptQqyt"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-944",
     "sentAtMs": 1794684572448,
     "roomId": "1794387600000-37",
     "memberKey": "m11",
     "nickname": "Mellow Capybara",
     "text": "battery at 9%",
     "token": "Akc2ZnF2AmHcJx9aMaDcal"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-945",
     "sentAtMs": 1794684583565,
     "roomId": "1794387600000-37",
     "memberKey": "m17",
     "nickname": "Sunny Kestrel",
     "text": "has anyone seen the projection on the clock tower",
     "token": "xVvt5syqSop9NXpscVuW9P"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-946",
     "sentAtMs": 1794684601353,
     "roomId": "1794387600000-37",
     "memberKey": "m17",
     "nickname": "Sunny Kestrel",
     "text": "x2",
     "token": "fGyQVWpvU0bJUb50cKsGxe"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-947",
     "sentAtMs": 1794684614694,
     "roomId": "1794387600000-37",
     "memberKey": "m17",
     "nickname": "Sunny Kestrel",
     "text": "ahaha yes",
     "token": "VimRx8Ke1EB4OaSBKmQ6Xr"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-948",
     "sentAtMs": 1794684632482,
     "roomId": "1794387600000-37",
     "memberKey": "m17",
     "nickname": "Sunny Kestrel",
     "text": "thanks!!",
     "token": "TpXxfLV39MDh1hBopd_abZ"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-949",
     "sentAtMs": 1794684655272,
     "roomId": "1794387600000-37",
     "memberKey": "m8",
     "nickname": "Jaunty Lemur",
     "text": "found a bench on the left side",
     "token": "HsDlMdXlMCf4fyHQZN3Mba"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-950",
     "sentAtMs": 1794684657495,
     "roomId": "1794387600000-37",
     "memberKey": "m8",
     "nickname": "Jaunty Lemur",
     "text": "found a bench on the left side",
     "token": "9FQhEozyizX2BmyytpCH_e"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-951",
     "sentAtMs": 1794684665833,
     "roomId": "1794387600000-37",
     "memberKey": "m8",
     "nickname": "Jaunty Lemur",
     "text": "lol",
     "token": "3dR9jVM0tZfAJFOhHRuXHn"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-952",
     "sentAtMs": 1794684668056,
     "roomId": "1794387600000-37",
     "memberKey": "m8",
     "nickname": "Jaunty Lemur",
     "text": "anyone near the gate",
     "token": "2MLJ6FHOZPUEejMIUebaei"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-953",
     "sentAtMs": 1794684681953,
     "roomId": "1794387600000-37",
     "memberKey": "m11",
     "nickname": "Mellow Capybara",
     "text": "the light thing on the library just turned into fish??",
     "token": "20uR678jhUl07kqCHp3UFl"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-954",
     "sentAtMs": 1794684689179,
     "roomId": "1794387600000-37",
     "memberKey": "m8",
     "nickname": "Jaunty Lemur",
     "text": "look up, the tower",
     "token": "LgXcthn-02QVCLZ7c6W4Dg"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-955",
     "sentAtMs": 1794684705855,
     "roomId": "1794387600000-37",
     "memberKey": "m17",
     "nickname": "Sunny Kestrel",
     "text": "x2",
     "token": "zUdj58p5025XvllT3KjmoQ"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-956",
     "sentAtMs": 1794684723643,
     "roomId": "1794387600000-37",
     "memberKey": "m22",
     "nickname": "Plucky Wombat",
     "text": "yes, from the main road",
     "token": "oxtFGpRaswfFGqL7kUkcmG"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-957",
     "sentAtMs": 1794684734760,
     "roomId": "1794387600000-37",
     "memberKey": "m22",
     "nickname": "Plucky Wombat",
     "text": "ahaha yes",
     "token": "8HRGkNpaoyiiXyiCIZPVqC"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-958",
     "sentAtMs": 1794684739207,
     "roomId": "1794387600000-37",
     "memberKey": "m22",
     "nickname": "Plucky Wombat",
     "text": "lol",
     "token": "PZVI55cr80O-2buXXmEjCQ"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-959",
     "sentAtMs": 1794684750880,
     "roomId": "1794387600000-37",
     "memberKey": "m22",
     "nickname": "Plucky Wombat",
     "text": "ahaha yes",
     "token": "PYPvvoSp8h_miMnQOf_pDm"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-960",
     "sentAtMs": 1794684773115,
     "roomId": "1794387600000-37",
     "memberKey": "m8",
     "nickname": "Jaunty Lemur",
     "text": "hot chocolate stand is open again",
     "token": "4MYKDMyQFxhhwJP_8kM4Pk"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-961",
     "sentAtMs": 1794684793126,
     "roomId": "1794387600000-37",
     "memberKey": "m17",
     "nickname": "Sunny Kestrel",
     "text": "anyone near the gate",
     "token": "rxACaE7Dm7JcwiYiMXloCG"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-962",
     "sentAtMs": 1794684816472,
     "roomId": "1794387600000-37",
     "memberKey": "m11",
     "nickname": "Mellow Capybara",
     "text": "can't believe it's nearly 8",
     "token": "8PG52THbpVZmYEuIT_6X_Q"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-963",
     "sentAtMs": 1794684825366,
     "roomId": "1794387600000-37",
     "memberKey": "m22",
     "nickname": "Plucky Wombat",
     "text": "it's getting cold",
     "token": "yzTu8z5aIx0I3gQbZXuBWC"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-964",
     "sentAtMs": 1794684840374,
     "roomId": "1794387600000-37",
     "memberKey": "m11",
     "nickname": "Mellow Capybara",
     "text": "they're doing the encore",
     "token": "j52ZTxsOx-04t1TZPFS7Kr"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-965",
     "sentAtMs": 1794684850935,
     "roomId": "1794387600000-37",
     "memberKey": "m8",
     "nickname": "Jaunty Lemur",
     "text": "ok that was the best part",
     "token": "ERHizy0Hv11gpNJEY4XmRD"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-966",
     "sentAtMs": 1794684864832,
     "roomId": "1794387600000-37",
     "memberKey": "m8",
     "nickname": "Jaunty Lemur",
     "text": "does anyone have a charger",
     "token": "31ntvZMRg0KhwzRtI-9dYj"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-967",
     "sentAtMs": 1794684878729,
     "roomId": "1794387600000-37",
     "memberKey": "m3",
     "nickname": "Breezy Falcon",
     "text": "is the last bus still 22:40",
     "token": "iJFWpHvkRMLdLxeD_62gQd"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-968",
     "sentAtMs": 1794684893737,
     "roomId": "1794387600000-37",
     "memberKey": "m11",
     "nickname": "Mellow Capybara",
     "text": "omw back",
     "token": "o6oYiVeDJ0c6m8UHfOam6x"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-969",
     "sentAtMs": 1794684898740,
     "roomId": "1794387600000-37",
     "memberKey": "m3",
     "nickname": "Breezy Falcon",
     "text": "if anyone gets lost, meet by the bike racks behind the hot chocolate stand, not the fountain, everyone says the fountain and then nobody can find anyone",
     "token": "zsgiZmIDwAdkTpMP3WHpvF"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-970",
     "sentAtMs": 1794684912081,
     "roomId": "1794387600000-37",
     "memberKey": "m3",
     "nickname": "Breezy Falcon",
     "text": "lol",
     "token": "uWGt0OUNInqtuJ8LUiKnP4"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-971",
     "sentAtMs": 1794684929869,
     "roomId": "1794387600000-37",
     "memberKey": "m17",
     "nickname": "Sunny Kestrel",
     "text": "can't hear anything over the drums",
     "token": "a1dX5oJ0yE4F4E4H560YRN"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-972",
     "sentAtMs": 1794684946545,
     "roomId": "1794387600000-37",
     "memberKey": "m22",
     "nickname": "Plucky Wombat",
     "text": "yes, from the main road",
     "token": "ax5AFKm8v54L1v4Kp4sKVL"
    }
   },
   {
    "kind": "delivered",
    "isOwn": true,
    "message": {
     "id": "1794387600000-973",
     "sentAtMs": 1794684964889,
     "roomId": "1794387600000-37",
     "memberKey": "m14",
     "nickname": "Curious Otter",
     "text": "hot chocolate stand is open again",
     "token": "2Wiem_sO3HMxLLysxwRdTp"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-974",
     "sentAtMs": 1794684966557,
     "roomId": "1794387600000-37",
     "memberKey": "m3",
     "nickname": "Breezy Falcon",
     "text": "x2",
     "token": "ZjXjchMk_VWb9btKMGqZ2Q"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-975",
     "sentAtMs": 1794684987124,
     "roomId": "1794387600000-37",
     "memberKey": "m3",
     "nickname": "Breezy Falcon",
     "text": "dumplings please",
     "token": "GOdskBx7ZIRHL_kK8_faDm"
    }
   },
   {
    "kind": "delivered",
    "isOwn": true,
    "message": {
     "id": "1794387600000-976",
     "sentAtMs": 1794684994906,
     "roomId": "1794387600000-37",
     "memberKey": "m14",
     "nickname": "Curious Otter",
     "text": "they just announced one more show at 8",
     "token": "qmP_XmqIDd6IwFuPpavfiT"
    }
   },
   {
    "kind": "delivered",
    "isOwn": true,
    "message": {
     "id": "1794387600000-977",
     "sentAtMs": 1794685016585,
     "roomId": "1794387600000-37",
     "memberKey": "m14",
     "nickname": "Curious Otter",
     "text": "can't believe it's nearly 8",
     "token": "lqCufEGBSDRV1StjZWmTHr"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-978",
     "sentAtMs": 1794685035484,
     "roomId": "1794387600000-37",
     "memberKey": "m11",
     "nickname": "Mellow Capybara",
     "text": "it's getting cold",
     "token": "9FPywmVHJHcXQOHjzn2y4p"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-979",
     "sentAtMs": 1794685038819,
     "roomId": "1794387600000-37",
     "memberKey": "m17",
     "nickname": "Sunny Kestrel",
     "text": "x2",
     "token": "32pDSQxGKI8QD6bAWTtvDA"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-980",
     "sentAtMs": 1794685042154,
     "roomId": "1794387600000-37",
     "memberKey": "m17",
     "nickname": "Sunny Kestrel",
     "text": "has anyone seen the projection on the clock tower",
     "token": "M70JOmxUjlCozWDpQAxP-a"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-981",
     "sentAtMs": 1794685064389,
     "roomId": "1794387600000-37",
     "memberKey": "m17",
     "nickname": "Sunny Kestrel",
     "text": "brb",
     "token": "vG-YTzBVA7c17FIKPFn8mp"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-982",
     "sentAtMs": 1794685082177,
     "roomId": "1794387600000-37",
     "memberKey": "m11",
     "nickname": "Mellow Capybara",
     "text": "ahaha yes",
     "token": "Nx5pI5FelhIq4CW74GnhVV"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-983",
     "sentAtMs": 1794685084956,
     "roomId": "1794387600000-37",
     "memberKey": "m11",
     "nickname": "Mellow Capybara",
     "text": "can't believe it's nearly 8",
     "token": "g-QuKu96O5ZR4mg4JNzm1g"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-984",
     "sentAtMs": 1794685088847,
     "roomId": "1794387600000-37",
     "memberKey": "m8",
     "nickname": "Jaunty Lemur",
     "text": "ok that was the best part",
     "token": "uyNDIIMrC9FOlJsH-MQGz8"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-985",
     "sentAtMs": 1794685098297,
     "roomId": "1794387600000-37",
     "memberKey": "m22",
     "nickname": "Plucky Wombat",
     "text": "x2",
     "token": "A3n2G7FHKxVyL2_du-51Nq"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-986",
     "sentAtMs": 1794685102188,
     "roomId": "1794387600000-37",
     "memberKey": "m22",
     "nickname": "Plucky Wombat",
     "text": "x2",
     "token": "vlYIFKNMwNB2hKmoHIOkL7"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-987",
     "sentAtMs": 1794685111638,
     "roomId": "1794387600000-37",
     "memberKey": "m3",
     "nickname": "Breezy Falcon",
     "text": "anyone near the gate",
     "token": "M5wjPteJScaWqY5Mn67F7u"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-988",
     "sentAtMs": 1794685115529,
     "roomId": "1794387600000-37",
     "memberKey": "m11",
     "nickname": "Mellow Capybara",
     "text": "dumplings please",
     "token": "LgJs39BumYelqVLe5WY9np"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-989",
     "sentAtMs": 1794685126090,
     "roomId": "1794387600000-37",
     "memberKey": "m22",
     "nickname": "Plucky Wombat",
     "text": "8:30 I think",
     "token": "i2OJm2tRFvNqgpOe2ifUOO"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-990",
     "sentAtMs": 1794685145545,
     "roomId": "1794387600000-37",
     "memberKey": "m22",
     "nickname": "Plucky Wombat",
     "text": "it ran out last year by 7",
     "token": "j7CxfSu79LWw89EHcWrdCN"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-991",
     "sentAtMs": 1794685163333,
     "roomId": "1794387600000-37",
     "memberKey": "m17",
     "nickname": "Sunny Kestrel",
     "text": "battery at 9%",
     "token": "m_tBGX2a53T8iotmFFwoAG"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-992",
     "sentAtMs": 1794685170000,
     "roomId": "1794387600000-37",
     "memberKey": "m17",
     "nickname": "Sunny Kestrel",
     "text": "ahaha yes",
     "token": "rQ5gxzl1meoo778C8Cm8aG"
    }
   }
  ],
  "anotherName": {
   "mayPress": true,
   "asking": false,
   "noMoreHere": false,
   "lastOutcome": null,
   "changesLeft": 3
  },
  "draft": "",
  "isKeyboardOpen": false,
  "namesBeyondTodaysLists": [],
  "notHeldToday": [
   {
    "name": "newBelow",
    "fact": "How many messages arrived below while the reader was reading older ones.",
    "wouldTake": "The list following the reader's scroll position and counting; today every new message scrolls the list to its end."
   },
   {
    "name": "dropped",
    "fact": "How many messages were dropped from the front of the conversation (model.messagesDroppedBefore): the app keeps the newest 300 and drops the rest without a word.",
    "wouldTake": "The message log counting what it dropped (apps/mobile/src/lib/messageLog.ts, MAX_LOG_ENTRIES); today nothing counts them."
   },
   {
    "name": "cueNumber",
    "fact": "A cue number given by the server with each name.",
    "wouldTake": "A protocol change: the server giving each member a number with their name, never twice in a room while a free one is left, and keeping the numbers given in each room as it keeps the names."
   },
   {
    "name": "roomAge",
    "fact": "How long the room has existed, in words (model.room.ageText).",
    "wouldTake": "A sentence of the app's own and the phone's clock; the app shows only the time the room began."
   },
   {
    "name": "changesLeft",
    "fact": "How many name changes are left in this room.",
    "wouldTake": "A protocol change: only the server counts them (NICKNAME_CHANGES_PER_ROOM, 3). The mockups give it as model.another.changesLeft."
   },
   {
    "name": "roomName",
    "fact": "A name for the room (model.room.name): a call sign, a word of the radio alphabet and a number from 1 to 99 other than 69 and 88.",
    "wouldTake": "A room has no name today: the server would give one with the room. The scheme is the owner's (2026-11-14); the ten words and the numbers left out are the lead's default."
   }
  ],
  "ui": {
   "step": null,
   "open": null,
   "readingOlder": {
    "newBelow": 6,
    "lastSeenKey": "1794387600000-986",
    "firstKeyInView": "1794387600000-802",
    "lastKeyInView": "1794387600000-809"
   },
   "nameJustChanged": false,
   "mergeAfterKey": null
  },
  "merge": null,
  "droppedBefore": 212,
  "previous": null,
  "cues": {
   "m3": 0,
   "m5": 1,
   "m8": 2,
   "m9": 3,
   "m11": 4,
   "m12": 5,
   "m14": 6,
   "m17": 7,
   "m19": 8,
   "m22": 9,
   "m25": 10,
   "m27": 11
  },
  "nearest": null,
  "roomName": "Kilo 7"
 },
 {
  "name": "busy-twelve-failed",
  "about": "The same room: the reader's last two messages were refused as too long and not delivered.",
  "nowMs": 1794674400000,
  "connection": "connected",
  "report": {
   "kind": "reported"
  },
  "roomState": {
   "reason": "reply",
   "you": "m14",
   "room": {
    "id": "1794387600000-37",
    "beganAtMs": 1794672130000,
    "members": [
     {
      "memberKey": "m3",
      "nickname": "Breezy Falcon",
      "isLive": true
     },
     {
      "memberKey": "m5",
      "nickname": "Calm Heron",
      "isLive": true
     },
     {
      "memberKey": "m8",
      "nickname": "Jaunty Lemur",
      "isLive": true
     },
     {
      "memberKey": "m9",
      "nickname": "Zippy Gecko",
      "isLive": true
     },
     {
      "memberKey": "m11",
      "nickname": "Mellow Capybara",
      "isLive": true
     },
     {
      "memberKey": "m12",
      "nickname": "Quirky Narwhal",
      "isLive": true
     },
     {
      "memberKey": "m14",
      "nickname": "Curious Otter",
      "isLive": true
     },
     {
      "memberKey": "m17",
      "nickname": "Sunny Kestrel",
      "isLive": true
     },
     {
      "memberKey": "m19",
      "nickname": "Gentle Ibex",
      "isLive": true
     },
     {
      "memberKey": "m22",
      "nickname": "Plucky Wombat",
      "isLive": true
     },
     {
      "memberKey": "m25",
      "nickname": "Steady Puffin",
      "isLive": false
     },
     {
      "memberKey": "m27",
      "nickname": "Whimsical Tapir",
      "isLive": true
     }
    ]
   },
   "arrived": [],
   "left": [],
   "roomsEndedInto": 0,
   "reachM": 150
  },
  "seenNicknames": {
   "m3": "Breezy Falcon",
   "m5": "Calm Heron",
   "m8": "Jaunty Lemur",
   "m9": "Zippy Gecko",
   "m11": "Mellow Capybara",
   "m12": "Quirky Narwhal",
   "m14": "Curious Otter",
   "m17": "Sunny Kestrel",
   "m19": "Gentle Ibex",
   "m22": "Plucky Wombat",
   "m25": "Steady Puffin",
   "m27": "Whimsical Tapir"
  },
  "lines": [
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-401",
     "sentAtMs": 1794673264000,
     "roomId": "1794387600000-37",
     "memberKey": "m3",
     "nickname": "Breezy Falcon",
     "text": "anyone else here for the light show thing?",
     "token": "IYwMPNvavJBFDdl1nxNOth"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-402",
     "sentAtMs": 1794673299000,
     "roomId": "1794387600000-37",
     "memberKey": "m11",
     "nickname": "Mellow Capybara",
     "text": "yes!! been here since 4",
     "token": "ogVdIL0UMz2FR4940AQAGs"
    }
   },
   {
    "kind": "delivered",
    "isOwn": true,
    "message": {
     "id": "1794387600000-403",
     "sentAtMs": 1794673322000,
     "roomId": "1794387600000-37",
     "memberKey": "m14",
     "nickname": "Curious Otter",
     "text": "same, came straight from practice",
     "token": "hMnU5mY8RuF2dhHpdJc0pb"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-404",
     "sentAtMs": 1794673395000,
     "roomId": "1794387600000-37",
     "memberKey": "m17",
     "nickname": "Sunny Kestrel",
     "text": "is it actually starting at 5 or is that a rumour",
     "token": "rAkGj6z9BkWPlZKSji3C4J"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-405",
     "sentAtMs": 1794673428000,
     "roomId": "1794387600000-37",
     "memberKey": "m8",
     "nickname": "Jaunty Lemur",
     "text": "5:30 i think",
     "token": "4rmslXxBqQoP6l5wRSsL9m"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-406",
     "sentAtMs": 1794673435000,
     "roomId": "1794387600000-37",
     "memberKey": "m8",
     "nickname": "Jaunty Lemur",
     "text": "they were still testing the projectors on the library wall",
     "token": "oelKI_eDfCHyDbgy_mkvDk"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-407",
     "sentAtMs": 1794673441000,
     "roomId": "1794387600000-37",
     "memberKey": "m8",
     "nickname": "Jaunty Lemur",
     "text": "it looked amazing even half working",
     "token": "2z6UnoDSZIcAFB-_P8yT0p"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-408",
     "sentAtMs": 1794673530000,
     "roomId": "1794387600000-37",
     "memberKey": "m22",
     "nickname": "Plucky Wombat",
     "text": "lineup is here https://citylights.example.org/programme",
     "token": "nyQb6fvvpAYTnQeTgBY-E_"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-409",
     "sentAtMs": 1794673572000,
     "roomId": "1794387600000-37",
     "memberKey": "m3",
     "nickname": "Breezy Falcon",
     "text": "oh they've got the drumline at 6",
     "token": "EFC_92bqIBrr4B8WJ705LQ"
    }
   },
   {
    "kind": "delivered",
    "isOwn": true,
    "message": {
     "id": "1794387600000-410",
     "sentAtMs": 1794673600000,
     "roomId": "1794387600000-37",
     "memberKey": "m14",
     "nickname": "Curious Otter",
     "text": "wait the school drumline?",
     "token": "7R75GcqXacVqNGcLpmN99n"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-411",
     "sentAtMs": 1794673611000,
     "roomId": "1794387600000-37",
     "memberKey": "m3",
     "nickname": "Breezy Falcon",
     "text": "yeah ours",
     "token": "j3Q-QiVB8nInh8jWL1AoTd"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-412",
     "sentAtMs": 1794673713000,
     "roomId": "1794387600000-37",
     "memberKey": "m11",
     "nickname": "Mellow Capybara",
     "text": "ok so for anyone who hasn't been before: the best spot is the steps by the fountain, not the lawn. the lawn fills up first because it's closest to the food trucks, but you can't see the top half of the library wall from there and that's where most of the projection happens. also bring a jacket, it gets cold fast once the sun's down, and the hot chocolate stand always runs out by about seven, so go early.",
     "token": "MLxKG-nShVXfoYeoaWma7z"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-413",
     "sentAtMs": 1794673742000,
     "roomId": "1794387600000-37",
     "memberKey": "m17",
     "nickname": "Sunny Kestrel",
     "text": "legend",
     "token": "q_u7Ff4D6GrkAF-8ZGR-SZ"
    }
   },
   {
    "kind": "delivered",
    "isOwn": true,
    "message": {
     "id": "1794387600000-414",
     "sentAtMs": 1794673760000,
     "roomId": "1794387600000-37",
     "memberKey": "m14",
     "nickname": "Curious Otter",
     "text": "the fountain steps it is",
     "token": "JuCJIRDtXbxdbcD0DM1H3R"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-415",
     "sentAtMs": 1794673865000,
     "roomId": "1794387600000-37",
     "memberKey": "m22",
     "nickname": "Plucky Wombat",
     "text": "are the food trucks open yet",
     "token": "l4pEJ01KoaxxRzmQNqlRxC"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-416",
     "sentAtMs": 1794673900000,
     "roomId": "1794387600000-37",
     "memberKey": "m8",
     "nickname": "Jaunty Lemur",
     "text": "the dumpling one is",
     "token": "x83rmK1-AJSDHlOlNLCgIY"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-417",
     "sentAtMs": 1794673923000,
     "roomId": "1794387600000-37",
     "memberKey": "m17",
     "nickname": "Sunny Kestrel",
     "text": "queue is already huge",
     "token": "OYLavLUR-Qt0_GJegkk80H"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-418",
     "sentAtMs": 1794674058000,
     "roomId": "1794387600000-37",
     "memberKey": "m3",
     "nickname": "Breezy Falcon",
     "text": "someone save me a spot on the steps pls",
     "token": "ZbGO6kCAIWP5zZcLFTD50k"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-419",
     "sentAtMs": 1794674081000,
     "roomId": "1794387600000-37",
     "memberKey": "m11",
     "nickname": "Mellow Capybara",
     "text": "got you, left side",
     "token": "esxUTq4kbV9D3wSbhzSKSm"
    }
   },
   {
    "kind": "delivered",
    "isOwn": true,
    "message": {
     "id": "1794387600000-420",
     "sentAtMs": 1794674109000,
     "roomId": "1794387600000-37",
     "memberKey": "m14",
     "nickname": "Curious Otter",
     "text": "where's the hot chocolate stand",
     "token": "47GfriH4_GkJm2x9YyzTQK"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-421",
     "sentAtMs": 1794674137000,
     "roomId": "1794387600000-37",
     "memberKey": "m22",
     "nickname": "Plucky Wombat",
     "text": "behind the bike racks",
     "token": "8UidjJeBwktcKiLLQnNzE_"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-422",
     "sentAtMs": 1794674212000,
     "roomId": "1794387600000-37",
     "memberKey": "m17",
     "nickname": "Sunny Kestrel",
     "text": "omw",
     "token": "mixuloIeWsMiSSbvrecvFK"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-423",
     "sentAtMs": 1794674306000,
     "roomId": "1794387600000-37",
     "memberKey": "m8",
     "nickname": "Jaunty Lemur",
     "text": "projectors are on!!",
     "token": "CG21537CGk0wkjO8UEptnn"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-424",
     "sentAtMs": 1794674351000,
     "roomId": "1794387600000-37",
     "memberKey": "m3",
     "nickname": "Breezy Falcon",
     "text": "it's starting early??",
     "token": "xmBsyg1huV8DqRYZmAXur8"
    }
   },
   {
    "kind": "refused",
    "token": "bQyAsi6B3g54pcjctEko8-",
    "text": "ok I'm writing this down before I forget because last year was chaos: if we get separated, the meeting point is the bike racks behind the hot chocolate stand, not the fountain, because the fountain is where everyone says to meet and you can't find anyone there. if your phone dies, stay at the bike racks until half eight. the drumline usually walks through the crowd near the end so don't stand on the path or you'll get swept along with them. the last bus from the main road is at 22:40 and it fills up, so leave by 22:20 if you need it. and someone please remember the spare battery this time, I mean it, every year.",
    "code": "TOO_LONG"
   },
   {
    "kind": "notDelivered",
    "token": "vN__kvCzk_Ze3GSlSxbRaE",
    "text": "is the drumline before or after the projections?"
   }
  ],
  "anotherName": {
   "mayPress": true,
   "asking": false,
   "noMoreHere": false,
   "lastOutcome": null,
   "changesLeft": 3
  },
  "draft": "",
  "isKeyboardOpen": false,
  "namesBeyondTodaysLists": [],
  "notHeldToday": [
   {
    "name": "ownLineTime",
    "fact": "A time on the reader's own unsent line (sending, sent, refused, not delivered).",
    "wouldTake": "The message log keeping the time each own line was made; it keeps none today (apps/mobile/src/lib/messageLog.ts)."
   },
   {
    "name": "lengthLeft",
    "fact": "How many characters are left before the 500-character limit.",
    "wouldTake": "The app holding the server's MAX_MESSAGE_LENGTH; today it learns of the limit only from a refusal."
   },
   {
    "name": "whyNotDelivered",
    "fact": "Whether a message marked not delivered did reach the room.",
    "wouldTake": "Nothing the app can know: no answer came in time, and the delivered copy, if it comes, replaces the line."
   },
   {
    "name": "retry",
    "fact": "Trying a failed message again, on the message itself.",
    "wouldTake": "The app sending the line's text again with a new token; today a failed line stays as it is and nothing sends it again."
   },
   {
    "name": "cueNumber",
    "fact": "A cue number given by the server with each name.",
    "wouldTake": "A protocol change: the server giving each member a number with their name, never twice in a room while a free one is left, and keeping the numbers given in each room as it keeps the names."
   },
   {
    "name": "roomAge",
    "fact": "How long the room has existed, in words (model.room.ageText).",
    "wouldTake": "A sentence of the app's own and the phone's clock; the app shows only the time the room began."
   },
   {
    "name": "changesLeft",
    "fact": "How many name changes are left in this room.",
    "wouldTake": "A protocol change: only the server counts them (NICKNAME_CHANGES_PER_ROOM, 3). The mockups give it as model.another.changesLeft."
   },
   {
    "name": "roomName",
    "fact": "A name for the room (model.room.name): a call sign, a word of the radio alphabet and a number from 1 to 99 other than 69 and 88.",
    "wouldTake": "A room has no name today: the server would give one with the room. The scheme is the owner's (2026-11-14); the ten words and the numbers left out are the lead's default."
   }
  ],
  "ui": {
   "step": null,
   "open": null,
   "readingOlder": null,
   "nameJustChanged": false,
   "mergeAfterKey": null
  },
  "merge": null,
  "droppedBefore": 0,
  "previous": null,
  "cues": {
   "m3": 0,
   "m5": 1,
   "m8": 2,
   "m9": 3,
   "m11": 4,
   "m12": 5,
   "m14": 6,
   "m17": 7,
   "m19": 8,
   "m22": 9,
   "m25": 10,
   "m27": 11
  },
  "nearest": null,
  "roomName": "Kilo 7"
 },
 {
  "name": "two-hundred",
  "about": "A room of 200 at the size cap (1 km or more), with a fast conversation among many members.",
  "nowMs": 1794674400000,
  "connection": "connected",
  "report": {
   "kind": "reported"
  },
  "roomState": {
   "reason": "reply",
   "you": "m14",
   "room": {
    "id": "1794387600000-12",
    "beganAtMs": 1794643800000,
    "members": [
     {
      "memberKey": "m1",
      "nickname": "Cordial Bumblebee",
      "isLive": true
     },
     {
      "memberKey": "m2",
      "nickname": "Joyous Swan",
      "isLive": true
     },
     {
      "memberKey": "m4",
      "nickname": "Buoyant Gazelle",
      "isLive": true
     },
     {
      "memberKey": "m5",
      "nickname": "Helpful Hedgehog",
      "isLive": true
     },
     {
      "memberKey": "m6",
      "nickname": "Friendly Aardvark",
      "isLive": false
     },
     {
      "memberKey": "m7",
      "nickname": "Lively Narwhal",
      "isLive": true
     },
     {
      "memberKey": "m8",
      "nickname": "Merry Elk",
      "isLive": true
     },
     {
      "memberKey": "m9",
      "nickname": "Elated Iguana",
      "isLive": true
     },
     {
      "memberKey": "m13",
      "nickname": "Energetic Ibex",
      "isLive": true
     },
     {
      "memberKey": "m14",
      "nickname": "Daring Pangolin",
      "isLive": true
     },
     {
      "memberKey": "m15",
      "nickname": "Fearless Heron",
      "isLive": false
     },
     {
      "memberKey": "m18",
      "nickname": "Sunny Platypus",
      "isLive": true
     },
     {
      "memberKey": "m20",
      "nickname": "Polite Axolotl",
      "isLive": true
     },
     {
      "memberKey": "m21",
      "nickname": "Resolute Raven",
      "isLive": true
     },
     {
      "memberKey": "m22",
      "nickname": "Mellow Falcon",
      "isLive": true
     },
     {
      "memberKey": "m23",
      "nickname": "Quirky Fennec",
      "isLive": true
     },
     {
      "memberKey": "m24",
      "nickname": "Mindful Marten",
      "isLive": true
     },
     {
      "memberKey": "m25",
      "nickname": "Hopeful Ibex",
      "isLive": true
     },
     {
      "memberKey": "m27",
      "nickname": "Helpful Turtle",
      "isLive": true
     },
     {
      "memberKey": "m28",
      "nickname": "Lucky Lemur",
      "isLive": false
     },
     {
      "memberKey": "m29",
      "nickname": "Poised Reindeer",
      "isLive": false
     },
     {
      "memberKey": "m32",
      "nickname": "Cordial Lion",
      "isLive": true
     },
     {
      "memberKey": "m33",
      "nickname": "Kind Turtle",
      "isLive": true
     },
     {
      "memberKey": "m34",
      "nickname": "Kind Lark",
      "isLive": true
     },
     {
      "memberKey": "m36",
      "nickname": "Sincere Salamander",
      "isLive": true
     },
     {
      "memberKey": "m40",
      "nickname": "Friendly Pony",
      "isLive": true
     },
     {
      "memberKey": "m41",
      "nickname": "Grateful Flamingo",
      "isLive": true
     },
     {
      "memberKey": "m42",
      "nickname": "Steady Stork",
      "isLive": true
     },
     {
      "memberKey": "m43",
      "nickname": "Swift Falcon",
      "isLive": true
     },
     {
      "memberKey": "m46",
      "nickname": "Peppy Seahorse",
      "isLive": true
     },
     {
      "memberKey": "m48",
      "nickname": "Poised Flamingo",
      "isLive": true
     },
     {
      "memberKey": "m49",
      "nickname": "Tranquil Firefly",
      "isLive": true
     },
     {
      "memberKey": "m50",
      "nickname": "Gracious Tapir",
      "isLive": true
     },
     {
      "memberKey": "m52",
      "nickname": "Trusty Stork",
      "isLive": true
     },
     {
      "memberKey": "m55",
      "nickname": "Lucky Osprey",
      "isLive": true
     },
     {
      "memberKey": "m57",
      "nickname": "Cheerful Gecko",
      "isLive": true
     },
     {
      "memberKey": "m59",
      "nickname": "Brisk Seal",
      "isLive": true
     },
     {
      "memberKey": "m60",
      "nickname": "Carefree Seal",
      "isLive": false
     },
     {
      "memberKey": "m61",
      "nickname": "Tranquil Eagle",
      "isLive": true
     },
     {
      "memberKey": "m62",
      "nickname": "Joyous Chipmunk",
      "isLive": true
     },
     {
      "memberKey": "m64",
      "nickname": "Daring Iguana",
      "isLive": true
     },
     {
      "memberKey": "m67",
      "nickname": "Blissful Bison",
      "isLive": false
     },
     {
      "memberKey": "m70",
      "nickname": "Lively Butterfly",
      "isLive": true
     },
     {
      "memberKey": "m73",
      "nickname": "Vigilant Kestrel",
      "isLive": true
     },
     {
      "memberKey": "m76",
      "nickname": "Gracious Lion",
      "isLive": true
     },
     {
      "memberKey": "m80",
      "nickname": "Rested Koala",
      "isLive": true
     },
     {
      "memberKey": "m81",
      "nickname": "Quirky Finch",
      "isLive": true
     },
     {
      "memberKey": "m83",
      "nickname": "Lively Marten",
      "isLive": true
     },
     {
      "memberKey": "m85",
      "nickname": "Gleeful Lemur",
      "isLive": false
     },
     {
      "memberKey": "m87",
      "nickname": "Helpful Kestrel",
      "isLive": true
     },
     {
      "memberKey": "m88",
      "nickname": "Peppy Starling",
      "isLive": true
     },
     {
      "memberKey": "m89",
      "nickname": "Plucky Porcupine",
      "isLive": true
     },
     {
      "memberKey": "m92",
      "nickname": "Earnest Gazelle",
      "isLive": true
     },
     {
      "memberKey": "m93",
      "nickname": "Mellow Mustang",
      "isLive": true
     },
     {
      "memberKey": "m94",
      "nickname": "Stalwart Pony",
      "isLive": true
     },
     {
      "memberKey": "m97",
      "nickname": "Curious Lemur",
      "isLive": true
     },
     {
      "memberKey": "m101",
      "nickname": "Bold Gecko",
      "isLive": true
     },
     {
      "memberKey": "m102",
      "nickname": "Energetic Llama",
      "isLive": true
     },
     {
      "memberKey": "m104",
      "nickname": "Honest Marten",
      "isLive": false
     },
     {
      "memberKey": "m105",
      "nickname": "Patient Hedgehog",
      "isLive": true
     },
     {
      "memberKey": "m107",
      "nickname": "Relaxed Tiger",
      "isLive": false
     },
     {
      "memberKey": "m108",
      "nickname": "Glad Magpie",
      "isLive": false
     },
     {
      "memberKey": "m109",
      "nickname": "Fervent Tortoise",
      "isLive": true
     },
     {
      "memberKey": "m110",
      "nickname": "Diligent Marten",
      "isLive": true
     },
     {
      "memberKey": "m113",
      "nickname": "Peaceful Elk",
      "isLive": false
     },
     {
      "memberKey": "m115",
      "nickname": "Diligent Leopard",
      "isLive": true
     },
     {
      "memberKey": "m116",
      "nickname": "Relaxed Stingray",
      "isLive": true
     },
     {
      "memberKey": "m117",
      "nickname": "Quirky Hedgehog",
      "isLive": true
     },
     {
      "memberKey": "m118",
      "nickname": "Eager Condor",
      "isLive": true
     },
     {
      "memberKey": "m119",
      "nickname": "Resolute Jaguar",
      "isLive": true
     },
     {
      "memberKey": "m120",
      "nickname": "Brave Tapir",
      "isLive": true
     },
     {
      "memberKey": "m121",
      "nickname": "Harmonious Meerkat",
      "isLive": true
     },
     {
      "memberKey": "m124",
      "nickname": "Diligent Osprey",
      "isLive": true
     },
     {
      "memberKey": "m125",
      "nickname": "Poised Finch",
      "isLive": false
     },
     {
      "memberKey": "m126",
      "nickname": "Joyful Puffin",
      "isLive": true
     },
     {
      "memberKey": "m127",
      "nickname": "Placid Beetle",
      "isLive": true
     },
     {
      "memberKey": "m128",
      "nickname": "Intrepid Lion",
      "isLive": true
     },
     {
      "memberKey": "m131",
      "nickname": "Candid Sparrow",
      "isLive": true
     },
     {
      "memberKey": "m132",
      "nickname": "Keen Mongoose",
      "isLive": true
     },
     {
      "memberKey": "m133",
      "nickname": "Joyful Pangolin",
      "isLive": true
     },
     {
      "memberKey": "m135",
      "nickname": "Plucky Dolphin",
      "isLive": false
     },
     {
      "memberKey": "m139",
      "nickname": "Festive Marten",
      "isLive": true
     },
     {
      "memberKey": "m142",
      "nickname": "Festive Iguana",
      "isLive": true
     },
     {
      "memberKey": "m143",
      "nickname": "Energetic Starling",
      "isLive": true
     },
     {
      "memberKey": "m145",
      "nickname": "Tireless Jaguar",
      "isLive": true
     },
     {
      "memberKey": "m147",
      "nickname": "Jaunty Pelican",
      "isLive": false
     },
     {
      "memberKey": "m149",
      "nickname": "Diligent Butterfly",
      "isLive": true
     },
     {
      "memberKey": "m152",
      "nickname": "Peaceful Kestrel",
      "isLive": true
     },
     {
      "memberKey": "m153",
      "nickname": "Rested Ibex",
      "isLive": true
     },
     {
      "memberKey": "m154",
      "nickname": "Swift Mustang",
      "isLive": true
     },
     {
      "memberKey": "m155",
      "nickname": "Fervent Kestrel",
      "isLive": true
     },
     {
      "memberKey": "m157",
      "nickname": "Resolute Butterfly",
      "isLive": true
     },
     {
      "memberKey": "m158",
      "nickname": "Honest Magpie",
      "isLive": true
     },
     {
      "memberKey": "m160",
      "nickname": "Valiant Hamster",
      "isLive": true
     },
     {
      "memberKey": "m163",
      "nickname": "Serene Caribou",
      "isLive": true
     },
     {
      "memberKey": "m164",
      "nickname": "Content Zebra",
      "isLive": true
     },
     {
      "memberKey": "m165",
      "nickname": "Upbeat Sparrow",
      "isLive": true
     },
     {
      "memberKey": "m167",
      "nickname": "Content Iguana",
      "isLive": false
     },
     {
      "memberKey": "m168",
      "nickname": "Jaunty Tortoise",
      "isLive": false
     },
     {
      "memberKey": "m169",
      "nickname": "Chirpy Ibex",
      "isLive": false
     },
     {
      "memberKey": "m171",
      "nickname": "Wandering Wallaby",
      "isLive": true
     },
     {
      "memberKey": "m172",
      "nickname": "Diligent Panther",
      "isLive": true
     },
     {
      "memberKey": "m175",
      "nickname": "Merry Tiger",
      "isLive": true
     },
     {
      "memberKey": "m177",
      "nickname": "Content Pelican",
      "isLive": true
     },
     {
      "memberKey": "m178",
      "nickname": "Swift Parrot",
      "isLive": true
     },
     {
      "memberKey": "m179",
      "nickname": "Trusty Heron",
      "isLive": false
     },
     {
      "memberKey": "m182",
      "nickname": "Welcoming Condor",
      "isLive": true
     },
     {
      "memberKey": "m183",
      "nickname": "Polite Toucan",
      "isLive": true
     },
     {
      "memberKey": "m184",
      "nickname": "Bustling Stoat",
      "isLive": true
     },
     {
      "memberKey": "m186",
      "nickname": "Placid Dove",
      "isLive": true
     },
     {
      "memberKey": "m187",
      "nickname": "Kind Wombat",
      "isLive": true
     },
     {
      "memberKey": "m188",
      "nickname": "Rested Swan",
      "isLive": true
     },
     {
      "memberKey": "m190",
      "nickname": "Zippy Eagle",
      "isLive": true
     },
     {
      "memberKey": "m191",
      "nickname": "Kind Badger",
      "isLive": true
     },
     {
      "memberKey": "m192",
      "nickname": "Serene Dove",
      "isLive": true
     },
     {
      "memberKey": "m194",
      "nickname": "Amiable Stingray",
      "isLive": true
     },
     {
      "memberKey": "m195",
      "nickname": "Zany Otter",
      "isLive": false
     },
     {
      "memberKey": "m196",
      "nickname": "Kind Gazelle",
      "isLive": true
     },
     {
      "memberKey": "m197",
      "nickname": "Carefree Porcupine",
      "isLive": false
     },
     {
      "memberKey": "m198",
      "nickname": "Vigilant Pelican",
      "isLive": true
     },
     {
      "memberKey": "m203",
      "nickname": "Pleasant Newt",
      "isLive": true
     },
     {
      "memberKey": "m204",
      "nickname": "Tranquil Dolphin",
      "isLive": true
     },
     {
      "memberKey": "m205",
      "nickname": "Intrepid Beetle",
      "isLive": true
     },
     {
      "memberKey": "m206",
      "nickname": "Mindful Bison",
      "isLive": true
     },
     {
      "memberKey": "m208",
      "nickname": "Fearless Gecko",
      "isLive": false
     },
     {
      "memberKey": "m209",
      "nickname": "Caring Butterfly",
      "isLive": true
     },
     {
      "memberKey": "m210",
      "nickname": "Wistful Salamander",
      "isLive": false
     },
     {
      "memberKey": "m211",
      "nickname": "Spirited Lark",
      "isLive": true
     },
     {
      "memberKey": "m214",
      "nickname": "Fervent Hedgehog",
      "isLive": false
     },
     {
      "memberKey": "m216",
      "nickname": "Thoughtful Lynx",
      "isLive": true
     },
     {
      "memberKey": "m218",
      "nickname": "Daring Wren",
      "isLive": true
     },
     {
      "memberKey": "m220",
      "nickname": "Cordial Fennec",
      "isLive": true
     },
     {
      "memberKey": "m221",
      "nickname": "Cordial Robin",
      "isLive": true
     },
     {
      "memberKey": "m222",
      "nickname": "Dauntless Heron",
      "isLive": false
     },
     {
      "memberKey": "m223",
      "nickname": "Breezy Iguana",
      "isLive": true
     },
     {
      "memberKey": "m225",
      "nickname": "Warm Mongoose",
      "isLive": true
     },
     {
      "memberKey": "m227",
      "nickname": "Peppy Mantis",
      "isLive": true
     },
     {
      "memberKey": "m228",
      "nickname": "Plucky Pony",
      "isLive": true
     },
     {
      "memberKey": "m229",
      "nickname": "Bold Salamander",
      "isLive": true
     },
     {
      "memberKey": "m230",
      "nickname": "Heroic Panda",
      "isLive": false
     },
     {
      "memberKey": "m231",
      "nickname": "Welcoming Axolotl",
      "isLive": true
     },
     {
      "memberKey": "m232",
      "nickname": "Diligent Tortoise",
      "isLive": true
     },
     {
      "memberKey": "m233",
      "nickname": "Warm Platypus",
      "isLive": true
     },
     {
      "memberKey": "m234",
      "nickname": "Placid Octopus",
      "isLive": true
     },
     {
      "memberKey": "m235",
      "nickname": "Dynamic Lark",
      "isLive": true
     },
     {
      "memberKey": "m237",
      "nickname": "Elated Quokka",
      "isLive": true
     },
     {
      "memberKey": "m239",
      "nickname": "Resolute Swan",
      "isLive": true
     },
     {
      "memberKey": "m240",
      "nickname": "Honest Aardvark",
      "isLive": false
     },
     {
      "memberKey": "m241",
      "nickname": "Kind Anteater",
      "isLive": true
     },
     {
      "memberKey": "m242",
      "nickname": "Gleeful Okapi",
      "isLive": true
     },
     {
      "memberKey": "m243",
      "nickname": "Peppy Sparrow",
      "isLive": true
     },
     {
      "memberKey": "m246",
      "nickname": "Determined Pelican",
      "isLive": true
     },
     {
      "memberKey": "m249",
      "nickname": "Buoyant Seal",
      "isLive": true
     },
     {
      "memberKey": "m250",
      "nickname": "Diligent Swan",
      "isLive": true
     },
     {
      "memberKey": "m251",
      "nickname": "Whimsical Squirrel",
      "isLive": true
     },
     {
      "memberKey": "m252",
      "nickname": "Whimsical Parrot",
      "isLive": true
     },
     {
      "memberKey": "m253",
      "nickname": "Swift Tiger",
      "isLive": true
     },
     {
      "memberKey": "m254",
      "nickname": "Jaunty Elk",
      "isLive": true
     },
     {
      "memberKey": "m255",
      "nickname": "Quirky Dragonfly",
      "isLive": false
     },
     {
      "memberKey": "m256",
      "nickname": "Welcoming Wombat",
      "isLive": false
     },
     {
      "memberKey": "m257",
      "nickname": "Grateful Mustang",
      "isLive": true
     },
     {
      "memberKey": "m258",
      "nickname": "Stalwart Anteater",
      "isLive": true
     },
     {
      "memberKey": "m259",
      "nickname": "Candid Porcupine",
      "isLive": true
     },
     {
      "memberKey": "m260",
      "nickname": "Tireless Heron",
      "isLive": true
     },
     {
      "memberKey": "m261",
      "nickname": "Buoyant Octopus",
      "isLive": false
     },
     {
      "memberKey": "m262",
      "nickname": "Plucky Reindeer",
      "isLive": true
     },
     {
      "memberKey": "m264",
      "nickname": "Serene Tiger",
      "isLive": true
     },
     {
      "memberKey": "m267",
      "nickname": "Cordial Deer",
      "isLive": false
     },
     {
      "memberKey": "m269",
      "nickname": "Thoughtful Butterfly",
      "isLive": false
     },
     {
      "memberKey": "m270",
      "nickname": "Gleeful Dove",
      "isLive": true
     },
     {
      "memberKey": "m271",
      "nickname": "Caring Cricket",
      "isLive": true
     },
     {
      "memberKey": "m273",
      "nickname": "Energetic Caribou",
      "isLive": true
     },
     {
      "memberKey": "m274",
      "nickname": "Keen Swan",
      "isLive": false
     },
     {
      "memberKey": "m275",
      "nickname": "Tireless Wren",
      "isLive": true
     },
     {
      "memberKey": "m276",
      "nickname": "Humble Swan",
      "isLive": true
     },
     {
      "memberKey": "m277",
      "nickname": "Jaunty Koala",
      "isLive": true
     },
     {
      "memberKey": "m278",
      "nickname": "Chirpy Pelican",
      "isLive": true
     },
     {
      "memberKey": "m279",
      "nickname": "Festive Stoat",
      "isLive": true
     },
     {
      "memberKey": "m280",
      "nickname": "Helpful Mantis",
      "isLive": true
     },
     {
      "memberKey": "m281",
      "nickname": "Buoyant Eagle",
      "isLive": true
     },
     {
      "memberKey": "m282",
      "nickname": "Keen Tiger",
      "isLive": true
     },
     {
      "memberKey": "m284",
      "nickname": "Lively Bumblebee",
      "isLive": true
     },
     {
      "memberKey": "m286",
      "nickname": "Loyal Magpie",
      "isLive": true
     },
     {
      "memberKey": "m287",
      "nickname": "Wandering Marten",
      "isLive": true
     },
     {
      "memberKey": "m292",
      "nickname": "Cordial Firefly",
      "isLive": true
     },
     {
      "memberKey": "m293",
      "nickname": "Honest Badger",
      "isLive": false
     },
     {
      "memberKey": "m294",
      "nickname": "Fervent Iguana",
      "isLive": true
     },
     {
      "memberKey": "m295",
      "nickname": "Chirpy Flamingo",
      "isLive": true
     },
     {
      "memberKey": "m297",
      "nickname": "Determined Robin",
      "isLive": true
     },
     {
      "memberKey": "m299",
      "nickname": "Resolute Fennec",
      "isLive": true
     },
     {
      "memberKey": "m303",
      "nickname": "Brisk Firefly",
      "isLive": true
     },
     {
      "memberKey": "m305",
      "nickname": "Gentle Beetle",
      "isLive": false
     },
     {
      "memberKey": "m306",
      "nickname": "Honest Caribou",
      "isLive": true
     },
     {
      "memberKey": "m307",
      "nickname": "Energetic Lynx",
      "isLive": true
     },
     {
      "memberKey": "m313",
      "nickname": "Fearless Mongoose",
      "isLive": true
     },
     {
      "memberKey": "m315",
      "nickname": "Jaunty Bumblebee",
      "isLive": true
     },
     {
      "memberKey": "m316",
      "nickname": "Upbeat Tortoise",
      "isLive": true
     },
     {
      "memberKey": "m317",
      "nickname": "Jaunty Kestrel",
      "isLive": true
     },
     {
      "memberKey": "m319",
      "nickname": "Keen Porcupine",
      "isLive": false
     },
     {
      "memberKey": "m320",
      "nickname": "Trusty Marten",
      "isLive": true
     }
    ]
   },
   "arrived": [],
   "left": [],
   "roomsEndedInto": 0,
   "reachM": 1000
  },
  "seenNicknames": {
   "m1": "Cordial Bumblebee",
   "m2": "Joyous Swan",
   "m4": "Buoyant Gazelle",
   "m5": "Helpful Hedgehog",
   "m6": "Friendly Aardvark",
   "m7": "Lively Narwhal",
   "m8": "Merry Elk",
   "m9": "Elated Iguana",
   "m13": "Energetic Ibex",
   "m14": "Daring Pangolin",
   "m15": "Fearless Heron",
   "m18": "Sunny Platypus",
   "m20": "Polite Axolotl",
   "m21": "Resolute Raven",
   "m22": "Mellow Falcon",
   "m23": "Quirky Fennec",
   "m24": "Mindful Marten",
   "m25": "Hopeful Ibex",
   "m27": "Helpful Turtle",
   "m28": "Lucky Lemur",
   "m29": "Poised Reindeer",
   "m32": "Cordial Lion",
   "m33": "Kind Turtle",
   "m34": "Kind Lark",
   "m36": "Sincere Salamander",
   "m40": "Friendly Pony",
   "m41": "Grateful Flamingo",
   "m42": "Steady Stork",
   "m43": "Swift Falcon",
   "m46": "Peppy Seahorse",
   "m48": "Poised Flamingo",
   "m49": "Tranquil Firefly",
   "m50": "Gracious Tapir",
   "m52": "Trusty Stork",
   "m55": "Lucky Osprey",
   "m57": "Cheerful Gecko",
   "m59": "Brisk Seal",
   "m60": "Carefree Seal",
   "m61": "Tranquil Eagle",
   "m62": "Joyous Chipmunk",
   "m64": "Daring Iguana",
   "m67": "Blissful Bison",
   "m70": "Lively Butterfly",
   "m73": "Vigilant Kestrel",
   "m76": "Gracious Lion",
   "m80": "Rested Koala",
   "m81": "Quirky Finch",
   "m83": "Lively Marten",
   "m85": "Gleeful Lemur",
   "m87": "Helpful Kestrel",
   "m88": "Peppy Starling",
   "m89": "Plucky Porcupine",
   "m92": "Earnest Gazelle",
   "m93": "Mellow Mustang",
   "m94": "Stalwart Pony",
   "m97": "Curious Lemur",
   "m101": "Bold Gecko",
   "m102": "Energetic Llama",
   "m104": "Honest Marten",
   "m105": "Patient Hedgehog",
   "m107": "Relaxed Tiger",
   "m108": "Glad Magpie",
   "m109": "Fervent Tortoise",
   "m110": "Diligent Marten",
   "m113": "Peaceful Elk",
   "m115": "Diligent Leopard",
   "m116": "Relaxed Stingray",
   "m117": "Quirky Hedgehog",
   "m118": "Eager Condor",
   "m119": "Resolute Jaguar",
   "m120": "Brave Tapir",
   "m121": "Harmonious Meerkat",
   "m124": "Diligent Osprey",
   "m125": "Poised Finch",
   "m126": "Joyful Puffin",
   "m127": "Placid Beetle",
   "m128": "Intrepid Lion",
   "m131": "Candid Sparrow",
   "m132": "Keen Mongoose",
   "m133": "Joyful Pangolin",
   "m135": "Plucky Dolphin",
   "m139": "Festive Marten",
   "m142": "Festive Iguana",
   "m143": "Energetic Starling",
   "m145": "Tireless Jaguar",
   "m147": "Jaunty Pelican",
   "m149": "Diligent Butterfly",
   "m152": "Peaceful Kestrel",
   "m153": "Rested Ibex",
   "m154": "Swift Mustang",
   "m155": "Fervent Kestrel",
   "m157": "Resolute Butterfly",
   "m158": "Honest Magpie",
   "m160": "Valiant Hamster",
   "m163": "Serene Caribou",
   "m164": "Content Zebra",
   "m165": "Upbeat Sparrow",
   "m167": "Content Iguana",
   "m168": "Jaunty Tortoise",
   "m169": "Chirpy Ibex",
   "m171": "Wandering Wallaby",
   "m172": "Diligent Panther",
   "m175": "Merry Tiger",
   "m177": "Content Pelican",
   "m178": "Swift Parrot",
   "m179": "Trusty Heron",
   "m182": "Welcoming Condor",
   "m183": "Polite Toucan",
   "m184": "Bustling Stoat",
   "m186": "Placid Dove",
   "m187": "Kind Wombat",
   "m188": "Rested Swan",
   "m190": "Zippy Eagle",
   "m191": "Kind Badger",
   "m192": "Serene Dove",
   "m194": "Amiable Stingray",
   "m195": "Zany Otter",
   "m196": "Kind Gazelle",
   "m197": "Carefree Porcupine",
   "m198": "Vigilant Pelican",
   "m203": "Pleasant Newt",
   "m204": "Tranquil Dolphin",
   "m205": "Intrepid Beetle",
   "m206": "Mindful Bison",
   "m208": "Fearless Gecko",
   "m209": "Caring Butterfly",
   "m210": "Wistful Salamander",
   "m211": "Spirited Lark",
   "m214": "Fervent Hedgehog",
   "m216": "Thoughtful Lynx",
   "m218": "Daring Wren",
   "m220": "Cordial Fennec",
   "m221": "Cordial Robin",
   "m222": "Dauntless Heron",
   "m223": "Breezy Iguana",
   "m225": "Warm Mongoose",
   "m227": "Peppy Mantis",
   "m228": "Plucky Pony",
   "m229": "Bold Salamander",
   "m230": "Heroic Panda",
   "m231": "Welcoming Axolotl",
   "m232": "Diligent Tortoise",
   "m233": "Warm Platypus",
   "m234": "Placid Octopus",
   "m235": "Dynamic Lark",
   "m237": "Elated Quokka",
   "m239": "Resolute Swan",
   "m240": "Honest Aardvark",
   "m241": "Kind Anteater",
   "m242": "Gleeful Okapi",
   "m243": "Peppy Sparrow",
   "m246": "Determined Pelican",
   "m249": "Buoyant Seal",
   "m250": "Diligent Swan",
   "m251": "Whimsical Squirrel",
   "m252": "Whimsical Parrot",
   "m253": "Swift Tiger",
   "m254": "Jaunty Elk",
   "m255": "Quirky Dragonfly",
   "m256": "Welcoming Wombat",
   "m257": "Grateful Mustang",
   "m258": "Stalwart Anteater",
   "m259": "Candid Porcupine",
   "m260": "Tireless Heron",
   "m261": "Buoyant Octopus",
   "m262": "Plucky Reindeer",
   "m264": "Serene Tiger",
   "m267": "Cordial Deer",
   "m269": "Thoughtful Butterfly",
   "m270": "Gleeful Dove",
   "m271": "Caring Cricket",
   "m273": "Energetic Caribou",
   "m274": "Keen Swan",
   "m275": "Tireless Wren",
   "m276": "Humble Swan",
   "m277": "Jaunty Koala",
   "m278": "Chirpy Pelican",
   "m279": "Festive Stoat",
   "m280": "Helpful Mantis",
   "m281": "Buoyant Eagle",
   "m282": "Keen Tiger",
   "m284": "Lively Bumblebee",
   "m286": "Loyal Magpie",
   "m287": "Wandering Marten",
   "m292": "Cordial Firefly",
   "m293": "Honest Badger",
   "m294": "Fervent Iguana",
   "m295": "Chirpy Flamingo",
   "m297": "Determined Robin",
   "m299": "Resolute Fennec",
   "m303": "Brisk Firefly",
   "m305": "Gentle Beetle",
   "m306": "Honest Caribou",
   "m307": "Energetic Lynx",
   "m313": "Fearless Mongoose",
   "m315": "Jaunty Bumblebee",
   "m316": "Upbeat Tortoise",
   "m317": "Jaunty Kestrel",
   "m319": "Keen Porcupine",
   "m320": "Trusty Marten"
  },
  "lines": [
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-434",
     "sentAtMs": 1794674165278,
     "roomId": "1794387600000-12",
     "memberKey": "m34",
     "nickname": "Kind Lark",
     "text": "someone dropped keys by the barrier",
     "token": "rRXHQgq43U0kjQPQuDTiL_"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-435",
     "sentAtMs": 1794674169726,
     "roomId": "1794387600000-12",
     "memberKey": "m2",
     "nickname": "Joyous Swan",
     "text": "WHERE is the stage",
     "token": "ic2VJ-qrPSIBSHcBRuAM5r"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-436",
     "sentAtMs": 1794674172791,
     "roomId": "1794387600000-12",
     "memberKey": "m27",
     "nickname": "Helpful Turtle",
     "text": "LET'S GO",
     "token": "RCVmCCR2En6py1GDzDmTdQ"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-437",
     "sentAtMs": 1794674177266,
     "roomId": "1794387600000-12",
     "memberKey": "m76",
     "nickname": "Gracious Lion",
     "text": "LET'S GO",
     "token": "drM2lVsNzpgJ3DH9u6CRm0"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-438",
     "sentAtMs": 1794674179654,
     "roomId": "1794387600000-12",
     "memberKey": "m33",
     "nickname": "Kind Turtle",
     "text": "is this the last song?",
     "token": "PFlhdLyYWLDccAl00pFOmH"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-439",
     "sentAtMs": 1794674184785,
     "roomId": "1794387600000-12",
     "memberKey": "m109",
     "nickname": "Fervent Tortoise",
     "text": "LET'S GO",
     "token": "_9712dKIXEt0ZI6dwXggEx"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-440",
     "sentAtMs": 1794674188137,
     "roomId": "1794387600000-12",
     "memberKey": "m52",
     "nickname": "Trusty Stork",
     "text": "anyone got a charger",
     "token": "OCcFqySBs51jcJOrkW21YI"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-441",
     "sentAtMs": 1794674191946,
     "roomId": "1794387600000-12",
     "memberKey": "m92",
     "nickname": "Earnest Gazelle",
     "text": "the queue for water is shorter on the left",
     "token": "a_kBd5M2J-itQAqhESIPky"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-442",
     "sentAtMs": 1794674196951,
     "roomId": "1794387600000-12",
     "memberKey": "m2",
     "nickname": "Joyous Swan",
     "text": "anyone got a charger",
     "token": "d3Ef6uNZT6ArgwSBDmBHEf"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-443",
     "sentAtMs": 1794674202525,
     "roomId": "1794387600000-12",
     "memberKey": "m57",
     "nickname": "Cheerful Gecko",
     "text": "WHERE is the stage",
     "token": "piC47F7lzG8khSIMqPxUyB"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-444",
     "sentAtMs": 1794674207046,
     "roomId": "1794387600000-12",
     "memberKey": "m117",
     "nickname": "Quirky Hedgehog",
     "text": "the lights!!!",
     "token": "uBCkiREU3luIg5q-4VU4AQ"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-445",
     "sentAtMs": 1794674211657,
     "roomId": "1794387600000-12",
     "memberKey": "m62",
     "nickname": "Joyous Chipmunk",
     "text": "worth it",
     "token": "JgWfpUh4wHl0BIY6-ofgeT"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-446",
     "sentAtMs": 1794674215944,
     "roomId": "1794387600000-12",
     "memberKey": "m49",
     "nickname": "Tranquil Firefly",
     "text": "this is so loud",
     "token": "l5gvHY0DDRzCmLam73Abkn"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-447",
     "sentAtMs": 1794674221936,
     "roomId": "1794387600000-12",
     "memberKey": "m40",
     "nickname": "Friendly Pony",
     "text": "this is so loud",
     "token": "Uqe3BLle8lRQcwnaxNxg2o"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-448",
     "sentAtMs": 1794674226006,
     "roomId": "1794387600000-12",
     "memberKey": "m20",
     "nickname": "Polite Axolotl",
     "text": "my ears",
     "token": "3iyGfmhZSgRmCb2Xf88KkW"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-449",
     "sentAtMs": 1794674229965,
     "roomId": "1794387600000-12",
     "memberKey": "m120",
     "nickname": "Brave Tapir",
     "text": "nah one more",
     "token": "jf1yzWIY5np1DP7V_daeil"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-450",
     "sentAtMs": 1794674235407,
     "roomId": "1794387600000-12",
     "memberKey": "m116",
     "nickname": "Relaxed Stingray",
     "text": "the drummer is unreal",
     "token": "qKWDGremXPslCGQRjfAbtw"
    }
   },
   {
    "kind": "delivered",
    "isOwn": true,
    "message": {
     "id": "1794387600000-451",
     "sentAtMs": 1794674240300,
     "roomId": "1794387600000-12",
     "memberKey": "m14",
     "nickname": "Daring Pangolin",
     "text": "anyone near the sound desk?",
     "token": "c9jvBQ-EU5oHtg4gVvIF5j"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-452",
     "sentAtMs": 1794674245125,
     "roomId": "1794387600000-12",
     "memberKey": "m23",
     "nickname": "Quirky Fennec",
     "text": "the drummer is unreal",
     "token": "26o-V2CAN8Bfy_BrBIpRe_"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-453",
     "sentAtMs": 1794674248787,
     "roomId": "1794387600000-12",
     "memberKey": "m18",
     "nickname": "Sunny Platypus",
     "text": "they're doing the encore",
     "token": "XooWZfTV3ztgHvko4aVN2_"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-454",
     "sentAtMs": 1794674252426,
     "roomId": "1794387600000-12",
     "memberKey": "m89",
     "nickname": "Plucky Porcupine",
     "text": "the queue for water is shorter on the left",
     "token": "P9rOopz1zz_-1okuhcTkq1"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-455",
     "sentAtMs": 1794674258183,
     "roomId": "1794387600000-12",
     "memberKey": "m88",
     "nickname": "Peppy Starling",
     "text": "battery at 4%",
     "token": "NP-PwNheAZcDcXl8KGb0xN"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-456",
     "sentAtMs": 1794674260474,
     "roomId": "1794387600000-12",
     "memberKey": "m120",
     "nickname": "Brave Tapir",
     "text": "meet at the gate after?",
     "token": "4338OeYfj1KF1cxnyNWbLP"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-457",
     "sentAtMs": 1794674262537,
     "roomId": "1794387600000-12",
     "memberKey": "m40",
     "nickname": "Friendly Pony",
     "text": "the bass is shaking my phone",
     "token": "m8hx52tABM8FOl7VogdZpz"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-458",
     "sentAtMs": 1794674265861,
     "roomId": "1794387600000-12",
     "memberKey": "m50",
     "nickname": "Gracious Tapir",
     "text": "the bass is shaking my phone",
     "token": "vkJsDM83kwlaJIDTXLAB_X"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-459",
     "sentAtMs": 1794674270291,
     "roomId": "1794387600000-12",
     "memberKey": "m52",
     "nickname": "Trusty Stork",
     "text": "worth it",
     "token": "TiUGNyn99bpJovFFlTcaIE"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-460",
     "sentAtMs": 1794674274957,
     "roomId": "1794387600000-12",
     "memberKey": "m73",
     "nickname": "Vigilant Kestrel",
     "text": "can anyone see the front",
     "token": "zcLMOZ03vY-gY2H-14B5H2"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-461",
     "sentAtMs": 1794674278863,
     "roomId": "1794387600000-12",
     "memberKey": "m33",
     "nickname": "Kind Turtle",
     "text": "who's by the big screen",
     "token": "UTKfepVSXY8EZ3KsZTpK5X"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-462",
     "sentAtMs": 1794674282116,
     "roomId": "1794387600000-12",
     "memberKey": "m13",
     "nickname": "Energetic Ibex",
     "text": "someone dropped keys by the barrier",
     "token": "1MK7SOahYLyiQNYDV46Bx2"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-463",
     "sentAtMs": 1794674284138,
     "roomId": "1794387600000-12",
     "memberKey": "m117",
     "nickname": "Quirky Hedgehog",
     "text": "omg",
     "token": "2v62W0SmeGqwwoY4BdeEGr"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-464",
     "sentAtMs": 1794674288639,
     "roomId": "1794387600000-12",
     "memberKey": "m41",
     "nickname": "Grateful Flamingo",
     "text": "nah one more",
     "token": "qx6h8AjPOJrZIZ9REyyb6l"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-465",
     "sentAtMs": 1794674294143,
     "roomId": "1794387600000-12",
     "memberKey": "m49",
     "nickname": "Tranquil Firefly",
     "text": "the lights!!!",
     "token": "-VLa-SEwHaV_y0fGp2Qa5L"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-466",
     "sentAtMs": 1794674298191,
     "roomId": "1794387600000-12",
     "memberKey": "m52",
     "nickname": "Trusty Stork",
     "text": "the last bus is at 22:40",
     "token": "HjGy83PbocPK4_6VmB8w1Y"
    }
   },
   {
    "kind": "delivered",
    "isOwn": true,
    "message": {
     "id": "1794387600000-467",
     "sentAtMs": 1794674303535,
     "roomId": "1794387600000-12",
     "memberKey": "m14",
     "nickname": "Daring Pangolin",
     "text": "same, see you at the gate",
     "token": "x0Uf1uZcEeG3uDLKH4dOf8"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-468",
     "sentAtMs": 1794674308602,
     "roomId": "1794387600000-12",
     "memberKey": "m105",
     "nickname": "Patient Hedgehog",
     "text": "can anyone see the front",
     "token": "LRHx2nFbmtoyVXQe7S-z6H"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-469",
     "sentAtMs": 1794674310807,
     "roomId": "1794387600000-12",
     "memberKey": "m7",
     "nickname": "Lively Narwhal",
     "text": "battery at 4%",
     "token": "spvQ0L83YF6qK05kEOuK_P"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-470",
     "sentAtMs": 1794674316153,
     "roomId": "1794387600000-12",
     "memberKey": "m27",
     "nickname": "Helpful Turtle",
     "text": "the queue for water is shorter on the left",
     "token": "ZG6u4SVoTkhAXGANA8snmU"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-471",
     "sentAtMs": 1794674319638,
     "roomId": "1794387600000-12",
     "memberKey": "m121",
     "nickname": "Harmonious Meerkat",
     "text": "brb food",
     "token": "P7GeYn9jzLpWWU25GWN0aM"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-472",
     "sentAtMs": 1794674322571,
     "roomId": "1794387600000-12",
     "memberKey": "m46",
     "nickname": "Peppy Seahorse",
     "text": "nearly quarter to five",
     "token": "LY_H2_trZKOPLleLkR5xaY"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-473",
     "sentAtMs": 1794674326079,
     "roomId": "1794387600000-12",
     "memberKey": "m118",
     "nickname": "Eager Condor",
     "text": "the bass is shaking my phone",
     "token": "ed2aixwivVoX_Wr20K1640"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-474",
     "sentAtMs": 1794674330303,
     "roomId": "1794387600000-12",
     "memberKey": "m109",
     "nickname": "Fervent Tortoise",
     "text": "is this the last song?",
     "token": "Kf9XkXcgT7MxjVFj-AsQHE"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-475",
     "sentAtMs": 1794674334047,
     "roomId": "1794387600000-12",
     "memberKey": "m119",
     "nickname": "Resolute Jaguar",
     "text": "is this the last song?",
     "token": "wDt1th7HVpln33DWhHUYFU"
    }
   }
  ],
  "anotherName": {
   "mayPress": true,
   "asking": false,
   "noMoreHere": false,
   "lastOutcome": null,
   "changesLeft": 3
  },
  "draft": "",
  "isKeyboardOpen": false,
  "namesBeyondTodaysLists": [],
  "notHeldToday": [
   {
    "name": "newBelow",
    "fact": "How many messages arrived below while the reader was reading older ones.",
    "wouldTake": "The list following the reader's scroll position and counting; today every new message scrolls the list to its end."
   },
   {
    "name": "reachedHowMany",
    "fact": "How many members a message actually reached.",
    "wouldTake": "A protocol change: the server does not say how many connected members it delivered to."
   },
   {
    "name": "cueNumber",
    "fact": "A cue number given by the server with each name.",
    "wouldTake": "A protocol change: the server giving each member a number with their name, never twice in a room while a free one is left, and keeping the numbers given in each room as it keeps the names."
   },
   {
    "name": "roomAge",
    "fact": "How long the room has existed, in words (model.room.ageText).",
    "wouldTake": "A sentence of the app's own and the phone's clock; the app shows only the time the room began."
   },
   {
    "name": "changesLeft",
    "fact": "How many name changes are left in this room.",
    "wouldTake": "A protocol change: only the server counts them (NICKNAME_CHANGES_PER_ROOM, 3). The mockups give it as model.another.changesLeft."
   },
   {
    "name": "roomName",
    "fact": "A name for the room (model.room.name): a call sign, a word of the radio alphabet and a number from 1 to 99 other than 69 and 88.",
    "wouldTake": "A room has no name today: the server would give one with the room. The scheme is the owner's (2026-11-14); the ten words and the numbers left out are the lead's default."
   }
  ],
  "ui": {
   "step": null,
   "open": null,
   "readingOlder": null,
   "nameJustChanged": false,
   "mergeAfterKey": null
  },
  "merge": null,
  "droppedBefore": 0,
  "previous": null,
  "cues": {
   "m1": 0,
   "m2": 1,
   "m4": 2,
   "m5": 3,
   "m6": 4,
   "m7": 5,
   "m8": 6,
   "m9": 7,
   "m13": 8,
   "m14": 9,
   "m15": 10,
   "m18": 11,
   "m20": 12,
   "m21": 13,
   "m22": 14,
   "m23": 15,
   "m24": 16,
   "m25": 17,
   "m27": 18,
   "m28": 19,
   "m29": 20,
   "m32": 21,
   "m33": 22,
   "m34": 23,
   "m36": 24,
   "m40": 25,
   "m41": 26,
   "m42": 27,
   "m43": 28,
   "m46": 29,
   "m48": 30,
   "m49": 31,
   "m50": 32,
   "m52": 33,
   "m55": 34,
   "m57": 35,
   "m59": 36,
   "m60": 37,
   "m61": 38,
   "m62": 39,
   "m64": 40,
   "m67": 41,
   "m70": 42,
   "m73": 43,
   "m76": 44,
   "m80": 45,
   "m81": 46,
   "m83": 47,
   "m85": 48,
   "m87": 49,
   "m88": 50,
   "m89": 51,
   "m92": 52,
   "m93": 53,
   "m94": 54,
   "m97": 55,
   "m101": 56,
   "m102": 57,
   "m104": 58,
   "m105": 59,
   "m107": 60,
   "m108": 61,
   "m109": 62,
   "m110": 63,
   "m113": 64,
   "m115": 65,
   "m116": 66,
   "m117": 67,
   "m118": 68,
   "m119": 69,
   "m120": 70,
   "m121": 71,
   "m124": 72,
   "m125": 73,
   "m126": 74,
   "m127": 75,
   "m128": 76,
   "m131": 77,
   "m132": 78,
   "m133": 79,
   "m135": 80,
   "m139": 81,
   "m142": 82,
   "m143": 83,
   "m145": 84,
   "m147": 85,
   "m149": 86,
   "m152": 87,
   "m153": 88,
   "m154": 89,
   "m155": 90,
   "m157": 91,
   "m158": 92,
   "m160": 93,
   "m163": 94,
   "m164": 95,
   "m165": 96,
   "m167": 97,
   "m168": 98,
   "m169": 99,
   "m171": 100,
   "m172": 101,
   "m175": 102,
   "m177": 103,
   "m178": 104,
   "m179": 105,
   "m182": 106,
   "m183": 107,
   "m184": 108,
   "m186": 109,
   "m187": 110,
   "m188": 111,
   "m190": 112,
   "m191": 113,
   "m192": 114,
   "m194": 115,
   "m195": 116,
   "m196": 117,
   "m197": 118,
   "m198": 119,
   "m203": 120,
   "m204": 121,
   "m205": 122,
   "m206": 123,
   "m208": 124,
   "m209": 125,
   "m210": 126,
   "m211": 127,
   "m214": 128,
   "m216": 129,
   "m218": 130,
   "m220": 131,
   "m221": 132,
   "m222": 133,
   "m223": 134,
   "m225": 135,
   "m227": 136,
   "m228": 137,
   "m229": 138,
   "m230": 139,
   "m231": 140,
   "m232": 141,
   "m233": 142,
   "m234": 143,
   "m235": 144,
   "m237": 145,
   "m239": 146,
   "m240": 147,
   "m241": 148,
   "m242": 149,
   "m243": 150,
   "m246": 151,
   "m249": 152,
   "m250": 153,
   "m251": 154,
   "m252": 155,
   "m253": 156,
   "m254": 157,
   "m255": 158,
   "m256": 159,
   "m257": 160,
   "m258": 161,
   "m259": 162,
   "m260": 163,
   "m261": 164,
   "m262": 165,
   "m264": 166,
   "m267": 167,
   "m269": 168,
   "m270": 169,
   "m271": 170,
   "m273": 171,
   "m274": 172,
   "m275": 173,
   "m276": 174,
   "m277": 175,
   "m278": 176,
   "m279": 177,
   "m280": 178,
   "m281": 179,
   "m282": 180,
   "m284": 181,
   "m286": 182,
   "m287": 183,
   "m292": 184,
   "m293": 185,
   "m294": 186,
   "m295": 187,
   "m297": 188,
   "m299": 189,
   "m303": 190,
   "m305": 191,
   "m306": 192,
   "m307": 193,
   "m313": 194,
   "m315": 195,
   "m316": 196,
   "m317": 197,
   "m319": 198,
   "m320": 199
  },
  "nearest": null,
  "roomName": "Echo 24"
 },
 {
  "name": "reading-older",
  "about": "The room of 200: the person is reading older messages while 14 arrived below.",
  "nowMs": 1794674400000,
  "connection": "connected",
  "report": {
   "kind": "reported"
  },
  "roomState": {
   "reason": "reply",
   "you": "m14",
   "room": {
    "id": "1794387600000-12",
    "beganAtMs": 1794643800000,
    "members": [
     {
      "memberKey": "m1",
      "nickname": "Cordial Bumblebee",
      "isLive": true
     },
     {
      "memberKey": "m2",
      "nickname": "Joyous Swan",
      "isLive": true
     },
     {
      "memberKey": "m4",
      "nickname": "Buoyant Gazelle",
      "isLive": true
     },
     {
      "memberKey": "m5",
      "nickname": "Helpful Hedgehog",
      "isLive": true
     },
     {
      "memberKey": "m6",
      "nickname": "Friendly Aardvark",
      "isLive": false
     },
     {
      "memberKey": "m7",
      "nickname": "Lively Narwhal",
      "isLive": true
     },
     {
      "memberKey": "m8",
      "nickname": "Merry Elk",
      "isLive": true
     },
     {
      "memberKey": "m9",
      "nickname": "Elated Iguana",
      "isLive": true
     },
     {
      "memberKey": "m13",
      "nickname": "Energetic Ibex",
      "isLive": true
     },
     {
      "memberKey": "m14",
      "nickname": "Daring Pangolin",
      "isLive": true
     },
     {
      "memberKey": "m15",
      "nickname": "Fearless Heron",
      "isLive": false
     },
     {
      "memberKey": "m18",
      "nickname": "Sunny Platypus",
      "isLive": true
     },
     {
      "memberKey": "m20",
      "nickname": "Polite Axolotl",
      "isLive": true
     },
     {
      "memberKey": "m21",
      "nickname": "Resolute Raven",
      "isLive": true
     },
     {
      "memberKey": "m22",
      "nickname": "Mellow Falcon",
      "isLive": true
     },
     {
      "memberKey": "m23",
      "nickname": "Quirky Fennec",
      "isLive": true
     },
     {
      "memberKey": "m24",
      "nickname": "Mindful Marten",
      "isLive": true
     },
     {
      "memberKey": "m25",
      "nickname": "Hopeful Ibex",
      "isLive": true
     },
     {
      "memberKey": "m27",
      "nickname": "Helpful Turtle",
      "isLive": true
     },
     {
      "memberKey": "m28",
      "nickname": "Lucky Lemur",
      "isLive": false
     },
     {
      "memberKey": "m29",
      "nickname": "Poised Reindeer",
      "isLive": false
     },
     {
      "memberKey": "m32",
      "nickname": "Cordial Lion",
      "isLive": true
     },
     {
      "memberKey": "m33",
      "nickname": "Kind Turtle",
      "isLive": true
     },
     {
      "memberKey": "m34",
      "nickname": "Kind Lark",
      "isLive": true
     },
     {
      "memberKey": "m36",
      "nickname": "Sincere Salamander",
      "isLive": true
     },
     {
      "memberKey": "m40",
      "nickname": "Friendly Pony",
      "isLive": true
     },
     {
      "memberKey": "m41",
      "nickname": "Grateful Flamingo",
      "isLive": true
     },
     {
      "memberKey": "m42",
      "nickname": "Steady Stork",
      "isLive": true
     },
     {
      "memberKey": "m43",
      "nickname": "Swift Falcon",
      "isLive": true
     },
     {
      "memberKey": "m46",
      "nickname": "Peppy Seahorse",
      "isLive": true
     },
     {
      "memberKey": "m48",
      "nickname": "Poised Flamingo",
      "isLive": true
     },
     {
      "memberKey": "m49",
      "nickname": "Tranquil Firefly",
      "isLive": true
     },
     {
      "memberKey": "m50",
      "nickname": "Gracious Tapir",
      "isLive": true
     },
     {
      "memberKey": "m52",
      "nickname": "Trusty Stork",
      "isLive": true
     },
     {
      "memberKey": "m55",
      "nickname": "Lucky Osprey",
      "isLive": true
     },
     {
      "memberKey": "m57",
      "nickname": "Cheerful Gecko",
      "isLive": true
     },
     {
      "memberKey": "m59",
      "nickname": "Brisk Seal",
      "isLive": true
     },
     {
      "memberKey": "m60",
      "nickname": "Carefree Seal",
      "isLive": false
     },
     {
      "memberKey": "m61",
      "nickname": "Tranquil Eagle",
      "isLive": true
     },
     {
      "memberKey": "m62",
      "nickname": "Joyous Chipmunk",
      "isLive": true
     },
     {
      "memberKey": "m64",
      "nickname": "Daring Iguana",
      "isLive": true
     },
     {
      "memberKey": "m67",
      "nickname": "Blissful Bison",
      "isLive": false
     },
     {
      "memberKey": "m70",
      "nickname": "Lively Butterfly",
      "isLive": true
     },
     {
      "memberKey": "m73",
      "nickname": "Vigilant Kestrel",
      "isLive": true
     },
     {
      "memberKey": "m76",
      "nickname": "Gracious Lion",
      "isLive": true
     },
     {
      "memberKey": "m80",
      "nickname": "Rested Koala",
      "isLive": true
     },
     {
      "memberKey": "m81",
      "nickname": "Quirky Finch",
      "isLive": true
     },
     {
      "memberKey": "m83",
      "nickname": "Lively Marten",
      "isLive": true
     },
     {
      "memberKey": "m85",
      "nickname": "Gleeful Lemur",
      "isLive": false
     },
     {
      "memberKey": "m87",
      "nickname": "Helpful Kestrel",
      "isLive": true
     },
     {
      "memberKey": "m88",
      "nickname": "Peppy Starling",
      "isLive": true
     },
     {
      "memberKey": "m89",
      "nickname": "Plucky Porcupine",
      "isLive": true
     },
     {
      "memberKey": "m92",
      "nickname": "Earnest Gazelle",
      "isLive": true
     },
     {
      "memberKey": "m93",
      "nickname": "Mellow Mustang",
      "isLive": true
     },
     {
      "memberKey": "m94",
      "nickname": "Stalwart Pony",
      "isLive": true
     },
     {
      "memberKey": "m97",
      "nickname": "Curious Lemur",
      "isLive": true
     },
     {
      "memberKey": "m101",
      "nickname": "Bold Gecko",
      "isLive": true
     },
     {
      "memberKey": "m102",
      "nickname": "Energetic Llama",
      "isLive": true
     },
     {
      "memberKey": "m104",
      "nickname": "Honest Marten",
      "isLive": false
     },
     {
      "memberKey": "m105",
      "nickname": "Patient Hedgehog",
      "isLive": true
     },
     {
      "memberKey": "m107",
      "nickname": "Relaxed Tiger",
      "isLive": false
     },
     {
      "memberKey": "m108",
      "nickname": "Glad Magpie",
      "isLive": false
     },
     {
      "memberKey": "m109",
      "nickname": "Fervent Tortoise",
      "isLive": true
     },
     {
      "memberKey": "m110",
      "nickname": "Diligent Marten",
      "isLive": true
     },
     {
      "memberKey": "m113",
      "nickname": "Peaceful Elk",
      "isLive": false
     },
     {
      "memberKey": "m115",
      "nickname": "Diligent Leopard",
      "isLive": true
     },
     {
      "memberKey": "m116",
      "nickname": "Relaxed Stingray",
      "isLive": true
     },
     {
      "memberKey": "m117",
      "nickname": "Quirky Hedgehog",
      "isLive": true
     },
     {
      "memberKey": "m118",
      "nickname": "Eager Condor",
      "isLive": true
     },
     {
      "memberKey": "m119",
      "nickname": "Resolute Jaguar",
      "isLive": true
     },
     {
      "memberKey": "m120",
      "nickname": "Brave Tapir",
      "isLive": true
     },
     {
      "memberKey": "m121",
      "nickname": "Harmonious Meerkat",
      "isLive": true
     },
     {
      "memberKey": "m124",
      "nickname": "Diligent Osprey",
      "isLive": true
     },
     {
      "memberKey": "m125",
      "nickname": "Poised Finch",
      "isLive": false
     },
     {
      "memberKey": "m126",
      "nickname": "Joyful Puffin",
      "isLive": true
     },
     {
      "memberKey": "m127",
      "nickname": "Placid Beetle",
      "isLive": true
     },
     {
      "memberKey": "m128",
      "nickname": "Intrepid Lion",
      "isLive": true
     },
     {
      "memberKey": "m131",
      "nickname": "Candid Sparrow",
      "isLive": true
     },
     {
      "memberKey": "m132",
      "nickname": "Keen Mongoose",
      "isLive": true
     },
     {
      "memberKey": "m133",
      "nickname": "Joyful Pangolin",
      "isLive": true
     },
     {
      "memberKey": "m135",
      "nickname": "Plucky Dolphin",
      "isLive": false
     },
     {
      "memberKey": "m139",
      "nickname": "Festive Marten",
      "isLive": true
     },
     {
      "memberKey": "m142",
      "nickname": "Festive Iguana",
      "isLive": true
     },
     {
      "memberKey": "m143",
      "nickname": "Energetic Starling",
      "isLive": true
     },
     {
      "memberKey": "m145",
      "nickname": "Tireless Jaguar",
      "isLive": true
     },
     {
      "memberKey": "m147",
      "nickname": "Jaunty Pelican",
      "isLive": false
     },
     {
      "memberKey": "m149",
      "nickname": "Diligent Butterfly",
      "isLive": true
     },
     {
      "memberKey": "m152",
      "nickname": "Peaceful Kestrel",
      "isLive": true
     },
     {
      "memberKey": "m153",
      "nickname": "Rested Ibex",
      "isLive": true
     },
     {
      "memberKey": "m154",
      "nickname": "Swift Mustang",
      "isLive": true
     },
     {
      "memberKey": "m155",
      "nickname": "Fervent Kestrel",
      "isLive": true
     },
     {
      "memberKey": "m157",
      "nickname": "Resolute Butterfly",
      "isLive": true
     },
     {
      "memberKey": "m158",
      "nickname": "Honest Magpie",
      "isLive": true
     },
     {
      "memberKey": "m160",
      "nickname": "Valiant Hamster",
      "isLive": true
     },
     {
      "memberKey": "m163",
      "nickname": "Serene Caribou",
      "isLive": true
     },
     {
      "memberKey": "m164",
      "nickname": "Content Zebra",
      "isLive": true
     },
     {
      "memberKey": "m165",
      "nickname": "Upbeat Sparrow",
      "isLive": true
     },
     {
      "memberKey": "m167",
      "nickname": "Content Iguana",
      "isLive": false
     },
     {
      "memberKey": "m168",
      "nickname": "Jaunty Tortoise",
      "isLive": false
     },
     {
      "memberKey": "m169",
      "nickname": "Chirpy Ibex",
      "isLive": false
     },
     {
      "memberKey": "m171",
      "nickname": "Wandering Wallaby",
      "isLive": true
     },
     {
      "memberKey": "m172",
      "nickname": "Diligent Panther",
      "isLive": true
     },
     {
      "memberKey": "m175",
      "nickname": "Merry Tiger",
      "isLive": true
     },
     {
      "memberKey": "m177",
      "nickname": "Content Pelican",
      "isLive": true
     },
     {
      "memberKey": "m178",
      "nickname": "Swift Parrot",
      "isLive": true
     },
     {
      "memberKey": "m179",
      "nickname": "Trusty Heron",
      "isLive": false
     },
     {
      "memberKey": "m182",
      "nickname": "Welcoming Condor",
      "isLive": true
     },
     {
      "memberKey": "m183",
      "nickname": "Polite Toucan",
      "isLive": true
     },
     {
      "memberKey": "m184",
      "nickname": "Bustling Stoat",
      "isLive": true
     },
     {
      "memberKey": "m186",
      "nickname": "Placid Dove",
      "isLive": true
     },
     {
      "memberKey": "m187",
      "nickname": "Kind Wombat",
      "isLive": true
     },
     {
      "memberKey": "m188",
      "nickname": "Rested Swan",
      "isLive": true
     },
     {
      "memberKey": "m190",
      "nickname": "Zippy Eagle",
      "isLive": true
     },
     {
      "memberKey": "m191",
      "nickname": "Kind Badger",
      "isLive": true
     },
     {
      "memberKey": "m192",
      "nickname": "Serene Dove",
      "isLive": true
     },
     {
      "memberKey": "m194",
      "nickname": "Amiable Stingray",
      "isLive": true
     },
     {
      "memberKey": "m195",
      "nickname": "Zany Otter",
      "isLive": false
     },
     {
      "memberKey": "m196",
      "nickname": "Kind Gazelle",
      "isLive": true
     },
     {
      "memberKey": "m197",
      "nickname": "Carefree Porcupine",
      "isLive": false
     },
     {
      "memberKey": "m198",
      "nickname": "Vigilant Pelican",
      "isLive": true
     },
     {
      "memberKey": "m203",
      "nickname": "Pleasant Newt",
      "isLive": true
     },
     {
      "memberKey": "m204",
      "nickname": "Tranquil Dolphin",
      "isLive": true
     },
     {
      "memberKey": "m205",
      "nickname": "Intrepid Beetle",
      "isLive": true
     },
     {
      "memberKey": "m206",
      "nickname": "Mindful Bison",
      "isLive": true
     },
     {
      "memberKey": "m208",
      "nickname": "Fearless Gecko",
      "isLive": false
     },
     {
      "memberKey": "m209",
      "nickname": "Caring Butterfly",
      "isLive": true
     },
     {
      "memberKey": "m210",
      "nickname": "Wistful Salamander",
      "isLive": false
     },
     {
      "memberKey": "m211",
      "nickname": "Spirited Lark",
      "isLive": true
     },
     {
      "memberKey": "m214",
      "nickname": "Fervent Hedgehog",
      "isLive": false
     },
     {
      "memberKey": "m216",
      "nickname": "Thoughtful Lynx",
      "isLive": true
     },
     {
      "memberKey": "m218",
      "nickname": "Daring Wren",
      "isLive": true
     },
     {
      "memberKey": "m220",
      "nickname": "Cordial Fennec",
      "isLive": true
     },
     {
      "memberKey": "m221",
      "nickname": "Cordial Robin",
      "isLive": true
     },
     {
      "memberKey": "m222",
      "nickname": "Dauntless Heron",
      "isLive": false
     },
     {
      "memberKey": "m223",
      "nickname": "Breezy Iguana",
      "isLive": true
     },
     {
      "memberKey": "m225",
      "nickname": "Warm Mongoose",
      "isLive": true
     },
     {
      "memberKey": "m227",
      "nickname": "Peppy Mantis",
      "isLive": true
     },
     {
      "memberKey": "m228",
      "nickname": "Plucky Pony",
      "isLive": true
     },
     {
      "memberKey": "m229",
      "nickname": "Bold Salamander",
      "isLive": true
     },
     {
      "memberKey": "m230",
      "nickname": "Heroic Panda",
      "isLive": false
     },
     {
      "memberKey": "m231",
      "nickname": "Welcoming Axolotl",
      "isLive": true
     },
     {
      "memberKey": "m232",
      "nickname": "Diligent Tortoise",
      "isLive": true
     },
     {
      "memberKey": "m233",
      "nickname": "Warm Platypus",
      "isLive": true
     },
     {
      "memberKey": "m234",
      "nickname": "Placid Octopus",
      "isLive": true
     },
     {
      "memberKey": "m235",
      "nickname": "Dynamic Lark",
      "isLive": true
     },
     {
      "memberKey": "m237",
      "nickname": "Elated Quokka",
      "isLive": true
     },
     {
      "memberKey": "m239",
      "nickname": "Resolute Swan",
      "isLive": true
     },
     {
      "memberKey": "m240",
      "nickname": "Honest Aardvark",
      "isLive": false
     },
     {
      "memberKey": "m241",
      "nickname": "Kind Anteater",
      "isLive": true
     },
     {
      "memberKey": "m242",
      "nickname": "Gleeful Okapi",
      "isLive": true
     },
     {
      "memberKey": "m243",
      "nickname": "Peppy Sparrow",
      "isLive": true
     },
     {
      "memberKey": "m246",
      "nickname": "Determined Pelican",
      "isLive": true
     },
     {
      "memberKey": "m249",
      "nickname": "Buoyant Seal",
      "isLive": true
     },
     {
      "memberKey": "m250",
      "nickname": "Diligent Swan",
      "isLive": true
     },
     {
      "memberKey": "m251",
      "nickname": "Whimsical Squirrel",
      "isLive": true
     },
     {
      "memberKey": "m252",
      "nickname": "Whimsical Parrot",
      "isLive": true
     },
     {
      "memberKey": "m253",
      "nickname": "Swift Tiger",
      "isLive": true
     },
     {
      "memberKey": "m254",
      "nickname": "Jaunty Elk",
      "isLive": true
     },
     {
      "memberKey": "m255",
      "nickname": "Quirky Dragonfly",
      "isLive": false
     },
     {
      "memberKey": "m256",
      "nickname": "Welcoming Wombat",
      "isLive": false
     },
     {
      "memberKey": "m257",
      "nickname": "Grateful Mustang",
      "isLive": true
     },
     {
      "memberKey": "m258",
      "nickname": "Stalwart Anteater",
      "isLive": true
     },
     {
      "memberKey": "m259",
      "nickname": "Candid Porcupine",
      "isLive": true
     },
     {
      "memberKey": "m260",
      "nickname": "Tireless Heron",
      "isLive": true
     },
     {
      "memberKey": "m261",
      "nickname": "Buoyant Octopus",
      "isLive": false
     },
     {
      "memberKey": "m262",
      "nickname": "Plucky Reindeer",
      "isLive": true
     },
     {
      "memberKey": "m264",
      "nickname": "Serene Tiger",
      "isLive": true
     },
     {
      "memberKey": "m267",
      "nickname": "Cordial Deer",
      "isLive": false
     },
     {
      "memberKey": "m269",
      "nickname": "Thoughtful Butterfly",
      "isLive": false
     },
     {
      "memberKey": "m270",
      "nickname": "Gleeful Dove",
      "isLive": true
     },
     {
      "memberKey": "m271",
      "nickname": "Caring Cricket",
      "isLive": true
     },
     {
      "memberKey": "m273",
      "nickname": "Energetic Caribou",
      "isLive": true
     },
     {
      "memberKey": "m274",
      "nickname": "Keen Swan",
      "isLive": false
     },
     {
      "memberKey": "m275",
      "nickname": "Tireless Wren",
      "isLive": true
     },
     {
      "memberKey": "m276",
      "nickname": "Humble Swan",
      "isLive": true
     },
     {
      "memberKey": "m277",
      "nickname": "Jaunty Koala",
      "isLive": true
     },
     {
      "memberKey": "m278",
      "nickname": "Chirpy Pelican",
      "isLive": true
     },
     {
      "memberKey": "m279",
      "nickname": "Festive Stoat",
      "isLive": true
     },
     {
      "memberKey": "m280",
      "nickname": "Helpful Mantis",
      "isLive": true
     },
     {
      "memberKey": "m281",
      "nickname": "Buoyant Eagle",
      "isLive": true
     },
     {
      "memberKey": "m282",
      "nickname": "Keen Tiger",
      "isLive": true
     },
     {
      "memberKey": "m284",
      "nickname": "Lively Bumblebee",
      "isLive": true
     },
     {
      "memberKey": "m286",
      "nickname": "Loyal Magpie",
      "isLive": true
     },
     {
      "memberKey": "m287",
      "nickname": "Wandering Marten",
      "isLive": true
     },
     {
      "memberKey": "m292",
      "nickname": "Cordial Firefly",
      "isLive": true
     },
     {
      "memberKey": "m293",
      "nickname": "Honest Badger",
      "isLive": false
     },
     {
      "memberKey": "m294",
      "nickname": "Fervent Iguana",
      "isLive": true
     },
     {
      "memberKey": "m295",
      "nickname": "Chirpy Flamingo",
      "isLive": true
     },
     {
      "memberKey": "m297",
      "nickname": "Determined Robin",
      "isLive": true
     },
     {
      "memberKey": "m299",
      "nickname": "Resolute Fennec",
      "isLive": true
     },
     {
      "memberKey": "m303",
      "nickname": "Brisk Firefly",
      "isLive": true
     },
     {
      "memberKey": "m305",
      "nickname": "Gentle Beetle",
      "isLive": false
     },
     {
      "memberKey": "m306",
      "nickname": "Honest Caribou",
      "isLive": true
     },
     {
      "memberKey": "m307",
      "nickname": "Energetic Lynx",
      "isLive": true
     },
     {
      "memberKey": "m313",
      "nickname": "Fearless Mongoose",
      "isLive": true
     },
     {
      "memberKey": "m315",
      "nickname": "Jaunty Bumblebee",
      "isLive": true
     },
     {
      "memberKey": "m316",
      "nickname": "Upbeat Tortoise",
      "isLive": true
     },
     {
      "memberKey": "m317",
      "nickname": "Jaunty Kestrel",
      "isLive": true
     },
     {
      "memberKey": "m319",
      "nickname": "Keen Porcupine",
      "isLive": false
     },
     {
      "memberKey": "m320",
      "nickname": "Trusty Marten",
      "isLive": true
     }
    ]
   },
   "arrived": [],
   "left": [],
   "roomsEndedInto": 0,
   "reachM": 1000
  },
  "seenNicknames": {
   "m1": "Cordial Bumblebee",
   "m2": "Joyous Swan",
   "m4": "Buoyant Gazelle",
   "m5": "Helpful Hedgehog",
   "m6": "Friendly Aardvark",
   "m7": "Lively Narwhal",
   "m8": "Merry Elk",
   "m9": "Elated Iguana",
   "m13": "Energetic Ibex",
   "m14": "Daring Pangolin",
   "m15": "Fearless Heron",
   "m18": "Sunny Platypus",
   "m20": "Polite Axolotl",
   "m21": "Resolute Raven",
   "m22": "Mellow Falcon",
   "m23": "Quirky Fennec",
   "m24": "Mindful Marten",
   "m25": "Hopeful Ibex",
   "m27": "Helpful Turtle",
   "m28": "Lucky Lemur",
   "m29": "Poised Reindeer",
   "m32": "Cordial Lion",
   "m33": "Kind Turtle",
   "m34": "Kind Lark",
   "m36": "Sincere Salamander",
   "m40": "Friendly Pony",
   "m41": "Grateful Flamingo",
   "m42": "Steady Stork",
   "m43": "Swift Falcon",
   "m46": "Peppy Seahorse",
   "m48": "Poised Flamingo",
   "m49": "Tranquil Firefly",
   "m50": "Gracious Tapir",
   "m52": "Trusty Stork",
   "m55": "Lucky Osprey",
   "m57": "Cheerful Gecko",
   "m59": "Brisk Seal",
   "m60": "Carefree Seal",
   "m61": "Tranquil Eagle",
   "m62": "Joyous Chipmunk",
   "m64": "Daring Iguana",
   "m67": "Blissful Bison",
   "m70": "Lively Butterfly",
   "m73": "Vigilant Kestrel",
   "m76": "Gracious Lion",
   "m80": "Rested Koala",
   "m81": "Quirky Finch",
   "m83": "Lively Marten",
   "m85": "Gleeful Lemur",
   "m87": "Helpful Kestrel",
   "m88": "Peppy Starling",
   "m89": "Plucky Porcupine",
   "m92": "Earnest Gazelle",
   "m93": "Mellow Mustang",
   "m94": "Stalwart Pony",
   "m97": "Curious Lemur",
   "m101": "Bold Gecko",
   "m102": "Energetic Llama",
   "m104": "Honest Marten",
   "m105": "Patient Hedgehog",
   "m107": "Relaxed Tiger",
   "m108": "Glad Magpie",
   "m109": "Fervent Tortoise",
   "m110": "Diligent Marten",
   "m113": "Peaceful Elk",
   "m115": "Diligent Leopard",
   "m116": "Relaxed Stingray",
   "m117": "Quirky Hedgehog",
   "m118": "Eager Condor",
   "m119": "Resolute Jaguar",
   "m120": "Brave Tapir",
   "m121": "Harmonious Meerkat",
   "m124": "Diligent Osprey",
   "m125": "Poised Finch",
   "m126": "Joyful Puffin",
   "m127": "Placid Beetle",
   "m128": "Intrepid Lion",
   "m131": "Candid Sparrow",
   "m132": "Keen Mongoose",
   "m133": "Joyful Pangolin",
   "m135": "Plucky Dolphin",
   "m139": "Festive Marten",
   "m142": "Festive Iguana",
   "m143": "Energetic Starling",
   "m145": "Tireless Jaguar",
   "m147": "Jaunty Pelican",
   "m149": "Diligent Butterfly",
   "m152": "Peaceful Kestrel",
   "m153": "Rested Ibex",
   "m154": "Swift Mustang",
   "m155": "Fervent Kestrel",
   "m157": "Resolute Butterfly",
   "m158": "Honest Magpie",
   "m160": "Valiant Hamster",
   "m163": "Serene Caribou",
   "m164": "Content Zebra",
   "m165": "Upbeat Sparrow",
   "m167": "Content Iguana",
   "m168": "Jaunty Tortoise",
   "m169": "Chirpy Ibex",
   "m171": "Wandering Wallaby",
   "m172": "Diligent Panther",
   "m175": "Merry Tiger",
   "m177": "Content Pelican",
   "m178": "Swift Parrot",
   "m179": "Trusty Heron",
   "m182": "Welcoming Condor",
   "m183": "Polite Toucan",
   "m184": "Bustling Stoat",
   "m186": "Placid Dove",
   "m187": "Kind Wombat",
   "m188": "Rested Swan",
   "m190": "Zippy Eagle",
   "m191": "Kind Badger",
   "m192": "Serene Dove",
   "m194": "Amiable Stingray",
   "m195": "Zany Otter",
   "m196": "Kind Gazelle",
   "m197": "Carefree Porcupine",
   "m198": "Vigilant Pelican",
   "m203": "Pleasant Newt",
   "m204": "Tranquil Dolphin",
   "m205": "Intrepid Beetle",
   "m206": "Mindful Bison",
   "m208": "Fearless Gecko",
   "m209": "Caring Butterfly",
   "m210": "Wistful Salamander",
   "m211": "Spirited Lark",
   "m214": "Fervent Hedgehog",
   "m216": "Thoughtful Lynx",
   "m218": "Daring Wren",
   "m220": "Cordial Fennec",
   "m221": "Cordial Robin",
   "m222": "Dauntless Heron",
   "m223": "Breezy Iguana",
   "m225": "Warm Mongoose",
   "m227": "Peppy Mantis",
   "m228": "Plucky Pony",
   "m229": "Bold Salamander",
   "m230": "Heroic Panda",
   "m231": "Welcoming Axolotl",
   "m232": "Diligent Tortoise",
   "m233": "Warm Platypus",
   "m234": "Placid Octopus",
   "m235": "Dynamic Lark",
   "m237": "Elated Quokka",
   "m239": "Resolute Swan",
   "m240": "Honest Aardvark",
   "m241": "Kind Anteater",
   "m242": "Gleeful Okapi",
   "m243": "Peppy Sparrow",
   "m246": "Determined Pelican",
   "m249": "Buoyant Seal",
   "m250": "Diligent Swan",
   "m251": "Whimsical Squirrel",
   "m252": "Whimsical Parrot",
   "m253": "Swift Tiger",
   "m254": "Jaunty Elk",
   "m255": "Quirky Dragonfly",
   "m256": "Welcoming Wombat",
   "m257": "Grateful Mustang",
   "m258": "Stalwart Anteater",
   "m259": "Candid Porcupine",
   "m260": "Tireless Heron",
   "m261": "Buoyant Octopus",
   "m262": "Plucky Reindeer",
   "m264": "Serene Tiger",
   "m267": "Cordial Deer",
   "m269": "Thoughtful Butterfly",
   "m270": "Gleeful Dove",
   "m271": "Caring Cricket",
   "m273": "Energetic Caribou",
   "m274": "Keen Swan",
   "m275": "Tireless Wren",
   "m276": "Humble Swan",
   "m277": "Jaunty Koala",
   "m278": "Chirpy Pelican",
   "m279": "Festive Stoat",
   "m280": "Helpful Mantis",
   "m281": "Buoyant Eagle",
   "m282": "Keen Tiger",
   "m284": "Lively Bumblebee",
   "m286": "Loyal Magpie",
   "m287": "Wandering Marten",
   "m292": "Cordial Firefly",
   "m293": "Honest Badger",
   "m294": "Fervent Iguana",
   "m295": "Chirpy Flamingo",
   "m297": "Determined Robin",
   "m299": "Resolute Fennec",
   "m303": "Brisk Firefly",
   "m305": "Gentle Beetle",
   "m306": "Honest Caribou",
   "m307": "Energetic Lynx",
   "m313": "Fearless Mongoose",
   "m315": "Jaunty Bumblebee",
   "m316": "Upbeat Tortoise",
   "m317": "Jaunty Kestrel",
   "m319": "Keen Porcupine",
   "m320": "Trusty Marten"
  },
  "lines": [
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-434",
     "sentAtMs": 1794674165278,
     "roomId": "1794387600000-12",
     "memberKey": "m34",
     "nickname": "Kind Lark",
     "text": "someone dropped keys by the barrier",
     "token": "rRXHQgq43U0kjQPQuDTiL_"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-435",
     "sentAtMs": 1794674169726,
     "roomId": "1794387600000-12",
     "memberKey": "m2",
     "nickname": "Joyous Swan",
     "text": "WHERE is the stage",
     "token": "ic2VJ-qrPSIBSHcBRuAM5r"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-436",
     "sentAtMs": 1794674172791,
     "roomId": "1794387600000-12",
     "memberKey": "m27",
     "nickname": "Helpful Turtle",
     "text": "LET'S GO",
     "token": "RCVmCCR2En6py1GDzDmTdQ"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-437",
     "sentAtMs": 1794674177266,
     "roomId": "1794387600000-12",
     "memberKey": "m76",
     "nickname": "Gracious Lion",
     "text": "LET'S GO",
     "token": "drM2lVsNzpgJ3DH9u6CRm0"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-438",
     "sentAtMs": 1794674179654,
     "roomId": "1794387600000-12",
     "memberKey": "m33",
     "nickname": "Kind Turtle",
     "text": "is this the last song?",
     "token": "PFlhdLyYWLDccAl00pFOmH"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-439",
     "sentAtMs": 1794674184785,
     "roomId": "1794387600000-12",
     "memberKey": "m109",
     "nickname": "Fervent Tortoise",
     "text": "LET'S GO",
     "token": "_9712dKIXEt0ZI6dwXggEx"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-440",
     "sentAtMs": 1794674188137,
     "roomId": "1794387600000-12",
     "memberKey": "m52",
     "nickname": "Trusty Stork",
     "text": "anyone got a charger",
     "token": "OCcFqySBs51jcJOrkW21YI"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-441",
     "sentAtMs": 1794674191946,
     "roomId": "1794387600000-12",
     "memberKey": "m92",
     "nickname": "Earnest Gazelle",
     "text": "the queue for water is shorter on the left",
     "token": "a_kBd5M2J-itQAqhESIPky"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-442",
     "sentAtMs": 1794674196951,
     "roomId": "1794387600000-12",
     "memberKey": "m2",
     "nickname": "Joyous Swan",
     "text": "anyone got a charger",
     "token": "d3Ef6uNZT6ArgwSBDmBHEf"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-443",
     "sentAtMs": 1794674202525,
     "roomId": "1794387600000-12",
     "memberKey": "m57",
     "nickname": "Cheerful Gecko",
     "text": "WHERE is the stage",
     "token": "piC47F7lzG8khSIMqPxUyB"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-444",
     "sentAtMs": 1794674207046,
     "roomId": "1794387600000-12",
     "memberKey": "m117",
     "nickname": "Quirky Hedgehog",
     "text": "the lights!!!",
     "token": "uBCkiREU3luIg5q-4VU4AQ"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-445",
     "sentAtMs": 1794674211657,
     "roomId": "1794387600000-12",
     "memberKey": "m62",
     "nickname": "Joyous Chipmunk",
     "text": "worth it",
     "token": "JgWfpUh4wHl0BIY6-ofgeT"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-446",
     "sentAtMs": 1794674215944,
     "roomId": "1794387600000-12",
     "memberKey": "m49",
     "nickname": "Tranquil Firefly",
     "text": "this is so loud",
     "token": "l5gvHY0DDRzCmLam73Abkn"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-447",
     "sentAtMs": 1794674221936,
     "roomId": "1794387600000-12",
     "memberKey": "m40",
     "nickname": "Friendly Pony",
     "text": "this is so loud",
     "token": "Uqe3BLle8lRQcwnaxNxg2o"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-448",
     "sentAtMs": 1794674226006,
     "roomId": "1794387600000-12",
     "memberKey": "m20",
     "nickname": "Polite Axolotl",
     "text": "my ears",
     "token": "3iyGfmhZSgRmCb2Xf88KkW"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-449",
     "sentAtMs": 1794674229965,
     "roomId": "1794387600000-12",
     "memberKey": "m120",
     "nickname": "Brave Tapir",
     "text": "nah one more",
     "token": "jf1yzWIY5np1DP7V_daeil"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-450",
     "sentAtMs": 1794674235407,
     "roomId": "1794387600000-12",
     "memberKey": "m116",
     "nickname": "Relaxed Stingray",
     "text": "the drummer is unreal",
     "token": "qKWDGremXPslCGQRjfAbtw"
    }
   },
   {
    "kind": "delivered",
    "isOwn": true,
    "message": {
     "id": "1794387600000-451",
     "sentAtMs": 1794674240300,
     "roomId": "1794387600000-12",
     "memberKey": "m14",
     "nickname": "Daring Pangolin",
     "text": "anyone near the sound desk?",
     "token": "c9jvBQ-EU5oHtg4gVvIF5j"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-452",
     "sentAtMs": 1794674245125,
     "roomId": "1794387600000-12",
     "memberKey": "m23",
     "nickname": "Quirky Fennec",
     "text": "the drummer is unreal",
     "token": "26o-V2CAN8Bfy_BrBIpRe_"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-453",
     "sentAtMs": 1794674248787,
     "roomId": "1794387600000-12",
     "memberKey": "m18",
     "nickname": "Sunny Platypus",
     "text": "they're doing the encore",
     "token": "XooWZfTV3ztgHvko4aVN2_"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-454",
     "sentAtMs": 1794674252426,
     "roomId": "1794387600000-12",
     "memberKey": "m89",
     "nickname": "Plucky Porcupine",
     "text": "the queue for water is shorter on the left",
     "token": "P9rOopz1zz_-1okuhcTkq1"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-455",
     "sentAtMs": 1794674258183,
     "roomId": "1794387600000-12",
     "memberKey": "m88",
     "nickname": "Peppy Starling",
     "text": "battery at 4%",
     "token": "NP-PwNheAZcDcXl8KGb0xN"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-456",
     "sentAtMs": 1794674260474,
     "roomId": "1794387600000-12",
     "memberKey": "m120",
     "nickname": "Brave Tapir",
     "text": "meet at the gate after?",
     "token": "4338OeYfj1KF1cxnyNWbLP"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-457",
     "sentAtMs": 1794674262537,
     "roomId": "1794387600000-12",
     "memberKey": "m40",
     "nickname": "Friendly Pony",
     "text": "the bass is shaking my phone",
     "token": "m8hx52tABM8FOl7VogdZpz"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-458",
     "sentAtMs": 1794674265861,
     "roomId": "1794387600000-12",
     "memberKey": "m50",
     "nickname": "Gracious Tapir",
     "text": "the bass is shaking my phone",
     "token": "vkJsDM83kwlaJIDTXLAB_X"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-459",
     "sentAtMs": 1794674270291,
     "roomId": "1794387600000-12",
     "memberKey": "m52",
     "nickname": "Trusty Stork",
     "text": "worth it",
     "token": "TiUGNyn99bpJovFFlTcaIE"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-460",
     "sentAtMs": 1794674274957,
     "roomId": "1794387600000-12",
     "memberKey": "m73",
     "nickname": "Vigilant Kestrel",
     "text": "can anyone see the front",
     "token": "zcLMOZ03vY-gY2H-14B5H2"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-461",
     "sentAtMs": 1794674278863,
     "roomId": "1794387600000-12",
     "memberKey": "m33",
     "nickname": "Kind Turtle",
     "text": "who's by the big screen",
     "token": "UTKfepVSXY8EZ3KsZTpK5X"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-462",
     "sentAtMs": 1794674282116,
     "roomId": "1794387600000-12",
     "memberKey": "m13",
     "nickname": "Energetic Ibex",
     "text": "someone dropped keys by the barrier",
     "token": "1MK7SOahYLyiQNYDV46Bx2"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-463",
     "sentAtMs": 1794674284138,
     "roomId": "1794387600000-12",
     "memberKey": "m117",
     "nickname": "Quirky Hedgehog",
     "text": "omg",
     "token": "2v62W0SmeGqwwoY4BdeEGr"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-464",
     "sentAtMs": 1794674288639,
     "roomId": "1794387600000-12",
     "memberKey": "m41",
     "nickname": "Grateful Flamingo",
     "text": "nah one more",
     "token": "qx6h8AjPOJrZIZ9REyyb6l"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-465",
     "sentAtMs": 1794674294143,
     "roomId": "1794387600000-12",
     "memberKey": "m49",
     "nickname": "Tranquil Firefly",
     "text": "the lights!!!",
     "token": "-VLa-SEwHaV_y0fGp2Qa5L"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-466",
     "sentAtMs": 1794674298191,
     "roomId": "1794387600000-12",
     "memberKey": "m52",
     "nickname": "Trusty Stork",
     "text": "the last bus is at 22:40",
     "token": "HjGy83PbocPK4_6VmB8w1Y"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-468",
     "sentAtMs": 1794674308602,
     "roomId": "1794387600000-12",
     "memberKey": "m105",
     "nickname": "Patient Hedgehog",
     "text": "can anyone see the front",
     "token": "LRHx2nFbmtoyVXQe7S-z6H"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-469",
     "sentAtMs": 1794674310807,
     "roomId": "1794387600000-12",
     "memberKey": "m7",
     "nickname": "Lively Narwhal",
     "text": "battery at 4%",
     "token": "spvQ0L83YF6qK05kEOuK_P"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-470",
     "sentAtMs": 1794674316153,
     "roomId": "1794387600000-12",
     "memberKey": "m27",
     "nickname": "Helpful Turtle",
     "text": "the queue for water is shorter on the left",
     "token": "ZG6u4SVoTkhAXGANA8snmU"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-471",
     "sentAtMs": 1794674319638,
     "roomId": "1794387600000-12",
     "memberKey": "m121",
     "nickname": "Harmonious Meerkat",
     "text": "brb food",
     "token": "P7GeYn9jzLpWWU25GWN0aM"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-472",
     "sentAtMs": 1794674322571,
     "roomId": "1794387600000-12",
     "memberKey": "m46",
     "nickname": "Peppy Seahorse",
     "text": "nearly quarter to five",
     "token": "LY_H2_trZKOPLleLkR5xaY"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-473",
     "sentAtMs": 1794674326079,
     "roomId": "1794387600000-12",
     "memberKey": "m118",
     "nickname": "Eager Condor",
     "text": "the bass is shaking my phone",
     "token": "ed2aixwivVoX_Wr20K1640"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-474",
     "sentAtMs": 1794674330303,
     "roomId": "1794387600000-12",
     "memberKey": "m109",
     "nickname": "Fervent Tortoise",
     "text": "is this the last song?",
     "token": "Kf9XkXcgT7MxjVFj-AsQHE"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-475",
     "sentAtMs": 1794674334047,
     "roomId": "1794387600000-12",
     "memberKey": "m119",
     "nickname": "Resolute Jaguar",
     "text": "is this the last song?",
     "token": "wDt1th7HVpln33DWhHUYFU"
    }
   }
  ],
  "anotherName": {
   "mayPress": true,
   "asking": false,
   "noMoreHere": false,
   "lastOutcome": null,
   "changesLeft": 3
  },
  "draft": "",
  "isKeyboardOpen": false,
  "namesBeyondTodaysLists": [],
  "notHeldToday": [
   {
    "name": "newBelow",
    "fact": "How many messages arrived below while the reader was reading older ones.",
    "wouldTake": "The list following the reader's scroll position and counting; today every new message scrolls the list to its end."
   },
   {
    "name": "cueNumber",
    "fact": "A cue number given by the server with each name.",
    "wouldTake": "A protocol change: the server giving each member a number with their name, never twice in a room while a free one is left, and keeping the numbers given in each room as it keeps the names."
   },
   {
    "name": "roomAge",
    "fact": "How long the room has existed, in words (model.room.ageText).",
    "wouldTake": "A sentence of the app's own and the phone's clock; the app shows only the time the room began."
   },
   {
    "name": "changesLeft",
    "fact": "How many name changes are left in this room.",
    "wouldTake": "A protocol change: only the server counts them (NICKNAME_CHANGES_PER_ROOM, 3). The mockups give it as model.another.changesLeft."
   },
   {
    "name": "roomName",
    "fact": "A name for the room (model.room.name): a call sign, a word of the radio alphabet and a number from 1 to 99 other than 69 and 88.",
    "wouldTake": "A room has no name today: the server would give one with the room. The scheme is the owner's (2026-11-14); the ten words and the numbers left out are the lead's default."
   }
  ],
  "ui": {
   "step": null,
   "open": null,
   "readingOlder": {
    "newBelow": 14,
    "lastSeenKey": "1794387600000-460",
    "firstKeyInView": "1794387600000-453",
    "lastKeyInView": "1794387600000-460"
   },
   "nameJustChanged": false,
   "mergeAfterKey": null
  },
  "merge": null,
  "droppedBefore": 0,
  "previous": null,
  "cues": {
   "m1": 0,
   "m2": 1,
   "m4": 2,
   "m5": 3,
   "m6": 4,
   "m7": 5,
   "m8": 6,
   "m9": 7,
   "m13": 8,
   "m14": 9,
   "m15": 10,
   "m18": 11,
   "m20": 12,
   "m21": 13,
   "m22": 14,
   "m23": 15,
   "m24": 16,
   "m25": 17,
   "m27": 18,
   "m28": 19,
   "m29": 20,
   "m32": 21,
   "m33": 22,
   "m34": 23,
   "m36": 24,
   "m40": 25,
   "m41": 26,
   "m42": 27,
   "m43": 28,
   "m46": 29,
   "m48": 30,
   "m49": 31,
   "m50": 32,
   "m52": 33,
   "m55": 34,
   "m57": 35,
   "m59": 36,
   "m60": 37,
   "m61": 38,
   "m62": 39,
   "m64": 40,
   "m67": 41,
   "m70": 42,
   "m73": 43,
   "m76": 44,
   "m80": 45,
   "m81": 46,
   "m83": 47,
   "m85": 48,
   "m87": 49,
   "m88": 50,
   "m89": 51,
   "m92": 52,
   "m93": 53,
   "m94": 54,
   "m97": 55,
   "m101": 56,
   "m102": 57,
   "m104": 58,
   "m105": 59,
   "m107": 60,
   "m108": 61,
   "m109": 62,
   "m110": 63,
   "m113": 64,
   "m115": 65,
   "m116": 66,
   "m117": 67,
   "m118": 68,
   "m119": 69,
   "m120": 70,
   "m121": 71,
   "m124": 72,
   "m125": 73,
   "m126": 74,
   "m127": 75,
   "m128": 76,
   "m131": 77,
   "m132": 78,
   "m133": 79,
   "m135": 80,
   "m139": 81,
   "m142": 82,
   "m143": 83,
   "m145": 84,
   "m147": 85,
   "m149": 86,
   "m152": 87,
   "m153": 88,
   "m154": 89,
   "m155": 90,
   "m157": 91,
   "m158": 92,
   "m160": 93,
   "m163": 94,
   "m164": 95,
   "m165": 96,
   "m167": 97,
   "m168": 98,
   "m169": 99,
   "m171": 100,
   "m172": 101,
   "m175": 102,
   "m177": 103,
   "m178": 104,
   "m179": 105,
   "m182": 106,
   "m183": 107,
   "m184": 108,
   "m186": 109,
   "m187": 110,
   "m188": 111,
   "m190": 112,
   "m191": 113,
   "m192": 114,
   "m194": 115,
   "m195": 116,
   "m196": 117,
   "m197": 118,
   "m198": 119,
   "m203": 120,
   "m204": 121,
   "m205": 122,
   "m206": 123,
   "m208": 124,
   "m209": 125,
   "m210": 126,
   "m211": 127,
   "m214": 128,
   "m216": 129,
   "m218": 130,
   "m220": 131,
   "m221": 132,
   "m222": 133,
   "m223": 134,
   "m225": 135,
   "m227": 136,
   "m228": 137,
   "m229": 138,
   "m230": 139,
   "m231": 140,
   "m232": 141,
   "m233": 142,
   "m234": 143,
   "m235": 144,
   "m237": 145,
   "m239": 146,
   "m240": 147,
   "m241": 148,
   "m242": 149,
   "m243": 150,
   "m246": 151,
   "m249": 152,
   "m250": 153,
   "m251": 154,
   "m252": 155,
   "m253": 156,
   "m254": 157,
   "m255": 158,
   "m256": 159,
   "m257": 160,
   "m258": 161,
   "m259": 162,
   "m260": 163,
   "m261": 164,
   "m262": 165,
   "m264": 166,
   "m267": 167,
   "m269": 168,
   "m270": 169,
   "m271": 170,
   "m273": 171,
   "m274": 172,
   "m275": 173,
   "m276": 174,
   "m277": 175,
   "m278": 176,
   "m279": 177,
   "m280": 178,
   "m281": 179,
   "m282": 180,
   "m284": 181,
   "m286": 182,
   "m287": 183,
   "m292": 184,
   "m293": 185,
   "m294": 186,
   "m295": 187,
   "m297": 188,
   "m299": 189,
   "m303": 190,
   "m305": 191,
   "m306": 192,
   "m307": 193,
   "m313": 194,
   "m315": 195,
   "m316": 196,
   "m317": 197,
   "m319": 198,
   "m320": 199
  },
  "nearest": null,
  "roomName": "Echo 24"
 },
 {
  "name": "members-open",
  "about": "The room of 200 with the full list of members open over the page.",
  "nowMs": 1794674400000,
  "connection": "connected",
  "report": {
   "kind": "reported"
  },
  "roomState": {
   "reason": "reply",
   "you": "m14",
   "room": {
    "id": "1794387600000-12",
    "beganAtMs": 1794643800000,
    "members": [
     {
      "memberKey": "m1",
      "nickname": "Cordial Bumblebee",
      "isLive": true
     },
     {
      "memberKey": "m2",
      "nickname": "Joyous Swan",
      "isLive": true
     },
     {
      "memberKey": "m4",
      "nickname": "Buoyant Gazelle",
      "isLive": true
     },
     {
      "memberKey": "m5",
      "nickname": "Helpful Hedgehog",
      "isLive": true
     },
     {
      "memberKey": "m6",
      "nickname": "Friendly Aardvark",
      "isLive": false
     },
     {
      "memberKey": "m7",
      "nickname": "Lively Narwhal",
      "isLive": true
     },
     {
      "memberKey": "m8",
      "nickname": "Merry Elk",
      "isLive": true
     },
     {
      "memberKey": "m9",
      "nickname": "Elated Iguana",
      "isLive": true
     },
     {
      "memberKey": "m13",
      "nickname": "Energetic Ibex",
      "isLive": true
     },
     {
      "memberKey": "m14",
      "nickname": "Daring Pangolin",
      "isLive": true
     },
     {
      "memberKey": "m15",
      "nickname": "Fearless Heron",
      "isLive": false
     },
     {
      "memberKey": "m18",
      "nickname": "Sunny Platypus",
      "isLive": true
     },
     {
      "memberKey": "m20",
      "nickname": "Polite Axolotl",
      "isLive": true
     },
     {
      "memberKey": "m21",
      "nickname": "Resolute Raven",
      "isLive": true
     },
     {
      "memberKey": "m22",
      "nickname": "Mellow Falcon",
      "isLive": true
     },
     {
      "memberKey": "m23",
      "nickname": "Quirky Fennec",
      "isLive": true
     },
     {
      "memberKey": "m24",
      "nickname": "Mindful Marten",
      "isLive": true
     },
     {
      "memberKey": "m25",
      "nickname": "Hopeful Ibex",
      "isLive": true
     },
     {
      "memberKey": "m27",
      "nickname": "Helpful Turtle",
      "isLive": true
     },
     {
      "memberKey": "m28",
      "nickname": "Lucky Lemur",
      "isLive": false
     },
     {
      "memberKey": "m29",
      "nickname": "Poised Reindeer",
      "isLive": false
     },
     {
      "memberKey": "m32",
      "nickname": "Cordial Lion",
      "isLive": true
     },
     {
      "memberKey": "m33",
      "nickname": "Kind Turtle",
      "isLive": true
     },
     {
      "memberKey": "m34",
      "nickname": "Kind Lark",
      "isLive": true
     },
     {
      "memberKey": "m36",
      "nickname": "Sincere Salamander",
      "isLive": true
     },
     {
      "memberKey": "m40",
      "nickname": "Friendly Pony",
      "isLive": true
     },
     {
      "memberKey": "m41",
      "nickname": "Grateful Flamingo",
      "isLive": true
     },
     {
      "memberKey": "m42",
      "nickname": "Steady Stork",
      "isLive": true
     },
     {
      "memberKey": "m43",
      "nickname": "Swift Falcon",
      "isLive": true
     },
     {
      "memberKey": "m46",
      "nickname": "Peppy Seahorse",
      "isLive": true
     },
     {
      "memberKey": "m48",
      "nickname": "Poised Flamingo",
      "isLive": true
     },
     {
      "memberKey": "m49",
      "nickname": "Tranquil Firefly",
      "isLive": true
     },
     {
      "memberKey": "m50",
      "nickname": "Gracious Tapir",
      "isLive": true
     },
     {
      "memberKey": "m52",
      "nickname": "Trusty Stork",
      "isLive": true
     },
     {
      "memberKey": "m55",
      "nickname": "Lucky Osprey",
      "isLive": true
     },
     {
      "memberKey": "m57",
      "nickname": "Cheerful Gecko",
      "isLive": true
     },
     {
      "memberKey": "m59",
      "nickname": "Brisk Seal",
      "isLive": true
     },
     {
      "memberKey": "m60",
      "nickname": "Carefree Seal",
      "isLive": false
     },
     {
      "memberKey": "m61",
      "nickname": "Tranquil Eagle",
      "isLive": true
     },
     {
      "memberKey": "m62",
      "nickname": "Joyous Chipmunk",
      "isLive": true
     },
     {
      "memberKey": "m64",
      "nickname": "Daring Iguana",
      "isLive": true
     },
     {
      "memberKey": "m67",
      "nickname": "Blissful Bison",
      "isLive": false
     },
     {
      "memberKey": "m70",
      "nickname": "Lively Butterfly",
      "isLive": true
     },
     {
      "memberKey": "m73",
      "nickname": "Vigilant Kestrel",
      "isLive": true
     },
     {
      "memberKey": "m76",
      "nickname": "Gracious Lion",
      "isLive": true
     },
     {
      "memberKey": "m80",
      "nickname": "Rested Koala",
      "isLive": true
     },
     {
      "memberKey": "m81",
      "nickname": "Quirky Finch",
      "isLive": true
     },
     {
      "memberKey": "m83",
      "nickname": "Lively Marten",
      "isLive": true
     },
     {
      "memberKey": "m85",
      "nickname": "Gleeful Lemur",
      "isLive": false
     },
     {
      "memberKey": "m87",
      "nickname": "Helpful Kestrel",
      "isLive": true
     },
     {
      "memberKey": "m88",
      "nickname": "Peppy Starling",
      "isLive": true
     },
     {
      "memberKey": "m89",
      "nickname": "Plucky Porcupine",
      "isLive": true
     },
     {
      "memberKey": "m92",
      "nickname": "Earnest Gazelle",
      "isLive": true
     },
     {
      "memberKey": "m93",
      "nickname": "Mellow Mustang",
      "isLive": true
     },
     {
      "memberKey": "m94",
      "nickname": "Stalwart Pony",
      "isLive": true
     },
     {
      "memberKey": "m97",
      "nickname": "Curious Lemur",
      "isLive": true
     },
     {
      "memberKey": "m101",
      "nickname": "Bold Gecko",
      "isLive": true
     },
     {
      "memberKey": "m102",
      "nickname": "Energetic Llama",
      "isLive": true
     },
     {
      "memberKey": "m104",
      "nickname": "Honest Marten",
      "isLive": false
     },
     {
      "memberKey": "m105",
      "nickname": "Patient Hedgehog",
      "isLive": true
     },
     {
      "memberKey": "m107",
      "nickname": "Relaxed Tiger",
      "isLive": false
     },
     {
      "memberKey": "m108",
      "nickname": "Glad Magpie",
      "isLive": false
     },
     {
      "memberKey": "m109",
      "nickname": "Fervent Tortoise",
      "isLive": true
     },
     {
      "memberKey": "m110",
      "nickname": "Diligent Marten",
      "isLive": true
     },
     {
      "memberKey": "m113",
      "nickname": "Peaceful Elk",
      "isLive": false
     },
     {
      "memberKey": "m115",
      "nickname": "Diligent Leopard",
      "isLive": true
     },
     {
      "memberKey": "m116",
      "nickname": "Relaxed Stingray",
      "isLive": true
     },
     {
      "memberKey": "m117",
      "nickname": "Quirky Hedgehog",
      "isLive": true
     },
     {
      "memberKey": "m118",
      "nickname": "Eager Condor",
      "isLive": true
     },
     {
      "memberKey": "m119",
      "nickname": "Resolute Jaguar",
      "isLive": true
     },
     {
      "memberKey": "m120",
      "nickname": "Brave Tapir",
      "isLive": true
     },
     {
      "memberKey": "m121",
      "nickname": "Harmonious Meerkat",
      "isLive": true
     },
     {
      "memberKey": "m124",
      "nickname": "Diligent Osprey",
      "isLive": true
     },
     {
      "memberKey": "m125",
      "nickname": "Poised Finch",
      "isLive": false
     },
     {
      "memberKey": "m126",
      "nickname": "Joyful Puffin",
      "isLive": true
     },
     {
      "memberKey": "m127",
      "nickname": "Placid Beetle",
      "isLive": true
     },
     {
      "memberKey": "m128",
      "nickname": "Intrepid Lion",
      "isLive": true
     },
     {
      "memberKey": "m131",
      "nickname": "Candid Sparrow",
      "isLive": true
     },
     {
      "memberKey": "m132",
      "nickname": "Keen Mongoose",
      "isLive": true
     },
     {
      "memberKey": "m133",
      "nickname": "Joyful Pangolin",
      "isLive": true
     },
     {
      "memberKey": "m135",
      "nickname": "Plucky Dolphin",
      "isLive": false
     },
     {
      "memberKey": "m139",
      "nickname": "Festive Marten",
      "isLive": true
     },
     {
      "memberKey": "m142",
      "nickname": "Festive Iguana",
      "isLive": true
     },
     {
      "memberKey": "m143",
      "nickname": "Energetic Starling",
      "isLive": true
     },
     {
      "memberKey": "m145",
      "nickname": "Tireless Jaguar",
      "isLive": true
     },
     {
      "memberKey": "m147",
      "nickname": "Jaunty Pelican",
      "isLive": false
     },
     {
      "memberKey": "m149",
      "nickname": "Diligent Butterfly",
      "isLive": true
     },
     {
      "memberKey": "m152",
      "nickname": "Peaceful Kestrel",
      "isLive": true
     },
     {
      "memberKey": "m153",
      "nickname": "Rested Ibex",
      "isLive": true
     },
     {
      "memberKey": "m154",
      "nickname": "Swift Mustang",
      "isLive": true
     },
     {
      "memberKey": "m155",
      "nickname": "Fervent Kestrel",
      "isLive": true
     },
     {
      "memberKey": "m157",
      "nickname": "Resolute Butterfly",
      "isLive": true
     },
     {
      "memberKey": "m158",
      "nickname": "Honest Magpie",
      "isLive": true
     },
     {
      "memberKey": "m160",
      "nickname": "Valiant Hamster",
      "isLive": true
     },
     {
      "memberKey": "m163",
      "nickname": "Serene Caribou",
      "isLive": true
     },
     {
      "memberKey": "m164",
      "nickname": "Content Zebra",
      "isLive": true
     },
     {
      "memberKey": "m165",
      "nickname": "Upbeat Sparrow",
      "isLive": true
     },
     {
      "memberKey": "m167",
      "nickname": "Content Iguana",
      "isLive": false
     },
     {
      "memberKey": "m168",
      "nickname": "Jaunty Tortoise",
      "isLive": false
     },
     {
      "memberKey": "m169",
      "nickname": "Chirpy Ibex",
      "isLive": false
     },
     {
      "memberKey": "m171",
      "nickname": "Wandering Wallaby",
      "isLive": true
     },
     {
      "memberKey": "m172",
      "nickname": "Diligent Panther",
      "isLive": true
     },
     {
      "memberKey": "m175",
      "nickname": "Merry Tiger",
      "isLive": true
     },
     {
      "memberKey": "m177",
      "nickname": "Content Pelican",
      "isLive": true
     },
     {
      "memberKey": "m178",
      "nickname": "Swift Parrot",
      "isLive": true
     },
     {
      "memberKey": "m179",
      "nickname": "Trusty Heron",
      "isLive": false
     },
     {
      "memberKey": "m182",
      "nickname": "Welcoming Condor",
      "isLive": true
     },
     {
      "memberKey": "m183",
      "nickname": "Polite Toucan",
      "isLive": true
     },
     {
      "memberKey": "m184",
      "nickname": "Bustling Stoat",
      "isLive": true
     },
     {
      "memberKey": "m186",
      "nickname": "Placid Dove",
      "isLive": true
     },
     {
      "memberKey": "m187",
      "nickname": "Kind Wombat",
      "isLive": true
     },
     {
      "memberKey": "m188",
      "nickname": "Rested Swan",
      "isLive": true
     },
     {
      "memberKey": "m190",
      "nickname": "Zippy Eagle",
      "isLive": true
     },
     {
      "memberKey": "m191",
      "nickname": "Kind Badger",
      "isLive": true
     },
     {
      "memberKey": "m192",
      "nickname": "Serene Dove",
      "isLive": true
     },
     {
      "memberKey": "m194",
      "nickname": "Amiable Stingray",
      "isLive": true
     },
     {
      "memberKey": "m195",
      "nickname": "Zany Otter",
      "isLive": false
     },
     {
      "memberKey": "m196",
      "nickname": "Kind Gazelle",
      "isLive": true
     },
     {
      "memberKey": "m197",
      "nickname": "Carefree Porcupine",
      "isLive": false
     },
     {
      "memberKey": "m198",
      "nickname": "Vigilant Pelican",
      "isLive": true
     },
     {
      "memberKey": "m203",
      "nickname": "Pleasant Newt",
      "isLive": true
     },
     {
      "memberKey": "m204",
      "nickname": "Tranquil Dolphin",
      "isLive": true
     },
     {
      "memberKey": "m205",
      "nickname": "Intrepid Beetle",
      "isLive": true
     },
     {
      "memberKey": "m206",
      "nickname": "Mindful Bison",
      "isLive": true
     },
     {
      "memberKey": "m208",
      "nickname": "Fearless Gecko",
      "isLive": false
     },
     {
      "memberKey": "m209",
      "nickname": "Caring Butterfly",
      "isLive": true
     },
     {
      "memberKey": "m210",
      "nickname": "Wistful Salamander",
      "isLive": false
     },
     {
      "memberKey": "m211",
      "nickname": "Spirited Lark",
      "isLive": true
     },
     {
      "memberKey": "m214",
      "nickname": "Fervent Hedgehog",
      "isLive": false
     },
     {
      "memberKey": "m216",
      "nickname": "Thoughtful Lynx",
      "isLive": true
     },
     {
      "memberKey": "m218",
      "nickname": "Daring Wren",
      "isLive": true
     },
     {
      "memberKey": "m220",
      "nickname": "Cordial Fennec",
      "isLive": true
     },
     {
      "memberKey": "m221",
      "nickname": "Cordial Robin",
      "isLive": true
     },
     {
      "memberKey": "m222",
      "nickname": "Dauntless Heron",
      "isLive": false
     },
     {
      "memberKey": "m223",
      "nickname": "Breezy Iguana",
      "isLive": true
     },
     {
      "memberKey": "m225",
      "nickname": "Warm Mongoose",
      "isLive": true
     },
     {
      "memberKey": "m227",
      "nickname": "Peppy Mantis",
      "isLive": true
     },
     {
      "memberKey": "m228",
      "nickname": "Plucky Pony",
      "isLive": true
     },
     {
      "memberKey": "m229",
      "nickname": "Bold Salamander",
      "isLive": true
     },
     {
      "memberKey": "m230",
      "nickname": "Heroic Panda",
      "isLive": false
     },
     {
      "memberKey": "m231",
      "nickname": "Welcoming Axolotl",
      "isLive": true
     },
     {
      "memberKey": "m232",
      "nickname": "Diligent Tortoise",
      "isLive": true
     },
     {
      "memberKey": "m233",
      "nickname": "Warm Platypus",
      "isLive": true
     },
     {
      "memberKey": "m234",
      "nickname": "Placid Octopus",
      "isLive": true
     },
     {
      "memberKey": "m235",
      "nickname": "Dynamic Lark",
      "isLive": true
     },
     {
      "memberKey": "m237",
      "nickname": "Elated Quokka",
      "isLive": true
     },
     {
      "memberKey": "m239",
      "nickname": "Resolute Swan",
      "isLive": true
     },
     {
      "memberKey": "m240",
      "nickname": "Honest Aardvark",
      "isLive": false
     },
     {
      "memberKey": "m241",
      "nickname": "Kind Anteater",
      "isLive": true
     },
     {
      "memberKey": "m242",
      "nickname": "Gleeful Okapi",
      "isLive": true
     },
     {
      "memberKey": "m243",
      "nickname": "Peppy Sparrow",
      "isLive": true
     },
     {
      "memberKey": "m246",
      "nickname": "Determined Pelican",
      "isLive": true
     },
     {
      "memberKey": "m249",
      "nickname": "Buoyant Seal",
      "isLive": true
     },
     {
      "memberKey": "m250",
      "nickname": "Diligent Swan",
      "isLive": true
     },
     {
      "memberKey": "m251",
      "nickname": "Whimsical Squirrel",
      "isLive": true
     },
     {
      "memberKey": "m252",
      "nickname": "Whimsical Parrot",
      "isLive": true
     },
     {
      "memberKey": "m253",
      "nickname": "Swift Tiger",
      "isLive": true
     },
     {
      "memberKey": "m254",
      "nickname": "Jaunty Elk",
      "isLive": true
     },
     {
      "memberKey": "m255",
      "nickname": "Quirky Dragonfly",
      "isLive": false
     },
     {
      "memberKey": "m256",
      "nickname": "Welcoming Wombat",
      "isLive": false
     },
     {
      "memberKey": "m257",
      "nickname": "Grateful Mustang",
      "isLive": true
     },
     {
      "memberKey": "m258",
      "nickname": "Stalwart Anteater",
      "isLive": true
     },
     {
      "memberKey": "m259",
      "nickname": "Candid Porcupine",
      "isLive": true
     },
     {
      "memberKey": "m260",
      "nickname": "Tireless Heron",
      "isLive": true
     },
     {
      "memberKey": "m261",
      "nickname": "Buoyant Octopus",
      "isLive": false
     },
     {
      "memberKey": "m262",
      "nickname": "Plucky Reindeer",
      "isLive": true
     },
     {
      "memberKey": "m264",
      "nickname": "Serene Tiger",
      "isLive": true
     },
     {
      "memberKey": "m267",
      "nickname": "Cordial Deer",
      "isLive": false
     },
     {
      "memberKey": "m269",
      "nickname": "Thoughtful Butterfly",
      "isLive": false
     },
     {
      "memberKey": "m270",
      "nickname": "Gleeful Dove",
      "isLive": true
     },
     {
      "memberKey": "m271",
      "nickname": "Caring Cricket",
      "isLive": true
     },
     {
      "memberKey": "m273",
      "nickname": "Energetic Caribou",
      "isLive": true
     },
     {
      "memberKey": "m274",
      "nickname": "Keen Swan",
      "isLive": false
     },
     {
      "memberKey": "m275",
      "nickname": "Tireless Wren",
      "isLive": true
     },
     {
      "memberKey": "m276",
      "nickname": "Humble Swan",
      "isLive": true
     },
     {
      "memberKey": "m277",
      "nickname": "Jaunty Koala",
      "isLive": true
     },
     {
      "memberKey": "m278",
      "nickname": "Chirpy Pelican",
      "isLive": true
     },
     {
      "memberKey": "m279",
      "nickname": "Festive Stoat",
      "isLive": true
     },
     {
      "memberKey": "m280",
      "nickname": "Helpful Mantis",
      "isLive": true
     },
     {
      "memberKey": "m281",
      "nickname": "Buoyant Eagle",
      "isLive": true
     },
     {
      "memberKey": "m282",
      "nickname": "Keen Tiger",
      "isLive": true
     },
     {
      "memberKey": "m284",
      "nickname": "Lively Bumblebee",
      "isLive": true
     },
     {
      "memberKey": "m286",
      "nickname": "Loyal Magpie",
      "isLive": true
     },
     {
      "memberKey": "m287",
      "nickname": "Wandering Marten",
      "isLive": true
     },
     {
      "memberKey": "m292",
      "nickname": "Cordial Firefly",
      "isLive": true
     },
     {
      "memberKey": "m293",
      "nickname": "Honest Badger",
      "isLive": false
     },
     {
      "memberKey": "m294",
      "nickname": "Fervent Iguana",
      "isLive": true
     },
     {
      "memberKey": "m295",
      "nickname": "Chirpy Flamingo",
      "isLive": true
     },
     {
      "memberKey": "m297",
      "nickname": "Determined Robin",
      "isLive": true
     },
     {
      "memberKey": "m299",
      "nickname": "Resolute Fennec",
      "isLive": true
     },
     {
      "memberKey": "m303",
      "nickname": "Brisk Firefly",
      "isLive": true
     },
     {
      "memberKey": "m305",
      "nickname": "Gentle Beetle",
      "isLive": false
     },
     {
      "memberKey": "m306",
      "nickname": "Honest Caribou",
      "isLive": true
     },
     {
      "memberKey": "m307",
      "nickname": "Energetic Lynx",
      "isLive": true
     },
     {
      "memberKey": "m313",
      "nickname": "Fearless Mongoose",
      "isLive": true
     },
     {
      "memberKey": "m315",
      "nickname": "Jaunty Bumblebee",
      "isLive": true
     },
     {
      "memberKey": "m316",
      "nickname": "Upbeat Tortoise",
      "isLive": true
     },
     {
      "memberKey": "m317",
      "nickname": "Jaunty Kestrel",
      "isLive": true
     },
     {
      "memberKey": "m319",
      "nickname": "Keen Porcupine",
      "isLive": false
     },
     {
      "memberKey": "m320",
      "nickname": "Trusty Marten",
      "isLive": true
     }
    ]
   },
   "arrived": [],
   "left": [],
   "roomsEndedInto": 0,
   "reachM": 1000
  },
  "seenNicknames": {
   "m1": "Cordial Bumblebee",
   "m2": "Joyous Swan",
   "m4": "Buoyant Gazelle",
   "m5": "Helpful Hedgehog",
   "m6": "Friendly Aardvark",
   "m7": "Lively Narwhal",
   "m8": "Merry Elk",
   "m9": "Elated Iguana",
   "m13": "Energetic Ibex",
   "m14": "Daring Pangolin",
   "m15": "Fearless Heron",
   "m18": "Sunny Platypus",
   "m20": "Polite Axolotl",
   "m21": "Resolute Raven",
   "m22": "Mellow Falcon",
   "m23": "Quirky Fennec",
   "m24": "Mindful Marten",
   "m25": "Hopeful Ibex",
   "m27": "Helpful Turtle",
   "m28": "Lucky Lemur",
   "m29": "Poised Reindeer",
   "m32": "Cordial Lion",
   "m33": "Kind Turtle",
   "m34": "Kind Lark",
   "m36": "Sincere Salamander",
   "m40": "Friendly Pony",
   "m41": "Grateful Flamingo",
   "m42": "Steady Stork",
   "m43": "Swift Falcon",
   "m46": "Peppy Seahorse",
   "m48": "Poised Flamingo",
   "m49": "Tranquil Firefly",
   "m50": "Gracious Tapir",
   "m52": "Trusty Stork",
   "m55": "Lucky Osprey",
   "m57": "Cheerful Gecko",
   "m59": "Brisk Seal",
   "m60": "Carefree Seal",
   "m61": "Tranquil Eagle",
   "m62": "Joyous Chipmunk",
   "m64": "Daring Iguana",
   "m67": "Blissful Bison",
   "m70": "Lively Butterfly",
   "m73": "Vigilant Kestrel",
   "m76": "Gracious Lion",
   "m80": "Rested Koala",
   "m81": "Quirky Finch",
   "m83": "Lively Marten",
   "m85": "Gleeful Lemur",
   "m87": "Helpful Kestrel",
   "m88": "Peppy Starling",
   "m89": "Plucky Porcupine",
   "m92": "Earnest Gazelle",
   "m93": "Mellow Mustang",
   "m94": "Stalwart Pony",
   "m97": "Curious Lemur",
   "m101": "Bold Gecko",
   "m102": "Energetic Llama",
   "m104": "Honest Marten",
   "m105": "Patient Hedgehog",
   "m107": "Relaxed Tiger",
   "m108": "Glad Magpie",
   "m109": "Fervent Tortoise",
   "m110": "Diligent Marten",
   "m113": "Peaceful Elk",
   "m115": "Diligent Leopard",
   "m116": "Relaxed Stingray",
   "m117": "Quirky Hedgehog",
   "m118": "Eager Condor",
   "m119": "Resolute Jaguar",
   "m120": "Brave Tapir",
   "m121": "Harmonious Meerkat",
   "m124": "Diligent Osprey",
   "m125": "Poised Finch",
   "m126": "Joyful Puffin",
   "m127": "Placid Beetle",
   "m128": "Intrepid Lion",
   "m131": "Candid Sparrow",
   "m132": "Keen Mongoose",
   "m133": "Joyful Pangolin",
   "m135": "Plucky Dolphin",
   "m139": "Festive Marten",
   "m142": "Festive Iguana",
   "m143": "Energetic Starling",
   "m145": "Tireless Jaguar",
   "m147": "Jaunty Pelican",
   "m149": "Diligent Butterfly",
   "m152": "Peaceful Kestrel",
   "m153": "Rested Ibex",
   "m154": "Swift Mustang",
   "m155": "Fervent Kestrel",
   "m157": "Resolute Butterfly",
   "m158": "Honest Magpie",
   "m160": "Valiant Hamster",
   "m163": "Serene Caribou",
   "m164": "Content Zebra",
   "m165": "Upbeat Sparrow",
   "m167": "Content Iguana",
   "m168": "Jaunty Tortoise",
   "m169": "Chirpy Ibex",
   "m171": "Wandering Wallaby",
   "m172": "Diligent Panther",
   "m175": "Merry Tiger",
   "m177": "Content Pelican",
   "m178": "Swift Parrot",
   "m179": "Trusty Heron",
   "m182": "Welcoming Condor",
   "m183": "Polite Toucan",
   "m184": "Bustling Stoat",
   "m186": "Placid Dove",
   "m187": "Kind Wombat",
   "m188": "Rested Swan",
   "m190": "Zippy Eagle",
   "m191": "Kind Badger",
   "m192": "Serene Dove",
   "m194": "Amiable Stingray",
   "m195": "Zany Otter",
   "m196": "Kind Gazelle",
   "m197": "Carefree Porcupine",
   "m198": "Vigilant Pelican",
   "m203": "Pleasant Newt",
   "m204": "Tranquil Dolphin",
   "m205": "Intrepid Beetle",
   "m206": "Mindful Bison",
   "m208": "Fearless Gecko",
   "m209": "Caring Butterfly",
   "m210": "Wistful Salamander",
   "m211": "Spirited Lark",
   "m214": "Fervent Hedgehog",
   "m216": "Thoughtful Lynx",
   "m218": "Daring Wren",
   "m220": "Cordial Fennec",
   "m221": "Cordial Robin",
   "m222": "Dauntless Heron",
   "m223": "Breezy Iguana",
   "m225": "Warm Mongoose",
   "m227": "Peppy Mantis",
   "m228": "Plucky Pony",
   "m229": "Bold Salamander",
   "m230": "Heroic Panda",
   "m231": "Welcoming Axolotl",
   "m232": "Diligent Tortoise",
   "m233": "Warm Platypus",
   "m234": "Placid Octopus",
   "m235": "Dynamic Lark",
   "m237": "Elated Quokka",
   "m239": "Resolute Swan",
   "m240": "Honest Aardvark",
   "m241": "Kind Anteater",
   "m242": "Gleeful Okapi",
   "m243": "Peppy Sparrow",
   "m246": "Determined Pelican",
   "m249": "Buoyant Seal",
   "m250": "Diligent Swan",
   "m251": "Whimsical Squirrel",
   "m252": "Whimsical Parrot",
   "m253": "Swift Tiger",
   "m254": "Jaunty Elk",
   "m255": "Quirky Dragonfly",
   "m256": "Welcoming Wombat",
   "m257": "Grateful Mustang",
   "m258": "Stalwart Anteater",
   "m259": "Candid Porcupine",
   "m260": "Tireless Heron",
   "m261": "Buoyant Octopus",
   "m262": "Plucky Reindeer",
   "m264": "Serene Tiger",
   "m267": "Cordial Deer",
   "m269": "Thoughtful Butterfly",
   "m270": "Gleeful Dove",
   "m271": "Caring Cricket",
   "m273": "Energetic Caribou",
   "m274": "Keen Swan",
   "m275": "Tireless Wren",
   "m276": "Humble Swan",
   "m277": "Jaunty Koala",
   "m278": "Chirpy Pelican",
   "m279": "Festive Stoat",
   "m280": "Helpful Mantis",
   "m281": "Buoyant Eagle",
   "m282": "Keen Tiger",
   "m284": "Lively Bumblebee",
   "m286": "Loyal Magpie",
   "m287": "Wandering Marten",
   "m292": "Cordial Firefly",
   "m293": "Honest Badger",
   "m294": "Fervent Iguana",
   "m295": "Chirpy Flamingo",
   "m297": "Determined Robin",
   "m299": "Resolute Fennec",
   "m303": "Brisk Firefly",
   "m305": "Gentle Beetle",
   "m306": "Honest Caribou",
   "m307": "Energetic Lynx",
   "m313": "Fearless Mongoose",
   "m315": "Jaunty Bumblebee",
   "m316": "Upbeat Tortoise",
   "m317": "Jaunty Kestrel",
   "m319": "Keen Porcupine",
   "m320": "Trusty Marten"
  },
  "lines": [
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-434",
     "sentAtMs": 1794674165278,
     "roomId": "1794387600000-12",
     "memberKey": "m34",
     "nickname": "Kind Lark",
     "text": "someone dropped keys by the barrier",
     "token": "rRXHQgq43U0kjQPQuDTiL_"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-435",
     "sentAtMs": 1794674169726,
     "roomId": "1794387600000-12",
     "memberKey": "m2",
     "nickname": "Joyous Swan",
     "text": "WHERE is the stage",
     "token": "ic2VJ-qrPSIBSHcBRuAM5r"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-436",
     "sentAtMs": 1794674172791,
     "roomId": "1794387600000-12",
     "memberKey": "m27",
     "nickname": "Helpful Turtle",
     "text": "LET'S GO",
     "token": "RCVmCCR2En6py1GDzDmTdQ"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-437",
     "sentAtMs": 1794674177266,
     "roomId": "1794387600000-12",
     "memberKey": "m76",
     "nickname": "Gracious Lion",
     "text": "LET'S GO",
     "token": "drM2lVsNzpgJ3DH9u6CRm0"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-438",
     "sentAtMs": 1794674179654,
     "roomId": "1794387600000-12",
     "memberKey": "m33",
     "nickname": "Kind Turtle",
     "text": "is this the last song?",
     "token": "PFlhdLyYWLDccAl00pFOmH"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-439",
     "sentAtMs": 1794674184785,
     "roomId": "1794387600000-12",
     "memberKey": "m109",
     "nickname": "Fervent Tortoise",
     "text": "LET'S GO",
     "token": "_9712dKIXEt0ZI6dwXggEx"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-440",
     "sentAtMs": 1794674188137,
     "roomId": "1794387600000-12",
     "memberKey": "m52",
     "nickname": "Trusty Stork",
     "text": "anyone got a charger",
     "token": "OCcFqySBs51jcJOrkW21YI"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-441",
     "sentAtMs": 1794674191946,
     "roomId": "1794387600000-12",
     "memberKey": "m92",
     "nickname": "Earnest Gazelle",
     "text": "the queue for water is shorter on the left",
     "token": "a_kBd5M2J-itQAqhESIPky"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-442",
     "sentAtMs": 1794674196951,
     "roomId": "1794387600000-12",
     "memberKey": "m2",
     "nickname": "Joyous Swan",
     "text": "anyone got a charger",
     "token": "d3Ef6uNZT6ArgwSBDmBHEf"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-443",
     "sentAtMs": 1794674202525,
     "roomId": "1794387600000-12",
     "memberKey": "m57",
     "nickname": "Cheerful Gecko",
     "text": "WHERE is the stage",
     "token": "piC47F7lzG8khSIMqPxUyB"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-444",
     "sentAtMs": 1794674207046,
     "roomId": "1794387600000-12",
     "memberKey": "m117",
     "nickname": "Quirky Hedgehog",
     "text": "the lights!!!",
     "token": "uBCkiREU3luIg5q-4VU4AQ"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-445",
     "sentAtMs": 1794674211657,
     "roomId": "1794387600000-12",
     "memberKey": "m62",
     "nickname": "Joyous Chipmunk",
     "text": "worth it",
     "token": "JgWfpUh4wHl0BIY6-ofgeT"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-446",
     "sentAtMs": 1794674215944,
     "roomId": "1794387600000-12",
     "memberKey": "m49",
     "nickname": "Tranquil Firefly",
     "text": "this is so loud",
     "token": "l5gvHY0DDRzCmLam73Abkn"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-447",
     "sentAtMs": 1794674221936,
     "roomId": "1794387600000-12",
     "memberKey": "m40",
     "nickname": "Friendly Pony",
     "text": "this is so loud",
     "token": "Uqe3BLle8lRQcwnaxNxg2o"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-448",
     "sentAtMs": 1794674226006,
     "roomId": "1794387600000-12",
     "memberKey": "m20",
     "nickname": "Polite Axolotl",
     "text": "my ears",
     "token": "3iyGfmhZSgRmCb2Xf88KkW"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-449",
     "sentAtMs": 1794674229965,
     "roomId": "1794387600000-12",
     "memberKey": "m120",
     "nickname": "Brave Tapir",
     "text": "nah one more",
     "token": "jf1yzWIY5np1DP7V_daeil"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-450",
     "sentAtMs": 1794674235407,
     "roomId": "1794387600000-12",
     "memberKey": "m116",
     "nickname": "Relaxed Stingray",
     "text": "the drummer is unreal",
     "token": "qKWDGremXPslCGQRjfAbtw"
    }
   },
   {
    "kind": "delivered",
    "isOwn": true,
    "message": {
     "id": "1794387600000-451",
     "sentAtMs": 1794674240300,
     "roomId": "1794387600000-12",
     "memberKey": "m14",
     "nickname": "Daring Pangolin",
     "text": "anyone near the sound desk?",
     "token": "c9jvBQ-EU5oHtg4gVvIF5j"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-452",
     "sentAtMs": 1794674245125,
     "roomId": "1794387600000-12",
     "memberKey": "m23",
     "nickname": "Quirky Fennec",
     "text": "the drummer is unreal",
     "token": "26o-V2CAN8Bfy_BrBIpRe_"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-453",
     "sentAtMs": 1794674248787,
     "roomId": "1794387600000-12",
     "memberKey": "m18",
     "nickname": "Sunny Platypus",
     "text": "they're doing the encore",
     "token": "XooWZfTV3ztgHvko4aVN2_"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-454",
     "sentAtMs": 1794674252426,
     "roomId": "1794387600000-12",
     "memberKey": "m89",
     "nickname": "Plucky Porcupine",
     "text": "the queue for water is shorter on the left",
     "token": "P9rOopz1zz_-1okuhcTkq1"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-455",
     "sentAtMs": 1794674258183,
     "roomId": "1794387600000-12",
     "memberKey": "m88",
     "nickname": "Peppy Starling",
     "text": "battery at 4%",
     "token": "NP-PwNheAZcDcXl8KGb0xN"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-456",
     "sentAtMs": 1794674260474,
     "roomId": "1794387600000-12",
     "memberKey": "m120",
     "nickname": "Brave Tapir",
     "text": "meet at the gate after?",
     "token": "4338OeYfj1KF1cxnyNWbLP"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-457",
     "sentAtMs": 1794674262537,
     "roomId": "1794387600000-12",
     "memberKey": "m40",
     "nickname": "Friendly Pony",
     "text": "the bass is shaking my phone",
     "token": "m8hx52tABM8FOl7VogdZpz"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-458",
     "sentAtMs": 1794674265861,
     "roomId": "1794387600000-12",
     "memberKey": "m50",
     "nickname": "Gracious Tapir",
     "text": "the bass is shaking my phone",
     "token": "vkJsDM83kwlaJIDTXLAB_X"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-459",
     "sentAtMs": 1794674270291,
     "roomId": "1794387600000-12",
     "memberKey": "m52",
     "nickname": "Trusty Stork",
     "text": "worth it",
     "token": "TiUGNyn99bpJovFFlTcaIE"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-460",
     "sentAtMs": 1794674274957,
     "roomId": "1794387600000-12",
     "memberKey": "m73",
     "nickname": "Vigilant Kestrel",
     "text": "can anyone see the front",
     "token": "zcLMOZ03vY-gY2H-14B5H2"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-461",
     "sentAtMs": 1794674278863,
     "roomId": "1794387600000-12",
     "memberKey": "m33",
     "nickname": "Kind Turtle",
     "text": "who's by the big screen",
     "token": "UTKfepVSXY8EZ3KsZTpK5X"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-462",
     "sentAtMs": 1794674282116,
     "roomId": "1794387600000-12",
     "memberKey": "m13",
     "nickname": "Energetic Ibex",
     "text": "someone dropped keys by the barrier",
     "token": "1MK7SOahYLyiQNYDV46Bx2"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-463",
     "sentAtMs": 1794674284138,
     "roomId": "1794387600000-12",
     "memberKey": "m117",
     "nickname": "Quirky Hedgehog",
     "text": "omg",
     "token": "2v62W0SmeGqwwoY4BdeEGr"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-464",
     "sentAtMs": 1794674288639,
     "roomId": "1794387600000-12",
     "memberKey": "m41",
     "nickname": "Grateful Flamingo",
     "text": "nah one more",
     "token": "qx6h8AjPOJrZIZ9REyyb6l"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-465",
     "sentAtMs": 1794674294143,
     "roomId": "1794387600000-12",
     "memberKey": "m49",
     "nickname": "Tranquil Firefly",
     "text": "the lights!!!",
     "token": "-VLa-SEwHaV_y0fGp2Qa5L"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-466",
     "sentAtMs": 1794674298191,
     "roomId": "1794387600000-12",
     "memberKey": "m52",
     "nickname": "Trusty Stork",
     "text": "the last bus is at 22:40",
     "token": "HjGy83PbocPK4_6VmB8w1Y"
    }
   },
   {
    "kind": "delivered",
    "isOwn": true,
    "message": {
     "id": "1794387600000-467",
     "sentAtMs": 1794674303535,
     "roomId": "1794387600000-12",
     "memberKey": "m14",
     "nickname": "Daring Pangolin",
     "text": "same, see you at the gate",
     "token": "x0Uf1uZcEeG3uDLKH4dOf8"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-468",
     "sentAtMs": 1794674308602,
     "roomId": "1794387600000-12",
     "memberKey": "m105",
     "nickname": "Patient Hedgehog",
     "text": "can anyone see the front",
     "token": "LRHx2nFbmtoyVXQe7S-z6H"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-469",
     "sentAtMs": 1794674310807,
     "roomId": "1794387600000-12",
     "memberKey": "m7",
     "nickname": "Lively Narwhal",
     "text": "battery at 4%",
     "token": "spvQ0L83YF6qK05kEOuK_P"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-470",
     "sentAtMs": 1794674316153,
     "roomId": "1794387600000-12",
     "memberKey": "m27",
     "nickname": "Helpful Turtle",
     "text": "the queue for water is shorter on the left",
     "token": "ZG6u4SVoTkhAXGANA8snmU"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-471",
     "sentAtMs": 1794674319638,
     "roomId": "1794387600000-12",
     "memberKey": "m121",
     "nickname": "Harmonious Meerkat",
     "text": "brb food",
     "token": "P7GeYn9jzLpWWU25GWN0aM"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-472",
     "sentAtMs": 1794674322571,
     "roomId": "1794387600000-12",
     "memberKey": "m46",
     "nickname": "Peppy Seahorse",
     "text": "nearly quarter to five",
     "token": "LY_H2_trZKOPLleLkR5xaY"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-473",
     "sentAtMs": 1794674326079,
     "roomId": "1794387600000-12",
     "memberKey": "m118",
     "nickname": "Eager Condor",
     "text": "the bass is shaking my phone",
     "token": "ed2aixwivVoX_Wr20K1640"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-474",
     "sentAtMs": 1794674330303,
     "roomId": "1794387600000-12",
     "memberKey": "m109",
     "nickname": "Fervent Tortoise",
     "text": "is this the last song?",
     "token": "Kf9XkXcgT7MxjVFj-AsQHE"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-475",
     "sentAtMs": 1794674334047,
     "roomId": "1794387600000-12",
     "memberKey": "m119",
     "nickname": "Resolute Jaguar",
     "text": "is this the last song?",
     "token": "wDt1th7HVpln33DWhHUYFU"
    }
   }
  ],
  "anotherName": {
   "mayPress": true,
   "asking": false,
   "noMoreHere": false,
   "lastOutcome": null,
   "changesLeft": 3
  },
  "draft": "",
  "isKeyboardOpen": false,
  "namesBeyondTodaysLists": [],
  "notHeldToday": [
   {
    "name": "cueNumber",
    "fact": "A cue number given by the server with each name.",
    "wouldTake": "A protocol change: the server giving each member a number with their name, never twice in a room while a free one is left, and keeping the numbers given in each room as it keeps the names."
   },
   {
    "name": "roomAge",
    "fact": "How long the room has existed, in words (model.room.ageText).",
    "wouldTake": "A sentence of the app's own and the phone's clock; the app shows only the time the room began."
   },
   {
    "name": "changesLeft",
    "fact": "How many name changes are left in this room.",
    "wouldTake": "A protocol change: only the server counts them (NICKNAME_CHANGES_PER_ROOM, 3). The mockups give it as model.another.changesLeft."
   },
   {
    "name": "roomName",
    "fact": "A name for the room (model.room.name): a call sign, a word of the radio alphabet and a number from 1 to 99 other than 69 and 88.",
    "wouldTake": "A room has no name today: the server would give one with the room. The scheme is the owner's (2026-11-14); the ten words and the numbers left out are the lead's default."
   }
  ],
  "ui": {
   "step": null,
   "open": "members",
   "readingOlder": null,
   "nameJustChanged": false,
   "mergeAfterKey": null
  },
  "merge": null,
  "droppedBefore": 0,
  "previous": null,
  "cues": {
   "m1": 0,
   "m2": 1,
   "m4": 2,
   "m5": 3,
   "m6": 4,
   "m7": 5,
   "m8": 6,
   "m9": 7,
   "m13": 8,
   "m14": 9,
   "m15": 10,
   "m18": 11,
   "m20": 12,
   "m21": 13,
   "m22": 14,
   "m23": 15,
   "m24": 16,
   "m25": 17,
   "m27": 18,
   "m28": 19,
   "m29": 20,
   "m32": 21,
   "m33": 22,
   "m34": 23,
   "m36": 24,
   "m40": 25,
   "m41": 26,
   "m42": 27,
   "m43": 28,
   "m46": 29,
   "m48": 30,
   "m49": 31,
   "m50": 32,
   "m52": 33,
   "m55": 34,
   "m57": 35,
   "m59": 36,
   "m60": 37,
   "m61": 38,
   "m62": 39,
   "m64": 40,
   "m67": 41,
   "m70": 42,
   "m73": 43,
   "m76": 44,
   "m80": 45,
   "m81": 46,
   "m83": 47,
   "m85": 48,
   "m87": 49,
   "m88": 50,
   "m89": 51,
   "m92": 52,
   "m93": 53,
   "m94": 54,
   "m97": 55,
   "m101": 56,
   "m102": 57,
   "m104": 58,
   "m105": 59,
   "m107": 60,
   "m108": 61,
   "m109": 62,
   "m110": 63,
   "m113": 64,
   "m115": 65,
   "m116": 66,
   "m117": 67,
   "m118": 68,
   "m119": 69,
   "m120": 70,
   "m121": 71,
   "m124": 72,
   "m125": 73,
   "m126": 74,
   "m127": 75,
   "m128": 76,
   "m131": 77,
   "m132": 78,
   "m133": 79,
   "m135": 80,
   "m139": 81,
   "m142": 82,
   "m143": 83,
   "m145": 84,
   "m147": 85,
   "m149": 86,
   "m152": 87,
   "m153": 88,
   "m154": 89,
   "m155": 90,
   "m157": 91,
   "m158": 92,
   "m160": 93,
   "m163": 94,
   "m164": 95,
   "m165": 96,
   "m167": 97,
   "m168": 98,
   "m169": 99,
   "m171": 100,
   "m172": 101,
   "m175": 102,
   "m177": 103,
   "m178": 104,
   "m179": 105,
   "m182": 106,
   "m183": 107,
   "m184": 108,
   "m186": 109,
   "m187": 110,
   "m188": 111,
   "m190": 112,
   "m191": 113,
   "m192": 114,
   "m194": 115,
   "m195": 116,
   "m196": 117,
   "m197": 118,
   "m198": 119,
   "m203": 120,
   "m204": 121,
   "m205": 122,
   "m206": 123,
   "m208": 124,
   "m209": 125,
   "m210": 126,
   "m211": 127,
   "m214": 128,
   "m216": 129,
   "m218": 130,
   "m220": 131,
   "m221": 132,
   "m222": 133,
   "m223": 134,
   "m225": 135,
   "m227": 136,
   "m228": 137,
   "m229": 138,
   "m230": 139,
   "m231": 140,
   "m232": 141,
   "m233": 142,
   "m234": 143,
   "m235": 144,
   "m237": 145,
   "m239": 146,
   "m240": 147,
   "m241": 148,
   "m242": 149,
   "m243": 150,
   "m246": 151,
   "m249": 152,
   "m250": 153,
   "m251": 154,
   "m252": 155,
   "m253": 156,
   "m254": 157,
   "m255": 158,
   "m256": 159,
   "m257": 160,
   "m258": 161,
   "m259": 162,
   "m260": 163,
   "m261": 164,
   "m262": 165,
   "m264": 166,
   "m267": 167,
   "m269": 168,
   "m270": 169,
   "m271": 170,
   "m273": 171,
   "m274": 172,
   "m275": 173,
   "m276": 174,
   "m277": 175,
   "m278": 176,
   "m279": 177,
   "m280": 178,
   "m281": 179,
   "m282": 180,
   "m284": 181,
   "m286": 182,
   "m287": 183,
   "m292": 184,
   "m293": 185,
   "m294": 186,
   "m295": 187,
   "m297": 188,
   "m299": 189,
   "m303": 190,
   "m305": 191,
   "m306": 192,
   "m307": 193,
   "m313": 194,
   "m315": 195,
   "m316": 196,
   "m317": 197,
   "m319": 198,
   "m320": 199
  },
  "nearest": null,
  "roomName": "Echo 24"
 },
 {
  "name": "people-changed",
  "about": "The busy room just after two people arrived and one who had spoken left; the server accepted the reader's last message, but its copy never came back to this phone.",
  "nowMs": 1794674400000,
  "connection": "connected",
  "report": {
   "kind": "reported"
  },
  "roomState": {
   "reason": "members",
   "you": "m14",
   "room": {
    "id": "1794387600000-37",
    "beganAtMs": 1794672130000,
    "members": [
     {
      "memberKey": "m3",
      "nickname": "Breezy Falcon",
      "isLive": true
     },
     {
      "memberKey": "m5",
      "nickname": "Calm Heron",
      "isLive": true
     },
     {
      "memberKey": "m8",
      "nickname": "Jaunty Lemur",
      "isLive": true
     },
     {
      "memberKey": "m9",
      "nickname": "Zippy Gecko",
      "isLive": true
     },
     {
      "memberKey": "m11",
      "nickname": "Mellow Capybara",
      "isLive": true
     },
     {
      "memberKey": "m12",
      "nickname": "Quirky Narwhal",
      "isLive": true
     },
     {
      "memberKey": "m14",
      "nickname": "Curious Otter",
      "isLive": true
     },
     {
      "memberKey": "m17",
      "nickname": "Sunny Kestrel",
      "isLive": true
     },
     {
      "memberKey": "m19",
      "nickname": "Gentle Ibex",
      "isLive": true
     },
     {
      "memberKey": "m25",
      "nickname": "Steady Puffin",
      "isLive": false
     },
     {
      "memberKey": "m27",
      "nickname": "Whimsical Tapir",
      "isLive": true
     },
     {
      "memberKey": "m29",
      "nickname": "Earnest Lynx",
      "isLive": true
     },
     {
      "memberKey": "m30",
      "nickname": "Festive Seal",
      "isLive": true
     }
    ]
   },
   "arrived": [
    "m29",
    "m30"
   ],
   "left": [
    "m22"
   ],
   "roomsEndedInto": 0,
   "reachM": 200
  },
  "seenNicknames": {
   "m22": "Plucky Wombat",
   "m3": "Breezy Falcon",
   "m5": "Calm Heron",
   "m8": "Jaunty Lemur",
   "m9": "Zippy Gecko",
   "m11": "Mellow Capybara",
   "m12": "Quirky Narwhal",
   "m14": "Curious Otter",
   "m17": "Sunny Kestrel",
   "m19": "Gentle Ibex",
   "m25": "Steady Puffin",
   "m27": "Whimsical Tapir",
   "m29": "Earnest Lynx",
   "m30": "Festive Seal"
  },
  "lines": [
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-401",
     "sentAtMs": 1794673264000,
     "roomId": "1794387600000-37",
     "memberKey": "m3",
     "nickname": "Breezy Falcon",
     "text": "anyone else here for the light show thing?",
     "token": "IYwMPNvavJBFDdl1nxNOth"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-402",
     "sentAtMs": 1794673299000,
     "roomId": "1794387600000-37",
     "memberKey": "m11",
     "nickname": "Mellow Capybara",
     "text": "yes!! been here since 4",
     "token": "ogVdIL0UMz2FR4940AQAGs"
    }
   },
   {
    "kind": "delivered",
    "isOwn": true,
    "message": {
     "id": "1794387600000-403",
     "sentAtMs": 1794673322000,
     "roomId": "1794387600000-37",
     "memberKey": "m14",
     "nickname": "Curious Otter",
     "text": "same, came straight from practice",
     "token": "hMnU5mY8RuF2dhHpdJc0pb"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-404",
     "sentAtMs": 1794673395000,
     "roomId": "1794387600000-37",
     "memberKey": "m17",
     "nickname": "Sunny Kestrel",
     "text": "is it actually starting at 5 or is that a rumour",
     "token": "rAkGj6z9BkWPlZKSji3C4J"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-405",
     "sentAtMs": 1794673428000,
     "roomId": "1794387600000-37",
     "memberKey": "m8",
     "nickname": "Jaunty Lemur",
     "text": "5:30 i think",
     "token": "4rmslXxBqQoP6l5wRSsL9m"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-406",
     "sentAtMs": 1794673435000,
     "roomId": "1794387600000-37",
     "memberKey": "m8",
     "nickname": "Jaunty Lemur",
     "text": "they were still testing the projectors on the library wall",
     "token": "oelKI_eDfCHyDbgy_mkvDk"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-407",
     "sentAtMs": 1794673441000,
     "roomId": "1794387600000-37",
     "memberKey": "m8",
     "nickname": "Jaunty Lemur",
     "text": "it looked amazing even half working",
     "token": "2z6UnoDSZIcAFB-_P8yT0p"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-408",
     "sentAtMs": 1794673530000,
     "roomId": "1794387600000-37",
     "memberKey": "m22",
     "nickname": "Plucky Wombat",
     "text": "lineup is here https://citylights.example.org/programme",
     "token": "nyQb6fvvpAYTnQeTgBY-E_"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-409",
     "sentAtMs": 1794673572000,
     "roomId": "1794387600000-37",
     "memberKey": "m3",
     "nickname": "Breezy Falcon",
     "text": "oh they've got the drumline at 6",
     "token": "EFC_92bqIBrr4B8WJ705LQ"
    }
   },
   {
    "kind": "delivered",
    "isOwn": true,
    "message": {
     "id": "1794387600000-410",
     "sentAtMs": 1794673600000,
     "roomId": "1794387600000-37",
     "memberKey": "m14",
     "nickname": "Curious Otter",
     "text": "wait the school drumline?",
     "token": "7R75GcqXacVqNGcLpmN99n"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-411",
     "sentAtMs": 1794673611000,
     "roomId": "1794387600000-37",
     "memberKey": "m3",
     "nickname": "Breezy Falcon",
     "text": "yeah ours",
     "token": "j3Q-QiVB8nInh8jWL1AoTd"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-412",
     "sentAtMs": 1794673713000,
     "roomId": "1794387600000-37",
     "memberKey": "m11",
     "nickname": "Mellow Capybara",
     "text": "ok so for anyone who hasn't been before: the best spot is the steps by the fountain, not the lawn. the lawn fills up first because it's closest to the food trucks, but you can't see the top half of the library wall from there and that's where most of the projection happens. also bring a jacket, it gets cold fast once the sun's down, and the hot chocolate stand always runs out by about seven, so go early.",
     "token": "MLxKG-nShVXfoYeoaWma7z"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-413",
     "sentAtMs": 1794673742000,
     "roomId": "1794387600000-37",
     "memberKey": "m17",
     "nickname": "Sunny Kestrel",
     "text": "legend",
     "token": "q_u7Ff4D6GrkAF-8ZGR-SZ"
    }
   },
   {
    "kind": "delivered",
    "isOwn": true,
    "message": {
     "id": "1794387600000-414",
     "sentAtMs": 1794673760000,
     "roomId": "1794387600000-37",
     "memberKey": "m14",
     "nickname": "Curious Otter",
     "text": "the fountain steps it is",
     "token": "JuCJIRDtXbxdbcD0DM1H3R"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-415",
     "sentAtMs": 1794673865000,
     "roomId": "1794387600000-37",
     "memberKey": "m22",
     "nickname": "Plucky Wombat",
     "text": "are the food trucks open yet",
     "token": "l4pEJ01KoaxxRzmQNqlRxC"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-416",
     "sentAtMs": 1794673900000,
     "roomId": "1794387600000-37",
     "memberKey": "m8",
     "nickname": "Jaunty Lemur",
     "text": "the dumpling one is",
     "token": "x83rmK1-AJSDHlOlNLCgIY"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-417",
     "sentAtMs": 1794673923000,
     "roomId": "1794387600000-37",
     "memberKey": "m17",
     "nickname": "Sunny Kestrel",
     "text": "queue is already huge",
     "token": "OYLavLUR-Qt0_GJegkk80H"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-418",
     "sentAtMs": 1794674058000,
     "roomId": "1794387600000-37",
     "memberKey": "m3",
     "nickname": "Breezy Falcon",
     "text": "someone save me a spot on the steps pls",
     "token": "ZbGO6kCAIWP5zZcLFTD50k"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-419",
     "sentAtMs": 1794674081000,
     "roomId": "1794387600000-37",
     "memberKey": "m11",
     "nickname": "Mellow Capybara",
     "text": "got you, left side",
     "token": "esxUTq4kbV9D3wSbhzSKSm"
    }
   },
   {
    "kind": "delivered",
    "isOwn": true,
    "message": {
     "id": "1794387600000-420",
     "sentAtMs": 1794674109000,
     "roomId": "1794387600000-37",
     "memberKey": "m14",
     "nickname": "Curious Otter",
     "text": "where's the hot chocolate stand",
     "token": "47GfriH4_GkJm2x9YyzTQK"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-421",
     "sentAtMs": 1794674137000,
     "roomId": "1794387600000-37",
     "memberKey": "m22",
     "nickname": "Plucky Wombat",
     "text": "behind the bike racks",
     "token": "8UidjJeBwktcKiLLQnNzE_"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-422",
     "sentAtMs": 1794674212000,
     "roomId": "1794387600000-37",
     "memberKey": "m17",
     "nickname": "Sunny Kestrel",
     "text": "omw",
     "token": "mixuloIeWsMiSSbvrecvFK"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-423",
     "sentAtMs": 1794674306000,
     "roomId": "1794387600000-37",
     "memberKey": "m8",
     "nickname": "Jaunty Lemur",
     "text": "projectors are on!!",
     "token": "CG21537CGk0wkjO8UEptnn"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-424",
     "sentAtMs": 1794674351000,
     "roomId": "1794387600000-37",
     "memberKey": "m3",
     "nickname": "Breezy Falcon",
     "text": "it's starting early??",
     "token": "xmBsyg1huV8DqRYZmAXur8"
    }
   },
   {
    "kind": "sent",
    "token": "CbZAun5jgL4tWi3aBRDFVC",
    "text": "coming over now, save me a step too"
   }
  ],
  "anotherName": {
   "mayPress": true,
   "asking": false,
   "noMoreHere": false,
   "lastOutcome": null,
   "changesLeft": 3
  },
  "draft": "",
  "isKeyboardOpen": false,
  "namesBeyondTodaysLists": [],
  "notHeldToday": [
   {
    "name": "arrivalsAsLines",
    "fact": "Arrivals and departures kept as lasting lines in the conversation.",
    "wouldTake": "The message log holding event lines made from each room state's arrived and left; the phone is told them and keeps nothing."
   },
   {
    "name": "cueNumber",
    "fact": "A cue number given by the server with each name.",
    "wouldTake": "A protocol change: the server giving each member a number with their name, never twice in a room while a free one is left, and keeping the numbers given in each room as it keeps the names."
   },
   {
    "name": "roomAge",
    "fact": "How long the room has existed, in words (model.room.ageText).",
    "wouldTake": "A sentence of the app's own and the phone's clock; the app shows only the time the room began."
   },
   {
    "name": "changesLeft",
    "fact": "How many name changes are left in this room.",
    "wouldTake": "A protocol change: only the server counts them (NICKNAME_CHANGES_PER_ROOM, 3). The mockups give it as model.another.changesLeft."
   },
   {
    "name": "roomName",
    "fact": "A name for the room (model.room.name): a call sign, a word of the radio alphabet and a number from 1 to 99 other than 69 and 88.",
    "wouldTake": "A room has no name today: the server would give one with the room. The scheme is the owner's (2026-11-14); the ten words and the numbers left out are the lead's default."
   }
  ],
  "ui": {
   "step": null,
   "open": null,
   "readingOlder": null,
   "nameJustChanged": false,
   "mergeAfterKey": null
  },
  "merge": null,
  "droppedBefore": 0,
  "previous": null,
  "cues": {
   "m3": 0,
   "m5": 1,
   "m8": 2,
   "m9": 3,
   "m11": 4,
   "m12": 5,
   "m14": 6,
   "m17": 7,
   "m19": 8,
   "m22": 9,
   "m25": 10,
   "m27": 11,
   "m29": 12,
   "m30": 13
  },
  "nearest": null,
  "roomName": "Kilo 7"
 },
 {
  "name": "merged-in",
  "about": "The busy room just after a room of five joined it: the conversation carries on, and one of the five has already spoken.",
  "nowMs": 1794674400000,
  "connection": "connected",
  "report": {
   "kind": "reported"
  },
  "roomState": {
   "reason": "members",
   "you": "m14",
   "room": {
    "id": "1794387600000-37",
    "beganAtMs": 1794672130000,
    "members": [
     {
      "memberKey": "m3",
      "nickname": "Breezy Falcon",
      "isLive": true
     },
     {
      "memberKey": "m4",
      "nickname": "Ardent Toucan",
      "isLive": true
     },
     {
      "memberKey": "m5",
      "nickname": "Calm Heron",
      "isLive": true
     },
     {
      "memberKey": "m8",
      "nickname": "Jaunty Lemur",
      "isLive": true
     },
     {
      "memberKey": "m9",
      "nickname": "Zippy Gecko",
      "isLive": true
     },
     {
      "memberKey": "m11",
      "nickname": "Mellow Capybara",
      "isLive": true
     },
     {
      "memberKey": "m12",
      "nickname": "Quirky Narwhal",
      "isLive": true
     },
     {
      "memberKey": "m14",
      "nickname": "Curious Otter",
      "isLive": true
     },
     {
      "memberKey": "m17",
      "nickname": "Sunny Kestrel",
      "isLive": true
     },
     {
      "memberKey": "m19",
      "nickname": "Gentle Ibex",
      "isLive": true
     },
     {
      "memberKey": "m22",
      "nickname": "Plucky Wombat",
      "isLive": true
     },
     {
      "memberKey": "m25",
      "nickname": "Steady Puffin",
      "isLive": false
     },
     {
      "memberKey": "m27",
      "nickname": "Whimsical Tapir",
      "isLive": true
     },
     {
      "memberKey": "m31",
      "nickname": "Glad Pelican",
      "isLive": true
     },
     {
      "memberKey": "m33",
      "nickname": "Serene Koala",
      "isLive": true
     },
     {
      "memberKey": "m34",
      "nickname": "Tireless Ocelot",
      "isLive": false
     },
     {
      "memberKey": "m36",
      "nickname": "Breezy Dolphin",
      "isLive": true
     }
    ]
   },
   "arrived": [
    "m4",
    "m31",
    "m33",
    "m34",
    "m36"
   ],
   "left": [],
   "roomsEndedInto": 1,
   "reachM": 250
  },
  "seenNicknames": {
   "m3": "Breezy Falcon",
   "m4": "Ardent Toucan",
   "m5": "Calm Heron",
   "m8": "Jaunty Lemur",
   "m9": "Zippy Gecko",
   "m11": "Mellow Capybara",
   "m12": "Quirky Narwhal",
   "m14": "Curious Otter",
   "m17": "Sunny Kestrel",
   "m19": "Gentle Ibex",
   "m22": "Plucky Wombat",
   "m25": "Steady Puffin",
   "m27": "Whimsical Tapir",
   "m31": "Glad Pelican",
   "m33": "Serene Koala",
   "m34": "Tireless Ocelot",
   "m36": "Breezy Dolphin"
  },
  "lines": [
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-401",
     "sentAtMs": 1794673264000,
     "roomId": "1794387600000-37",
     "memberKey": "m3",
     "nickname": "Breezy Falcon",
     "text": "anyone else here for the light show thing?",
     "token": "IYwMPNvavJBFDdl1nxNOth"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-402",
     "sentAtMs": 1794673299000,
     "roomId": "1794387600000-37",
     "memberKey": "m11",
     "nickname": "Mellow Capybara",
     "text": "yes!! been here since 4",
     "token": "ogVdIL0UMz2FR4940AQAGs"
    }
   },
   {
    "kind": "delivered",
    "isOwn": true,
    "message": {
     "id": "1794387600000-403",
     "sentAtMs": 1794673322000,
     "roomId": "1794387600000-37",
     "memberKey": "m14",
     "nickname": "Curious Otter",
     "text": "same, came straight from practice",
     "token": "hMnU5mY8RuF2dhHpdJc0pb"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-404",
     "sentAtMs": 1794673395000,
     "roomId": "1794387600000-37",
     "memberKey": "m17",
     "nickname": "Sunny Kestrel",
     "text": "is it actually starting at 5 or is that a rumour",
     "token": "rAkGj6z9BkWPlZKSji3C4J"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-405",
     "sentAtMs": 1794673428000,
     "roomId": "1794387600000-37",
     "memberKey": "m8",
     "nickname": "Jaunty Lemur",
     "text": "5:30 i think",
     "token": "4rmslXxBqQoP6l5wRSsL9m"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-406",
     "sentAtMs": 1794673435000,
     "roomId": "1794387600000-37",
     "memberKey": "m8",
     "nickname": "Jaunty Lemur",
     "text": "they were still testing the projectors on the library wall",
     "token": "oelKI_eDfCHyDbgy_mkvDk"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-407",
     "sentAtMs": 1794673441000,
     "roomId": "1794387600000-37",
     "memberKey": "m8",
     "nickname": "Jaunty Lemur",
     "text": "it looked amazing even half working",
     "token": "2z6UnoDSZIcAFB-_P8yT0p"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-408",
     "sentAtMs": 1794673530000,
     "roomId": "1794387600000-37",
     "memberKey": "m22",
     "nickname": "Plucky Wombat",
     "text": "lineup is here https://citylights.example.org/programme",
     "token": "nyQb6fvvpAYTnQeTgBY-E_"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-409",
     "sentAtMs": 1794673572000,
     "roomId": "1794387600000-37",
     "memberKey": "m3",
     "nickname": "Breezy Falcon",
     "text": "oh they've got the drumline at 6",
     "token": "EFC_92bqIBrr4B8WJ705LQ"
    }
   },
   {
    "kind": "delivered",
    "isOwn": true,
    "message": {
     "id": "1794387600000-410",
     "sentAtMs": 1794673600000,
     "roomId": "1794387600000-37",
     "memberKey": "m14",
     "nickname": "Curious Otter",
     "text": "wait the school drumline?",
     "token": "7R75GcqXacVqNGcLpmN99n"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-411",
     "sentAtMs": 1794673611000,
     "roomId": "1794387600000-37",
     "memberKey": "m3",
     "nickname": "Breezy Falcon",
     "text": "yeah ours",
     "token": "j3Q-QiVB8nInh8jWL1AoTd"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-412",
     "sentAtMs": 1794673713000,
     "roomId": "1794387600000-37",
     "memberKey": "m11",
     "nickname": "Mellow Capybara",
     "text": "ok so for anyone who hasn't been before: the best spot is the steps by the fountain, not the lawn. the lawn fills up first because it's closest to the food trucks, but you can't see the top half of the library wall from there and that's where most of the projection happens. also bring a jacket, it gets cold fast once the sun's down, and the hot chocolate stand always runs out by about seven, so go early.",
     "token": "MLxKG-nShVXfoYeoaWma7z"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-413",
     "sentAtMs": 1794673742000,
     "roomId": "1794387600000-37",
     "memberKey": "m17",
     "nickname": "Sunny Kestrel",
     "text": "legend",
     "token": "q_u7Ff4D6GrkAF-8ZGR-SZ"
    }
   },
   {
    "kind": "delivered",
    "isOwn": true,
    "message": {
     "id": "1794387600000-414",
     "sentAtMs": 1794673760000,
     "roomId": "1794387600000-37",
     "memberKey": "m14",
     "nickname": "Curious Otter",
     "text": "the fountain steps it is",
     "token": "JuCJIRDtXbxdbcD0DM1H3R"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-415",
     "sentAtMs": 1794673865000,
     "roomId": "1794387600000-37",
     "memberKey": "m22",
     "nickname": "Plucky Wombat",
     "text": "are the food trucks open yet",
     "token": "l4pEJ01KoaxxRzmQNqlRxC"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-416",
     "sentAtMs": 1794673900000,
     "roomId": "1794387600000-37",
     "memberKey": "m8",
     "nickname": "Jaunty Lemur",
     "text": "the dumpling one is",
     "token": "x83rmK1-AJSDHlOlNLCgIY"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-417",
     "sentAtMs": 1794673923000,
     "roomId": "1794387600000-37",
     "memberKey": "m17",
     "nickname": "Sunny Kestrel",
     "text": "queue is already huge",
     "token": "OYLavLUR-Qt0_GJegkk80H"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-418",
     "sentAtMs": 1794674058000,
     "roomId": "1794387600000-37",
     "memberKey": "m3",
     "nickname": "Breezy Falcon",
     "text": "someone save me a spot on the steps pls",
     "token": "ZbGO6kCAIWP5zZcLFTD50k"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-419",
     "sentAtMs": 1794674081000,
     "roomId": "1794387600000-37",
     "memberKey": "m11",
     "nickname": "Mellow Capybara",
     "text": "got you, left side",
     "token": "esxUTq4kbV9D3wSbhzSKSm"
    }
   },
   {
    "kind": "delivered",
    "isOwn": true,
    "message": {
     "id": "1794387600000-420",
     "sentAtMs": 1794674109000,
     "roomId": "1794387600000-37",
     "memberKey": "m14",
     "nickname": "Curious Otter",
     "text": "where's the hot chocolate stand",
     "token": "47GfriH4_GkJm2x9YyzTQK"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-421",
     "sentAtMs": 1794674137000,
     "roomId": "1794387600000-37",
     "memberKey": "m22",
     "nickname": "Plucky Wombat",
     "text": "behind the bike racks",
     "token": "8UidjJeBwktcKiLLQnNzE_"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-422",
     "sentAtMs": 1794674212000,
     "roomId": "1794387600000-37",
     "memberKey": "m17",
     "nickname": "Sunny Kestrel",
     "text": "omw",
     "token": "mixuloIeWsMiSSbvrecvFK"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-484",
     "sentAtMs": 1794674260000,
     "roomId": "1794387600000-37",
     "memberKey": "m33",
     "nickname": "Serene Koala",
     "text": "hi, we just walked over from the library side",
     "token": "3A3b_-J64ku9FWV2d-_29g"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-423",
     "sentAtMs": 1794674306000,
     "roomId": "1794387600000-37",
     "memberKey": "m8",
     "nickname": "Jaunty Lemur",
     "text": "projectors are on!!",
     "token": "CG21537CGk0wkjO8UEptnn"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-424",
     "sentAtMs": 1794674351000,
     "roomId": "1794387600000-37",
     "memberKey": "m3",
     "nickname": "Breezy Falcon",
     "text": "it's starting early??",
     "token": "xmBsyg1huV8DqRYZmAXur8"
    }
   }
  ],
  "anotherName": {
   "mayPress": true,
   "asking": false,
   "noMoreHere": false,
   "lastOutcome": null,
   "changesLeft": 3
  },
  "draft": "",
  "isKeyboardOpen": false,
  "namesBeyondTodaysLists": [],
  "notHeldToday": [
   {
    "name": "arrivalsAsLines",
    "fact": "Arrivals and departures kept as lasting lines in the conversation.",
    "wouldTake": "The message log holding event lines made from each room state's arrived and left; the phone is told them and keeps nothing."
   },
   {
    "name": "whichRoomMerged",
    "fact": "Which room merged in, and which arrivals came with it.",
    "wouldTake": "A protocol change: the phone is told only how many rooms ended into this one (roomsEndedInto)."
   },
   {
    "name": "mergeJoins",
    "fact": "A merge that joins: everyone keeps the conversation on their screen and it carries on, with one line marking the moment (model.ui.mergeAfterKey, model.merge).",
    "wouldTake": "None of it is built: today the absorbed room's members are moved into another room and lose their conversation, and the phone is not told which room joined which."
   },
   {
    "name": "cueNumber",
    "fact": "A cue number given by the server with each name.",
    "wouldTake": "A protocol change: the server giving each member a number with their name, never twice in a room while a free one is left, and keeping the numbers given in each room as it keeps the names."
   },
   {
    "name": "roomAge",
    "fact": "How long the room has existed, in words (model.room.ageText).",
    "wouldTake": "A sentence of the app's own and the phone's clock; the app shows only the time the room began."
   },
   {
    "name": "changesLeft",
    "fact": "How many name changes are left in this room.",
    "wouldTake": "A protocol change: only the server counts them (NICKNAME_CHANGES_PER_ROOM, 3). The mockups give it as model.another.changesLeft."
   },
   {
    "name": "roomName",
    "fact": "A name for the room (model.room.name): a call sign, a word of the radio alphabet and a number from 1 to 99 other than 69 and 88.",
    "wouldTake": "A room has no name today: the server would give one with the room. The scheme is the owner's (2026-11-14); the ten words and the numbers left out are the lead's default."
   }
  ],
  "ui": {
   "step": null,
   "open": null,
   "readingOlder": null,
   "nameJustChanged": false,
   "mergeAfterKey": "1794387600000-422"
  },
  "merge": "joinedYours",
  "droppedBefore": 0,
  "previous": null,
  "cues": {
   "m3": 0,
   "m4": 12,
   "m5": 1,
   "m8": 2,
   "m9": 3,
   "m11": 4,
   "m12": 5,
   "m14": 6,
   "m17": 7,
   "m19": 8,
   "m22": 9,
   "m25": 10,
   "m27": 11,
   "m31": 13,
   "m33": 14,
   "m34": 15,
   "m36": 16
  },
  "nearest": null,
  "roomName": "Kilo 7"
 },
 {
  "name": "joined-older",
  "about": "The same merge seen from the room of five: their conversation carries on in the older busy room, which they joined; one of them had a name already taken there and has a new one.",
  "nowMs": 1794674400000,
  "connection": "connected",
  "report": {
   "kind": "reported"
  },
  "roomState": {
   "reason": "entered",
   "you": "m33",
   "room": {
    "id": "1794387600000-37",
    "beganAtMs": 1794672130000,
    "members": [
     {
      "memberKey": "m3",
      "nickname": "Breezy Falcon",
      "isLive": true
     },
     {
      "memberKey": "m4",
      "nickname": "Ardent Toucan",
      "isLive": true
     },
     {
      "memberKey": "m5",
      "nickname": "Calm Heron",
      "isLive": true
     },
     {
      "memberKey": "m8",
      "nickname": "Jaunty Lemur",
      "isLive": true
     },
     {
      "memberKey": "m9",
      "nickname": "Zippy Gecko",
      "isLive": true
     },
     {
      "memberKey": "m11",
      "nickname": "Mellow Capybara",
      "isLive": true
     },
     {
      "memberKey": "m12",
      "nickname": "Quirky Narwhal",
      "isLive": true
     },
     {
      "memberKey": "m14",
      "nickname": "Curious Otter",
      "isLive": true
     },
     {
      "memberKey": "m17",
      "nickname": "Sunny Kestrel",
      "isLive": true
     },
     {
      "memberKey": "m19",
      "nickname": "Gentle Ibex",
      "isLive": true
     },
     {
      "memberKey": "m22",
      "nickname": "Plucky Wombat",
      "isLive": true
     },
     {
      "memberKey": "m25",
      "nickname": "Steady Puffin",
      "isLive": false
     },
     {
      "memberKey": "m27",
      "nickname": "Whimsical Tapir",
      "isLive": true
     },
     {
      "memberKey": "m31",
      "nickname": "Glad Pelican",
      "isLive": true
     },
     {
      "memberKey": "m33",
      "nickname": "Serene Koala",
      "isLive": true
     },
     {
      "memberKey": "m34",
      "nickname": "Tireless Ocelot",
      "isLive": false
     },
     {
      "memberKey": "m36",
      "nickname": "Breezy Dolphin",
      "isLive": true
     }
    ]
   },
   "arrived": [],
   "left": [],
   "roomsEndedInto": 0,
   "reachM": 200
  },
  "seenNicknames": {
   "m3": "Breezy Falcon",
   "m4": "Ardent Toucan",
   "m5": "Calm Heron",
   "m8": "Jaunty Lemur",
   "m9": "Zippy Gecko",
   "m11": "Mellow Capybara",
   "m12": "Quirky Narwhal",
   "m14": "Curious Otter",
   "m17": "Sunny Kestrel",
   "m19": "Gentle Ibex",
   "m22": "Plucky Wombat",
   "m25": "Steady Puffin",
   "m27": "Whimsical Tapir",
   "m31": "Glad Pelican",
   "m33": "Serene Koala",
   "m34": "Tireless Ocelot",
   "m36": "Breezy Dolphin"
  },
  "lines": [
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-485",
     "sentAtMs": 1794672612000,
     "roomId": "1794387600000-38",
     "memberKey": "m31",
     "nickname": "Glad Pelican",
     "text": "is this the line for the light show",
     "token": "eVuDHimTYNV1fcmYA6Y1_A"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-486",
     "sentAtMs": 1794672700000,
     "roomId": "1794387600000-38",
     "memberKey": "m36",
     "nickname": "Calm Heron",
     "text": "think it's further up by the library",
     "token": "nttu1_BGzz3NwJzELHZ6_p"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-487",
     "sentAtMs": 1794672725000,
     "roomId": "1794387600000-38",
     "memberKey": "m4",
     "nickname": "Ardent Toucan",
     "text": "we're on the library side already",
     "token": "WT7bmfJH8BooQtG6qVDdMA"
    }
   },
   {
    "kind": "delivered",
    "isOwn": true,
    "message": {
     "id": "1794387600000-488",
     "sentAtMs": 1794672870000,
     "roomId": "1794387600000-38",
     "memberKey": "m33",
     "nickname": "Serene Koala",
     "text": "can anyone see the stage from here",
     "token": "tUEBFlSBoV3TuuWnYlqqIW"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-489",
     "sentAtMs": 1794672902000,
     "roomId": "1794387600000-38",
     "memberKey": "m36",
     "nickname": "Calm Heron",
     "text": "not really, too many trees",
     "token": "SldN52f7WfHZtbyZqqZ-nv"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-490",
     "sentAtMs": 1794673127000,
     "roomId": "1794387600000-38",
     "memberKey": "m34",
     "nickname": "Tireless Ocelot",
     "text": "save me a spot, 5 mins",
     "token": "yhiyH0-4QDUgCtmKWJXQWB"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-491",
     "sentAtMs": 1794673329000,
     "roomId": "1794387600000-38",
     "memberKey": "m31",
     "nickname": "Glad Pelican",
     "text": "they're testing the projectors",
     "token": "Sl4B7vJnguxQ4_emhuPc5B"
    }
   },
   {
    "kind": "delivered",
    "isOwn": true,
    "message": {
     "id": "1794387600000-492",
     "sentAtMs": 1794673593000,
     "roomId": "1794387600000-38",
     "memberKey": "m33",
     "nickname": "Serene Koala",
     "text": "we should move closer to the fountain",
     "token": "pY9UF8pT8fqr2pxiehLTpO"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-493",
     "sentAtMs": 1794673791000,
     "roomId": "1794387600000-38",
     "memberKey": "m4",
     "nickname": "Ardent Toucan",
     "text": "lots of people heading that way",
     "token": "7ebEItKTgswNVTXF8vZ9qY"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-494",
     "sentAtMs": 1794674060000,
     "roomId": "1794387600000-38",
     "memberKey": "m36",
     "nickname": "Calm Heron",
     "text": "ok walking over now",
     "token": "sORt89QIG3yxMt3IGe7QlB"
    }
   },
   {
    "kind": "delivered",
    "isOwn": true,
    "message": {
     "id": "1794387600000-484",
     "sentAtMs": 1794674260000,
     "roomId": "1794387600000-37",
     "memberKey": "m33",
     "nickname": "Serene Koala",
     "text": "hi, we just walked over from the library side",
     "token": "3A3b_-J64ku9FWV2d-_29g"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-423",
     "sentAtMs": 1794674306000,
     "roomId": "1794387600000-37",
     "memberKey": "m8",
     "nickname": "Jaunty Lemur",
     "text": "projectors are on!!",
     "token": "CG21537CGk0wkjO8UEptnn"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-424",
     "sentAtMs": 1794674351000,
     "roomId": "1794387600000-37",
     "memberKey": "m3",
     "nickname": "Breezy Falcon",
     "text": "it's starting early??",
     "token": "xmBsyg1huV8DqRYZmAXur8"
    }
   }
  ],
  "anotherName": {
   "mayPress": true,
   "asking": false,
   "noMoreHere": false,
   "lastOutcome": null,
   "changesLeft": 3
  },
  "draft": "",
  "isKeyboardOpen": false,
  "namesBeyondTodaysLists": [],
  "notHeldToday": [
   {
    "name": "mergeJoins",
    "fact": "A merge that joins: everyone keeps the conversation on their screen and it carries on, with one line marking the moment (model.ui.mergeAfterKey, model.merge).",
    "wouldTake": "None of it is built: today the absorbed room's members are moved into another room and lose their conversation, and the phone is not told which room joined which."
   },
   {
    "name": "previousRoom",
    "fact": "That the person had another room before this state, and their name in it.",
    "wouldTake": "The app keeping the room state it held when the new one arrives; today the screen keeps only the newest."
   },
   {
    "name": "cueNumber",
    "fact": "A cue number given by the server with each name.",
    "wouldTake": "A protocol change: the server giving each member a number with their name, never twice in a room while a free one is left, and keeping the numbers given in each room as it keeps the names."
   },
   {
    "name": "roomAge",
    "fact": "How long the room has existed, in words (model.room.ageText).",
    "wouldTake": "A sentence of the app's own and the phone's clock; the app shows only the time the room began."
   },
   {
    "name": "changesLeft",
    "fact": "How many name changes are left in this room.",
    "wouldTake": "A protocol change: only the server counts them (NICKNAME_CHANGES_PER_ROOM, 3). The mockups give it as model.another.changesLeft."
   },
   {
    "name": "roomName",
    "fact": "A name for the room (model.room.name): a call sign, a word of the radio alphabet and a number from 1 to 99 other than 69 and 88.",
    "wouldTake": "A room has no name today: the server would give one with the room. The scheme is the owner's (2026-11-14); the ten words and the numbers left out are the lead's default."
   }
  ],
  "ui": {
   "step": null,
   "open": null,
   "readingOlder": null,
   "nameJustChanged": false,
   "mergeAfterKey": "1794387600000-494"
  },
  "merge": "joinedOlder",
  "droppedBefore": 0,
  "previous": {
   "roomId": "1794387600000-38",
   "readerNickname": "Serene Koala",
   "readerCue": 2,
   "name": "Bravo 16"
  },
  "cues": {
   "m3": 0,
   "m4": 12,
   "m5": 1,
   "m8": 2,
   "m9": 3,
   "m11": 4,
   "m12": 5,
   "m14": 6,
   "m17": 7,
   "m19": 8,
   "m22": 9,
   "m25": 10,
   "m27": 11,
   "m31": 13,
   "m33": 14,
   "m34": 15,
   "m36": 16
  },
  "nearest": null,
  "roomName": "Kilo 7"
 },
 {
  "name": "joined-older-renamed",
  "about": "The same, seen by the one whose name was already taken in the older room: they were Calm Heron and are Breezy Dolphin now.",
  "nowMs": 1794674400000,
  "connection": "connected",
  "report": {
   "kind": "reported"
  },
  "roomState": {
   "reason": "entered",
   "you": "m36",
   "room": {
    "id": "1794387600000-37",
    "beganAtMs": 1794672130000,
    "members": [
     {
      "memberKey": "m3",
      "nickname": "Breezy Falcon",
      "isLive": true
     },
     {
      "memberKey": "m4",
      "nickname": "Ardent Toucan",
      "isLive": true
     },
     {
      "memberKey": "m5",
      "nickname": "Calm Heron",
      "isLive": true
     },
     {
      "memberKey": "m8",
      "nickname": "Jaunty Lemur",
      "isLive": true
     },
     {
      "memberKey": "m9",
      "nickname": "Zippy Gecko",
      "isLive": true
     },
     {
      "memberKey": "m11",
      "nickname": "Mellow Capybara",
      "isLive": true
     },
     {
      "memberKey": "m12",
      "nickname": "Quirky Narwhal",
      "isLive": true
     },
     {
      "memberKey": "m14",
      "nickname": "Curious Otter",
      "isLive": true
     },
     {
      "memberKey": "m17",
      "nickname": "Sunny Kestrel",
      "isLive": true
     },
     {
      "memberKey": "m19",
      "nickname": "Gentle Ibex",
      "isLive": true
     },
     {
      "memberKey": "m22",
      "nickname": "Plucky Wombat",
      "isLive": true
     },
     {
      "memberKey": "m25",
      "nickname": "Steady Puffin",
      "isLive": false
     },
     {
      "memberKey": "m27",
      "nickname": "Whimsical Tapir",
      "isLive": true
     },
     {
      "memberKey": "m31",
      "nickname": "Glad Pelican",
      "isLive": true
     },
     {
      "memberKey": "m33",
      "nickname": "Serene Koala",
      "isLive": true
     },
     {
      "memberKey": "m34",
      "nickname": "Tireless Ocelot",
      "isLive": false
     },
     {
      "memberKey": "m36",
      "nickname": "Breezy Dolphin",
      "isLive": true
     }
    ]
   },
   "arrived": [],
   "left": [],
   "roomsEndedInto": 0,
   "reachM": 200
  },
  "seenNicknames": {
   "m3": "Breezy Falcon",
   "m4": "Ardent Toucan",
   "m5": "Calm Heron",
   "m8": "Jaunty Lemur",
   "m9": "Zippy Gecko",
   "m11": "Mellow Capybara",
   "m12": "Quirky Narwhal",
   "m14": "Curious Otter",
   "m17": "Sunny Kestrel",
   "m19": "Gentle Ibex",
   "m22": "Plucky Wombat",
   "m25": "Steady Puffin",
   "m27": "Whimsical Tapir",
   "m31": "Glad Pelican",
   "m33": "Serene Koala",
   "m34": "Tireless Ocelot",
   "m36": "Breezy Dolphin"
  },
  "lines": [
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-495",
     "sentAtMs": 1794672612000,
     "roomId": "1794387600000-38",
     "memberKey": "m31",
     "nickname": "Glad Pelican",
     "text": "is this the line for the light show",
     "token": "SW2DPMX8eVnaYfvRFeFm_B"
    }
   },
   {
    "kind": "delivered",
    "isOwn": true,
    "message": {
     "id": "1794387600000-496",
     "sentAtMs": 1794672700000,
     "roomId": "1794387600000-38",
     "memberKey": "m36",
     "nickname": "Calm Heron",
     "text": "think it's further up by the library",
     "token": "9IzGEwyo6yCKHJ-UXnrdj4"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-497",
     "sentAtMs": 1794672725000,
     "roomId": "1794387600000-38",
     "memberKey": "m4",
     "nickname": "Ardent Toucan",
     "text": "we're on the library side already",
     "token": "J9U0ACeb-5PJvb5qaIvAYk"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-498",
     "sentAtMs": 1794672870000,
     "roomId": "1794387600000-38",
     "memberKey": "m33",
     "nickname": "Serene Koala",
     "text": "can anyone see the stage from here",
     "token": "6kXsm4kSIqcqeWnGKkGhsr"
    }
   },
   {
    "kind": "delivered",
    "isOwn": true,
    "message": {
     "id": "1794387600000-499",
     "sentAtMs": 1794672902000,
     "roomId": "1794387600000-38",
     "memberKey": "m36",
     "nickname": "Calm Heron",
     "text": "not really, too many trees",
     "token": "CuWxdZyq82fCJ5c9nU_hG3"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-500",
     "sentAtMs": 1794673127000,
     "roomId": "1794387600000-38",
     "memberKey": "m34",
     "nickname": "Tireless Ocelot",
     "text": "save me a spot, 5 mins",
     "token": "dmMU-ZXdtZJpunX8tOk4rD"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-501",
     "sentAtMs": 1794673329000,
     "roomId": "1794387600000-38",
     "memberKey": "m31",
     "nickname": "Glad Pelican",
     "text": "they're testing the projectors",
     "token": "ij-7vYYLAZdsdPvbpjz4Is"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-502",
     "sentAtMs": 1794673593000,
     "roomId": "1794387600000-38",
     "memberKey": "m33",
     "nickname": "Serene Koala",
     "text": "we should move closer to the fountain",
     "token": "mtu2q7xpsgoJGhtosoYchP"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-503",
     "sentAtMs": 1794673791000,
     "roomId": "1794387600000-38",
     "memberKey": "m4",
     "nickname": "Ardent Toucan",
     "text": "lots of people heading that way",
     "token": "C5521JcRHy-dOaxLRtuDwm"
    }
   },
   {
    "kind": "delivered",
    "isOwn": true,
    "message": {
     "id": "1794387600000-504",
     "sentAtMs": 1794674060000,
     "roomId": "1794387600000-38",
     "memberKey": "m36",
     "nickname": "Calm Heron",
     "text": "ok walking over now",
     "token": "XstBOhzFaqlAdZOWKHdc50"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-484",
     "sentAtMs": 1794674260000,
     "roomId": "1794387600000-37",
     "memberKey": "m33",
     "nickname": "Serene Koala",
     "text": "hi, we just walked over from the library side",
     "token": "3A3b_-J64ku9FWV2d-_29g"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-423",
     "sentAtMs": 1794674306000,
     "roomId": "1794387600000-37",
     "memberKey": "m8",
     "nickname": "Jaunty Lemur",
     "text": "projectors are on!!",
     "token": "CG21537CGk0wkjO8UEptnn"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-424",
     "sentAtMs": 1794674351000,
     "roomId": "1794387600000-37",
     "memberKey": "m3",
     "nickname": "Breezy Falcon",
     "text": "it's starting early??",
     "token": "xmBsyg1huV8DqRYZmAXur8"
    }
   }
  ],
  "anotherName": {
   "mayPress": true,
   "asking": false,
   "noMoreHere": false,
   "lastOutcome": null,
   "changesLeft": 3
  },
  "draft": "",
  "isKeyboardOpen": false,
  "namesBeyondTodaysLists": [],
  "notHeldToday": [
   {
    "name": "mergeJoins",
    "fact": "A merge that joins: everyone keeps the conversation on their screen and it carries on, with one line marking the moment (model.ui.mergeAfterKey, model.merge).",
    "wouldTake": "None of it is built: today the absorbed room's members are moved into another room and lose their conversation, and the phone is not told which room joined which."
   },
   {
    "name": "previousRoom",
    "fact": "That the person had another room before this state, and their name in it.",
    "wouldTake": "The app keeping the room state it held when the new one arrives; today the screen keeps only the newest."
   },
   {
    "name": "whoseNameChanged",
    "fact": "Whose name changed, and what it was before.",
    "wouldTake": "The screen comparing each room state's names with the last; a change arrives as reason members with nobody arrived or left."
   },
   {
    "name": "cueNumber",
    "fact": "A cue number given by the server with each name.",
    "wouldTake": "A protocol change: the server giving each member a number with their name, never twice in a room while a free one is left, and keeping the numbers given in each room as it keeps the names."
   },
   {
    "name": "roomAge",
    "fact": "How long the room has existed, in words (model.room.ageText).",
    "wouldTake": "A sentence of the app's own and the phone's clock; the app shows only the time the room began."
   },
   {
    "name": "changesLeft",
    "fact": "How many name changes are left in this room.",
    "wouldTake": "A protocol change: only the server counts them (NICKNAME_CHANGES_PER_ROOM, 3). The mockups give it as model.another.changesLeft."
   },
   {
    "name": "roomName",
    "fact": "A name for the room (model.room.name): a call sign, a word of the radio alphabet and a number from 1 to 99 other than 69 and 88.",
    "wouldTake": "A room has no name today: the server would give one with the room. The scheme is the owner's (2026-11-14); the ten words and the numbers left out are the lead's default."
   }
  ],
  "ui": {
   "step": null,
   "open": null,
   "readingOlder": null,
   "nameJustChanged": false,
   "mergeAfterKey": "1794387600000-504"
  },
  "merge": "joinedOlder",
  "droppedBefore": 0,
  "previous": {
   "roomId": "1794387600000-38",
   "readerNickname": "Calm Heron",
   "readerCue": 4,
   "name": "Bravo 16"
  },
  "cues": {
   "m3": 0,
   "m4": 12,
   "m5": 1,
   "m8": 2,
   "m9": 3,
   "m11": 4,
   "m12": 5,
   "m14": 6,
   "m17": 7,
   "m19": 8,
   "m22": 9,
   "m25": 10,
   "m27": 11,
   "m31": 13,
   "m33": 14,
   "m34": 15,
   "m36": 16
  },
  "nearest": null,
  "roomName": "Kilo 7"
 },
 {
  "name": "moved",
  "about": "Just moved to another room: a new room of 6, a new name for the reader, no messages yet.",
  "nowMs": 1794674400000,
  "connection": "connected",
  "report": {
   "kind": "reported"
  },
  "roomState": {
   "reason": "entered",
   "you": "m14",
   "room": {
    "id": "1794387600000-31",
    "beganAtMs": 1794671250000,
    "members": [
     {
      "memberKey": "m2",
      "nickname": "Kind Starling",
      "isLive": true
     },
     {
      "memberKey": "m14",
      "nickname": "Brisk Panda",
      "isLive": true
     },
     {
      "memberKey": "m15",
      "nickname": "Polite Ferret",
      "isLive": true
     },
     {
      "memberKey": "m38",
      "nickname": "Hopeful Raven",
      "isLive": true
     },
     {
      "memberKey": "m40",
      "nickname": "Lively Iguana",
      "isLive": false
     },
     {
      "memberKey": "m41",
      "nickname": "Steady Okapi",
      "isLive": true
     }
    ]
   },
   "arrived": [],
   "left": [],
   "roomsEndedInto": 0,
   "reachM": 100
  },
  "seenNicknames": {
   "m2": "Kind Starling",
   "m14": "Brisk Panda",
   "m15": "Polite Ferret",
   "m38": "Hopeful Raven",
   "m40": "Lively Iguana",
   "m41": "Steady Okapi"
  },
  "lines": [],
  "anotherName": {
   "mayPress": true,
   "asking": false,
   "noMoreHere": false,
   "lastOutcome": null,
   "changesLeft": 3
  },
  "draft": "",
  "isKeyboardOpen": false,
  "namesBeyondTodaysLists": [],
  "notHeldToday": [
   {
    "name": "aboutToMove",
    "fact": "That the reader is about to be moved to another room, and since when.",
    "wouldTake": "A protocol change: only the server knows a member is held (spec 002 rule 6e)."
   },
   {
    "name": "previousRoom",
    "fact": "That the person had another room before this state, and their name in it.",
    "wouldTake": "The app keeping the room state it held when the new one arrives; today the screen keeps only the newest."
   },
   {
    "name": "cueNumber",
    "fact": "A cue number given by the server with each name.",
    "wouldTake": "A protocol change: the server giving each member a number with their name, never twice in a room while a free one is left, and keeping the numbers given in each room as it keeps the names."
   },
   {
    "name": "roomAge",
    "fact": "How long the room has existed, in words (model.room.ageText).",
    "wouldTake": "A sentence of the app's own and the phone's clock; the app shows only the time the room began."
   },
   {
    "name": "changesLeft",
    "fact": "How many name changes are left in this room.",
    "wouldTake": "A protocol change: only the server counts them (NICKNAME_CHANGES_PER_ROOM, 3). The mockups give it as model.another.changesLeft."
   },
   {
    "name": "roomName",
    "fact": "A name for the room (model.room.name): a call sign, a word of the radio alphabet and a number from 1 to 99 other than 69 and 88.",
    "wouldTake": "A room has no name today: the server would give one with the room. The scheme is the owner's (2026-11-14); the ten words and the numbers left out are the lead's default."
   }
  ],
  "ui": {
   "step": null,
   "open": null,
   "readingOlder": null,
   "nameJustChanged": false,
   "mergeAfterKey": null
  },
  "merge": null,
  "droppedBefore": 0,
  "previous": {
   "roomId": "1794387600000-37",
   "readerNickname": "Curious Otter",
   "readerCue": 6,
   "name": "Kilo 7"
  },
  "cues": {
   "m2": 0,
   "m14": 1,
   "m15": 2,
   "m38": 3,
   "m40": 4,
   "m41": 5
  },
  "nearest": null,
  "roomName": "Foxtrot 42"
 },
 {
  "name": "moved-typing",
  "about": "Moved to another room while writing: the keyboard is open and the half-written message is kept across the change.",
  "nowMs": 1794674400000,
  "connection": "connected",
  "report": {
   "kind": "reported"
  },
  "roomState": {
   "reason": "entered",
   "you": "m14",
   "room": {
    "id": "1794387600000-31",
    "beganAtMs": 1794671250000,
    "members": [
     {
      "memberKey": "m2",
      "nickname": "Kind Starling",
      "isLive": true
     },
     {
      "memberKey": "m14",
      "nickname": "Brisk Panda",
      "isLive": true
     },
     {
      "memberKey": "m15",
      "nickname": "Polite Ferret",
      "isLive": true
     },
     {
      "memberKey": "m38",
      "nickname": "Hopeful Raven",
      "isLive": true
     },
     {
      "memberKey": "m40",
      "nickname": "Lively Iguana",
      "isLive": false
     },
     {
      "memberKey": "m41",
      "nickname": "Steady Okapi",
      "isLive": true
     }
    ]
   },
   "arrived": [],
   "left": [],
   "roomsEndedInto": 0,
   "reachM": 100
  },
  "seenNicknames": {
   "m2": "Kind Starling",
   "m14": "Brisk Panda",
   "m15": "Polite Ferret",
   "m38": "Hopeful Raven",
   "m40": "Lively Iguana",
   "m41": "Steady Okapi"
  },
  "lines": [],
  "anotherName": {
   "mayPress": true,
   "asking": false,
   "noMoreHere": false,
   "lastOutcome": null,
   "changesLeft": 3
  },
  "draft": "wait which side of the fountain are",
  "isKeyboardOpen": true,
  "namesBeyondTodaysLists": [],
  "notHeldToday": [
   {
    "name": "aboutToMove",
    "fact": "That the reader is about to be moved to another room, and since when.",
    "wouldTake": "A protocol change: only the server knows a member is held (spec 002 rule 6e)."
   },
   {
    "name": "previousRoom",
    "fact": "That the person had another room before this state, and their name in it.",
    "wouldTake": "The app keeping the room state it held when the new one arrives; today the screen keeps only the newest."
   },
   {
    "name": "cueNumber",
    "fact": "A cue number given by the server with each name.",
    "wouldTake": "A protocol change: the server giving each member a number with their name, never twice in a room while a free one is left, and keeping the numbers given in each room as it keeps the names."
   },
   {
    "name": "roomAge",
    "fact": "How long the room has existed, in words (model.room.ageText).",
    "wouldTake": "A sentence of the app's own and the phone's clock; the app shows only the time the room began."
   },
   {
    "name": "changesLeft",
    "fact": "How many name changes are left in this room.",
    "wouldTake": "A protocol change: only the server counts them (NICKNAME_CHANGES_PER_ROOM, 3). The mockups give it as model.another.changesLeft."
   },
   {
    "name": "roomName",
    "fact": "A name for the room (model.room.name): a call sign, a word of the radio alphabet and a number from 1 to 99 other than 69 and 88.",
    "wouldTake": "A room has no name today: the server would give one with the room. The scheme is the owner's (2026-11-14); the ten words and the numbers left out are the lead's default."
   }
  ],
  "ui": {
   "step": null,
   "open": null,
   "readingOlder": null,
   "nameJustChanged": false,
   "mergeAfterKey": null
  },
  "merge": null,
  "droppedBefore": 0,
  "previous": {
   "roomId": "1794387600000-37",
   "readerNickname": "Curious Otter",
   "readerCue": 6,
   "name": "Kilo 7"
  },
  "cues": {
   "m2": 0,
   "m14": 1,
   "m15": 2,
   "m38": 3,
   "m40": 4,
   "m41": 5
  },
  "nearest": null,
  "roomName": "Foxtrot 42"
 },
 {
  "name": "left-alone",
  "about": "The other member closed the app half an hour ago and has just stopped counting; the reader is alone in the room for about a minute, and what was said stays.",
  "nowMs": 1794674400000,
  "connection": "connected",
  "report": {
   "kind": "reported"
  },
  "roomState": {
   "reason": "members",
   "you": "m14",
   "room": {
    "id": "1794387600000-34",
    "beganAtMs": 1794671900000,
    "members": [
     {
      "memberKey": "m14",
      "nickname": "Curious Otter",
      "isLive": true
     }
    ]
   },
   "arrived": [],
   "left": [
    "m6"
   ],
   "roomsEndedInto": 0,
   "reachM": null
  },
  "seenNicknames": {
   "m6": "Lucky Heron",
   "m14": "Curious Otter"
  },
  "lines": [
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-431",
     "sentAtMs": 1794672500000,
     "roomId": "1794387600000-34",
     "memberKey": "m6",
     "nickname": "Lucky Heron",
     "text": "hi, is this the queue for the library?",
     "token": "bZCHvBhWvxSYEp00EXjqH0"
    }
   },
   {
    "kind": "delivered",
    "isOwn": true,
    "message": {
     "id": "1794387600000-432",
     "sentAtMs": 1794672530000,
     "roomId": "1794387600000-34",
     "memberKey": "m14",
     "nickname": "Curious Otter",
     "text": "think so, it doesn't open till 5",
     "token": "kXlUy_oF8pUj3GnZhvY95A"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-433",
     "sentAtMs": 1794672570000,
     "roomId": "1794387600000-34",
     "memberKey": "m6",
     "nickname": "Lucky Heron",
     "text": "ah ok, I'll come back later then",
     "token": "WyGwox5mIMtl7UdZ6WpgC0"
    }
   }
  ],
  "anotherName": {
   "mayPress": true,
   "asking": false,
   "noMoreHere": false,
   "lastOutcome": null,
   "changesLeft": 3
  },
  "draft": "",
  "isKeyboardOpen": false,
  "namesBeyondTodaysLists": [],
  "notHeldToday": [
   {
    "name": "arrivalsAsLines",
    "fact": "Arrivals and departures kept as lasting lines in the conversation.",
    "wouldTake": "The message log holding event lines made from each room state's arrived and left; the phone is told them and keeps nothing."
   },
   {
    "name": "cueNumber",
    "fact": "A cue number given by the server with each name.",
    "wouldTake": "A protocol change: the server giving each member a number with their name, never twice in a room while a free one is left, and keeping the numbers given in each room as it keeps the names."
   },
   {
    "name": "roomAge",
    "fact": "How long the room has existed, in words (model.room.ageText).",
    "wouldTake": "A sentence of the app's own and the phone's clock; the app shows only the time the room began."
   },
   {
    "name": "changesLeft",
    "fact": "How many name changes are left in this room.",
    "wouldTake": "A protocol change: only the server counts them (NICKNAME_CHANGES_PER_ROOM, 3). The mockups give it as model.another.changesLeft."
   },
   {
    "name": "roomName",
    "fact": "A name for the room (model.room.name): a call sign, a word of the radio alphabet and a number from 1 to 99 other than 69 and 88.",
    "wouldTake": "A room has no name today: the server would give one with the room. The scheme is the owner's (2026-11-14); the ten words and the numbers left out are the lead's default."
   }
  ],
  "ui": {
   "step": null,
   "open": null,
   "readingOlder": null,
   "nameJustChanged": false,
   "mergeAfterKey": null
  },
  "merge": null,
  "droppedBefore": 0,
  "previous": null,
  "cues": {
   "m6": 0,
   "m14": 1
  },
  "nearest": null,
  "roomName": "Alfa 5"
 },
 {
  "name": "no-room-again",
  "about": "The reader was in a room and is now told they have none; the conversation has gone with it.",
  "nowMs": 1794674400000,
  "connection": "connected",
  "report": {
   "kind": "reported"
  },
  "roomState": {
   "reason": "left",
   "you": "m14",
   "room": null,
   "arrived": [],
   "left": [],
   "roomsEndedInto": 0,
   "reachM": null
  },
  "seenNicknames": {},
  "lines": [],
  "anotherName": {
   "mayPress": false,
   "asking": false,
   "noMoreHere": false,
   "lastOutcome": null,
   "changesLeft": null
  },
  "draft": "",
  "isKeyboardOpen": false,
  "namesBeyondTodaysLists": [],
  "notHeldToday": [
   {
    "name": "previousRoom",
    "fact": "That the person had another room before this state, and their name in it.",
    "wouldTake": "The app keeping the room state it held when the new one arrives; today the screen keeps only the newest."
   },
   {
    "name": "nearestGroup",
    "fact": "Whether there is a room in the next area over, by squares of about 3 km, never a distance or a direction (model.nearest).",
    "wouldTake": "The owner's decision of 2026-11-14, not built: nothing in the app or the server works it out."
   }
  ],
  "ui": {
   "step": null,
   "open": null,
   "readingOlder": null,
   "nameJustChanged": false,
   "mergeAfterKey": null
  },
  "merge": null,
  "droppedBefore": 0,
  "previous": {
   "roomId": "1794387600000-37",
   "readerNickname": "Curious Otter",
   "readerCue": 6,
   "name": "Kilo 7"
  },
  "nearest": {
   "areaKm": 3,
   "isNextArea": true,
   "roomCount": 1
  },
  "roomName": null,
  "cues": null
 },
 {
  "name": "name-changed",
  "about": "The busy room just after the reader took another name; their earlier messages show the new one.",
  "nowMs": 1794674400000,
  "connection": "connected",
  "report": {
   "kind": "reported"
  },
  "roomState": {
   "reason": "members",
   "you": "m14",
   "room": {
    "id": "1794387600000-37",
    "beganAtMs": 1794672130000,
    "members": [
     {
      "memberKey": "m3",
      "nickname": "Breezy Falcon",
      "isLive": true
     },
     {
      "memberKey": "m5",
      "nickname": "Calm Heron",
      "isLive": true
     },
     {
      "memberKey": "m8",
      "nickname": "Jaunty Lemur",
      "isLive": true
     },
     {
      "memberKey": "m9",
      "nickname": "Zippy Gecko",
      "isLive": true
     },
     {
      "memberKey": "m11",
      "nickname": "Mellow Capybara",
      "isLive": true
     },
     {
      "memberKey": "m12",
      "nickname": "Quirky Narwhal",
      "isLive": true
     },
     {
      "memberKey": "m14",
      "nickname": "Jovial Marten",
      "isLive": true
     },
     {
      "memberKey": "m17",
      "nickname": "Sunny Kestrel",
      "isLive": true
     },
     {
      "memberKey": "m19",
      "nickname": "Gentle Ibex",
      "isLive": true
     },
     {
      "memberKey": "m22",
      "nickname": "Plucky Wombat",
      "isLive": true
     },
     {
      "memberKey": "m25",
      "nickname": "Steady Puffin",
      "isLive": false
     },
     {
      "memberKey": "m27",
      "nickname": "Whimsical Tapir",
      "isLive": true
     }
    ]
   },
   "arrived": [],
   "left": [],
   "roomsEndedInto": 0,
   "reachM": 150
  },
  "seenNicknames": {
   "m3": "Breezy Falcon",
   "m5": "Calm Heron",
   "m8": "Jaunty Lemur",
   "m9": "Zippy Gecko",
   "m11": "Mellow Capybara",
   "m12": "Quirky Narwhal",
   "m14": "Jovial Marten",
   "m17": "Sunny Kestrel",
   "m19": "Gentle Ibex",
   "m22": "Plucky Wombat",
   "m25": "Steady Puffin",
   "m27": "Whimsical Tapir"
  },
  "lines": [
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-401",
     "sentAtMs": 1794673264000,
     "roomId": "1794387600000-37",
     "memberKey": "m3",
     "nickname": "Breezy Falcon",
     "text": "anyone else here for the light show thing?",
     "token": "IYwMPNvavJBFDdl1nxNOth"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-402",
     "sentAtMs": 1794673299000,
     "roomId": "1794387600000-37",
     "memberKey": "m11",
     "nickname": "Mellow Capybara",
     "text": "yes!! been here since 4",
     "token": "ogVdIL0UMz2FR4940AQAGs"
    }
   },
   {
    "kind": "delivered",
    "isOwn": true,
    "message": {
     "id": "1794387600000-403",
     "sentAtMs": 1794673322000,
     "roomId": "1794387600000-37",
     "memberKey": "m14",
     "nickname": "Curious Otter",
     "text": "same, came straight from practice",
     "token": "hMnU5mY8RuF2dhHpdJc0pb"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-404",
     "sentAtMs": 1794673395000,
     "roomId": "1794387600000-37",
     "memberKey": "m17",
     "nickname": "Sunny Kestrel",
     "text": "is it actually starting at 5 or is that a rumour",
     "token": "rAkGj6z9BkWPlZKSji3C4J"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-405",
     "sentAtMs": 1794673428000,
     "roomId": "1794387600000-37",
     "memberKey": "m8",
     "nickname": "Jaunty Lemur",
     "text": "5:30 i think",
     "token": "4rmslXxBqQoP6l5wRSsL9m"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-406",
     "sentAtMs": 1794673435000,
     "roomId": "1794387600000-37",
     "memberKey": "m8",
     "nickname": "Jaunty Lemur",
     "text": "they were still testing the projectors on the library wall",
     "token": "oelKI_eDfCHyDbgy_mkvDk"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-407",
     "sentAtMs": 1794673441000,
     "roomId": "1794387600000-37",
     "memberKey": "m8",
     "nickname": "Jaunty Lemur",
     "text": "it looked amazing even half working",
     "token": "2z6UnoDSZIcAFB-_P8yT0p"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-408",
     "sentAtMs": 1794673530000,
     "roomId": "1794387600000-37",
     "memberKey": "m22",
     "nickname": "Plucky Wombat",
     "text": "lineup is here https://citylights.example.org/programme",
     "token": "nyQb6fvvpAYTnQeTgBY-E_"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-409",
     "sentAtMs": 1794673572000,
     "roomId": "1794387600000-37",
     "memberKey": "m3",
     "nickname": "Breezy Falcon",
     "text": "oh they've got the drumline at 6",
     "token": "EFC_92bqIBrr4B8WJ705LQ"
    }
   },
   {
    "kind": "delivered",
    "isOwn": true,
    "message": {
     "id": "1794387600000-410",
     "sentAtMs": 1794673600000,
     "roomId": "1794387600000-37",
     "memberKey": "m14",
     "nickname": "Curious Otter",
     "text": "wait the school drumline?",
     "token": "7R75GcqXacVqNGcLpmN99n"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-411",
     "sentAtMs": 1794673611000,
     "roomId": "1794387600000-37",
     "memberKey": "m3",
     "nickname": "Breezy Falcon",
     "text": "yeah ours",
     "token": "j3Q-QiVB8nInh8jWL1AoTd"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-412",
     "sentAtMs": 1794673713000,
     "roomId": "1794387600000-37",
     "memberKey": "m11",
     "nickname": "Mellow Capybara",
     "text": "ok so for anyone who hasn't been before: the best spot is the steps by the fountain, not the lawn. the lawn fills up first because it's closest to the food trucks, but you can't see the top half of the library wall from there and that's where most of the projection happens. also bring a jacket, it gets cold fast once the sun's down, and the hot chocolate stand always runs out by about seven, so go early.",
     "token": "MLxKG-nShVXfoYeoaWma7z"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-413",
     "sentAtMs": 1794673742000,
     "roomId": "1794387600000-37",
     "memberKey": "m17",
     "nickname": "Sunny Kestrel",
     "text": "legend",
     "token": "q_u7Ff4D6GrkAF-8ZGR-SZ"
    }
   },
   {
    "kind": "delivered",
    "isOwn": true,
    "message": {
     "id": "1794387600000-414",
     "sentAtMs": 1794673760000,
     "roomId": "1794387600000-37",
     "memberKey": "m14",
     "nickname": "Curious Otter",
     "text": "the fountain steps it is",
     "token": "JuCJIRDtXbxdbcD0DM1H3R"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-415",
     "sentAtMs": 1794673865000,
     "roomId": "1794387600000-37",
     "memberKey": "m22",
     "nickname": "Plucky Wombat",
     "text": "are the food trucks open yet",
     "token": "l4pEJ01KoaxxRzmQNqlRxC"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-416",
     "sentAtMs": 1794673900000,
     "roomId": "1794387600000-37",
     "memberKey": "m8",
     "nickname": "Jaunty Lemur",
     "text": "the dumpling one is",
     "token": "x83rmK1-AJSDHlOlNLCgIY"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-417",
     "sentAtMs": 1794673923000,
     "roomId": "1794387600000-37",
     "memberKey": "m17",
     "nickname": "Sunny Kestrel",
     "text": "queue is already huge",
     "token": "OYLavLUR-Qt0_GJegkk80H"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-418",
     "sentAtMs": 1794674058000,
     "roomId": "1794387600000-37",
     "memberKey": "m3",
     "nickname": "Breezy Falcon",
     "text": "someone save me a spot on the steps pls",
     "token": "ZbGO6kCAIWP5zZcLFTD50k"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-419",
     "sentAtMs": 1794674081000,
     "roomId": "1794387600000-37",
     "memberKey": "m11",
     "nickname": "Mellow Capybara",
     "text": "got you, left side",
     "token": "esxUTq4kbV9D3wSbhzSKSm"
    }
   },
   {
    "kind": "delivered",
    "isOwn": true,
    "message": {
     "id": "1794387600000-420",
     "sentAtMs": 1794674109000,
     "roomId": "1794387600000-37",
     "memberKey": "m14",
     "nickname": "Curious Otter",
     "text": "where's the hot chocolate stand",
     "token": "47GfriH4_GkJm2x9YyzTQK"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-421",
     "sentAtMs": 1794674137000,
     "roomId": "1794387600000-37",
     "memberKey": "m22",
     "nickname": "Plucky Wombat",
     "text": "behind the bike racks",
     "token": "8UidjJeBwktcKiLLQnNzE_"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-422",
     "sentAtMs": 1794674212000,
     "roomId": "1794387600000-37",
     "memberKey": "m17",
     "nickname": "Sunny Kestrel",
     "text": "omw",
     "token": "mixuloIeWsMiSSbvrecvFK"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-423",
     "sentAtMs": 1794674306000,
     "roomId": "1794387600000-37",
     "memberKey": "m8",
     "nickname": "Jaunty Lemur",
     "text": "projectors are on!!",
     "token": "CG21537CGk0wkjO8UEptnn"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-424",
     "sentAtMs": 1794674351000,
     "roomId": "1794387600000-37",
     "memberKey": "m3",
     "nickname": "Breezy Falcon",
     "text": "it's starting early??",
     "token": "xmBsyg1huV8DqRYZmAXur8"
    }
   },
   {
    "kind": "delivered",
    "isOwn": true,
    "message": {
     "id": "1794387600000-425",
     "sentAtMs": 1794674398000,
     "roomId": "1794387600000-37",
     "memberKey": "m14",
     "nickname": "Curious Otter",
     "text": "coming over now, save me a step too",
     "token": "Vg6Y6IqlCdmS7vAoZl4T1T"
    }
   }
  ],
  "anotherName": {
   "mayPress": true,
   "asking": false,
   "noMoreHere": false,
   "lastOutcome": null,
   "changesLeft": 2
  },
  "draft": "",
  "isKeyboardOpen": false,
  "namesBeyondTodaysLists": [],
  "notHeldToday": [
   {
    "name": "changesLeft",
    "fact": "How many name changes are left in this room.",
    "wouldTake": "A protocol change: only the server counts them (NICKNAME_CHANGES_PER_ROOM, 3). The mockups give it as model.another.changesLeft."
   },
   {
    "name": "whoseNameChanged",
    "fact": "Whose name changed, and what it was before.",
    "wouldTake": "The screen comparing each room state's names with the last; a change arrives as reason members with nobody arrived or left."
   },
   {
    "name": "cueNumber",
    "fact": "A cue number given by the server with each name.",
    "wouldTake": "A protocol change: the server giving each member a number with their name, never twice in a room while a free one is left, and keeping the numbers given in each room as it keeps the names."
   },
   {
    "name": "roomAge",
    "fact": "How long the room has existed, in words (model.room.ageText).",
    "wouldTake": "A sentence of the app's own and the phone's clock; the app shows only the time the room began."
   },
   {
    "name": "roomName",
    "fact": "A name for the room (model.room.name): a call sign, a word of the radio alphabet and a number from 1 to 99 other than 69 and 88.",
    "wouldTake": "A room has no name today: the server would give one with the room. The scheme is the owner's (2026-11-14); the ten words and the numbers left out are the lead's default."
   }
  ],
  "ui": {
   "step": null,
   "open": null,
   "readingOlder": null,
   "nameJustChanged": true,
   "mergeAfterKey": null
  },
  "merge": null,
  "droppedBefore": 0,
  "previous": null,
  "cues": {
   "m3": 0,
   "m5": 1,
   "m8": 2,
   "m9": 3,
   "m11": 4,
   "m12": 5,
   "m14": 6,
   "m17": 7,
   "m19": 8,
   "m22": 9,
   "m25": 10,
   "m27": 11
  },
  "nearest": null,
  "roomName": "Kilo 7"
 },
 {
  "name": "name-no-more",
  "about": "The reader asked for another name once too often in this room.",
  "nowMs": 1794674400000,
  "connection": "connected",
  "report": {
   "kind": "reported"
  },
  "roomState": {
   "reason": "reply",
   "you": "m14",
   "room": {
    "id": "1794387600000-37",
    "beganAtMs": 1794672130000,
    "members": [
     {
      "memberKey": "m3",
      "nickname": "Breezy Falcon",
      "isLive": true
     },
     {
      "memberKey": "m5",
      "nickname": "Calm Heron",
      "isLive": true
     },
     {
      "memberKey": "m8",
      "nickname": "Jaunty Lemur",
      "isLive": true
     },
     {
      "memberKey": "m9",
      "nickname": "Zippy Gecko",
      "isLive": true
     },
     {
      "memberKey": "m11",
      "nickname": "Mellow Capybara",
      "isLive": true
     },
     {
      "memberKey": "m12",
      "nickname": "Quirky Narwhal",
      "isLive": true
     },
     {
      "memberKey": "m14",
      "nickname": "Wistful Heron",
      "isLive": true
     },
     {
      "memberKey": "m17",
      "nickname": "Sunny Kestrel",
      "isLive": true
     },
     {
      "memberKey": "m19",
      "nickname": "Gentle Ibex",
      "isLive": true
     },
     {
      "memberKey": "m22",
      "nickname": "Plucky Wombat",
      "isLive": true
     },
     {
      "memberKey": "m25",
      "nickname": "Steady Puffin",
      "isLive": false
     },
     {
      "memberKey": "m27",
      "nickname": "Whimsical Tapir",
      "isLive": true
     }
    ]
   },
   "arrived": [],
   "left": [],
   "roomsEndedInto": 0,
   "reachM": 150
  },
  "seenNicknames": {
   "m3": "Breezy Falcon",
   "m5": "Calm Heron",
   "m8": "Jaunty Lemur",
   "m9": "Zippy Gecko",
   "m11": "Mellow Capybara",
   "m12": "Quirky Narwhal",
   "m14": "Wistful Heron",
   "m17": "Sunny Kestrel",
   "m19": "Gentle Ibex",
   "m22": "Plucky Wombat",
   "m25": "Steady Puffin",
   "m27": "Whimsical Tapir"
  },
  "lines": [
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-401",
     "sentAtMs": 1794673264000,
     "roomId": "1794387600000-37",
     "memberKey": "m3",
     "nickname": "Breezy Falcon",
     "text": "anyone else here for the light show thing?",
     "token": "IYwMPNvavJBFDdl1nxNOth"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-402",
     "sentAtMs": 1794673299000,
     "roomId": "1794387600000-37",
     "memberKey": "m11",
     "nickname": "Mellow Capybara",
     "text": "yes!! been here since 4",
     "token": "ogVdIL0UMz2FR4940AQAGs"
    }
   },
   {
    "kind": "delivered",
    "isOwn": true,
    "message": {
     "id": "1794387600000-403",
     "sentAtMs": 1794673322000,
     "roomId": "1794387600000-37",
     "memberKey": "m14",
     "nickname": "Curious Otter",
     "text": "same, came straight from practice",
     "token": "hMnU5mY8RuF2dhHpdJc0pb"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-404",
     "sentAtMs": 1794673395000,
     "roomId": "1794387600000-37",
     "memberKey": "m17",
     "nickname": "Sunny Kestrel",
     "text": "is it actually starting at 5 or is that a rumour",
     "token": "rAkGj6z9BkWPlZKSji3C4J"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-405",
     "sentAtMs": 1794673428000,
     "roomId": "1794387600000-37",
     "memberKey": "m8",
     "nickname": "Jaunty Lemur",
     "text": "5:30 i think",
     "token": "4rmslXxBqQoP6l5wRSsL9m"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-406",
     "sentAtMs": 1794673435000,
     "roomId": "1794387600000-37",
     "memberKey": "m8",
     "nickname": "Jaunty Lemur",
     "text": "they were still testing the projectors on the library wall",
     "token": "oelKI_eDfCHyDbgy_mkvDk"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-407",
     "sentAtMs": 1794673441000,
     "roomId": "1794387600000-37",
     "memberKey": "m8",
     "nickname": "Jaunty Lemur",
     "text": "it looked amazing even half working",
     "token": "2z6UnoDSZIcAFB-_P8yT0p"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-408",
     "sentAtMs": 1794673530000,
     "roomId": "1794387600000-37",
     "memberKey": "m22",
     "nickname": "Plucky Wombat",
     "text": "lineup is here https://citylights.example.org/programme",
     "token": "nyQb6fvvpAYTnQeTgBY-E_"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-409",
     "sentAtMs": 1794673572000,
     "roomId": "1794387600000-37",
     "memberKey": "m3",
     "nickname": "Breezy Falcon",
     "text": "oh they've got the drumline at 6",
     "token": "EFC_92bqIBrr4B8WJ705LQ"
    }
   },
   {
    "kind": "delivered",
    "isOwn": true,
    "message": {
     "id": "1794387600000-410",
     "sentAtMs": 1794673600000,
     "roomId": "1794387600000-37",
     "memberKey": "m14",
     "nickname": "Curious Otter",
     "text": "wait the school drumline?",
     "token": "7R75GcqXacVqNGcLpmN99n"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-411",
     "sentAtMs": 1794673611000,
     "roomId": "1794387600000-37",
     "memberKey": "m3",
     "nickname": "Breezy Falcon",
     "text": "yeah ours",
     "token": "j3Q-QiVB8nInh8jWL1AoTd"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-412",
     "sentAtMs": 1794673713000,
     "roomId": "1794387600000-37",
     "memberKey": "m11",
     "nickname": "Mellow Capybara",
     "text": "ok so for anyone who hasn't been before: the best spot is the steps by the fountain, not the lawn. the lawn fills up first because it's closest to the food trucks, but you can't see the top half of the library wall from there and that's where most of the projection happens. also bring a jacket, it gets cold fast once the sun's down, and the hot chocolate stand always runs out by about seven, so go early.",
     "token": "MLxKG-nShVXfoYeoaWma7z"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-413",
     "sentAtMs": 1794673742000,
     "roomId": "1794387600000-37",
     "memberKey": "m17",
     "nickname": "Sunny Kestrel",
     "text": "legend",
     "token": "q_u7Ff4D6GrkAF-8ZGR-SZ"
    }
   },
   {
    "kind": "delivered",
    "isOwn": true,
    "message": {
     "id": "1794387600000-414",
     "sentAtMs": 1794673760000,
     "roomId": "1794387600000-37",
     "memberKey": "m14",
     "nickname": "Curious Otter",
     "text": "the fountain steps it is",
     "token": "JuCJIRDtXbxdbcD0DM1H3R"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-415",
     "sentAtMs": 1794673865000,
     "roomId": "1794387600000-37",
     "memberKey": "m22",
     "nickname": "Plucky Wombat",
     "text": "are the food trucks open yet",
     "token": "l4pEJ01KoaxxRzmQNqlRxC"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-416",
     "sentAtMs": 1794673900000,
     "roomId": "1794387600000-37",
     "memberKey": "m8",
     "nickname": "Jaunty Lemur",
     "text": "the dumpling one is",
     "token": "x83rmK1-AJSDHlOlNLCgIY"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-417",
     "sentAtMs": 1794673923000,
     "roomId": "1794387600000-37",
     "memberKey": "m17",
     "nickname": "Sunny Kestrel",
     "text": "queue is already huge",
     "token": "OYLavLUR-Qt0_GJegkk80H"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-418",
     "sentAtMs": 1794674058000,
     "roomId": "1794387600000-37",
     "memberKey": "m3",
     "nickname": "Breezy Falcon",
     "text": "someone save me a spot on the steps pls",
     "token": "ZbGO6kCAIWP5zZcLFTD50k"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-419",
     "sentAtMs": 1794674081000,
     "roomId": "1794387600000-37",
     "memberKey": "m11",
     "nickname": "Mellow Capybara",
     "text": "got you, left side",
     "token": "esxUTq4kbV9D3wSbhzSKSm"
    }
   },
   {
    "kind": "delivered",
    "isOwn": true,
    "message": {
     "id": "1794387600000-420",
     "sentAtMs": 1794674109000,
     "roomId": "1794387600000-37",
     "memberKey": "m14",
     "nickname": "Curious Otter",
     "text": "where's the hot chocolate stand",
     "token": "47GfriH4_GkJm2x9YyzTQK"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-421",
     "sentAtMs": 1794674137000,
     "roomId": "1794387600000-37",
     "memberKey": "m22",
     "nickname": "Plucky Wombat",
     "text": "behind the bike racks",
     "token": "8UidjJeBwktcKiLLQnNzE_"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-422",
     "sentAtMs": 1794674212000,
     "roomId": "1794387600000-37",
     "memberKey": "m17",
     "nickname": "Sunny Kestrel",
     "text": "omw",
     "token": "mixuloIeWsMiSSbvrecvFK"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-423",
     "sentAtMs": 1794674306000,
     "roomId": "1794387600000-37",
     "memberKey": "m8",
     "nickname": "Jaunty Lemur",
     "text": "projectors are on!!",
     "token": "CG21537CGk0wkjO8UEptnn"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-424",
     "sentAtMs": 1794674351000,
     "roomId": "1794387600000-37",
     "memberKey": "m3",
     "nickname": "Breezy Falcon",
     "text": "it's starting early??",
     "token": "xmBsyg1huV8DqRYZmAXur8"
    }
   },
   {
    "kind": "delivered",
    "isOwn": true,
    "message": {
     "id": "1794387600000-425",
     "sentAtMs": 1794674398000,
     "roomId": "1794387600000-37",
     "memberKey": "m14",
     "nickname": "Curious Otter",
     "text": "coming over now, save me a step too",
     "token": "Vg6Y6IqlCdmS7vAoZl4T1T"
    }
   }
  ],
  "anotherName": {
   "mayPress": false,
   "asking": false,
   "noMoreHere": true,
   "lastOutcome": "NO_MORE",
   "changesLeft": 0
  },
  "draft": "",
  "isKeyboardOpen": false,
  "namesBeyondTodaysLists": [],
  "notHeldToday": [
   {
    "name": "changesLeft",
    "fact": "How many name changes are left in this room.",
    "wouldTake": "A protocol change: only the server counts them (NICKNAME_CHANGES_PER_ROOM, 3). The mockups give it as model.another.changesLeft."
   },
   {
    "name": "cueNumber",
    "fact": "A cue number given by the server with each name.",
    "wouldTake": "A protocol change: the server giving each member a number with their name, never twice in a room while a free one is left, and keeping the numbers given in each room as it keeps the names."
   },
   {
    "name": "roomAge",
    "fact": "How long the room has existed, in words (model.room.ageText).",
    "wouldTake": "A sentence of the app's own and the phone's clock; the app shows only the time the room began."
   },
   {
    "name": "roomName",
    "fact": "A name for the room (model.room.name): a call sign, a word of the radio alphabet and a number from 1 to 99 other than 69 and 88.",
    "wouldTake": "A room has no name today: the server would give one with the room. The scheme is the owner's (2026-11-14); the ten words and the numbers left out are the lead's default."
   }
  ],
  "ui": {
   "step": null,
   "open": null,
   "readingOlder": null,
   "nameJustChanged": false,
   "mergeAfterKey": null
  },
  "merge": null,
  "droppedBefore": 0,
  "previous": null,
  "cues": {
   "m3": 0,
   "m5": 1,
   "m8": 2,
   "m9": 3,
   "m11": 4,
   "m12": 5,
   "m14": 6,
   "m17": 7,
   "m19": 8,
   "m22": 9,
   "m25": 10,
   "m27": 11
  },
  "nearest": null,
  "roomName": "Kilo 7"
 },
 {
  "name": "name-asking",
  "about": "A request for another name is on its way.",
  "nowMs": 1794674400000,
  "connection": "connected",
  "report": {
   "kind": "reported"
  },
  "roomState": {
   "reason": "reply",
   "you": "m14",
   "room": {
    "id": "1794387600000-37",
    "beganAtMs": 1794672130000,
    "members": [
     {
      "memberKey": "m3",
      "nickname": "Breezy Falcon",
      "isLive": true
     },
     {
      "memberKey": "m5",
      "nickname": "Calm Heron",
      "isLive": true
     },
     {
      "memberKey": "m8",
      "nickname": "Jaunty Lemur",
      "isLive": true
     },
     {
      "memberKey": "m9",
      "nickname": "Zippy Gecko",
      "isLive": true
     },
     {
      "memberKey": "m11",
      "nickname": "Mellow Capybara",
      "isLive": true
     },
     {
      "memberKey": "m12",
      "nickname": "Quirky Narwhal",
      "isLive": true
     },
     {
      "memberKey": "m14",
      "nickname": "Curious Otter",
      "isLive": true
     },
     {
      "memberKey": "m17",
      "nickname": "Sunny Kestrel",
      "isLive": true
     },
     {
      "memberKey": "m19",
      "nickname": "Gentle Ibex",
      "isLive": true
     },
     {
      "memberKey": "m22",
      "nickname": "Plucky Wombat",
      "isLive": true
     },
     {
      "memberKey": "m25",
      "nickname": "Steady Puffin",
      "isLive": false
     },
     {
      "memberKey": "m27",
      "nickname": "Whimsical Tapir",
      "isLive": true
     }
    ]
   },
   "arrived": [],
   "left": [],
   "roomsEndedInto": 0,
   "reachM": 150
  },
  "seenNicknames": {
   "m3": "Breezy Falcon",
   "m5": "Calm Heron",
   "m8": "Jaunty Lemur",
   "m9": "Zippy Gecko",
   "m11": "Mellow Capybara",
   "m12": "Quirky Narwhal",
   "m14": "Curious Otter",
   "m17": "Sunny Kestrel",
   "m19": "Gentle Ibex",
   "m22": "Plucky Wombat",
   "m25": "Steady Puffin",
   "m27": "Whimsical Tapir"
  },
  "lines": [
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-401",
     "sentAtMs": 1794673264000,
     "roomId": "1794387600000-37",
     "memberKey": "m3",
     "nickname": "Breezy Falcon",
     "text": "anyone else here for the light show thing?",
     "token": "IYwMPNvavJBFDdl1nxNOth"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-402",
     "sentAtMs": 1794673299000,
     "roomId": "1794387600000-37",
     "memberKey": "m11",
     "nickname": "Mellow Capybara",
     "text": "yes!! been here since 4",
     "token": "ogVdIL0UMz2FR4940AQAGs"
    }
   },
   {
    "kind": "delivered",
    "isOwn": true,
    "message": {
     "id": "1794387600000-403",
     "sentAtMs": 1794673322000,
     "roomId": "1794387600000-37",
     "memberKey": "m14",
     "nickname": "Curious Otter",
     "text": "same, came straight from practice",
     "token": "hMnU5mY8RuF2dhHpdJc0pb"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-404",
     "sentAtMs": 1794673395000,
     "roomId": "1794387600000-37",
     "memberKey": "m17",
     "nickname": "Sunny Kestrel",
     "text": "is it actually starting at 5 or is that a rumour",
     "token": "rAkGj6z9BkWPlZKSji3C4J"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-405",
     "sentAtMs": 1794673428000,
     "roomId": "1794387600000-37",
     "memberKey": "m8",
     "nickname": "Jaunty Lemur",
     "text": "5:30 i think",
     "token": "4rmslXxBqQoP6l5wRSsL9m"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-406",
     "sentAtMs": 1794673435000,
     "roomId": "1794387600000-37",
     "memberKey": "m8",
     "nickname": "Jaunty Lemur",
     "text": "they were still testing the projectors on the library wall",
     "token": "oelKI_eDfCHyDbgy_mkvDk"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-407",
     "sentAtMs": 1794673441000,
     "roomId": "1794387600000-37",
     "memberKey": "m8",
     "nickname": "Jaunty Lemur",
     "text": "it looked amazing even half working",
     "token": "2z6UnoDSZIcAFB-_P8yT0p"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-408",
     "sentAtMs": 1794673530000,
     "roomId": "1794387600000-37",
     "memberKey": "m22",
     "nickname": "Plucky Wombat",
     "text": "lineup is here https://citylights.example.org/programme",
     "token": "nyQb6fvvpAYTnQeTgBY-E_"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-409",
     "sentAtMs": 1794673572000,
     "roomId": "1794387600000-37",
     "memberKey": "m3",
     "nickname": "Breezy Falcon",
     "text": "oh they've got the drumline at 6",
     "token": "EFC_92bqIBrr4B8WJ705LQ"
    }
   },
   {
    "kind": "delivered",
    "isOwn": true,
    "message": {
     "id": "1794387600000-410",
     "sentAtMs": 1794673600000,
     "roomId": "1794387600000-37",
     "memberKey": "m14",
     "nickname": "Curious Otter",
     "text": "wait the school drumline?",
     "token": "7R75GcqXacVqNGcLpmN99n"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-411",
     "sentAtMs": 1794673611000,
     "roomId": "1794387600000-37",
     "memberKey": "m3",
     "nickname": "Breezy Falcon",
     "text": "yeah ours",
     "token": "j3Q-QiVB8nInh8jWL1AoTd"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-412",
     "sentAtMs": 1794673713000,
     "roomId": "1794387600000-37",
     "memberKey": "m11",
     "nickname": "Mellow Capybara",
     "text": "ok so for anyone who hasn't been before: the best spot is the steps by the fountain, not the lawn. the lawn fills up first because it's closest to the food trucks, but you can't see the top half of the library wall from there and that's where most of the projection happens. also bring a jacket, it gets cold fast once the sun's down, and the hot chocolate stand always runs out by about seven, so go early.",
     "token": "MLxKG-nShVXfoYeoaWma7z"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-413",
     "sentAtMs": 1794673742000,
     "roomId": "1794387600000-37",
     "memberKey": "m17",
     "nickname": "Sunny Kestrel",
     "text": "legend",
     "token": "q_u7Ff4D6GrkAF-8ZGR-SZ"
    }
   },
   {
    "kind": "delivered",
    "isOwn": true,
    "message": {
     "id": "1794387600000-414",
     "sentAtMs": 1794673760000,
     "roomId": "1794387600000-37",
     "memberKey": "m14",
     "nickname": "Curious Otter",
     "text": "the fountain steps it is",
     "token": "JuCJIRDtXbxdbcD0DM1H3R"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-415",
     "sentAtMs": 1794673865000,
     "roomId": "1794387600000-37",
     "memberKey": "m22",
     "nickname": "Plucky Wombat",
     "text": "are the food trucks open yet",
     "token": "l4pEJ01KoaxxRzmQNqlRxC"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-416",
     "sentAtMs": 1794673900000,
     "roomId": "1794387600000-37",
     "memberKey": "m8",
     "nickname": "Jaunty Lemur",
     "text": "the dumpling one is",
     "token": "x83rmK1-AJSDHlOlNLCgIY"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-417",
     "sentAtMs": 1794673923000,
     "roomId": "1794387600000-37",
     "memberKey": "m17",
     "nickname": "Sunny Kestrel",
     "text": "queue is already huge",
     "token": "OYLavLUR-Qt0_GJegkk80H"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-418",
     "sentAtMs": 1794674058000,
     "roomId": "1794387600000-37",
     "memberKey": "m3",
     "nickname": "Breezy Falcon",
     "text": "someone save me a spot on the steps pls",
     "token": "ZbGO6kCAIWP5zZcLFTD50k"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-419",
     "sentAtMs": 1794674081000,
     "roomId": "1794387600000-37",
     "memberKey": "m11",
     "nickname": "Mellow Capybara",
     "text": "got you, left side",
     "token": "esxUTq4kbV9D3wSbhzSKSm"
    }
   },
   {
    "kind": "delivered",
    "isOwn": true,
    "message": {
     "id": "1794387600000-420",
     "sentAtMs": 1794674109000,
     "roomId": "1794387600000-37",
     "memberKey": "m14",
     "nickname": "Curious Otter",
     "text": "where's the hot chocolate stand",
     "token": "47GfriH4_GkJm2x9YyzTQK"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-421",
     "sentAtMs": 1794674137000,
     "roomId": "1794387600000-37",
     "memberKey": "m22",
     "nickname": "Plucky Wombat",
     "text": "behind the bike racks",
     "token": "8UidjJeBwktcKiLLQnNzE_"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-422",
     "sentAtMs": 1794674212000,
     "roomId": "1794387600000-37",
     "memberKey": "m17",
     "nickname": "Sunny Kestrel",
     "text": "omw",
     "token": "mixuloIeWsMiSSbvrecvFK"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-423",
     "sentAtMs": 1794674306000,
     "roomId": "1794387600000-37",
     "memberKey": "m8",
     "nickname": "Jaunty Lemur",
     "text": "projectors are on!!",
     "token": "CG21537CGk0wkjO8UEptnn"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-424",
     "sentAtMs": 1794674351000,
     "roomId": "1794387600000-37",
     "memberKey": "m3",
     "nickname": "Breezy Falcon",
     "text": "it's starting early??",
     "token": "xmBsyg1huV8DqRYZmAXur8"
    }
   },
   {
    "kind": "delivered",
    "isOwn": true,
    "message": {
     "id": "1794387600000-425",
     "sentAtMs": 1794674398000,
     "roomId": "1794387600000-37",
     "memberKey": "m14",
     "nickname": "Curious Otter",
     "text": "coming over now, save me a step too",
     "token": "Vg6Y6IqlCdmS7vAoZl4T1T"
    }
   }
  ],
  "anotherName": {
   "mayPress": false,
   "asking": true,
   "noMoreHere": false,
   "lastOutcome": null,
   "changesLeft": 3
  },
  "draft": "",
  "isKeyboardOpen": false,
  "namesBeyondTodaysLists": [],
  "notHeldToday": [
   {
    "name": "changesLeft",
    "fact": "How many name changes are left in this room.",
    "wouldTake": "A protocol change: only the server counts them (NICKNAME_CHANGES_PER_ROOM, 3). The mockups give it as model.another.changesLeft."
   },
   {
    "name": "cueNumber",
    "fact": "A cue number given by the server with each name.",
    "wouldTake": "A protocol change: the server giving each member a number with their name, never twice in a room while a free one is left, and keeping the numbers given in each room as it keeps the names."
   },
   {
    "name": "roomAge",
    "fact": "How long the room has existed, in words (model.room.ageText).",
    "wouldTake": "A sentence of the app's own and the phone's clock; the app shows only the time the room began."
   },
   {
    "name": "roomName",
    "fact": "A name for the room (model.room.name): a call sign, a word of the radio alphabet and a number from 1 to 99 other than 69 and 88.",
    "wouldTake": "A room has no name today: the server would give one with the room. The scheme is the owner's (2026-11-14); the ten words and the numbers left out are the lead's default."
   }
  ],
  "ui": {
   "step": null,
   "open": null,
   "readingOlder": null,
   "nameJustChanged": false,
   "mergeAfterKey": null
  },
  "merge": null,
  "droppedBefore": 0,
  "previous": null,
  "cues": {
   "m3": 0,
   "m5": 1,
   "m8": 2,
   "m9": 3,
   "m11": 4,
   "m12": 5,
   "m14": 6,
   "m17": 7,
   "m19": 8,
   "m22": 9,
   "m25": 10,
   "m27": 11
  },
  "nearest": null,
  "roomName": "Kilo 7"
 },
 {
  "name": "name-open",
  "about": "The busy room with the person's own name opened, with the way to take another.",
  "nowMs": 1794674400000,
  "connection": "connected",
  "report": {
   "kind": "reported"
  },
  "roomState": {
   "reason": "reply",
   "you": "m14",
   "room": {
    "id": "1794387600000-37",
    "beganAtMs": 1794672130000,
    "members": [
     {
      "memberKey": "m3",
      "nickname": "Breezy Falcon",
      "isLive": true
     },
     {
      "memberKey": "m5",
      "nickname": "Calm Heron",
      "isLive": true
     },
     {
      "memberKey": "m8",
      "nickname": "Jaunty Lemur",
      "isLive": true
     },
     {
      "memberKey": "m9",
      "nickname": "Zippy Gecko",
      "isLive": true
     },
     {
      "memberKey": "m11",
      "nickname": "Mellow Capybara",
      "isLive": true
     },
     {
      "memberKey": "m12",
      "nickname": "Quirky Narwhal",
      "isLive": true
     },
     {
      "memberKey": "m14",
      "nickname": "Curious Otter",
      "isLive": true
     },
     {
      "memberKey": "m17",
      "nickname": "Sunny Kestrel",
      "isLive": true
     },
     {
      "memberKey": "m19",
      "nickname": "Gentle Ibex",
      "isLive": true
     },
     {
      "memberKey": "m22",
      "nickname": "Plucky Wombat",
      "isLive": true
     },
     {
      "memberKey": "m25",
      "nickname": "Steady Puffin",
      "isLive": false
     },
     {
      "memberKey": "m27",
      "nickname": "Whimsical Tapir",
      "isLive": true
     }
    ]
   },
   "arrived": [],
   "left": [],
   "roomsEndedInto": 0,
   "reachM": 150
  },
  "seenNicknames": {
   "m3": "Breezy Falcon",
   "m5": "Calm Heron",
   "m8": "Jaunty Lemur",
   "m9": "Zippy Gecko",
   "m11": "Mellow Capybara",
   "m12": "Quirky Narwhal",
   "m14": "Curious Otter",
   "m17": "Sunny Kestrel",
   "m19": "Gentle Ibex",
   "m22": "Plucky Wombat",
   "m25": "Steady Puffin",
   "m27": "Whimsical Tapir"
  },
  "lines": [
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-401",
     "sentAtMs": 1794673264000,
     "roomId": "1794387600000-37",
     "memberKey": "m3",
     "nickname": "Breezy Falcon",
     "text": "anyone else here for the light show thing?",
     "token": "IYwMPNvavJBFDdl1nxNOth"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-402",
     "sentAtMs": 1794673299000,
     "roomId": "1794387600000-37",
     "memberKey": "m11",
     "nickname": "Mellow Capybara",
     "text": "yes!! been here since 4",
     "token": "ogVdIL0UMz2FR4940AQAGs"
    }
   },
   {
    "kind": "delivered",
    "isOwn": true,
    "message": {
     "id": "1794387600000-403",
     "sentAtMs": 1794673322000,
     "roomId": "1794387600000-37",
     "memberKey": "m14",
     "nickname": "Curious Otter",
     "text": "same, came straight from practice",
     "token": "hMnU5mY8RuF2dhHpdJc0pb"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-404",
     "sentAtMs": 1794673395000,
     "roomId": "1794387600000-37",
     "memberKey": "m17",
     "nickname": "Sunny Kestrel",
     "text": "is it actually starting at 5 or is that a rumour",
     "token": "rAkGj6z9BkWPlZKSji3C4J"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-405",
     "sentAtMs": 1794673428000,
     "roomId": "1794387600000-37",
     "memberKey": "m8",
     "nickname": "Jaunty Lemur",
     "text": "5:30 i think",
     "token": "4rmslXxBqQoP6l5wRSsL9m"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-406",
     "sentAtMs": 1794673435000,
     "roomId": "1794387600000-37",
     "memberKey": "m8",
     "nickname": "Jaunty Lemur",
     "text": "they were still testing the projectors on the library wall",
     "token": "oelKI_eDfCHyDbgy_mkvDk"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-407",
     "sentAtMs": 1794673441000,
     "roomId": "1794387600000-37",
     "memberKey": "m8",
     "nickname": "Jaunty Lemur",
     "text": "it looked amazing even half working",
     "token": "2z6UnoDSZIcAFB-_P8yT0p"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-408",
     "sentAtMs": 1794673530000,
     "roomId": "1794387600000-37",
     "memberKey": "m22",
     "nickname": "Plucky Wombat",
     "text": "lineup is here https://citylights.example.org/programme",
     "token": "nyQb6fvvpAYTnQeTgBY-E_"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-409",
     "sentAtMs": 1794673572000,
     "roomId": "1794387600000-37",
     "memberKey": "m3",
     "nickname": "Breezy Falcon",
     "text": "oh they've got the drumline at 6",
     "token": "EFC_92bqIBrr4B8WJ705LQ"
    }
   },
   {
    "kind": "delivered",
    "isOwn": true,
    "message": {
     "id": "1794387600000-410",
     "sentAtMs": 1794673600000,
     "roomId": "1794387600000-37",
     "memberKey": "m14",
     "nickname": "Curious Otter",
     "text": "wait the school drumline?",
     "token": "7R75GcqXacVqNGcLpmN99n"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-411",
     "sentAtMs": 1794673611000,
     "roomId": "1794387600000-37",
     "memberKey": "m3",
     "nickname": "Breezy Falcon",
     "text": "yeah ours",
     "token": "j3Q-QiVB8nInh8jWL1AoTd"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-412",
     "sentAtMs": 1794673713000,
     "roomId": "1794387600000-37",
     "memberKey": "m11",
     "nickname": "Mellow Capybara",
     "text": "ok so for anyone who hasn't been before: the best spot is the steps by the fountain, not the lawn. the lawn fills up first because it's closest to the food trucks, but you can't see the top half of the library wall from there and that's where most of the projection happens. also bring a jacket, it gets cold fast once the sun's down, and the hot chocolate stand always runs out by about seven, so go early.",
     "token": "MLxKG-nShVXfoYeoaWma7z"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-413",
     "sentAtMs": 1794673742000,
     "roomId": "1794387600000-37",
     "memberKey": "m17",
     "nickname": "Sunny Kestrel",
     "text": "legend",
     "token": "q_u7Ff4D6GrkAF-8ZGR-SZ"
    }
   },
   {
    "kind": "delivered",
    "isOwn": true,
    "message": {
     "id": "1794387600000-414",
     "sentAtMs": 1794673760000,
     "roomId": "1794387600000-37",
     "memberKey": "m14",
     "nickname": "Curious Otter",
     "text": "the fountain steps it is",
     "token": "JuCJIRDtXbxdbcD0DM1H3R"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-415",
     "sentAtMs": 1794673865000,
     "roomId": "1794387600000-37",
     "memberKey": "m22",
     "nickname": "Plucky Wombat",
     "text": "are the food trucks open yet",
     "token": "l4pEJ01KoaxxRzmQNqlRxC"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-416",
     "sentAtMs": 1794673900000,
     "roomId": "1794387600000-37",
     "memberKey": "m8",
     "nickname": "Jaunty Lemur",
     "text": "the dumpling one is",
     "token": "x83rmK1-AJSDHlOlNLCgIY"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-417",
     "sentAtMs": 1794673923000,
     "roomId": "1794387600000-37",
     "memberKey": "m17",
     "nickname": "Sunny Kestrel",
     "text": "queue is already huge",
     "token": "OYLavLUR-Qt0_GJegkk80H"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-418",
     "sentAtMs": 1794674058000,
     "roomId": "1794387600000-37",
     "memberKey": "m3",
     "nickname": "Breezy Falcon",
     "text": "someone save me a spot on the steps pls",
     "token": "ZbGO6kCAIWP5zZcLFTD50k"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-419",
     "sentAtMs": 1794674081000,
     "roomId": "1794387600000-37",
     "memberKey": "m11",
     "nickname": "Mellow Capybara",
     "text": "got you, left side",
     "token": "esxUTq4kbV9D3wSbhzSKSm"
    }
   },
   {
    "kind": "delivered",
    "isOwn": true,
    "message": {
     "id": "1794387600000-420",
     "sentAtMs": 1794674109000,
     "roomId": "1794387600000-37",
     "memberKey": "m14",
     "nickname": "Curious Otter",
     "text": "where's the hot chocolate stand",
     "token": "47GfriH4_GkJm2x9YyzTQK"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-421",
     "sentAtMs": 1794674137000,
     "roomId": "1794387600000-37",
     "memberKey": "m22",
     "nickname": "Plucky Wombat",
     "text": "behind the bike racks",
     "token": "8UidjJeBwktcKiLLQnNzE_"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-422",
     "sentAtMs": 1794674212000,
     "roomId": "1794387600000-37",
     "memberKey": "m17",
     "nickname": "Sunny Kestrel",
     "text": "omw",
     "token": "mixuloIeWsMiSSbvrecvFK"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-423",
     "sentAtMs": 1794674306000,
     "roomId": "1794387600000-37",
     "memberKey": "m8",
     "nickname": "Jaunty Lemur",
     "text": "projectors are on!!",
     "token": "CG21537CGk0wkjO8UEptnn"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-424",
     "sentAtMs": 1794674351000,
     "roomId": "1794387600000-37",
     "memberKey": "m3",
     "nickname": "Breezy Falcon",
     "text": "it's starting early??",
     "token": "xmBsyg1huV8DqRYZmAXur8"
    }
   },
   {
    "kind": "delivered",
    "isOwn": true,
    "message": {
     "id": "1794387600000-425",
     "sentAtMs": 1794674398000,
     "roomId": "1794387600000-37",
     "memberKey": "m14",
     "nickname": "Curious Otter",
     "text": "coming over now, save me a step too",
     "token": "Vg6Y6IqlCdmS7vAoZl4T1T"
    }
   }
  ],
  "anotherName": {
   "mayPress": true,
   "asking": false,
   "noMoreHere": false,
   "lastOutcome": null,
   "changesLeft": 3
  },
  "draft": "",
  "isKeyboardOpen": false,
  "namesBeyondTodaysLists": [],
  "notHeldToday": [
   {
    "name": "changesLeft",
    "fact": "How many name changes are left in this room.",
    "wouldTake": "A protocol change: only the server counts them (NICKNAME_CHANGES_PER_ROOM, 3). The mockups give it as model.another.changesLeft."
   },
   {
    "name": "cueNumber",
    "fact": "A cue number given by the server with each name.",
    "wouldTake": "A protocol change: the server giving each member a number with their name, never twice in a room while a free one is left, and keeping the numbers given in each room as it keeps the names."
   },
   {
    "name": "roomAge",
    "fact": "How long the room has existed, in words (model.room.ageText).",
    "wouldTake": "A sentence of the app's own and the phone's clock; the app shows only the time the room began."
   },
   {
    "name": "roomName",
    "fact": "A name for the room (model.room.name): a call sign, a word of the radio alphabet and a number from 1 to 99 other than 69 and 88.",
    "wouldTake": "A room has no name today: the server would give one with the room. The scheme is the owner's (2026-11-14); the ten words and the numbers left out are the lead's default."
   }
  ],
  "ui": {
   "step": null,
   "open": "name",
   "readingOlder": null,
   "nameJustChanged": false,
   "mergeAfterKey": null
  },
  "merge": null,
  "droppedBefore": 0,
  "previous": null,
  "cues": {
   "m3": 0,
   "m5": 1,
   "m8": 2,
   "m9": 3,
   "m11": 4,
   "m12": 5,
   "m14": 6,
   "m17": 7,
   "m19": 8,
   "m22": 9,
   "m25": 10,
   "m27": 11
  },
  "nearest": null,
  "roomName": "Kilo 7"
 },
 {
  "name": "long-names",
  "about": "A room of 4 whose names include one of 40 characters, the reader's own, and two with a number. These names are longer than today's word lists make; they are here to test the layout.",
  "nowMs": 1794674400000,
  "connection": "connected",
  "report": {
   "kind": "reported"
  },
  "roomState": {
   "reason": "reply",
   "you": "m21",
   "room": {
    "id": "1794387600000-39",
    "beganAtMs": 1794673230000,
    "members": [
     {
      "memberKey": "m14",
      "nickname": "Curious Otter",
      "isLive": true
     },
     {
      "memberKey": "m21",
      "nickname": "Antidisestablishmentarian Hippopotamus 2",
      "isLive": true
     },
     {
      "memberKey": "m23",
      "nickname": "Mellow Otter 2",
      "isLive": true
     },
     {
      "memberKey": "m26",
      "nickname": "Mellow Otter",
      "isLive": false
     }
    ]
   },
   "arrived": [],
   "left": [],
   "roomsEndedInto": 0,
   "reachM": 100
  },
  "seenNicknames": {
   "m14": "Curious Otter",
   "m21": "Antidisestablishmentarian Hippopotamus 2",
   "m23": "Mellow Otter 2",
   "m26": "Mellow Otter"
  },
  "lines": [
   {
    "kind": "delivered",
    "isOwn": true,
    "message": {
     "id": "1794387600000-426",
     "sentAtMs": 1794673863000,
     "roomId": "1794387600000-39",
     "memberKey": "m21",
     "nickname": "Antidisestablishmentarian Hippopotamus 2",
     "text": "is anyone else waiting for the 47",
     "token": "lvkBWks5QMVfdx4Z6NTzrv"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-427",
     "sentAtMs": 1794673900000,
     "roomId": "1794387600000-39",
     "memberKey": "m23",
     "nickname": "Mellow Otter 2",
     "text": "yes, it's late again",
     "token": "eEWRXUM4xAQxiX5C6JxjFE"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-428",
     "sentAtMs": 1794673992000,
     "roomId": "1794387600000-39",
     "memberKey": "m26",
     "nickname": "Mellow Otter",
     "text": "it said 4 minutes ten minutes ago",
     "token": "f0V7Z6LaEih6up2u9zsZX7"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-429",
     "sentAtMs": 1794674045000,
     "roomId": "1794387600000-39",
     "memberKey": "m14",
     "nickname": "Curious Otter",
     "text": "classic",
     "token": "3i7US6LZs4EZfFZ1VfcQGZ"
    }
   },
   {
    "kind": "delivered",
    "isOwn": true,
    "message": {
     "id": "1794387600000-430",
     "sentAtMs": 1794674330000,
     "roomId": "1794387600000-39",
     "memberKey": "m21",
     "nickname": "Antidisestablishmentarian Hippopotamus 2",
     "text": "I can see it at the lights",
     "token": "adP0GazvLcGUPzihS2wxbu"
    }
   }
  ],
  "anotherName": {
   "mayPress": true,
   "asking": false,
   "noMoreHere": false,
   "lastOutcome": null,
   "changesLeft": 3
  },
  "draft": "",
  "isKeyboardOpen": false,
  "namesBeyondTodaysLists": [
   "Antidisestablishmentarian Hippopotamus 2"
  ],
  "notHeldToday": [
   {
    "name": "cueNumber",
    "fact": "A cue number given by the server with each name.",
    "wouldTake": "A protocol change: the server giving each member a number with their name, never twice in a room while a free one is left, and keeping the numbers given in each room as it keeps the names."
   },
   {
    "name": "roomAge",
    "fact": "How long the room has existed, in words (model.room.ageText).",
    "wouldTake": "A sentence of the app's own and the phone's clock; the app shows only the time the room began."
   },
   {
    "name": "changesLeft",
    "fact": "How many name changes are left in this room.",
    "wouldTake": "A protocol change: only the server counts them (NICKNAME_CHANGES_PER_ROOM, 3). The mockups give it as model.another.changesLeft."
   },
   {
    "name": "roomName",
    "fact": "A name for the room (model.room.name): a call sign, a word of the radio alphabet and a number from 1 to 99 other than 69 and 88.",
    "wouldTake": "A room has no name today: the server would give one with the room. The scheme is the owner's (2026-11-14); the ten words and the numbers left out are the lead's default."
   }
  ],
  "ui": {
   "step": null,
   "open": null,
   "readingOlder": null,
   "nameJustChanged": false,
   "mergeAfterKey": null
  },
  "merge": null,
  "droppedBefore": 0,
  "previous": null,
  "cues": {
   "m14": 0,
   "m21": 1,
   "m23": 2,
   "m26": 3
  },
  "nearest": null,
  "roomName": "Delta 61"
 },
 {
  "name": "reconnecting",
  "about": "The connection dropped and is coming back; the room is still known.",
  "nowMs": 1794674400000,
  "connection": "reconnecting",
  "report": {
   "kind": "reported"
  },
  "roomState": {
   "reason": "reply",
   "you": "m14",
   "room": {
    "id": "1794387600000-37",
    "beganAtMs": 1794672130000,
    "members": [
     {
      "memberKey": "m3",
      "nickname": "Breezy Falcon",
      "isLive": true
     },
     {
      "memberKey": "m5",
      "nickname": "Calm Heron",
      "isLive": true
     },
     {
      "memberKey": "m8",
      "nickname": "Jaunty Lemur",
      "isLive": true
     },
     {
      "memberKey": "m9",
      "nickname": "Zippy Gecko",
      "isLive": true
     },
     {
      "memberKey": "m11",
      "nickname": "Mellow Capybara",
      "isLive": true
     },
     {
      "memberKey": "m12",
      "nickname": "Quirky Narwhal",
      "isLive": true
     },
     {
      "memberKey": "m14",
      "nickname": "Curious Otter",
      "isLive": true
     },
     {
      "memberKey": "m17",
      "nickname": "Sunny Kestrel",
      "isLive": true
     },
     {
      "memberKey": "m19",
      "nickname": "Gentle Ibex",
      "isLive": true
     },
     {
      "memberKey": "m22",
      "nickname": "Plucky Wombat",
      "isLive": true
     },
     {
      "memberKey": "m25",
      "nickname": "Steady Puffin",
      "isLive": false
     },
     {
      "memberKey": "m27",
      "nickname": "Whimsical Tapir",
      "isLive": true
     }
    ]
   },
   "arrived": [],
   "left": [],
   "roomsEndedInto": 0,
   "reachM": 150
  },
  "seenNicknames": {
   "m3": "Breezy Falcon",
   "m5": "Calm Heron",
   "m8": "Jaunty Lemur",
   "m9": "Zippy Gecko",
   "m11": "Mellow Capybara",
   "m12": "Quirky Narwhal",
   "m14": "Curious Otter",
   "m17": "Sunny Kestrel",
   "m19": "Gentle Ibex",
   "m22": "Plucky Wombat",
   "m25": "Steady Puffin",
   "m27": "Whimsical Tapir"
  },
  "lines": [
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-401",
     "sentAtMs": 1794673264000,
     "roomId": "1794387600000-37",
     "memberKey": "m3",
     "nickname": "Breezy Falcon",
     "text": "anyone else here for the light show thing?",
     "token": "IYwMPNvavJBFDdl1nxNOth"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-402",
     "sentAtMs": 1794673299000,
     "roomId": "1794387600000-37",
     "memberKey": "m11",
     "nickname": "Mellow Capybara",
     "text": "yes!! been here since 4",
     "token": "ogVdIL0UMz2FR4940AQAGs"
    }
   },
   {
    "kind": "delivered",
    "isOwn": true,
    "message": {
     "id": "1794387600000-403",
     "sentAtMs": 1794673322000,
     "roomId": "1794387600000-37",
     "memberKey": "m14",
     "nickname": "Curious Otter",
     "text": "same, came straight from practice",
     "token": "hMnU5mY8RuF2dhHpdJc0pb"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-404",
     "sentAtMs": 1794673395000,
     "roomId": "1794387600000-37",
     "memberKey": "m17",
     "nickname": "Sunny Kestrel",
     "text": "is it actually starting at 5 or is that a rumour",
     "token": "rAkGj6z9BkWPlZKSji3C4J"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-405",
     "sentAtMs": 1794673428000,
     "roomId": "1794387600000-37",
     "memberKey": "m8",
     "nickname": "Jaunty Lemur",
     "text": "5:30 i think",
     "token": "4rmslXxBqQoP6l5wRSsL9m"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-406",
     "sentAtMs": 1794673435000,
     "roomId": "1794387600000-37",
     "memberKey": "m8",
     "nickname": "Jaunty Lemur",
     "text": "they were still testing the projectors on the library wall",
     "token": "oelKI_eDfCHyDbgy_mkvDk"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-407",
     "sentAtMs": 1794673441000,
     "roomId": "1794387600000-37",
     "memberKey": "m8",
     "nickname": "Jaunty Lemur",
     "text": "it looked amazing even half working",
     "token": "2z6UnoDSZIcAFB-_P8yT0p"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-408",
     "sentAtMs": 1794673530000,
     "roomId": "1794387600000-37",
     "memberKey": "m22",
     "nickname": "Plucky Wombat",
     "text": "lineup is here https://citylights.example.org/programme",
     "token": "nyQb6fvvpAYTnQeTgBY-E_"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-409",
     "sentAtMs": 1794673572000,
     "roomId": "1794387600000-37",
     "memberKey": "m3",
     "nickname": "Breezy Falcon",
     "text": "oh they've got the drumline at 6",
     "token": "EFC_92bqIBrr4B8WJ705LQ"
    }
   },
   {
    "kind": "delivered",
    "isOwn": true,
    "message": {
     "id": "1794387600000-410",
     "sentAtMs": 1794673600000,
     "roomId": "1794387600000-37",
     "memberKey": "m14",
     "nickname": "Curious Otter",
     "text": "wait the school drumline?",
     "token": "7R75GcqXacVqNGcLpmN99n"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-411",
     "sentAtMs": 1794673611000,
     "roomId": "1794387600000-37",
     "memberKey": "m3",
     "nickname": "Breezy Falcon",
     "text": "yeah ours",
     "token": "j3Q-QiVB8nInh8jWL1AoTd"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-412",
     "sentAtMs": 1794673713000,
     "roomId": "1794387600000-37",
     "memberKey": "m11",
     "nickname": "Mellow Capybara",
     "text": "ok so for anyone who hasn't been before: the best spot is the steps by the fountain, not the lawn. the lawn fills up first because it's closest to the food trucks, but you can't see the top half of the library wall from there and that's where most of the projection happens. also bring a jacket, it gets cold fast once the sun's down, and the hot chocolate stand always runs out by about seven, so go early.",
     "token": "MLxKG-nShVXfoYeoaWma7z"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-413",
     "sentAtMs": 1794673742000,
     "roomId": "1794387600000-37",
     "memberKey": "m17",
     "nickname": "Sunny Kestrel",
     "text": "legend",
     "token": "q_u7Ff4D6GrkAF-8ZGR-SZ"
    }
   },
   {
    "kind": "delivered",
    "isOwn": true,
    "message": {
     "id": "1794387600000-414",
     "sentAtMs": 1794673760000,
     "roomId": "1794387600000-37",
     "memberKey": "m14",
     "nickname": "Curious Otter",
     "text": "the fountain steps it is",
     "token": "JuCJIRDtXbxdbcD0DM1H3R"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-415",
     "sentAtMs": 1794673865000,
     "roomId": "1794387600000-37",
     "memberKey": "m22",
     "nickname": "Plucky Wombat",
     "text": "are the food trucks open yet",
     "token": "l4pEJ01KoaxxRzmQNqlRxC"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-416",
     "sentAtMs": 1794673900000,
     "roomId": "1794387600000-37",
     "memberKey": "m8",
     "nickname": "Jaunty Lemur",
     "text": "the dumpling one is",
     "token": "x83rmK1-AJSDHlOlNLCgIY"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-417",
     "sentAtMs": 1794673923000,
     "roomId": "1794387600000-37",
     "memberKey": "m17",
     "nickname": "Sunny Kestrel",
     "text": "queue is already huge",
     "token": "OYLavLUR-Qt0_GJegkk80H"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-418",
     "sentAtMs": 1794674058000,
     "roomId": "1794387600000-37",
     "memberKey": "m3",
     "nickname": "Breezy Falcon",
     "text": "someone save me a spot on the steps pls",
     "token": "ZbGO6kCAIWP5zZcLFTD50k"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-419",
     "sentAtMs": 1794674081000,
     "roomId": "1794387600000-37",
     "memberKey": "m11",
     "nickname": "Mellow Capybara",
     "text": "got you, left side",
     "token": "esxUTq4kbV9D3wSbhzSKSm"
    }
   },
   {
    "kind": "delivered",
    "isOwn": true,
    "message": {
     "id": "1794387600000-420",
     "sentAtMs": 1794674109000,
     "roomId": "1794387600000-37",
     "memberKey": "m14",
     "nickname": "Curious Otter",
     "text": "where's the hot chocolate stand",
     "token": "47GfriH4_GkJm2x9YyzTQK"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-421",
     "sentAtMs": 1794674137000,
     "roomId": "1794387600000-37",
     "memberKey": "m22",
     "nickname": "Plucky Wombat",
     "text": "behind the bike racks",
     "token": "8UidjJeBwktcKiLLQnNzE_"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-422",
     "sentAtMs": 1794674212000,
     "roomId": "1794387600000-37",
     "memberKey": "m17",
     "nickname": "Sunny Kestrel",
     "text": "omw",
     "token": "mixuloIeWsMiSSbvrecvFK"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-423",
     "sentAtMs": 1794674306000,
     "roomId": "1794387600000-37",
     "memberKey": "m8",
     "nickname": "Jaunty Lemur",
     "text": "projectors are on!!",
     "token": "CG21537CGk0wkjO8UEptnn"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-424",
     "sentAtMs": 1794674351000,
     "roomId": "1794387600000-37",
     "memberKey": "m3",
     "nickname": "Breezy Falcon",
     "text": "it's starting early??",
     "token": "xmBsyg1huV8DqRYZmAXur8"
    }
   },
   {
    "kind": "pending",
    "token": "CbZAun5jgL4tWi3aBRDFVC",
    "text": "coming over now, save me a step too"
   }
  ],
  "anotherName": {
   "mayPress": true,
   "asking": false,
   "noMoreHere": false,
   "lastOutcome": null,
   "changesLeft": 3
  },
  "draft": "",
  "isKeyboardOpen": false,
  "namesBeyondTodaysLists": [],
  "notHeldToday": [
   {
    "name": "ownLineTime",
    "fact": "A time on the reader's own unsent line (sending, sent, refused, not delivered).",
    "wouldTake": "The message log keeping the time each own line was made; it keeps none today (apps/mobile/src/lib/messageLog.ts)."
   },
   {
    "name": "newBelow",
    "fact": "How many messages arrived below while the reader was reading older ones.",
    "wouldTake": "The list following the reader's scroll position and counting; today every new message scrolls the list to its end."
   },
   {
    "name": "reachedHowMany",
    "fact": "How many members a message actually reached.",
    "wouldTake": "A protocol change: the server does not say how many connected members it delivered to."
   },
   {
    "name": "lengthLeft",
    "fact": "How many characters are left before the 500-character limit.",
    "wouldTake": "The app holding the server's MAX_MESSAGE_LENGTH; today it learns of the limit only from a refusal."
   },
   {
    "name": "cueNumber",
    "fact": "A cue number given by the server with each name.",
    "wouldTake": "A protocol change: the server giving each member a number with their name, never twice in a room while a free one is left, and keeping the numbers given in each room as it keeps the names."
   },
   {
    "name": "roomAge",
    "fact": "How long the room has existed, in words (model.room.ageText).",
    "wouldTake": "A sentence of the app's own and the phone's clock; the app shows only the time the room began."
   },
   {
    "name": "changesLeft",
    "fact": "How many name changes are left in this room.",
    "wouldTake": "A protocol change: only the server counts them (NICKNAME_CHANGES_PER_ROOM, 3). The mockups give it as model.another.changesLeft."
   },
   {
    "name": "roomName",
    "fact": "A name for the room (model.room.name): a call sign, a word of the radio alphabet and a number from 1 to 99 other than 69 and 88.",
    "wouldTake": "A room has no name today: the server would give one with the room. The scheme is the owner's (2026-11-14); the ten words and the numbers left out are the lead's default."
   }
  ],
  "ui": {
   "step": null,
   "open": null,
   "readingOlder": null,
   "nameJustChanged": false,
   "mergeAfterKey": null
  },
  "merge": null,
  "droppedBefore": 0,
  "previous": null,
  "cues": {
   "m3": 0,
   "m5": 1,
   "m8": 2,
   "m9": 3,
   "m11": 4,
   "m12": 5,
   "m14": 6,
   "m17": 7,
   "m19": 8,
   "m22": 9,
   "m25": 10,
   "m27": 11
  },
  "nearest": null,
  "roomName": "Kilo 7"
 },
 {
  "name": "offline",
  "about": "The server cannot be reached; the last report and the last message got no answer.",
  "nowMs": 1794674400000,
  "connection": "offline",
  "report": {
   "kind": "notDelivered"
  },
  "roomState": {
   "reason": "reply",
   "you": "m14",
   "room": {
    "id": "1794387600000-37",
    "beganAtMs": 1794672130000,
    "members": [
     {
      "memberKey": "m3",
      "nickname": "Breezy Falcon",
      "isLive": true
     },
     {
      "memberKey": "m5",
      "nickname": "Calm Heron",
      "isLive": true
     },
     {
      "memberKey": "m8",
      "nickname": "Jaunty Lemur",
      "isLive": true
     },
     {
      "memberKey": "m9",
      "nickname": "Zippy Gecko",
      "isLive": true
     },
     {
      "memberKey": "m11",
      "nickname": "Mellow Capybara",
      "isLive": true
     },
     {
      "memberKey": "m12",
      "nickname": "Quirky Narwhal",
      "isLive": true
     },
     {
      "memberKey": "m14",
      "nickname": "Curious Otter",
      "isLive": true
     },
     {
      "memberKey": "m17",
      "nickname": "Sunny Kestrel",
      "isLive": true
     },
     {
      "memberKey": "m19",
      "nickname": "Gentle Ibex",
      "isLive": true
     },
     {
      "memberKey": "m22",
      "nickname": "Plucky Wombat",
      "isLive": true
     },
     {
      "memberKey": "m25",
      "nickname": "Steady Puffin",
      "isLive": false
     },
     {
      "memberKey": "m27",
      "nickname": "Whimsical Tapir",
      "isLive": true
     }
    ]
   },
   "arrived": [],
   "left": [],
   "roomsEndedInto": 0,
   "reachM": 150
  },
  "seenNicknames": {
   "m3": "Breezy Falcon",
   "m5": "Calm Heron",
   "m8": "Jaunty Lemur",
   "m9": "Zippy Gecko",
   "m11": "Mellow Capybara",
   "m12": "Quirky Narwhal",
   "m14": "Curious Otter",
   "m17": "Sunny Kestrel",
   "m19": "Gentle Ibex",
   "m22": "Plucky Wombat",
   "m25": "Steady Puffin",
   "m27": "Whimsical Tapir"
  },
  "lines": [
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-401",
     "sentAtMs": 1794673264000,
     "roomId": "1794387600000-37",
     "memberKey": "m3",
     "nickname": "Breezy Falcon",
     "text": "anyone else here for the light show thing?",
     "token": "IYwMPNvavJBFDdl1nxNOth"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-402",
     "sentAtMs": 1794673299000,
     "roomId": "1794387600000-37",
     "memberKey": "m11",
     "nickname": "Mellow Capybara",
     "text": "yes!! been here since 4",
     "token": "ogVdIL0UMz2FR4940AQAGs"
    }
   },
   {
    "kind": "delivered",
    "isOwn": true,
    "message": {
     "id": "1794387600000-403",
     "sentAtMs": 1794673322000,
     "roomId": "1794387600000-37",
     "memberKey": "m14",
     "nickname": "Curious Otter",
     "text": "same, came straight from practice",
     "token": "hMnU5mY8RuF2dhHpdJc0pb"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-404",
     "sentAtMs": 1794673395000,
     "roomId": "1794387600000-37",
     "memberKey": "m17",
     "nickname": "Sunny Kestrel",
     "text": "is it actually starting at 5 or is that a rumour",
     "token": "rAkGj6z9BkWPlZKSji3C4J"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-405",
     "sentAtMs": 1794673428000,
     "roomId": "1794387600000-37",
     "memberKey": "m8",
     "nickname": "Jaunty Lemur",
     "text": "5:30 i think",
     "token": "4rmslXxBqQoP6l5wRSsL9m"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-406",
     "sentAtMs": 1794673435000,
     "roomId": "1794387600000-37",
     "memberKey": "m8",
     "nickname": "Jaunty Lemur",
     "text": "they were still testing the projectors on the library wall",
     "token": "oelKI_eDfCHyDbgy_mkvDk"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-407",
     "sentAtMs": 1794673441000,
     "roomId": "1794387600000-37",
     "memberKey": "m8",
     "nickname": "Jaunty Lemur",
     "text": "it looked amazing even half working",
     "token": "2z6UnoDSZIcAFB-_P8yT0p"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-408",
     "sentAtMs": 1794673530000,
     "roomId": "1794387600000-37",
     "memberKey": "m22",
     "nickname": "Plucky Wombat",
     "text": "lineup is here https://citylights.example.org/programme",
     "token": "nyQb6fvvpAYTnQeTgBY-E_"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-409",
     "sentAtMs": 1794673572000,
     "roomId": "1794387600000-37",
     "memberKey": "m3",
     "nickname": "Breezy Falcon",
     "text": "oh they've got the drumline at 6",
     "token": "EFC_92bqIBrr4B8WJ705LQ"
    }
   },
   {
    "kind": "delivered",
    "isOwn": true,
    "message": {
     "id": "1794387600000-410",
     "sentAtMs": 1794673600000,
     "roomId": "1794387600000-37",
     "memberKey": "m14",
     "nickname": "Curious Otter",
     "text": "wait the school drumline?",
     "token": "7R75GcqXacVqNGcLpmN99n"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-411",
     "sentAtMs": 1794673611000,
     "roomId": "1794387600000-37",
     "memberKey": "m3",
     "nickname": "Breezy Falcon",
     "text": "yeah ours",
     "token": "j3Q-QiVB8nInh8jWL1AoTd"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-412",
     "sentAtMs": 1794673713000,
     "roomId": "1794387600000-37",
     "memberKey": "m11",
     "nickname": "Mellow Capybara",
     "text": "ok so for anyone who hasn't been before: the best spot is the steps by the fountain, not the lawn. the lawn fills up first because it's closest to the food trucks, but you can't see the top half of the library wall from there and that's where most of the projection happens. also bring a jacket, it gets cold fast once the sun's down, and the hot chocolate stand always runs out by about seven, so go early.",
     "token": "MLxKG-nShVXfoYeoaWma7z"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-413",
     "sentAtMs": 1794673742000,
     "roomId": "1794387600000-37",
     "memberKey": "m17",
     "nickname": "Sunny Kestrel",
     "text": "legend",
     "token": "q_u7Ff4D6GrkAF-8ZGR-SZ"
    }
   },
   {
    "kind": "delivered",
    "isOwn": true,
    "message": {
     "id": "1794387600000-414",
     "sentAtMs": 1794673760000,
     "roomId": "1794387600000-37",
     "memberKey": "m14",
     "nickname": "Curious Otter",
     "text": "the fountain steps it is",
     "token": "JuCJIRDtXbxdbcD0DM1H3R"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-415",
     "sentAtMs": 1794673865000,
     "roomId": "1794387600000-37",
     "memberKey": "m22",
     "nickname": "Plucky Wombat",
     "text": "are the food trucks open yet",
     "token": "l4pEJ01KoaxxRzmQNqlRxC"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-416",
     "sentAtMs": 1794673900000,
     "roomId": "1794387600000-37",
     "memberKey": "m8",
     "nickname": "Jaunty Lemur",
     "text": "the dumpling one is",
     "token": "x83rmK1-AJSDHlOlNLCgIY"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-417",
     "sentAtMs": 1794673923000,
     "roomId": "1794387600000-37",
     "memberKey": "m17",
     "nickname": "Sunny Kestrel",
     "text": "queue is already huge",
     "token": "OYLavLUR-Qt0_GJegkk80H"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-418",
     "sentAtMs": 1794674058000,
     "roomId": "1794387600000-37",
     "memberKey": "m3",
     "nickname": "Breezy Falcon",
     "text": "someone save me a spot on the steps pls",
     "token": "ZbGO6kCAIWP5zZcLFTD50k"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-419",
     "sentAtMs": 1794674081000,
     "roomId": "1794387600000-37",
     "memberKey": "m11",
     "nickname": "Mellow Capybara",
     "text": "got you, left side",
     "token": "esxUTq4kbV9D3wSbhzSKSm"
    }
   },
   {
    "kind": "delivered",
    "isOwn": true,
    "message": {
     "id": "1794387600000-420",
     "sentAtMs": 1794674109000,
     "roomId": "1794387600000-37",
     "memberKey": "m14",
     "nickname": "Curious Otter",
     "text": "where's the hot chocolate stand",
     "token": "47GfriH4_GkJm2x9YyzTQK"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-421",
     "sentAtMs": 1794674137000,
     "roomId": "1794387600000-37",
     "memberKey": "m22",
     "nickname": "Plucky Wombat",
     "text": "behind the bike racks",
     "token": "8UidjJeBwktcKiLLQnNzE_"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-422",
     "sentAtMs": 1794674212000,
     "roomId": "1794387600000-37",
     "memberKey": "m17",
     "nickname": "Sunny Kestrel",
     "text": "omw",
     "token": "mixuloIeWsMiSSbvrecvFK"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-423",
     "sentAtMs": 1794674306000,
     "roomId": "1794387600000-37",
     "memberKey": "m8",
     "nickname": "Jaunty Lemur",
     "text": "projectors are on!!",
     "token": "CG21537CGk0wkjO8UEptnn"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-424",
     "sentAtMs": 1794674351000,
     "roomId": "1794387600000-37",
     "memberKey": "m3",
     "nickname": "Breezy Falcon",
     "text": "it's starting early??",
     "token": "xmBsyg1huV8DqRYZmAXur8"
    }
   },
   {
    "kind": "notDelivered",
    "token": "CbZAun5jgL4tWi3aBRDFVC",
    "text": "coming over now, save me a step too"
   }
  ],
  "anotherName": {
   "mayPress": true,
   "asking": false,
   "noMoreHere": false,
   "lastOutcome": null,
   "changesLeft": 3
  },
  "draft": "",
  "isKeyboardOpen": false,
  "namesBeyondTodaysLists": [],
  "notHeldToday": [
   {
    "name": "ownLineTime",
    "fact": "A time on the reader's own unsent line (sending, sent, refused, not delivered).",
    "wouldTake": "The message log keeping the time each own line was made; it keeps none today (apps/mobile/src/lib/messageLog.ts)."
   },
   {
    "name": "newBelow",
    "fact": "How many messages arrived below while the reader was reading older ones.",
    "wouldTake": "The list following the reader's scroll position and counting; today every new message scrolls the list to its end."
   },
   {
    "name": "reachedHowMany",
    "fact": "How many members a message actually reached.",
    "wouldTake": "A protocol change: the server does not say how many connected members it delivered to."
   },
   {
    "name": "lengthLeft",
    "fact": "How many characters are left before the 500-character limit.",
    "wouldTake": "The app holding the server's MAX_MESSAGE_LENGTH; today it learns of the limit only from a refusal."
   },
   {
    "name": "whyNotDelivered",
    "fact": "Whether a message marked not delivered did reach the room.",
    "wouldTake": "Nothing the app can know: no answer came in time, and the delivered copy, if it comes, replaces the line."
   },
   {
    "name": "retry",
    "fact": "Trying a failed message again, on the message itself.",
    "wouldTake": "The app sending the line's text again with a new token; today a failed line stays as it is and nothing sends it again."
   },
   {
    "name": "cueNumber",
    "fact": "A cue number given by the server with each name.",
    "wouldTake": "A protocol change: the server giving each member a number with their name, never twice in a room while a free one is left, and keeping the numbers given in each room as it keeps the names."
   },
   {
    "name": "roomAge",
    "fact": "How long the room has existed, in words (model.room.ageText).",
    "wouldTake": "A sentence of the app's own and the phone's clock; the app shows only the time the room began."
   },
   {
    "name": "changesLeft",
    "fact": "How many name changes are left in this room.",
    "wouldTake": "A protocol change: only the server counts them (NICKNAME_CHANGES_PER_ROOM, 3). The mockups give it as model.another.changesLeft."
   },
   {
    "name": "roomName",
    "fact": "A name for the room (model.room.name): a call sign, a word of the radio alphabet and a number from 1 to 99 other than 69 and 88.",
    "wouldTake": "A room has no name today: the server would give one with the room. The scheme is the owner's (2026-11-14); the ten words and the numbers left out are the lead's default."
   }
  ],
  "ui": {
   "step": null,
   "open": null,
   "readingOlder": null,
   "nameJustChanged": false,
   "mergeAfterKey": null
  },
  "merge": null,
  "droppedBefore": 0,
  "previous": null,
  "cues": {
   "m3": 0,
   "m5": 1,
   "m8": 2,
   "m9": 3,
   "m11": 4,
   "m12": 5,
   "m14": 6,
   "m17": 7,
   "m19": 8,
   "m22": 9,
   "m25": 10,
   "m27": 11
  },
  "nearest": null,
  "roomName": "Kilo 7"
 },
 {
  "name": "replaced",
  "about": "The app was opened somewhere else with the same identity; nothing can be sent from here, and the last room stays on screen.",
  "nowMs": 1794674400000,
  "connection": "replaced",
  "report": {
   "kind": "stopped"
  },
  "roomState": {
   "reason": "reply",
   "you": "m14",
   "room": {
    "id": "1794387600000-37",
    "beganAtMs": 1794672130000,
    "members": [
     {
      "memberKey": "m3",
      "nickname": "Breezy Falcon",
      "isLive": true
     },
     {
      "memberKey": "m5",
      "nickname": "Calm Heron",
      "isLive": true
     },
     {
      "memberKey": "m8",
      "nickname": "Jaunty Lemur",
      "isLive": true
     },
     {
      "memberKey": "m9",
      "nickname": "Zippy Gecko",
      "isLive": true
     },
     {
      "memberKey": "m11",
      "nickname": "Mellow Capybara",
      "isLive": true
     },
     {
      "memberKey": "m12",
      "nickname": "Quirky Narwhal",
      "isLive": true
     },
     {
      "memberKey": "m14",
      "nickname": "Curious Otter",
      "isLive": true
     },
     {
      "memberKey": "m17",
      "nickname": "Sunny Kestrel",
      "isLive": true
     },
     {
      "memberKey": "m19",
      "nickname": "Gentle Ibex",
      "isLive": true
     },
     {
      "memberKey": "m22",
      "nickname": "Plucky Wombat",
      "isLive": true
     },
     {
      "memberKey": "m25",
      "nickname": "Steady Puffin",
      "isLive": false
     },
     {
      "memberKey": "m27",
      "nickname": "Whimsical Tapir",
      "isLive": true
     }
    ]
   },
   "arrived": [],
   "left": [],
   "roomsEndedInto": 0,
   "reachM": 150
  },
  "seenNicknames": {
   "m3": "Breezy Falcon",
   "m5": "Calm Heron",
   "m8": "Jaunty Lemur",
   "m9": "Zippy Gecko",
   "m11": "Mellow Capybara",
   "m12": "Quirky Narwhal",
   "m14": "Curious Otter",
   "m17": "Sunny Kestrel",
   "m19": "Gentle Ibex",
   "m22": "Plucky Wombat",
   "m25": "Steady Puffin",
   "m27": "Whimsical Tapir"
  },
  "lines": [
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-401",
     "sentAtMs": 1794673264000,
     "roomId": "1794387600000-37",
     "memberKey": "m3",
     "nickname": "Breezy Falcon",
     "text": "anyone else here for the light show thing?",
     "token": "IYwMPNvavJBFDdl1nxNOth"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-402",
     "sentAtMs": 1794673299000,
     "roomId": "1794387600000-37",
     "memberKey": "m11",
     "nickname": "Mellow Capybara",
     "text": "yes!! been here since 4",
     "token": "ogVdIL0UMz2FR4940AQAGs"
    }
   },
   {
    "kind": "delivered",
    "isOwn": true,
    "message": {
     "id": "1794387600000-403",
     "sentAtMs": 1794673322000,
     "roomId": "1794387600000-37",
     "memberKey": "m14",
     "nickname": "Curious Otter",
     "text": "same, came straight from practice",
     "token": "hMnU5mY8RuF2dhHpdJc0pb"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-404",
     "sentAtMs": 1794673395000,
     "roomId": "1794387600000-37",
     "memberKey": "m17",
     "nickname": "Sunny Kestrel",
     "text": "is it actually starting at 5 or is that a rumour",
     "token": "rAkGj6z9BkWPlZKSji3C4J"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-405",
     "sentAtMs": 1794673428000,
     "roomId": "1794387600000-37",
     "memberKey": "m8",
     "nickname": "Jaunty Lemur",
     "text": "5:30 i think",
     "token": "4rmslXxBqQoP6l5wRSsL9m"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-406",
     "sentAtMs": 1794673435000,
     "roomId": "1794387600000-37",
     "memberKey": "m8",
     "nickname": "Jaunty Lemur",
     "text": "they were still testing the projectors on the library wall",
     "token": "oelKI_eDfCHyDbgy_mkvDk"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-407",
     "sentAtMs": 1794673441000,
     "roomId": "1794387600000-37",
     "memberKey": "m8",
     "nickname": "Jaunty Lemur",
     "text": "it looked amazing even half working",
     "token": "2z6UnoDSZIcAFB-_P8yT0p"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-408",
     "sentAtMs": 1794673530000,
     "roomId": "1794387600000-37",
     "memberKey": "m22",
     "nickname": "Plucky Wombat",
     "text": "lineup is here https://citylights.example.org/programme",
     "token": "nyQb6fvvpAYTnQeTgBY-E_"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-409",
     "sentAtMs": 1794673572000,
     "roomId": "1794387600000-37",
     "memberKey": "m3",
     "nickname": "Breezy Falcon",
     "text": "oh they've got the drumline at 6",
     "token": "EFC_92bqIBrr4B8WJ705LQ"
    }
   },
   {
    "kind": "delivered",
    "isOwn": true,
    "message": {
     "id": "1794387600000-410",
     "sentAtMs": 1794673600000,
     "roomId": "1794387600000-37",
     "memberKey": "m14",
     "nickname": "Curious Otter",
     "text": "wait the school drumline?",
     "token": "7R75GcqXacVqNGcLpmN99n"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-411",
     "sentAtMs": 1794673611000,
     "roomId": "1794387600000-37",
     "memberKey": "m3",
     "nickname": "Breezy Falcon",
     "text": "yeah ours",
     "token": "j3Q-QiVB8nInh8jWL1AoTd"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-412",
     "sentAtMs": 1794673713000,
     "roomId": "1794387600000-37",
     "memberKey": "m11",
     "nickname": "Mellow Capybara",
     "text": "ok so for anyone who hasn't been before: the best spot is the steps by the fountain, not the lawn. the lawn fills up first because it's closest to the food trucks, but you can't see the top half of the library wall from there and that's where most of the projection happens. also bring a jacket, it gets cold fast once the sun's down, and the hot chocolate stand always runs out by about seven, so go early.",
     "token": "MLxKG-nShVXfoYeoaWma7z"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-413",
     "sentAtMs": 1794673742000,
     "roomId": "1794387600000-37",
     "memberKey": "m17",
     "nickname": "Sunny Kestrel",
     "text": "legend",
     "token": "q_u7Ff4D6GrkAF-8ZGR-SZ"
    }
   },
   {
    "kind": "delivered",
    "isOwn": true,
    "message": {
     "id": "1794387600000-414",
     "sentAtMs": 1794673760000,
     "roomId": "1794387600000-37",
     "memberKey": "m14",
     "nickname": "Curious Otter",
     "text": "the fountain steps it is",
     "token": "JuCJIRDtXbxdbcD0DM1H3R"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-415",
     "sentAtMs": 1794673865000,
     "roomId": "1794387600000-37",
     "memberKey": "m22",
     "nickname": "Plucky Wombat",
     "text": "are the food trucks open yet",
     "token": "l4pEJ01KoaxxRzmQNqlRxC"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-416",
     "sentAtMs": 1794673900000,
     "roomId": "1794387600000-37",
     "memberKey": "m8",
     "nickname": "Jaunty Lemur",
     "text": "the dumpling one is",
     "token": "x83rmK1-AJSDHlOlNLCgIY"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-417",
     "sentAtMs": 1794673923000,
     "roomId": "1794387600000-37",
     "memberKey": "m17",
     "nickname": "Sunny Kestrel",
     "text": "queue is already huge",
     "token": "OYLavLUR-Qt0_GJegkk80H"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-418",
     "sentAtMs": 1794674058000,
     "roomId": "1794387600000-37",
     "memberKey": "m3",
     "nickname": "Breezy Falcon",
     "text": "someone save me a spot on the steps pls",
     "token": "ZbGO6kCAIWP5zZcLFTD50k"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-419",
     "sentAtMs": 1794674081000,
     "roomId": "1794387600000-37",
     "memberKey": "m11",
     "nickname": "Mellow Capybara",
     "text": "got you, left side",
     "token": "esxUTq4kbV9D3wSbhzSKSm"
    }
   },
   {
    "kind": "delivered",
    "isOwn": true,
    "message": {
     "id": "1794387600000-420",
     "sentAtMs": 1794674109000,
     "roomId": "1794387600000-37",
     "memberKey": "m14",
     "nickname": "Curious Otter",
     "text": "where's the hot chocolate stand",
     "token": "47GfriH4_GkJm2x9YyzTQK"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-421",
     "sentAtMs": 1794674137000,
     "roomId": "1794387600000-37",
     "memberKey": "m22",
     "nickname": "Plucky Wombat",
     "text": "behind the bike racks",
     "token": "8UidjJeBwktcKiLLQnNzE_"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-422",
     "sentAtMs": 1794674212000,
     "roomId": "1794387600000-37",
     "memberKey": "m17",
     "nickname": "Sunny Kestrel",
     "text": "omw",
     "token": "mixuloIeWsMiSSbvrecvFK"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-423",
     "sentAtMs": 1794674306000,
     "roomId": "1794387600000-37",
     "memberKey": "m8",
     "nickname": "Jaunty Lemur",
     "text": "projectors are on!!",
     "token": "CG21537CGk0wkjO8UEptnn"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-424",
     "sentAtMs": 1794674351000,
     "roomId": "1794387600000-37",
     "memberKey": "m3",
     "nickname": "Breezy Falcon",
     "text": "it's starting early??",
     "token": "xmBsyg1huV8DqRYZmAXur8"
    }
   },
   {
    "kind": "notDelivered",
    "token": "CbZAun5jgL4tWi3aBRDFVC",
    "text": "coming over now, save me a step too"
   }
  ],
  "anotherName": {
   "mayPress": false,
   "asking": false,
   "noMoreHere": false,
   "lastOutcome": null,
   "changesLeft": 3
  },
  "draft": "",
  "isKeyboardOpen": false,
  "namesBeyondTodaysLists": [],
  "notHeldToday": [
   {
    "name": "ownLineTime",
    "fact": "A time on the reader's own unsent line (sending, sent, refused, not delivered).",
    "wouldTake": "The message log keeping the time each own line was made; it keeps none today (apps/mobile/src/lib/messageLog.ts)."
   },
   {
    "name": "newBelow",
    "fact": "How many messages arrived below while the reader was reading older ones.",
    "wouldTake": "The list following the reader's scroll position and counting; today every new message scrolls the list to its end."
   },
   {
    "name": "reachedHowMany",
    "fact": "How many members a message actually reached.",
    "wouldTake": "A protocol change: the server does not say how many connected members it delivered to."
   },
   {
    "name": "lengthLeft",
    "fact": "How many characters are left before the 500-character limit.",
    "wouldTake": "The app holding the server's MAX_MESSAGE_LENGTH; today it learns of the limit only from a refusal."
   },
   {
    "name": "whyNotDelivered",
    "fact": "Whether a message marked not delivered did reach the room.",
    "wouldTake": "Nothing the app can know: no answer came in time, and the delivered copy, if it comes, replaces the line."
   },
   {
    "name": "useHere",
    "fact": "A control that takes the app back here after it was opened somewhere else.",
    "wouldTake": "The app reconnecting on a press; today it stops for good and the person must reload it."
   },
   {
    "name": "cueNumber",
    "fact": "A cue number given by the server with each name.",
    "wouldTake": "A protocol change: the server giving each member a number with their name, never twice in a room while a free one is left, and keeping the numbers given in each room as it keeps the names."
   },
   {
    "name": "roomAge",
    "fact": "How long the room has existed, in words (model.room.ageText).",
    "wouldTake": "A sentence of the app's own and the phone's clock; the app shows only the time the room began."
   },
   {
    "name": "changesLeft",
    "fact": "How many name changes are left in this room.",
    "wouldTake": "A protocol change: only the server counts them (NICKNAME_CHANGES_PER_ROOM, 3). The mockups give it as model.another.changesLeft."
   },
   {
    "name": "roomName",
    "fact": "A name for the room (model.room.name): a call sign, a word of the radio alphabet and a number from 1 to 99 other than 69 and 88.",
    "wouldTake": "A room has no name today: the server would give one with the room. The scheme is the owner's (2026-11-14); the ten words and the numbers left out are the lead's default."
   }
  ],
  "ui": {
   "step": null,
   "open": null,
   "readingOlder": null,
   "nameJustChanged": false,
   "mergeAfterKey": null
  },
  "merge": null,
  "droppedBefore": 0,
  "previous": null,
  "cues": {
   "m3": 0,
   "m5": 1,
   "m8": 2,
   "m9": 3,
   "m11": 4,
   "m12": 5,
   "m14": 6,
   "m17": 7,
   "m19": 8,
   "m22": 9,
   "m25": 10,
   "m27": 11
  },
  "nearest": null,
  "roomName": "Kilo 7"
 },
 {
  "name": "report-unanswered",
  "about": "Connected, but the server did not answer the last position report.",
  "nowMs": 1794674400000,
  "connection": "connected",
  "report": {
   "kind": "notDelivered"
  },
  "roomState": {
   "reason": "reply",
   "you": "m14",
   "room": {
    "id": "1794387600000-37",
    "beganAtMs": 1794672130000,
    "members": [
     {
      "memberKey": "m3",
      "nickname": "Breezy Falcon",
      "isLive": true
     },
     {
      "memberKey": "m5",
      "nickname": "Calm Heron",
      "isLive": true
     },
     {
      "memberKey": "m8",
      "nickname": "Jaunty Lemur",
      "isLive": true
     },
     {
      "memberKey": "m9",
      "nickname": "Zippy Gecko",
      "isLive": true
     },
     {
      "memberKey": "m11",
      "nickname": "Mellow Capybara",
      "isLive": true
     },
     {
      "memberKey": "m12",
      "nickname": "Quirky Narwhal",
      "isLive": true
     },
     {
      "memberKey": "m14",
      "nickname": "Curious Otter",
      "isLive": true
     },
     {
      "memberKey": "m17",
      "nickname": "Sunny Kestrel",
      "isLive": true
     },
     {
      "memberKey": "m19",
      "nickname": "Gentle Ibex",
      "isLive": true
     },
     {
      "memberKey": "m22",
      "nickname": "Plucky Wombat",
      "isLive": true
     },
     {
      "memberKey": "m25",
      "nickname": "Steady Puffin",
      "isLive": false
     },
     {
      "memberKey": "m27",
      "nickname": "Whimsical Tapir",
      "isLive": true
     }
    ]
   },
   "arrived": [],
   "left": [],
   "roomsEndedInto": 0,
   "reachM": 150
  },
  "seenNicknames": {
   "m3": "Breezy Falcon",
   "m5": "Calm Heron",
   "m8": "Jaunty Lemur",
   "m9": "Zippy Gecko",
   "m11": "Mellow Capybara",
   "m12": "Quirky Narwhal",
   "m14": "Curious Otter",
   "m17": "Sunny Kestrel",
   "m19": "Gentle Ibex",
   "m22": "Plucky Wombat",
   "m25": "Steady Puffin",
   "m27": "Whimsical Tapir"
  },
  "lines": [
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-401",
     "sentAtMs": 1794673264000,
     "roomId": "1794387600000-37",
     "memberKey": "m3",
     "nickname": "Breezy Falcon",
     "text": "anyone else here for the light show thing?",
     "token": "IYwMPNvavJBFDdl1nxNOth"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-402",
     "sentAtMs": 1794673299000,
     "roomId": "1794387600000-37",
     "memberKey": "m11",
     "nickname": "Mellow Capybara",
     "text": "yes!! been here since 4",
     "token": "ogVdIL0UMz2FR4940AQAGs"
    }
   },
   {
    "kind": "delivered",
    "isOwn": true,
    "message": {
     "id": "1794387600000-403",
     "sentAtMs": 1794673322000,
     "roomId": "1794387600000-37",
     "memberKey": "m14",
     "nickname": "Curious Otter",
     "text": "same, came straight from practice",
     "token": "hMnU5mY8RuF2dhHpdJc0pb"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-404",
     "sentAtMs": 1794673395000,
     "roomId": "1794387600000-37",
     "memberKey": "m17",
     "nickname": "Sunny Kestrel",
     "text": "is it actually starting at 5 or is that a rumour",
     "token": "rAkGj6z9BkWPlZKSji3C4J"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-405",
     "sentAtMs": 1794673428000,
     "roomId": "1794387600000-37",
     "memberKey": "m8",
     "nickname": "Jaunty Lemur",
     "text": "5:30 i think",
     "token": "4rmslXxBqQoP6l5wRSsL9m"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-406",
     "sentAtMs": 1794673435000,
     "roomId": "1794387600000-37",
     "memberKey": "m8",
     "nickname": "Jaunty Lemur",
     "text": "they were still testing the projectors on the library wall",
     "token": "oelKI_eDfCHyDbgy_mkvDk"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-407",
     "sentAtMs": 1794673441000,
     "roomId": "1794387600000-37",
     "memberKey": "m8",
     "nickname": "Jaunty Lemur",
     "text": "it looked amazing even half working",
     "token": "2z6UnoDSZIcAFB-_P8yT0p"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-408",
     "sentAtMs": 1794673530000,
     "roomId": "1794387600000-37",
     "memberKey": "m22",
     "nickname": "Plucky Wombat",
     "text": "lineup is here https://citylights.example.org/programme",
     "token": "nyQb6fvvpAYTnQeTgBY-E_"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-409",
     "sentAtMs": 1794673572000,
     "roomId": "1794387600000-37",
     "memberKey": "m3",
     "nickname": "Breezy Falcon",
     "text": "oh they've got the drumline at 6",
     "token": "EFC_92bqIBrr4B8WJ705LQ"
    }
   },
   {
    "kind": "delivered",
    "isOwn": true,
    "message": {
     "id": "1794387600000-410",
     "sentAtMs": 1794673600000,
     "roomId": "1794387600000-37",
     "memberKey": "m14",
     "nickname": "Curious Otter",
     "text": "wait the school drumline?",
     "token": "7R75GcqXacVqNGcLpmN99n"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-411",
     "sentAtMs": 1794673611000,
     "roomId": "1794387600000-37",
     "memberKey": "m3",
     "nickname": "Breezy Falcon",
     "text": "yeah ours",
     "token": "j3Q-QiVB8nInh8jWL1AoTd"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-412",
     "sentAtMs": 1794673713000,
     "roomId": "1794387600000-37",
     "memberKey": "m11",
     "nickname": "Mellow Capybara",
     "text": "ok so for anyone who hasn't been before: the best spot is the steps by the fountain, not the lawn. the lawn fills up first because it's closest to the food trucks, but you can't see the top half of the library wall from there and that's where most of the projection happens. also bring a jacket, it gets cold fast once the sun's down, and the hot chocolate stand always runs out by about seven, so go early.",
     "token": "MLxKG-nShVXfoYeoaWma7z"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-413",
     "sentAtMs": 1794673742000,
     "roomId": "1794387600000-37",
     "memberKey": "m17",
     "nickname": "Sunny Kestrel",
     "text": "legend",
     "token": "q_u7Ff4D6GrkAF-8ZGR-SZ"
    }
   },
   {
    "kind": "delivered",
    "isOwn": true,
    "message": {
     "id": "1794387600000-414",
     "sentAtMs": 1794673760000,
     "roomId": "1794387600000-37",
     "memberKey": "m14",
     "nickname": "Curious Otter",
     "text": "the fountain steps it is",
     "token": "JuCJIRDtXbxdbcD0DM1H3R"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-415",
     "sentAtMs": 1794673865000,
     "roomId": "1794387600000-37",
     "memberKey": "m22",
     "nickname": "Plucky Wombat",
     "text": "are the food trucks open yet",
     "token": "l4pEJ01KoaxxRzmQNqlRxC"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-416",
     "sentAtMs": 1794673900000,
     "roomId": "1794387600000-37",
     "memberKey": "m8",
     "nickname": "Jaunty Lemur",
     "text": "the dumpling one is",
     "token": "x83rmK1-AJSDHlOlNLCgIY"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-417",
     "sentAtMs": 1794673923000,
     "roomId": "1794387600000-37",
     "memberKey": "m17",
     "nickname": "Sunny Kestrel",
     "text": "queue is already huge",
     "token": "OYLavLUR-Qt0_GJegkk80H"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-418",
     "sentAtMs": 1794674058000,
     "roomId": "1794387600000-37",
     "memberKey": "m3",
     "nickname": "Breezy Falcon",
     "text": "someone save me a spot on the steps pls",
     "token": "ZbGO6kCAIWP5zZcLFTD50k"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-419",
     "sentAtMs": 1794674081000,
     "roomId": "1794387600000-37",
     "memberKey": "m11",
     "nickname": "Mellow Capybara",
     "text": "got you, left side",
     "token": "esxUTq4kbV9D3wSbhzSKSm"
    }
   },
   {
    "kind": "delivered",
    "isOwn": true,
    "message": {
     "id": "1794387600000-420",
     "sentAtMs": 1794674109000,
     "roomId": "1794387600000-37",
     "memberKey": "m14",
     "nickname": "Curious Otter",
     "text": "where's the hot chocolate stand",
     "token": "47GfriH4_GkJm2x9YyzTQK"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-421",
     "sentAtMs": 1794674137000,
     "roomId": "1794387600000-37",
     "memberKey": "m22",
     "nickname": "Plucky Wombat",
     "text": "behind the bike racks",
     "token": "8UidjJeBwktcKiLLQnNzE_"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-422",
     "sentAtMs": 1794674212000,
     "roomId": "1794387600000-37",
     "memberKey": "m17",
     "nickname": "Sunny Kestrel",
     "text": "omw",
     "token": "mixuloIeWsMiSSbvrecvFK"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-423",
     "sentAtMs": 1794674306000,
     "roomId": "1794387600000-37",
     "memberKey": "m8",
     "nickname": "Jaunty Lemur",
     "text": "projectors are on!!",
     "token": "CG21537CGk0wkjO8UEptnn"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-424",
     "sentAtMs": 1794674351000,
     "roomId": "1794387600000-37",
     "memberKey": "m3",
     "nickname": "Breezy Falcon",
     "text": "it's starting early??",
     "token": "xmBsyg1huV8DqRYZmAXur8"
    }
   },
   {
    "kind": "delivered",
    "isOwn": true,
    "message": {
     "id": "1794387600000-425",
     "sentAtMs": 1794674398000,
     "roomId": "1794387600000-37",
     "memberKey": "m14",
     "nickname": "Curious Otter",
     "text": "coming over now, save me a step too",
     "token": "Vg6Y6IqlCdmS7vAoZl4T1T"
    }
   }
  ],
  "anotherName": {
   "mayPress": true,
   "asking": false,
   "noMoreHere": false,
   "lastOutcome": null,
   "changesLeft": 3
  },
  "draft": "",
  "isKeyboardOpen": false,
  "namesBeyondTodaysLists": [],
  "notHeldToday": [
   {
    "name": "ownLineTime",
    "fact": "A time on the reader's own unsent line (sending, sent, refused, not delivered).",
    "wouldTake": "The message log keeping the time each own line was made; it keeps none today (apps/mobile/src/lib/messageLog.ts)."
   },
   {
    "name": "newBelow",
    "fact": "How many messages arrived below while the reader was reading older ones.",
    "wouldTake": "The list following the reader's scroll position and counting; today every new message scrolls the list to its end."
   },
   {
    "name": "reachedHowMany",
    "fact": "How many members a message actually reached.",
    "wouldTake": "A protocol change: the server does not say how many connected members it delivered to."
   },
   {
    "name": "lengthLeft",
    "fact": "How many characters are left before the 500-character limit.",
    "wouldTake": "The app holding the server's MAX_MESSAGE_LENGTH; today it learns of the limit only from a refusal."
   },
   {
    "name": "cueNumber",
    "fact": "A cue number given by the server with each name.",
    "wouldTake": "A protocol change: the server giving each member a number with their name, never twice in a room while a free one is left, and keeping the numbers given in each room as it keeps the names."
   },
   {
    "name": "roomAge",
    "fact": "How long the room has existed, in words (model.room.ageText).",
    "wouldTake": "A sentence of the app's own and the phone's clock; the app shows only the time the room began."
   },
   {
    "name": "changesLeft",
    "fact": "How many name changes are left in this room.",
    "wouldTake": "A protocol change: only the server counts them (NICKNAME_CHANGES_PER_ROOM, 3). The mockups give it as model.another.changesLeft."
   },
   {
    "name": "roomName",
    "fact": "A name for the room (model.room.name): a call sign, a word of the radio alphabet and a number from 1 to 99 other than 69 and 88.",
    "wouldTake": "A room has no name today: the server would give one with the room. The scheme is the owner's (2026-11-14); the ten words and the numbers left out are the lead's default."
   }
  ],
  "ui": {
   "step": null,
   "open": null,
   "readingOlder": null,
   "nameJustChanged": false,
   "mergeAfterKey": null
  },
  "merge": null,
  "droppedBefore": 0,
  "previous": null,
  "cues": {
   "m3": 0,
   "m5": 1,
   "m8": 2,
   "m9": 3,
   "m11": 4,
   "m12": 5,
   "m14": 6,
   "m17": 7,
   "m19": 8,
   "m22": 9,
   "m25": 10,
   "m27": 11
  },
  "nearest": null,
  "roomName": "Kilo 7"
 },
 {
  "name": "keyboard-open",
  "about": "The busy room with the keyboard open and half a message typed.",
  "nowMs": 1794674400000,
  "connection": "connected",
  "report": {
   "kind": "reported"
  },
  "roomState": {
   "reason": "reply",
   "you": "m14",
   "room": {
    "id": "1794387600000-37",
    "beganAtMs": 1794672130000,
    "members": [
     {
      "memberKey": "m3",
      "nickname": "Breezy Falcon",
      "isLive": true
     },
     {
      "memberKey": "m5",
      "nickname": "Calm Heron",
      "isLive": true
     },
     {
      "memberKey": "m8",
      "nickname": "Jaunty Lemur",
      "isLive": true
     },
     {
      "memberKey": "m9",
      "nickname": "Zippy Gecko",
      "isLive": true
     },
     {
      "memberKey": "m11",
      "nickname": "Mellow Capybara",
      "isLive": true
     },
     {
      "memberKey": "m12",
      "nickname": "Quirky Narwhal",
      "isLive": true
     },
     {
      "memberKey": "m14",
      "nickname": "Curious Otter",
      "isLive": true
     },
     {
      "memberKey": "m17",
      "nickname": "Sunny Kestrel",
      "isLive": true
     },
     {
      "memberKey": "m19",
      "nickname": "Gentle Ibex",
      "isLive": true
     },
     {
      "memberKey": "m22",
      "nickname": "Plucky Wombat",
      "isLive": true
     },
     {
      "memberKey": "m25",
      "nickname": "Steady Puffin",
      "isLive": false
     },
     {
      "memberKey": "m27",
      "nickname": "Whimsical Tapir",
      "isLive": true
     }
    ]
   },
   "arrived": [],
   "left": [],
   "roomsEndedInto": 0,
   "reachM": 150
  },
  "seenNicknames": {
   "m3": "Breezy Falcon",
   "m5": "Calm Heron",
   "m8": "Jaunty Lemur",
   "m9": "Zippy Gecko",
   "m11": "Mellow Capybara",
   "m12": "Quirky Narwhal",
   "m14": "Curious Otter",
   "m17": "Sunny Kestrel",
   "m19": "Gentle Ibex",
   "m22": "Plucky Wombat",
   "m25": "Steady Puffin",
   "m27": "Whimsical Tapir"
  },
  "lines": [
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-401",
     "sentAtMs": 1794673264000,
     "roomId": "1794387600000-37",
     "memberKey": "m3",
     "nickname": "Breezy Falcon",
     "text": "anyone else here for the light show thing?",
     "token": "IYwMPNvavJBFDdl1nxNOth"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-402",
     "sentAtMs": 1794673299000,
     "roomId": "1794387600000-37",
     "memberKey": "m11",
     "nickname": "Mellow Capybara",
     "text": "yes!! been here since 4",
     "token": "ogVdIL0UMz2FR4940AQAGs"
    }
   },
   {
    "kind": "delivered",
    "isOwn": true,
    "message": {
     "id": "1794387600000-403",
     "sentAtMs": 1794673322000,
     "roomId": "1794387600000-37",
     "memberKey": "m14",
     "nickname": "Curious Otter",
     "text": "same, came straight from practice",
     "token": "hMnU5mY8RuF2dhHpdJc0pb"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-404",
     "sentAtMs": 1794673395000,
     "roomId": "1794387600000-37",
     "memberKey": "m17",
     "nickname": "Sunny Kestrel",
     "text": "is it actually starting at 5 or is that a rumour",
     "token": "rAkGj6z9BkWPlZKSji3C4J"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-405",
     "sentAtMs": 1794673428000,
     "roomId": "1794387600000-37",
     "memberKey": "m8",
     "nickname": "Jaunty Lemur",
     "text": "5:30 i think",
     "token": "4rmslXxBqQoP6l5wRSsL9m"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-406",
     "sentAtMs": 1794673435000,
     "roomId": "1794387600000-37",
     "memberKey": "m8",
     "nickname": "Jaunty Lemur",
     "text": "they were still testing the projectors on the library wall",
     "token": "oelKI_eDfCHyDbgy_mkvDk"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-407",
     "sentAtMs": 1794673441000,
     "roomId": "1794387600000-37",
     "memberKey": "m8",
     "nickname": "Jaunty Lemur",
     "text": "it looked amazing even half working",
     "token": "2z6UnoDSZIcAFB-_P8yT0p"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-408",
     "sentAtMs": 1794673530000,
     "roomId": "1794387600000-37",
     "memberKey": "m22",
     "nickname": "Plucky Wombat",
     "text": "lineup is here https://citylights.example.org/programme",
     "token": "nyQb6fvvpAYTnQeTgBY-E_"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-409",
     "sentAtMs": 1794673572000,
     "roomId": "1794387600000-37",
     "memberKey": "m3",
     "nickname": "Breezy Falcon",
     "text": "oh they've got the drumline at 6",
     "token": "EFC_92bqIBrr4B8WJ705LQ"
    }
   },
   {
    "kind": "delivered",
    "isOwn": true,
    "message": {
     "id": "1794387600000-410",
     "sentAtMs": 1794673600000,
     "roomId": "1794387600000-37",
     "memberKey": "m14",
     "nickname": "Curious Otter",
     "text": "wait the school drumline?",
     "token": "7R75GcqXacVqNGcLpmN99n"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-411",
     "sentAtMs": 1794673611000,
     "roomId": "1794387600000-37",
     "memberKey": "m3",
     "nickname": "Breezy Falcon",
     "text": "yeah ours",
     "token": "j3Q-QiVB8nInh8jWL1AoTd"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-412",
     "sentAtMs": 1794673713000,
     "roomId": "1794387600000-37",
     "memberKey": "m11",
     "nickname": "Mellow Capybara",
     "text": "ok so for anyone who hasn't been before: the best spot is the steps by the fountain, not the lawn. the lawn fills up first because it's closest to the food trucks, but you can't see the top half of the library wall from there and that's where most of the projection happens. also bring a jacket, it gets cold fast once the sun's down, and the hot chocolate stand always runs out by about seven, so go early.",
     "token": "MLxKG-nShVXfoYeoaWma7z"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-413",
     "sentAtMs": 1794673742000,
     "roomId": "1794387600000-37",
     "memberKey": "m17",
     "nickname": "Sunny Kestrel",
     "text": "legend",
     "token": "q_u7Ff4D6GrkAF-8ZGR-SZ"
    }
   },
   {
    "kind": "delivered",
    "isOwn": true,
    "message": {
     "id": "1794387600000-414",
     "sentAtMs": 1794673760000,
     "roomId": "1794387600000-37",
     "memberKey": "m14",
     "nickname": "Curious Otter",
     "text": "the fountain steps it is",
     "token": "JuCJIRDtXbxdbcD0DM1H3R"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-415",
     "sentAtMs": 1794673865000,
     "roomId": "1794387600000-37",
     "memberKey": "m22",
     "nickname": "Plucky Wombat",
     "text": "are the food trucks open yet",
     "token": "l4pEJ01KoaxxRzmQNqlRxC"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-416",
     "sentAtMs": 1794673900000,
     "roomId": "1794387600000-37",
     "memberKey": "m8",
     "nickname": "Jaunty Lemur",
     "text": "the dumpling one is",
     "token": "x83rmK1-AJSDHlOlNLCgIY"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-417",
     "sentAtMs": 1794673923000,
     "roomId": "1794387600000-37",
     "memberKey": "m17",
     "nickname": "Sunny Kestrel",
     "text": "queue is already huge",
     "token": "OYLavLUR-Qt0_GJegkk80H"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-418",
     "sentAtMs": 1794674058000,
     "roomId": "1794387600000-37",
     "memberKey": "m3",
     "nickname": "Breezy Falcon",
     "text": "someone save me a spot on the steps pls",
     "token": "ZbGO6kCAIWP5zZcLFTD50k"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-419",
     "sentAtMs": 1794674081000,
     "roomId": "1794387600000-37",
     "memberKey": "m11",
     "nickname": "Mellow Capybara",
     "text": "got you, left side",
     "token": "esxUTq4kbV9D3wSbhzSKSm"
    }
   },
   {
    "kind": "delivered",
    "isOwn": true,
    "message": {
     "id": "1794387600000-420",
     "sentAtMs": 1794674109000,
     "roomId": "1794387600000-37",
     "memberKey": "m14",
     "nickname": "Curious Otter",
     "text": "where's the hot chocolate stand",
     "token": "47GfriH4_GkJm2x9YyzTQK"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-421",
     "sentAtMs": 1794674137000,
     "roomId": "1794387600000-37",
     "memberKey": "m22",
     "nickname": "Plucky Wombat",
     "text": "behind the bike racks",
     "token": "8UidjJeBwktcKiLLQnNzE_"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-422",
     "sentAtMs": 1794674212000,
     "roomId": "1794387600000-37",
     "memberKey": "m17",
     "nickname": "Sunny Kestrel",
     "text": "omw",
     "token": "mixuloIeWsMiSSbvrecvFK"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-423",
     "sentAtMs": 1794674306000,
     "roomId": "1794387600000-37",
     "memberKey": "m8",
     "nickname": "Jaunty Lemur",
     "text": "projectors are on!!",
     "token": "CG21537CGk0wkjO8UEptnn"
    }
   },
   {
    "kind": "delivered",
    "isOwn": false,
    "message": {
     "id": "1794387600000-424",
     "sentAtMs": 1794674351000,
     "roomId": "1794387600000-37",
     "memberKey": "m3",
     "nickname": "Breezy Falcon",
     "text": "it's starting early??",
     "token": "xmBsyg1huV8DqRYZmAXur8"
    }
   },
   {
    "kind": "delivered",
    "isOwn": true,
    "message": {
     "id": "1794387600000-425",
     "sentAtMs": 1794674398000,
     "roomId": "1794387600000-37",
     "memberKey": "m14",
     "nickname": "Curious Otter",
     "text": "coming over now, save me a step too",
     "token": "Vg6Y6IqlCdmS7vAoZl4T1T"
    }
   }
  ],
  "anotherName": {
   "mayPress": true,
   "asking": false,
   "noMoreHere": false,
   "lastOutcome": null,
   "changesLeft": 3
  },
  "draft": "did anyone see where the drum",
  "isKeyboardOpen": true,
  "namesBeyondTodaysLists": [],
  "notHeldToday": [
   {
    "name": "ownLineTime",
    "fact": "A time on the reader's own unsent line (sending, sent, refused, not delivered).",
    "wouldTake": "The message log keeping the time each own line was made; it keeps none today (apps/mobile/src/lib/messageLog.ts)."
   },
   {
    "name": "newBelow",
    "fact": "How many messages arrived below while the reader was reading older ones.",
    "wouldTake": "The list following the reader's scroll position and counting; today every new message scrolls the list to its end."
   },
   {
    "name": "reachedHowMany",
    "fact": "How many members a message actually reached.",
    "wouldTake": "A protocol change: the server does not say how many connected members it delivered to."
   },
   {
    "name": "lengthLeft",
    "fact": "How many characters are left before the 500-character limit.",
    "wouldTake": "The app holding the server's MAX_MESSAGE_LENGTH; today it learns of the limit only from a refusal."
   },
   {
    "name": "cueNumber",
    "fact": "A cue number given by the server with each name.",
    "wouldTake": "A protocol change: the server giving each member a number with their name, never twice in a room while a free one is left, and keeping the numbers given in each room as it keeps the names."
   },
   {
    "name": "roomAge",
    "fact": "How long the room has existed, in words (model.room.ageText).",
    "wouldTake": "A sentence of the app's own and the phone's clock; the app shows only the time the room began."
   },
   {
    "name": "changesLeft",
    "fact": "How many name changes are left in this room.",
    "wouldTake": "A protocol change: only the server counts them (NICKNAME_CHANGES_PER_ROOM, 3). The mockups give it as model.another.changesLeft."
   },
   {
    "name": "roomName",
    "fact": "A name for the room (model.room.name): a call sign, a word of the radio alphabet and a number from 1 to 99 other than 69 and 88.",
    "wouldTake": "A room has no name today: the server would give one with the room. The scheme is the owner's (2026-11-14); the ten words and the numbers left out are the lead's default."
   }
  ],
  "ui": {
   "step": null,
   "open": null,
   "readingOlder": null,
   "nameJustChanged": false,
   "mergeAfterKey": null
  },
  "merge": null,
  "droppedBefore": 0,
  "previous": null,
  "cues": {
   "m3": 0,
   "m5": 1,
   "m8": 2,
   "m9": 3,
   "m11": 4,
   "m12": 5,
   "m14": 6,
   "m17": 7,
   "m19": 8,
   "m22": 9,
   "m25": 10,
   "m27": 11
  },
  "nearest": null,
  "roomName": "Kilo 7"
 }
];
