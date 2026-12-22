// The final design's phone: one set of drawing functions, used by the phone that works and by
// every still page. `screen(s)` turns a state into the phone's HTML; phone.css gives it its look.

const ICONS = {
  arrow: "0001000 0001100 1111110 1111111 1111110 0001100 0001000",
  down: "0011100 0011100 0011100 1111111 0111110 0011100 0001000",
  play: "1000 1100 1110 1111 1110 1100 1000",
  stop: "11011 11011 11011 11011 11011 11011 11011",
  mic: "0011100 0011100 0011100 1011101 1011101 1100011 0111110 0001000 0011100",
  x: "1100011 1110111 0111110 0011100 0111110 1110111 1100011",
  poll: "0000011 0000011 0011011 0011011 1111011 1111011 1111011",
  add: "00100 00100 11111 00100 00100",
};
const icon = (name) => {
  const rows = ICONS[name].split(" ");
  const d = rows.map((r, y) => [...r].map((on, x) => (on === "1" ? `M${x * 4} ${y * 4}h4.1v4.1h-4.1z` : "")).join("")).join("");
  return `<svg class="ic" viewBox="0 0 ${rows[0].length * 4} ${rows.length * 4}" aria-hidden="true"><path d="${d}"/></svg>`;
};
const esc = (text) => text.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);

// --- people: name, the nine squares (1 main, 2 accent), colour pair. The reader is always "y". ---
const WHO = {
  you: ["Curious Otter", "101122000", "y"],
  falcon: ["Breezy Falcon", "112200000", 2],
  wombat: ["Plucky Wombat", "001112220", 0],
  kestrel: ["Sunny Kestrel", "100110222", 1],
  lemur: ["Jaunty Lemur", "110120020", 3],
  capybara: ["Mellow Capybara", "010112020", 0],
  badger: ["Jolly Badger", "111020020", 1],
  swan: ["Cordial Swan", "011122002", 2],
  narwhal: ["Lively Narwhal", "100112200", 3],
  elk: ["Merry Elk", "111200200", 3],
  hedgehog: ["Helpful Hedgehog", "001011022", 1],
  stingray: ["Relaxed Stingray", "110200000", 2],
};
const NAMES = [["Nimble Heron", "011110200"], ["Gentle Panda", "101111020"], ["Witty Magpie", "110011002"]];
const HERE = Object.keys(WHO);
const CROWD = (() => {
  const a = "Breezy Plucky Sunny Jaunty Mellow Jolly Cordial Lively Merry Helpful Relaxed Quiet Brave Lucky".split(" ");
  const b = "Falcon Wombat Kestrel Lemur Capybara Badger Swan Narwhal Elk Hedgehog Stingray Gecko Puffin Yak".split(" ");
  const masks = HERE.slice(1).map((id) => WHO[id][1]);
  const all = ["you"];
  for (let i = 0; i < 195; i++) {
    const id = `m${i}`;
    const mask = masks[(i * 5) % 11];
    WHO[id] = [`${a[i % 14]} ${b[(i + Math.floor(i / 14)) % 14]}`, i % 2 ? [...mask].reverse().join("") : mask, (i * 3 + Math.floor(i / 7)) % 4];
    all.push(id);
  }
  return all;
})();
const who = (s, id) => (id === "you" && s.me ? [...s.me, "y"] : WHO[id]);
const away = (s, id) => (s.away ?? ["stingray"]).includes(id);

/** A figure, set in the middle of its tile whatever squares it has. */
const figure = (mask) => {
  const on = [...mask].map((v, i) => [v, i % 3, Math.floor(i / 3)]).filter(([v]) => v !== "0");
  const mid = (k) => (20 - (Math.max(...on.map((c) => c[k])) + Math.min(...on.map((c) => c[k]))) * 7 - 6) / 2;
  const d = (v) => on.filter((c) => c[0] === v).map(([, x, y]) => `M${x * 7 + mid(1)} ${y * 7 + mid(2)}h6v6h-6z`).join("");
  const shade = on.filter((c) => c[0] === "1").map(([, x, y]) => `M${x * 7 + mid(1)} ${y * 7 + 4 + mid(2)}h6v2h-6z`).join("");
  return `<svg class="fg" viewBox="0 0 20 20" aria-hidden="true"><path class="k" d="${d("1")}"/><path class="s" d="${shade}"/><path class="a" d="${d("2")}"/></svg>`;
};
const tile = (s, id, extra = "") => `<span class="tl c${who(s, id)[2]} ${extra}">${figure(who(s, id)[1])}</span>`;
const press = (todo, label, cls = "key", more = "") => `<button type="button" class="${cls}" data-do="${todo}" ${more}>${label}</button>`;

/** Somebody who voted. Nobody is told who, so every one of them is drawn the same. */
const VOTER = `<svg class="vt" viewBox="0 0 20 20" aria-hidden="true"><path class="a" d="M7 0h6v6H7z"/><path class="k" d="M0 7h6v6H0zM7 7h6v6H7zM14 7h6v6h-6zM0 14h6v6H0zM14 14h6v6h-6z"/></svg>`;
const standing = (s, count, mine, most = 11) =>
  `${mine ? `<span class="us">${tile(s, "you")}</span>` : ""}${VOTER.repeat(Math.max(0, Math.min(most, count) - (mine ? 1 : 0)))}`;

// --- voice ---
const LOUD = [1, 2, 3, 5, 3, 2, 4, 6, 8, 6, 4, 5, 7, 4, 2, 1, 3, 5, 8, 7, 5, 3, 4, 6, 4, 2, 3, 2, 1, 1];
const wave = (played = 1, count = 26, from = 0) =>
  `<svg class="wv" viewBox="0 0 ${count * 6 - 1} 47" aria-hidden="true">${Array.from({ length: count }, (_, i) => {
    const h = LOUD[(i + from) % LOUD.length];
    return `<path class="${i < played * count ? "on" : ""}" d="${Array.from({ length: h }, (_, j) => `M${i * 6} ${24 - h * 3 + j * 6}h5v5h-5z`).join("")}"/>`;
  }).join("")}</svg>`;
const clock = (sec) => `0:${String(Math.round(sec)).padStart(2, "0")}`;

// --- one thing in the conversation ---
const total = (poll) => poll.a.reduce((n, [, v]) => n + v, 0);
const closes = (poll) => (poll.closed ? `Voting closed. ${outcome(poll)}` : `${total(poll)} ${total(poll) === 1 ? "vote" : "votes"}, ${poll.left} min left`);
const outcome = (poll) => {
  const most = Math.max(...poll.a.map((a) => a[1]));
  const won = poll.a.filter((a) => a[1] === most);
  return !most ? "Nobody voted." : won.length > 1 ? "It's a tie." : `${esc(won[0][0])} won, ${most} of ${total(poll)}.`;
};
/** What the Polls key is for: polls the reader has not voted in, then results they have not seen. */
const toVote = (s) => s.polls.filter((p) => !p.closed && p.mine == null && p.by !== "you").length;
const toSee = (s) => s.polls.some((p) => p.fresh);
function brick(s, m) {
  if (m.v) {
    const at = m.at ?? 0;
    return `<div class="br vo" data-voice="${m.id ?? ""}">${press(`play:${m.id ?? ""}`, icon(m.on ? "stop" : "play"), "pl", `aria-label="Play the voice note"`)}${wave(at)}<b>${clock(m.on || at ? m.v * at : m.v)}</b></div>`;
  }
  if (m.q) {
    const poll = s.polls.find((p) => p.id === m.q);
    const voted = poll.mine != null;
    return `<div class="br pq"><h5>${esc(poll.q)}</h5><div class="cw">${standing(s, total(poll), voted, 10)}</div><div class="pf"><span>${poll.closed ? `Voting closed<b>${outcome(poll)}</b>` : voted ? `You voted<b>${esc(poll.a[poll.mine][0])}</b>` : closes(poll)}</span>${press("go:polls", poll.closed ? "Results" : voted || poll.by === "you" ? "See votes" : "Vote", poll.fresh || (!poll.closed && !voted && poll.by !== "you") ? "key" : "key plain")}</div></div>`;
  }
  const why = m.bad
    ? `<div class="why">${m.bad}${press("retry", "Try again", "key small")}</div>`
    : m.wait ? `<div class="why wait"><i></i>${m.wait}</div>` : "";
  return `<div class="br ${m.bad ? "lost" : ""} ${m.wait ? "late" : ""}"><p>${esc(m.t)}</p></div>${why}`;
}
function conversation(s) {
  const out = [];
  for (const m of s.list) {
    if (m.ev) out.push(`<div class="ev ${m.in ? "in" : ""}">${tile(s, m.by, "tiny")}${m.ev}</div>`);
    else if (m.gap) out.push(`<div class="gap"><span>${"<i></i>".repeat(m.dots)}</span>${m.gap}</div>`);
    else if (m.merge) out.push(`<div class="mg"><span><i></i><i></i><i></i><i></i></span>${m.merge}</div>`);
    else {
      const last = out[out.length - 1];
      const b = brick(s, m).replace('class="br', `class="${m.in ? "in " : ""}br`);
      const wide = Boolean(m.v || m.q);
      if (last?.id === m.w && !last.wide && !wide) last.bricks.push(b);
      else out.push({ id: m.w, wide, isNew: m.in, bricks: [b] });
    }
  }
  return out
    .map((g) =>
      typeof g === "string"
        ? g
        : `<div class="g c${who(s, g.id)[2]} ${g.id === "you" ? "me" : ""} ${g.wide ? "wide" : ""}">${tile(s, g.id, g.isNew ? "in" : "")}<div class="cl">${g.id === "you" ? g.bricks.join("") : g.bricks.join("").replace(/(<div class="(?:in )?br[^>]*>)/, `$1<b class="nm">${who(s, g.id)[0]}</b>`)}</div></div>`,
    )
    .join("");
}

// --- the bars above and below ---
/** The room's own logo: a brick for each person, the reader's in yellow, an away one hollow. */
function wall(s) {
  const n = s.people.length;
  const [rows, size, gap] = n <= 24 ? [3, 12, 2] : n <= 60 ? [5, 6, 2] : [10, 3, 1];
  const pitch = size + gap;
  const w = Math.ceil(n / rows) * pitch - gap;
  return `<svg class="wl" style="width:${w}px;height:${rows * pitch - gap}px" viewBox="0 0 ${w} ${rows * pitch - gap}" aria-hidden="true">${s.people
    .map((id, i) => {
      const x = Math.floor(i / rows) * pitch;
      const y = (i % rows) * pitch;
      return away(s, id)
        ? `<path class="aw" d="M${x + 0.8} ${y + 0.8}h${size - 1.6}v${size - 1.6}h-${size - 1.6}z"/>`
        : `<path class="c${who(s, id)[2]}" d="M${x} ${y}h${size}v${size}h-${size}z"/>`;
    })
    .join("")}</svg>`;
}
const head = (s) => {
  const due = toVote(s);
  const gone = s.gone ?? s.people.filter((id) => away(s, id)).length;
  return `<header class="hd">${press("go:members", `${wall(s)}<span class="ct"><b>${s.people.length - gone} here</b><small>${s.age} old${gone ? `, ${gone} away` : ""}</small></span>`, "room", `aria-label="Who is in this room"`)}${due ? press("go:polls", `Polls<em>${due}</em>`) : toSee(s) ? press("go:polls", "Results") : ""}</header>`;
};
const box = (s, inner) => `<div class="box">${press("go:name", tile(s, "you"), "mine", `aria-label="Your name here"`)}${inner}</div>`;
function composer(s) {
  if (s.mode === "rec")
    return `<footer class="cp rec"><div class="rt"><b class="rc">${clock(s.sec ?? 9)}</b><span>of 0:30, recording</span></div>${wave(1, 34, 3)}<div class="rk">${press("discard", "Delete", "key ink")}${press("sendvoice", `Send${icon("arrow")}`, "key ink lit")}</div></footer>`;
  if (s.mode === "off")
    return `<footer class="cp off">${box(s, `<span class="fl">${s.say ?? "You can write when you're in a room."}</span>`)}</footer>`;
  const hint = `Message as ${who(s, "you")[0]}`;
  const field = s.live
    ? `<input class="fl" type="text" maxlength="500" autocomplete="off" enterkeyhint="send" aria-label="${hint}" placeholder="${hint}">`
    : `<span class="fl ${s.draft ? "has" : ""}">${s.draft ? `${s.draft}<u></u>` : hint}</span>`;
  return `<footer class="cp">${box(s, field)}${press("send", `Send`, "key send")}${press("go:polls", icon("poll"), "key dim", `aria-label="Polls"`)}${press("mic", icon("mic"), "key dim mic", `aria-label="Record a voice note"`)}</footer>`;
}
const KEYS = ["qwertyuiop", "asdfghjkl", "zxcvbnm"];
const keyboard = () =>
  `<div class="kb" aria-hidden="true">${KEYS.map((r, i) => `<div>${i === 2 ? '<span class="w"></span>' : ""}${[...r].map((c) => `<span>${c}</span>`).join("")}${i === 2 ? '<span class="w"></span>' : ""}</div>`).join("")}<div><span class="w">123</span><span class="sp">space</span><span class="w"></span></div></div>`;

// --- the pages ---
const bar = (title) => `<div class="tt"><h4>${title}</h4>${press("back", icon("x"), "x", `aria-label="Close"`)}</div>`;
const ORDER = [0, 2, 1, 3];
const band = (s, p, i) => {
  const [text, n] = p.a[i];
  const mine = p.mine === i;
  return `<button type="button" class="bd c${ORDER[i % 4]} ${n === Math.max(...p.a.map((a) => a[1])) && n ? "top" : ""}" style="--g:${n + 0.6}" data-do="vote:${p.id}:${i}" aria-pressed="${mine}" ${p.closed ? "disabled" : ""}><span class="at">${esc(text)}</span><b class="n">${n}</b><span class="cw">${standing(s, n, mine)}</span></button>`;
};
const PAGE = {
  landing: () => `<div class="scr ink ld"><svg class="lg" viewBox="0 0 20 20" aria-hidden="true"><path d="M0 0h6v6H0zM7 0h6v6H7zM14 0h6v6h-6zM0 7h6v6H0z"/><path class="c0" d="M7 7h6v6H7z"/><path class="c1" d="M14 14h6v6h-6z"/></svg>
    <h3>Blip puts you in a chat with the people around you.</h3>
    <div class="say"><p class="c0">It uses your location to find who is near.</p><p class="c2">People in your room see a made-up name for you and roughly how big the room is.</p><p class="c1">Nobody is shown where you are.</p></div>
    ${press("start", `<b>Continue</b><span>${icon("arrow")}</span>`, "go")}<p class="nx">Next, your phone asks for your location.</p></div>`,
  nobody: (s) => {
    const at = { 7: "you", ...(s.came ?? {}) };
    return `<div class="scr ink no"><h3>${s.came ? "Someone is near." : "You are not in a room."}</h3><p>${s.came ? "Your room is forming." : "A room forms when someone else with the app is near you."}</p><div class="slots">${Array.from({ length: 20 }, (_, i) => (at[i] ? tile(s, at[i], i === 7 ? "" : "in") : "<i></i>")).join("")}</div>${composer({ ...s, mode: "off" })}</div>`;
  },
  chat: (s) =>
    `<div class="scr">${head(s)}${s.strip ? `<div class="str">${s.strip}</div>` : ""}<main class="tx"><div class="in-tx">${conversation(s)}</div></main>${s.below ? press("down", `${s.below}${icon("down")}`, "key pill") : ""}${s.card ? `<div class="cd">${tile(s, "you")}<div><p>You're in a different room now. Messages from the room before aren't shown here.</p><b>Your name here is ${who(s, "you")[0]}.</b></div>${press("card", icon("x"), "x", `aria-label="Close"`)}</div>` : ""}${composer(s)}${s.board ? keyboard() : ""}</div>`,
  polls: (s) => {
    const open = s.polls.filter((p) => !p.closed || p.fresh);
    const shut = s.polls.filter((p) => p.closed && !p.fresh);
    return `<div class="scr ink pg">${bar("Polls")}<div class="roll">${open.length ? "" : `<p class="nt">No poll is open right now.</p>`}${open
      .map((p) => `<section class="po" data-poll="${p.id}"><h5>${esc(p.q)}</h5><div class="by">${tile(s, p.by, "tiny")}<span>${p.by === "you" ? "You" : who(s, p.by)[0]} asked. ${closes(p)}</span></div><div class="bds">${p.a.map((_, i) => band(s, p, i)).join("")}</div></section>`)
      .join("")}${shut
      .map((p) => `<section class="shut"><h5>Closed: ${esc(p.q)}</h5>${p.a.map(([t, n]) => `<p class="${n === Math.max(...p.a.map((a) => a[1])) ? "won" : ""}"><span>${esc(t)}</span><b>${n}</b></p>`).join("")}</section>`)
      .join("")}</div>${press("go:ask", "Ask the room something", "key full")}</div>`;
  },
  ask: (s) => {
    const a = s.ask ?? { q: "", a: ["", ""] };
    const line = (v, i, hint) =>
      s.live ? `<input type="text" data-ask="${i}" maxlength="${i < 0 ? 120 : 40}" autocomplete="off" aria-label="${hint}" placeholder="${hint}" value="${esc(v)}">` : `<span>${esc(v)}</span>`;
    const isReady = a.q.trim() && a.a.every((t) => t.trim()) && new Set(a.a.map((t) => t.trim())).size === a.a.length;
    return `<div class="scr ink pg">${bar("Ask the room")}<div class="roll"><label class="qu">${line(a.q, -1, "Your question")}</label><div class="aa">${a.a.map((t, i) => `<label class="c${ORDER[i % 4]}">${line(t, i, `Answer ${i + 1}`)}</label>`).join("")}</div>${a.a.length < 4 ? press("addans", `${icon("add")}Add an answer`, "more") : ""}<p class="nt">It stays open for 5 minutes. The room sees how many voted for each answer, never who.</p></div>${press("askroom", "Ask the room", `key full ${isReady ? "" : "dull"}`)}</div>`;
  },
  members: (s) => {
    const many = s.people.length > 30;
    return `<div class="scr ink pg">${bar(`${s.people.length} people in this room`)}<div class="roll"><p class="nt">It reaches about ${s.reach ?? 100} m from you.</p><div class="ms ${many ? "many" : ""}">${(many ? s.people.slice(0, 40) : s.people)
      .map((id) => {
        const gone = away(s, id);
        const name = who(s, id)[0];
        return `<div class="mb c${who(s, id)[2]} ${gone ? "aw" : ""}">${tile(s, id)}<span>${name}${id === "you" ? " (you)" : gone ? " (away)" : ""}</span></div>`;
      })
      .join("")}</div></div></div>`;
  },
  name: (s) =>
    `<div class="scr ink pg">${bar("Your name")}<div class="roll nam"><div class="me1 cy">${tile(s, "you", "huge")}<p>You are<b>${who(s, "you")[0]}</b></p></div><p class="nt">The app gives everyone a name for each room. It changes when your room does.</p>${press("rename", "Another name", `key full ${s.left ? "" : "dull"}`)}<div class="lf">${[0, 1, 2].map((i) => `<i class="${i < s.left ? "on" : ""}"></i>`).join("")}<span>${s.left} ${s.left === 1 ? "change" : "changes"} left in this room</span></div>${press("swears", `<span>Hide listed swear words<small>Only what you see changes.</small></span><i class="sw ${s.swears ? "on" : ""}"></i>`, "row", `aria-pressed="${Boolean(s.swears)}"`)}</div></div>`,
};
const screen = (s) => PAGE[s.page](s);
const frame = (s) => `<div class="sb" aria-hidden="true"><span>7:42</span><i class="cam"></i><i class="bat"></i></div><div class="hold">${screen(s)}</div><i class="hi"></i>`;

/** Message bricks come in widths of 24, the way real ones come in sizes. */
const lay = (root) => {
  for (const b of root.querySelectorAll(".g:not(.wide) .br")) {
    b.style.width = "";
    const w = b.offsetWidth;
    if (w) b.style.width = `${Math.min(b.parentElement.offsetWidth, Math.ceil((w + 1) / 24) * 24)}px`;
  }
};

// --- what the room says ---
const line = (w, t, more) => ({ w, t, ...more });
const EVENING = [
  line("falcon", "projections start at 8 right?"),
  line("wombat", "yeah on the library wall"),
  line("wombat", "get there early tho"),
  line("you", "are the food trucks open yet"),
  line("lemur", "the dumpling one is"),
  line("kestrel", "queue is already huge"),
  line("falcon", "someone save me a spot on the steps pls"),
  line("capybara", "got you, left side"),
  line("you", "omw, bringing hot chocolate"),
];
const LONG = [
  line("lemur", "first time going, where's good to stand?"),
  line("capybara", "ok so for anyone who hasn't been before: the best spot is the steps by the fountain, not the lawn. the lawn fills up first because it's closest to the food trucks, but you can't see the top half of the library wall from there"),
  line("capybara", "also bring a jacket, it gets cold fast once the sun's down"),
  line("kestrel", "legend"),
  line("you", "fountain steps it is. I've got a blanket and two spare hand warmers if anyone needs one"),
  line("falcon", "wait which steps, the fountain ones or the library ones"),
  line("wombat", "😂 every single year"),
];
const POLLS = () => [
  { id: "p1", by: "wombat", q: "Where do we sit?", left: 4, mine: null, a: [["Fountain steps", 5], ["The lawn", 2], ["Library wall", 1]] },
  { id: "p0", by: "elk", q: "Hot chocolate first?", closed: true, mine: 0, a: [["Yes", 7], ["After", 3]] },
];
const VOTED = () => {
  const [open, shut] = POLLS();
  return [{ ...open, mine: 0, a: [["Fountain steps", 6], ["The lawn", 2], ["Library wall", 1]] }, shut];
};
const RESULT = () => {
  const [open, shut] = POLLS();
  return [{ ...open, mine: 0, closed: true, fresh: true, a: [["Fountain steps", 8], ["The lawn", 3], ["Library wall", 2]] }, shut];
};
const BASE = () => ({ page: "chat", people: HERE, age: "38 minutes", polls: POLLS().slice(1), list: EVENING, left: 2, swears: true });
