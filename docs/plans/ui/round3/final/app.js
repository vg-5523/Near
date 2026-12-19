// The phone that works, and the page around it. Nothing here talks to anything: the other people are a script.
const $ = (sel, root = document) => root.querySelector(sel);
const live = $("#live");
let s;
let timers = [];
let replies = 0;
const after = (ms, run) => timers.push(setTimeout(run, ms));
const every = (ms, run) => { const t = setInterval(run, ms); timers.push(t); return t; };

const toEnd = () => { const tx = $(".tx", live); if (tx) tx.scrollTop = tx.scrollHeight; };
function show() {
  const draft = $("input.fl", live)?.value ?? "";
  $(".hold", live).innerHTML = screen(s);
  const field = $("input.fl", live);
  if (field) field.value = draft;
  lay(live);
  toEnd();
}
function redraw() {
  const room = $(".in-tx", live);
  if (!room) return;
  room.innerHTML = conversation(s);
  lay(live);
  toEnd();
}
/** The Polls key drops in when there is something for the reader, and goes when there is not. */
function topbar() {
  const at = $(".hd", live);
  if (!at) return;
  const had = $(".hd > .key", live)?.textContent;
  at.outerHTML = head(s);
  const key = $(".hd > .key", live);
  if (key && key.textContent !== had) key.classList.add("in");
}
function say(m) {
  s.list.push({ ...m, in: true });
  redraw();
  topbar();
  delete s.list[s.list.length - 1].in;
}
function go(page) {
  s.page = page;
  show();
}
const pollOf = (id) => s.polls.find((p) => p.id === id);

/** Puts new counts on the open polls page without redrawing it, so bands grow and people hop in. */
function count(id, changed, isMine) {
  const poll = pollOf(id);
  const at = live.querySelector(`[data-poll="${id}"]`);
  if (!at) return s.page === "chat" ? redraw() : undefined;
  if (poll.closed) return;
  const most = Math.max(...poll.a.map((a) => a[1]));
  $(".by span:last-child", at).textContent = `${poll.by === "you" ? "You" : who(s, poll.by)[0]} asked. ${closes(poll)}`;
  at.querySelectorAll(".bd").forEach((bd, i) => {
    const n = poll.a[i][1];
    bd.style.setProperty("--g", n + 0.6);
    bd.classList.toggle("top", n > 0 && n === most);
    bd.setAttribute("aria-pressed", poll.mine === i);
    $(".n", bd).textContent = n;
    $(".cw", bd).innerHTML = standing(s, n, poll.mine === i);
    if (i === changed) (isMine ? $(".us", bd) : bd.querySelector(".vt:last-child"))?.classList.add("hop");
  });
}
function vote(id, i) {
  const poll = pollOf(id);
  if (poll.mine === i) return;
  if (poll.mine != null) poll.a[poll.mine][1] -= 1;
  poll.a[i][1] += 1;
  poll.mine = i;
  count(id, i, true);
  if (!poll.joined) { poll.joined = true; crowd(id, [0, 1, 0, 2]); shut(id, 8500); }
}
const crowd = (id, order) =>
  order.forEach((i, k) => after(1300 + k * 1100, () => {
    const poll = pollOf(id);
    const at = i % poll.a.length;
    poll.a[at][1] += 1;
    count(id, at, false);
  }));

/** Voting ends after `ms` here, so that the results can be seen without waiting five minutes. */
const shut = (id, ms) => after(ms, () => {
  Object.assign(pollOf(id), { closed: true, fresh: true });
  if (s.page === "polls") return show();
  redraw();
  topbar();
});

let playing = 0;
function play(id) {
  const m = s.list.find((x) => x.id === id);
  clearInterval(playing);
  for (const x of s.list) if (x !== m) x.on = false;
  m.on = !m.on;
  redraw();
  if (!m.on) return;
  playing = every(60, () => {
    m.at = (m.at ?? 0) + 0.06 / m.v;
    if (m.at >= 1) { clearInterval(playing); m.at = 0; m.on = false; return redraw(); }
    const at = live.querySelector(`[data-voice="${id}"]`);
    if (!at) return;
    const bars = at.querySelectorAll(".wv path");
    bars.forEach((bar, i) => bar.classList.toggle("on", i < m.at * bars.length));
    at.lastElementChild.textContent = clock(m.at * m.v);
  });
}

let taping = [];
function tape(isOn) {
  taping.forEach(clearInterval);
  s.mode = isOn ? "rec" : "";
  s.sec = 0;
  show();
  if (!isOn) return;
  let step = 0;
  taping = [
    every(1000, () => { if (s.sec < 30) $(".rc", live).textContent = clock(++s.sec); }),
    every(130, () => { $(".rec .wv", live).outerHTML = wave(1, 34, ++step); }),
  ];
}

function send() {
  const field = $("input.fl", live);
  const t = field.value.trim();
  if (!t) return;
  field.value = "";
  say({ w: "you", t });
  field.focus({ preventScroll: true });
  const back = [["kestrel", "ok that's actually perfect"], ["falcon", "on my way"], ["capybara", "see you by the fountain"], ["wombat", "😂"]][replies++ % 4];
  after(1500, () => say(line(...back)));
}

const COMING = ["kestrel", "wombat", "falcon", "lemur", "capybara", "badger", "swan", "narwhal", "elk", "hedgehog"];
function start() {
  go("nobody");
  const slots = $(".slots", live);
  COMING.forEach((id, k) => after(1500 + (k ? 500 + k * 130 : 0), () => {
    if (!k) { $("h3", live).textContent = "Someone is near."; $(".no > p", live).textContent = "Your room is forming."; }
    slots.children[[8, 2, 6, 12, 11, 13, 3, 1, 16, 18][k]].outerHTML = tile(s, id, "in");
  }));
  after(4000, () => {
    s.list = EVENING.slice(0, 5);
    go("chat");
    const more = [line("kestrel", "queue is already huge"), { w: "lemur", v: 12, id: "v1" }, { w: "wombat", q: "p1" }, line("capybara", "steps are filling up, vote quick")];
    more.forEach((m, k) => after(1800 + k * 2300, () => { if (m.q) s.polls.unshift(POLLS()[0]); say(m); }));
  });
}
function reset() {
  timers.forEach((t) => { clearTimeout(t); clearInterval(t); });
  timers = [];
  s = { ...BASE(), page: "landing", live: true, list: [] };
  live.innerHTML = frame(s);
}

const DO = {
  start,
  send,
  go: (page) => { if (page === "ask") s.ask ??= { q: "", a: ["", ""] }; go(page); },
  back: () => {
    if (s.page === "polls") for (const p of s.polls) p.fresh = false;
    go(s.page === "ask" ? "polls" : "chat");
  },
  vote: (id, i) => vote(id, Number(i)),
  play,
  mic: () => tape(true),
  discard: () => tape(false),
  sendvoice: () => { const v = Math.max(1, s.sec); tape(false); say({ w: "you", v, id: `v${Date.now()}` }); },
  rename: () => { if (!s.left) return; s.me = NAMES[2 - s.left]; s.left -= 1; show(); $(".me1", live).classList.add("in"); },
  swears: () => { s.swears = !s.swears; show(); },
  addans: () => { s.ask.a.push(""); show(); [...live.querySelectorAll("[data-ask]")].pop().focus(); },
  askroom: () => {
    const a = s.ask.a.map((t) => t.trim());
    if (!s.ask.q.trim() || a.some((t) => !t) || new Set(a).size < a.length) return;
    const id = `u${Date.now()}`;
    s.polls.unshift({ id, by: "you", q: s.ask.q.trim(), left: 5, mine: null, joined: true, a: a.map((t) => [t, 0]) });
    s.ask = null;
    go("chat");
    say({ w: "you", q: id });
    crowd(id, [0, 1, 0, 0, 1]);
    shut(id, 10000);
  },
};
live.addEventListener("click", (e) => {
  const at = e.target.closest("[data-do]");
  if (!at) return;
  const [todo, ...rest] = at.dataset.do.split(":");
  DO[todo]?.(...rest);
  if (e.detail === 0 && !live.contains(document.activeElement)) $(".scr button", live)?.focus({ preventScroll: true });
});
live.addEventListener("keydown", (e) => { if (e.key === "Enter" && e.target.matches("input.fl")) send(); });
live.addEventListener("input", (e) => {
  const i = e.target.dataset.ask;
  if (i == null) return;
  if (i < 0) s.ask.q = e.target.value;
  else s.ask.a[i] = e.target.value;
  const a = s.ask.a.map((t) => t.trim());
  $(".key.full", live).classList.toggle("dull", !s.ask.q.trim() || a.some((t) => !t) || new Set(a).size < a.length);
});
$("#again").addEventListener("click", reset);

// --- the stills, the swatches and the switches ---
$("#stills").innerHTML = STILLS.map(
  ([id, label, note, state, cls]) =>
    `<figure id="p-${id}"><div class="ph ${cls ?? ""}" inert>${frame({ ...BASE(), ...state() })}</div><figcaption><b>${label}</b>${note}</figcaption></figure>`,
).join("");
const settle = () => {
  lay(document);
  for (const tx of document.querySelectorAll("#stills .tx")) tx.scrollTop = tx.scrollHeight;
};
for (const set of document.querySelectorAll("[data-set]"))
  set.addEventListener("click", (e) => {
    const b = e.target.closest("button");
    if (!b) return;
    for (const other of set.children) other.setAttribute("aria-pressed", other === b);
    document.documentElement.classList.toggle(set.dataset.set, b.dataset.on === "1");
    settle();
    toEnd();
  });
for (const at of document.querySelectorAll("[data-who]")) at.innerHTML = at.dataset.who.split(" ").map((id) => tile({}, id)).join("");
reset();
settle();
document.fonts.ready.then(settle);
