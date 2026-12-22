// The four designs' phone pages, drawn from one set of people and messages.
// `phone(designId, pageId)` returns a phone's HTML; phones.css gives each design its look.

const ICONS = {
  send: "0001000 0011100 0111110 1101011 0001000 0001000 0001000",
  play: "1000 1100 1110 1111 1110 1100 1000",
  mic: "0011100 0011100 0011100 1011101 1011101 1100011 0111110 0001000 0011100",
  bin: "0011100 1111111 0000000 0111110 0101010 0101010 0101010 0111110",
  x: "1100011 1110111 0111110 0011100 0111110 1110111 1100011",
  poll: "0000011 0000011 0011011 0011011 1111011 1111011 1111011",
  people: "011000110 011000110 000000000 111101111 111101111 111101111",
  add: "00100 00100 11111 00100 00100",
};
const icon = (name) => {
  const rows = ICONS[name].split(" ");
  const squares = rows.flatMap((row, y) =>
    [...row].map((on, x) => (on === "1" ? `<path d="M${x * 4} ${y * 4}h4.1v4.1h-4.1z"/>` : "")),
  );
  return `<svg class="ic" viewBox="0 0 ${rows[0].length * 4} ${rows.length * 4}" aria-hidden="true">${squares.join("")}</svg>`;
};

// name, the figure's nine squares (1 ink, 2 coloured), brick colour
const WHO = {
  you: ["Curious Otter", "101122000", 5],
  falcon: ["Breezy Falcon", "112200000", 2],
  wombat: ["Plucky Wombat", "001112220", 0],
  kestrel: ["Sunny Kestrel", "100110222", 1],
  lemur: ["Jaunty Lemur", "110120020", 4],
  capybara: ["Mellow Capybara", "010112020", 3],
  badger: ["Jolly Badger", "111020020", 0],
  swan: ["Cordial Swan", "011122002", 2],
  narwhal: ["Lively Narwhal", "100112200", 1],
  elk: ["Merry Elk", "111200200", 4],
  hedgehog: ["Helpful Hedgehog", "001011022", 3],
  stingray: ["Relaxed Stingray", "110200000", 0],
};
const AWAY = "stingray";
const figure = (id) => {
  const [, mask] = WHO[id];
  return `<svg class="fg" viewBox="0 0 20 20" aria-hidden="true">${[...mask]
    .map((v, i) => (v === "0" ? "" : `<path class="${v === "2" ? "t" : "k"}" d="M${(i % 3) * 7} ${Math.floor(i / 3) * 7}h6v6h-6z"/>`))
    .join("")}</svg>`;
};
/** The same figure let down to the ground, for the street: its empty rows go to the top. */
const standing = (id) => {
  const mask = WHO[id][1];
  const rows = [mask.slice(0, 3), mask.slice(3, 6), mask.slice(6)].filter((row) => row !== "000");
  return `<svg class="fg" viewBox="0 0 20 ${rows.length * 7 - 1}" aria-hidden="true">${rows
    .flatMap((row, y) => [...row].map((v, x) => (v === "0" ? "" : `<path class="${v === "2" ? "t" : "k"}" d="M${x * 7} ${y * 7}h6v6h-6z"/>`)))
    .join("")}</svg>`;
};
const person = (id, extra = "") =>
  `<span class="pn c${WHO[id][2]} ${extra} ${id === AWAY ? "aw" : ""} ${id === "you" ? "yu" : ""}">${standing(id)}</span>`;
const tile = (id, extra = "", draw = figure) => `<span class="tl c${WHO[id][2]} ${extra}">${draw(id)}</span>`;
const key = (label, kind = "k1") => `<span class="key ${kind}">${label}</span>`;

const WAVE = [2, 3, 5, 3, 1, 2, 4, 6, 5, 3, 2, 4, 5, 2, 1, 3, 6, 4, 3, 2, 1, 2, 4, 3];
const wave = (count = WAVE.length) =>
  `<svg class="wv" viewBox="0 0 ${count * 5} 30" aria-hidden="true">${WAVE.slice(0, count)
    .map((h, i) => Array.from({ length: h }, (_, j) => `<path class="${i < count * 0.4 ? "on" : ""}" d="M${i * 5} ${15 - h * 2.5 + j * 5}h4v4h-4z"/>`).join(""))
    .join("")}</svg>`;

// --- messages ---
const EVENING = [
  ["falcon", "projections start at 8 right?"],
  ["wombat", "yeah on the library wall"],
  ["wombat", "get there early tho"],
  ["you", "are the food trucks open yet"],
  ["lemur", "the dumpling one is"],
  ["kestrel", "queue is already huge"],
  ["falcon", "someone save me a spot on the steps pls"],
  ["capybara", "got you, left side"],
  ["you", "omw, bringing hot chocolate"],
  ["lemur", "projectors are on!!"],
];
const LONG = [
  ["lemur", "first time going, where's good to stand?"],
  ["capybara", "ok so for anyone who hasn't been before: the best spot is the steps by the fountain, not the lawn. the lawn fills up first because it's closest to the food trucks, but you can't see the top half of the library wall from there and that's where most of the projection happens."],
  ["capybara", "also bring a jacket, it gets cold fast once the sun's down"],
  ["kestrel", "legend"],
  ["you", "fountain steps it is. I've got a blanket and two spare hand warmers if anyone needs one"],
  ["falcon", "wait which steps, the fountain ones or the library ones"],
  ["capybara", "fountain. the library ones are roped off"],
  ["wombat", "😂 every single year"],
];
const BUSY = [
  { event: "Jolly Badger arrived." },
  ["falcon", { voice: "0:12" }],
  ["wombat", { poll: "Where do we sit?" }],
  { gap: "7:55 PM", dots: 4 },
  ["kestrel", "so, steps?"],
  { merge: "A room of 4 joined yours." },
  ["you", "steps. I'm by the lamp post", { bad: "Not sent: you are sending too fast. Wait a little and send it again." }],
  ["you", "third row", { wait: "Sending…" }],
];
const body = (what) => {
  if (typeof what === "string") return `<p>${what}</p>`;
  if (what.voice) return `<div class="vo"><span class="pl">${icon("play")}</span>${wave()}<span>${what.voice}</span></div>`;
  return `<div class="pq"><small>asked the room</small><p>${what.poll}</p><span class="tap">Tap to vote</span></div>`;
};
const state = (s) =>
  !s ? "" : s.bad ? `<div class="stt bad"><span>${s.bad}</span>${key("Try again", "k2")}</div>` : `<div class="stt"><i></i>${s.wait}</div>`;
function conversation(list) {
  const out = [];
  for (const row of list) {
    if (!Array.isArray(row)) {
      out.push(
        row.event
          ? `<div class="ev">${row.event}</div>`
          : row.merge
            ? `<div class="mg"><span class="jo"><i></i><i></i><i></i><i></i><i></i><i></i></span>${row.merge}</div>`
            : `<div class="gp"><span class="do">${"<i></i>".repeat(row.dots)}</span>${row.gap}</div>`,
      );
      continue;
    }
    const last = out[out.length - 1];
    const brick = `<div class="br">${body(row[1])}</div>${state(row[2])}`;
    if (last?.who === row[0]) last.bricks.push(brick);
    else out.push({ who: row[0], bricks: [brick] });
  }
  return out
    .map((g) =>
      typeof g === "string"
        ? g
        : `<div class="g c${WHO[g.who][2]} ${g.who === "you" ? "me" : ""}">${tile(g.who)}<div class="bs">${g.bricks[0].replace('<div class="br">', `<div class="br"><b class="nm">${WHO[g.who][0]}</b>`)}${g.bricks.slice(1).join("")}</div></div>`,
    )
    .join("");
}

// --- the parts around the conversation ---
const FULL = { people: Object.keys(WHO), here: 11, away: 1, age: "38 minutes", polls: 1, last: "lemur" };
const PAIR = { people: ["you", "swan", "elk"], here: 3, away: 0, age: "2 hours", polls: 0, last: "swan" };
/** The room's own logo: a brick for each person, three high, the reader's in ink, an away one hollow. */
const wall = (people) =>
  `<svg class="wl" viewBox="0 0 ${Math.ceil(people.length / 3) * 14 - 2} 40" style="width:${Math.ceil(people.length / 3) * 14 - 2}px" aria-hidden="true">${people
    .map((id, i) => {
      const x = Math.floor(i / 3) * 14;
      const y = (i % 3) * 14;
      return id === AWAY ? `<path class="aw" d="M${x + 1} ${y + 1}h10v10h-10z"/>` : `<path class="c${WHO[id][2]}" d="M${x} ${y}h12v12h-12z"/>`;
    })
    .join("")}</svg>`;
const pollsKey = (n) => key(`Polls${n ? `<em>${n}</em>` : ""}`, "k2 pk");
const facts = (h) => `<span class="ct"><b>${h.here} here</b><small>${h.age} old${h.away ? `, ${h.away} away` : ""}</small></span>`;
const HEAD = {
  brickwork: (h) => `<header class="hd">${wall(h.people)}${facts(h)}${pollsKey(h.polls)}</header>`,
  street: (h) =>
    `<header class="hd"><div class="ht">${facts(h)}${pollsKey(h.polls)}</div><div class="pv back">${h.people.slice(7).map((id) => person(id)).join("")}</div><div class="pv">${h.people.slice(0, 7).map((id) => person(id, id === h.last ? "up" : "")).join("")}</div></header>`,
  tile: (h) => `<header class="hd">${facts(h)}</header>`,
  billboard: (h) => `<header class="hd">${facts(h)}${pollsKey(h.polls)}</header>`,
};
function composer(design, { text = "", mode = "idle", polls = 1, here = 11 } = {}) {
  const dock =
    design === "tile" && !text && mode !== "off"
      ? `<div class="dk"><span>${icon("people")}${here} here</span><span>${icon("poll")}Polls${polls ? ` ${polls}` : ""}</span><span>${tile("you")}You</span></div>`
      : "";
  if (mode === "rec")
    return `<footer class="cp rec"><span class="bin">${icon("bin")}</span><span class="fl"><i class="dot"></i>${wave(20)}<span>0:09</span></span><span class="sd">${icon("send")}</span></footer>${dock}`;
  if (mode === "off")
    return `<footer class="cp off"><span class="fl">${text || "You can write when you're in a room."}</span></footer>`;
  return `<footer class="cp">${tile("you", "own")}<span class="fl">${text ? `${text}<u></u>` : "Message"}</span><span class="sd ${text ? "go" : ""}">${text ? (design === "brickwork" ? "Send" : icon("send")) : icon("mic")}</span></footer>${dock}`;
}
const KEYS = ["qwertyuiop", "asdfghjkl", "zxcvbnm"];
const keyboard = () =>
  `<div class="kb">${KEYS.map((r, i) => `<div>${i === 2 ? '<span class="w"></span>' : ""}${[...r].map((c) => `<span>${c}</span>`).join("")}${i === 2 ? '<span class="w"></span>' : ""}</div>`).join("")}<div><span class="w">123</span><span class="sp">space</span><span class="w"></span></div></div>`;
const chat = (design, { list = EVENING, head = FULL, comp, under = "", strip = "", board = "", over = "" } = {}) =>
  `<div class="scr">${HEAD[design](head)}${strip}<main class="tx">${conversation(list)}</main>${under}${composer(design, { polls: head.polls, here: head.here, ...comp })}${board}</div>${over}`;
const sheet = (kind, title, sub, inner) =>
  `<div class="ov"><div class="sh ${kind}"><div class="sht"><div><h4>${title}</h4>${sub ? `<small>${sub}</small>` : ""}</div><span class="x">${icon("x")}</span></div><div class="shb">${inner}</div></div></div>`;

// --- polls, members, name ---
const answer = (text, n, most, isMine) =>
  `<div class="an ${isMine ? "mine" : ""}" style="--n:${n};--p:${(n / most) * 100}%"><span class="at">${text}${isMine ? "<small>your vote</small>" : ""}</span><span class="an-n">${n}</span><span class="bk">${"<i></i>".repeat(n)}</span></div>`;
const POLLS = `<section class="po c0"><h5>Where do we sit?</h5><small>Asked by Plucky Wombat, closes in 4 min</small><div class="as">${answer("Fountain steps", 6, 6, true)}${answer("The lawn", 2, 6)}${answer("Library wall", 1, 6)}</div></section>
  <section class="po old c1"><h5>Closed: Hot chocolate first?</h5><div class="as">${answer("Yes", 7, 7)}${answer("After", 3, 7)}</div></section>${key("Ask the room")}`;
const field = (label, value) => `<label class="fi"><small>${label}</small><span>${value}</span></label>`;
const ASK = `${field("Question", "Stay for the second show?")}${field("Answer 1", "Yes")}${field("Answer 2", "I have class at 9")}<div class="two">${key(`${icon("add")}Add an answer`, "k2")}</div>${key("Ask the room")}`;
const members = (design) => `<div class="ms">${Object.keys(WHO)
  .map((id) => `<div class="mb c${WHO[id][2]} ${id === AWAY ? "aw" : ""} ${id === "you" ? "yu" : ""}">${tile(id, "", design === "street" ? standing : figure)}<span class="mn">${WHO[id][0]}${id === "you" ? " (you)" : id === AWAY ? " (away)" : ""}</span></div>`)
  .join("")}</div>`;
const NAME = `<div class="na"><div class="who">${tile("you", "big")}<p>You are <b>Curious Otter</b> here.</p></div><p class="sm">The app gives everyone a name for each room. It changes when your room does.</p>${key("Another name")}<div class="lf"><i></i><i></i><i class="us"></i><small>2 changes left in this room</small></div><div class="sw2"><p class="sm">Listed swear words are hidden in what you read. Only what you see changes.</p>${key("Show them", "k2")}</div></div>`;

// --- pages with no room, one drawing for each design ---
const SAY = {
  head: "Blip puts you in a chat with the people around you.",
  uses: "It uses your location to find who is near.",
  sees: "People in your room see a made-up name for you and roughly how big the room is.",
  promise: "Nobody is shown where you are.",
  none: "You are not in a room.",
  forms: "A room forms when someone else with the app is near you.",
};
const LOGO = `<svg class="lg" viewBox="0 0 20 20" aria-hidden="true"><path class="k" d="M0 0h6v6H0zM7 0h6v6H7zM14 0h6v6h-6zM0 7h6v6H0z"/><path class="g0" d="M7 7h6v6H7z"/><path class="g1" d="M14 14h6v6h-6z"/></svg>`;
const crowd = (ids) => ids.map((id) => person(id)).join("");
const LANDING = {
  brickwork: `<div class="scr ld">${LOGO}<h3>${SAY.head}</h3><p>${SAY.uses} ${SAY.sees}</p><p class="pr">${SAY.promise}</p>${key("Continue")}</div>`,
  street: `<div class="scr ld"><h3>${SAY.head}</h3><p>${SAY.uses}</p><p>${SAY.sees}</p><div class="pv">${crowd(["wombat", "falcon", "lemur", "badger"])}<span class="walk">${crowd(["kestrel"])}</span></div><div class="gr"><p class="pr">${SAY.promise}</p>${key("Continue")}</div></div>`,
  tile: `<div class="scr ld">${LOGO}<h3>${SAY.head}</h3><ul><li>${tile("wombat")}<span>${SAY.uses}</span></li><li>${tile("falcon")}<span>${SAY.sees}</span></li><li>${tile("kestrel")}<span><b>${SAY.promise}</b></span></li></ul>${key("Continue")}</div>`,
  billboard: `<div class="scr ld"><h3>${SAY.head}</h3><p class="c0">${SAY.uses}</p><p class="c2">${SAY.sees}</p><p class="c1 pr">${SAY.promise}</p><p class="c3 go">Continue</p></div>`,
};
const slots = `<svg class="lg" viewBox="0 0 20 20" aria-hidden="true"><path class="k" d="M7 7h6v6H7z"/>${[[0, 0], [7, 0], [14, 0], [0, 7], [14, 14]].map(([x, y]) => `<path class="em" d="M${x + 0.2} ${y + 0.2}h5.6v5.6h-5.6z"/>`).join("")}</svg>`;
const NOBODY = {
  brickwork: `<div class="scr no">${slots}<h3>${SAY.none}</h3><p>${SAY.forms}</p><i class="sp"></i>${composer("brickwork", { mode: "off" })}</div>`,
  street: `<div class="scr no"><h3>${SAY.none}</h3><p>${SAY.forms}</p><div class="pv">${crowd(["you"])}</div><div class="gr">${composer("street", { mode: "off" })}</div></div>`,
  tile: `<div class="scr no"><i class="sp"></i>${tile("you", "big")}<h3>${SAY.none}</h3><p>${SAY.forms}</p><i class="sp"></i>${composer("tile", { mode: "off" })}</div>`,
  billboard: `<div class="scr no"><h3>${SAY.none}</h3><p>${SAY.forms}</p>${composer("billboard", { mode: "off" })}</div>`,
};

const MOVED_HEAD = PAIR;
const moved = (design) =>
  chat(design, {
    list: [["swan", "is this the bus queue"], ["elk", "yep, 20 min wait"], ["swan", "brutal"]],
    head: MOVED_HEAD,
    strip: `<div class="str">No connection to the server. The app keeps trying.</div>`,
    under: `<div class="cd"><p>You're in a different room now. Messages from the room before aren't shown here.</p><p><b>Your name here is Nimble Heron.</b></p><span class="x">${icon("x")}</span></div>`,
    comp: { mode: "off", text: "Message" },
  });

// --- the list of pages ---
const PAGES = [
  ["landing", "Landing", (d) => LANDING[d]],
  ["nobody", "Nobody near", (d) => NOBODY[d]],
  ["chat", "Main chat", (d) => chat(d)],
  ["long", "Long messages", (d) => chat(d, { list: LONG, head: { ...FULL, last: "wombat" } })],
  ["busy", "Every feature", (d) => chat(d, { list: BUSY, head: { ...FULL, age: "53 minutes", last: "kestrel" }, under: `<div class="nw">${key("3 new messages")}</div>` })],
  ["typing", "Typing", (d) => chat(d, { comp: { text: "save me one, 2 mins" }, board: keyboard() })],
  ["voice", "Voice note", (d) => chat(d, { list: [...EVENING.slice(5, 9), ["lemur", { voice: "0:12" }]], comp: { mode: "rec" } })],
  ["polls", "Polls", (d) => chat(d, { over: sheet("tall", "Polls", "", POLLS) })],
  ["ask", "Asking a poll", (d) => chat(d, { over: sheet("tall", "Ask the room", "", ASK) })],
  ["members", "Members", (d) => chat(d, { over: sheet("tall", "12 people in this room", "It reaches about 100 m from you, since 7:04 PM.", members(d)) })],
  ["name", "Your name", (d) => chat(d, { over: sheet("short", "Your name", "", NAME) })],
  ["moved", "Moved rooms, offline", moved],
];
const phone = (design, page) => {
  const [, label, draw] = PAGES.find(([id]) => id === page);
  return `<div class="ph ${design} p-${page}" role="img" aria-label="${label}, in the ${design} design"><div class="sb"><span>7:42</span><i class="cam"></i><i class="bat"></i></div>${draw(design)}<i class="hi"></i></div>`;
};
