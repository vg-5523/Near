// The document around the phones: the page picker, the phone switches, each design's section and the tables.
{
  const $ = (id) => document.getElementById(id);
  const NOTES = {
    landing: "The first thing anyone sees. It has to say what Near is and promise that nobody sees where you are, before the phone asks for location.",
    nobody: "Nobody with the app is close enough. It should look like waiting, not like something broke.",
    chat: "Twelve people on a campus lawn. This is the page people spend nearly all their time on.",
    long: "How plain reading holds up: one very long message, short replies, and two messages in a row from one person.",
    busy: "An arrival, a voice note, a poll, a seven minute silence, two rooms joining, a message that failed, one still sending, and new messages below.",
    typing: "With the keyboard up there is much less room, so whatever takes space at the top has to earn it.",
    voice: "Recording a voice note, with one just received above it.",
    polls: "One open poll you have voted in and one that closed.",
    ask: "Writing a poll of your own.",
    members: "Everyone in the room, with the one person who is away.",
    name: "Your name in this room, the key for another one, and the swear word filter.",
    moved: "You walked into a different room and then lost the connection. Both messages have to be read, and neither should cover the chat.",
  };
  const DESIGNS = [
    {
      id: "brickwork", name: "Brickwork", line: "Everyone's words are bricks, and the room builds a wall.",
      about: [
        "Each person has a colour, and everything they say is a solid brick in it. You are ink, like most of the logo. Bricks sit 3 apart and their widths step by 24, so the edges line up like the logo's do.",
        "The mark at the top left is the room's own version of the logo: one brick for each person, hollow when they are away. When someone arrives, their brick slides in. Tap it and it opens into the members wall.",
      ],
      rules: [["Colour", "means who. Only people have one. Ink means you and anything you can press."], ["Keys", "float 2 above a thin slab. Pressing one lays it down."], ["Movement", "a sent message drops 12 into place in 140 ms, once, and not at all with reduced motion on."], ["Polls", "one brick for each vote, yours in ink."]],
      good: "The most recognisable. You can tell who is talking from across a table.", bad: "The loudest in a big room. It needs its colours kept to people only.",
      colours: ["#E4E4E4", "#151515", "#1E7D65", "#B33460", "#2B62B0", "#EDB033", "#C8481C"],
    },
    {
      id: "street", name: "Street", line: "You look up and see who is standing around you.",
      about: [
        "The top of the page is a pavement with everyone in the room standing on it as their block figure. Whoever spoke last hops up. The chat below is one plain column, so long reading stays easy.",
        "The sky is the phone's light or dark setting: yellow by day, deep blue at night. On the landing page a stranger walks up to a group, which is the whole idea of the app in one picture.",
      ],
      rules: [["Colour", "is in the scene and the figures. The chat itself is black on white."], ["You", "your lines have a pale field behind them and your figure has a marker under it."], ["The hop", "whoever spoke last stands 16 higher until someone else speaks."], ["Polls", "votes are people queuing beside an answer."]],
      good: "The warmest. It shows a crowd the way you would see one.", bad: "The scene and its bar take about a quarter of the screen, and fold away when you type. A room of 200 needs a crowd drawing of its own.",
      colours: ["#F2B632", "#151515", "#FFFFFF", "#1E7D65", "#B33460", "#2B62B0", "#1C2B4A"],
    },
    {
      id: "tile", name: "Tile", line: "The chat app you already know, cut from square stock.",
      about: [
        "White messages on pale grey, yours in the logo's green on the right, and colour only on each person's tile and name. Nothing has to be learned.",
        "Everything you press is at the bottom, where a thumb reaches: the people, the polls and you, in one bar under the message box. The top of the page is one quiet line.",
      ],
      rules: [["Colour", "green is yours. Other colours are small and belong to people."], ["Corners", "round, with one square corner pointing at whoever is speaking."], ["Bar", "hides while you type, so the keyboard never stacks on it."], ["Polls", "plain bars with the count at the end."]],
      good: "The easiest for a new person, and the calmest with 200 people.", bad: "The closest to apps people already have. Take the figures away and it could be anyone's.",
      colours: ["#F1F1F1", "#FFFFFF", "#151515", "#1E7D65", "#B33460", "#2B62B0", "#EDB033"],
    },
    {
      id: "billboard", name: "Billboard", line: "The newest thing said is the biggest thing on the screen.",
      about: [
        "Messages are bands that run edge to edge in the speaker's colour. The latest is set huge, the one before it smaller, and the rest at reading size. You can read it with the phone on the table.",
        "It treats the chat as something happening now. That suits people who are in the same place, and suits reading back much less.",
      ],
      rules: [["Size", "means new. 34 for the latest, 21 for the one before, 15 for the rest."], ["Bands", "touch. There are no gaps, bubbles or lines between them."], ["Long messages", "stay at reading size, whatever their age, so one person cannot fill the screen."], ["Polls", "each answer is as tall as its votes."]],
      good: "The boldest. Best on a table, at a party or a game.", bad: "Shows the fewest messages, and older lines change size each time someone speaks.",
      colours: ["#151515", "#1E7D65", "#B33460", "#2B62B0", "#EDB033", "#C8481C", "#FFFFFF"],
    },
  ];
  const FEATURES = [
    ["Whose message it is", "The whole brick is their colour, with name and figure", "Figure, name, and their figure hops", "Tile and coloured name", "The whole band is their colour"],
    ["Your own messages", "Ink, on the right", "Pale field, same column", "Green, on the right", "Ink band"],
    ["Who is here", "The room's own logo, top left", "The crowd on the pavement", "First key in the bottom bar", "A count in the top band"],
    ["Your name", "Your tile beside the message box", "Your tile, and your marker in the crowd", "Last key in the bottom bar", "Your tile beside the message box"],
    ["Voice notes", "Wave made of small bricks", "Wave in the column", "Wave in a white message", "Wave across the whole band"],
    ["Polls", "One brick for each vote", "A queue beside each answer", "Plain bars", "Answers as tall as their votes"],
    ["A failed message", "Reason and Try again under the brick", "The same, under the line", "The same, under the bubble", "The same, inside the band"],
    ["A long silence", "A dot for each doubling of the gap, and the time", "The same", "The same, centred", "The same, in a thin ink band"],
    ["Two rooms joining", "Two sets of bricks meeting, and a sentence", "The same", "The same, centred", "A thin ink band"],
    ["Moving to a new room", "A card above the message box, closed with a press", "The same", "The same", "An ink band you can close"],
    ["No connection", "A strip under the top bar, and Send switches off", "The same", "The same", "The same"],
    ["Dark", "Same bricks on near black, and your ink turns white", "Night sky over a dark chat", "Dark grey tiles", "Already dark. Only the edges change"],
    ["Room of 200", "Wall stops at 8 bricks wide and the count carries on", "Needs a crowd drawing", "No change", "No change"],
  ];

  let page = "chat";
  const strip = (cells) => cells.join("");
  const cell = (design, id, caption) => `<figure>${phone(design, id)}<figcaption>${caption}</figcaption></figure>`;
  /** A brick's width steps by 24, so neighbours' edges line up. */
  const snap = () => {
    for (const brick of document.querySelectorAll(".brickwork .tx .br")) {
      brick.style.width = "";
      const wide = brick.offsetWidth;
      if (wide) brick.style.width = `${Math.min(288, Math.ceil(wide / 24) * 24)}px`;
    }
  };
  const compare = () => {
    $("compare").innerHTML = strip(DESIGNS.map((d) => cell(d.id, page, `<a href="#${d.id}">${d.name}</a>`)));
    $("pagenote").textContent = NOTES[page];
    for (const b of $("pages").children) b.setAttribute("aria-pressed", String(b.dataset.p === page));
    snap();
  };
  $("pages").innerHTML = PAGES.map(([id, label]) => `<button data-p="${id}">${label}</button>`).join("");
  $("pages").addEventListener("click", (e) => {
    const b = e.target.closest("button");
    if (b) { page = b.dataset.p; compare(); }
  });
  const flag = (on, off, name) => {
    const set = (is) => {
      document.documentElement.classList.toggle(name, is);
      $(on).setAttribute("aria-pressed", String(is));
      $(off).setAttribute("aria-pressed", String(!is));
      snap();
    };
    $(on).addEventListener("click", () => set(true));
    $(off).addEventListener("click", () => set(false));
  };
  flag("and", "ios", "android");
  flag("dk", "lt", "night");

  $("designs").innerHTML = DESIGNS.map(
    (d) => `<section class="band de de-${d.id}" id="${d.id}">
      <h2>${d.name}</h2><p class="big">${d.line}</p>
      <div class="cols two"><div>${d.about.map((t) => `<p>${t}</p>`).join("")}<div class="pal">${d.colours.map((c) => `<i style="background:${c}" title="${c}"></i>`).join("")}</div></div>
      <dl>${d.rules.map(([t, v]) => `<div><dt>${t}</dt><dd>${v}</dd></div>`).join("")}</dl></div>
      <div class="scroll strip">${strip(PAGES.map(([id, label]) => cell(d.id, id, label)))}</div>
      <div class="cols two gb"><p><b>For it.</b> ${d.good}</p><p><b>Against it.</b> ${d.bad}</p></div>
    </section>`,
  ).join("");
  $("ft").innerHTML = `<thead><tr><th>Feature</th>${DESIGNS.map((d) => `<th>${d.name}</th>`).join("")}</tr></thead><tbody>${FEATURES.map((r) => `<tr>${r.map((c, i) => `<td data-l="${["Feature", ...DESIGNS.map((d) => d.name)][i]}">${i ? c : `<b>${c}</b>`}</td>`).join("")}</tr>`).join("")}</tbody>`;
  $("figs").innerHTML = ["you", "falcon", "wombat", "kestrel", "lemur", "capybara", "badger", "swan"].map((id) => tile(id)).join("");
  $("ics").innerHTML = ["send", "mic", "play", "bin", "poll", "people", "x"].map(icon).join("");
  $("sw").innerHTML = [["#1E7D65", "5.0"], ["#B33460", "5.9"], ["#2B62B0", "6.0"], ["#EDB033", "9.4"], ["#C8481C", "4.8"], ["#151515", "18.3"]].map(([c, r]) => `<span><i style="background:${c}"></i>${r}</span>`).join("");
  compare();
  document.fonts.ready.then(snap);
}
