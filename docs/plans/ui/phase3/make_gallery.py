"""Builds the owner's review queue for the redesign of the proximity chat app.

The owner reviews the look on this site, so that the lead's thread stays short (the owner,
2026-11-14: "a way to minimize clutter in this thread"). The queue is read from the top down, each
item is one thing to look at or one pick to make, and an item leaves the queue once it is answered
or acknowledged, so nothing is reviewed twice.

Reads ``queue.json`` beside this script:
  {"notice"?: "one line shown at the top",
   "items": [{"id", "rev", "group", "title", "ask"?, "note"?, "list"?, "options"?, "recommended"?,
              "link"?, "links"?, "pictures": [[path, caption], ...]}],
   "coming": ["what is being drawn and not ready to review", ...]}
An item's pictures are paths under ``pictures/``. Raise ``rev`` when an item comes back changed: it
shows again for an owner who had marked it seen, with its answer cleared. ``link`` is
[address, words]; ``links`` is a list of those. An address is written as from
``pictures/index.html``.

An item with an ``ask`` can be answered on the page (the owner, 2026-11-14: questions are answered
on the site only). ``options`` is a list of [choice, what it leads to]; ``recommended`` is the text
of the choice the lead recommends, or absent. Every such item also takes a free note. Answers are
kept in the browser on this computer, and "Copy my answers" puts them all on the clipboard as text
for the owner to paste into the lead's thread: the page cannot send anything by itself.

Writes, under ``pictures/``:
  index.html       the queue
  all.html         every picture, by folder (links to the pages under _gallery/)
  _gallery/*.html  one page per picture folder, every picture at its real size; folders whose name
                   starts with "old" or "_" are left out

Run from anywhere:  py -3 -I C:/Users/leofo/plans/proximity-chat/ui/phase3/make_gallery.py
Made by the lead on 2026-11-14, from the script of the same name in the owner's NoDriver redesign
(C:/Users/leofo/plans/ui-redesign/phase3/make_gallery.py), without its app-icon mixer.
"""
import html
import json
import re
from datetime import datetime
from pathlib import Path
from urllib.parse import quote

HERE = Path(__file__).resolve().parent
ROOT = HERE / "pictures"
OUT = ROOT / "_gallery"
QUEUE = HERE / "queue.json"

CSS = """
:root{--bg:#f4f4f2;--panel:#ffffff;--ink:#1b1b1a;--muted:#6a6a66;--line:#d9d9d4;--accent:#1f6f6b;--warn:#8a5a00;--warnbg:#fff3d6;--askbg:#e3f1ef}
@media (prefers-color-scheme: dark){:root{--bg:#121212;--panel:#1b1b1b;--ink:#ecece8;--muted:#9a9a94;--line:#303030;--accent:#6fd0c8;--warn:#f0c46a;--warnbg:#3a2e12;--askbg:#16302d}}
*{box-sizing:border-box}
html{scroll-behavior:smooth}
body{margin:0;background:var(--bg);color:var(--ink);font:15px/1.5 "Segoe UI",system-ui,sans-serif}
nav{position:fixed;top:0;left:0;bottom:0;width:260px;overflow-y:auto;padding:20px 16px;border-right:1px solid var(--line);background:var(--panel)}
nav h1{font-size:15px;margin:0 0 4px}
nav p{margin:0 0 12px;color:var(--muted);font-size:12px}
nav a{display:block;padding:4px 8px;border-radius:4px;color:var(--ink);text-decoration:none;font-size:13px}
nav a:hover{background:var(--bg)}
nav .sub{color:var(--muted);font-size:12px;margin:14px 8px 4px}
main{margin-left:260px;padding:24px 32px 120px}
section{margin:0 0 56px;scroll-margin-top:16px}
.group{color:var(--muted);font-size:12px;letter-spacing:.04em;text-transform:uppercase;margin:0 0 2px}
h2{font-size:22px;margin:0 0 6px;text-wrap:balance}
.head{display:flex;align-items:flex-start;gap:16px;justify-content:space-between;max-width:1440px}
.note{color:var(--muted);margin:0 0 10px;max-width:75ch}
.flag{display:inline-block;margin:0 0 10px;padding:4px 10px;border-radius:4px;background:var(--warnbg);color:var(--warn);max-width:90ch}
.ask{display:inline-block;margin:0 0 12px;padding:6px 10px;border-radius:4px;background:var(--askbg);font-weight:600;max-width:90ch}
a{color:var(--accent)}
button{font:inherit;color:var(--ink);background:var(--panel);border:1px solid var(--line);border-radius:4px;padding:5px 12px;cursor:pointer;white-space:nowrap}
button:hover{border-color:var(--accent)}
figure{margin:0 0 32px}
figcaption{margin:0 0 6px}
figcaption b{font-weight:600}
figcaption a{display:block;font:12px/1.4 Consolas,"Cascadia Mono",monospace;color:var(--muted);text-decoration:none;word-break:break-all}
figcaption a:hover{color:var(--accent);text-decoration:underline}
.shot{overflow-x:auto;border:1px solid var(--line);background:var(--panel);width:max-content;max-width:100%}
.shot img{display:block;max-width:none}
.missing{color:var(--warn)}
ul.plain{margin:0 0 12px;padding-left:20px;max-width:90ch}
ul.plain li{margin:0 0 6px}
ul.folders{list-style:none;padding:0;margin:0;columns:2;column-gap:32px;max-width:1100px}
ul.folders li{break-inside:avoid;padding:2px 0}
ul.folders span{color:var(--muted);font-variant-numeric:tabular-nums;font-size:13px}
.hidden{display:none}
body.showing section.hidden{display:block;opacity:.55}
.empty{color:var(--muted);margin:24px 0}
.answer{margin:8px 0 0;padding:12px 14px;border:1px solid var(--line);border-radius:6px;background:var(--panel);max-width:90ch}
.answer h3{font-size:13px;margin:0 0 8px;color:var(--muted);font-weight:600;letter-spacing:.02em}
.answer label.choice{display:flex;gap:10px;align-items:flex-start;padding:6px 4px;border-radius:4px;cursor:pointer}
.answer label.choice:hover{background:var(--bg)}
.answer label.choice input{margin-top:4px}
.answer label.choice b{font-weight:600}
.answer label.choice span.leads{display:block;color:var(--muted);font-size:13px}
.answer .rec{display:inline-block;margin-left:6px;padding:0 6px;border-radius:3px;background:var(--askbg);font-size:12px;font-weight:600}
.answer textarea{display:block;width:100%;min-height:54px;margin:8px 0 0;padding:6px 8px;font:inherit;color:var(--ink);background:var(--bg);border:1px solid var(--line);border-radius:4px;resize:vertical}
.answer.done{border-color:var(--accent)}
#bar{position:fixed;right:16px;bottom:16px;display:flex;gap:10px;align-items:center;padding:8px 12px;border:1px solid var(--line);border-radius:6px;background:var(--panel);box-shadow:0 2px 10px rgba(0,0,0,.15)}
#bar span{color:var(--muted);font-size:13px}
#out{display:block;width:100%;max-width:90ch;min-height:160px;padding:8px;font:13px/1.45 Consolas,"Cascadia Mono",monospace;color:var(--ink);background:var(--panel);border:1px solid var(--line);border-radius:4px}
@media (max-width:900px){nav{position:static;width:auto;border-right:0;border-bottom:1px solid var(--line)}main{margin-left:0;padding:16px}ul.folders{columns:1}}
"""

QUEUE_JS = """
(function(){
  var store = null;
  try { store = window.localStorage; store.getItem('x'); } catch (e) { store = null; }
  var session = {};
  function seen(key){ return store ? store.getItem(key) === '1' : session[key] === true; }
  function mark(key, on){
    if (store) { if (on) store.setItem(key, '1'); else store.removeItem(key); }
    session[key] = on;
  }
  var items = Array.prototype.slice.call(document.querySelectorAll('section.item'));
  function refresh(){
    var left = 0, hidden = 0;
    items.forEach(function(s){
      var gone = seen(s.dataset.key);
      s.classList.toggle('hidden', gone);
      var link = document.querySelector('nav a[href="#' + s.id + '"]');
      if (link) link.classList.toggle('hidden', gone);
      s.querySelector('button.seen').textContent = gone ? 'Bring back' : 'Seen';
      if (gone) hidden++; else left++;
    });
    document.getElementById('left').textContent = left + (left === 1 ? ' item' : ' items') + ' to review';
    var more = document.getElementById('showhidden');
    more.style.display = hidden ? '' : 'none';
    more.textContent = (document.body.classList.contains('showing') ? 'Hide' : 'Show') + ' the ' + hidden + ' you marked seen';
    document.getElementById('none').style.display = left ? 'none' : '';
  }
  items.forEach(function(s){
    s.querySelector('button.seen').addEventListener('click', function(){
      mark(s.dataset.key, !seen(s.dataset.key));
      refresh();
    });
  });
  document.getElementById('showhidden').addEventListener('click', function(e){
    e.preventDefault();
    document.body.classList.toggle('showing');
    refresh();
  });
  refresh();

  // Answers: one per item with a question, kept in this browser, copied out as text.
  var kept = {};
  function readAnswer(key){
    if (!store) return kept[key] || {};
    try { return JSON.parse(store.getItem('pc-answer:' + key) || 'null') || {}; } catch (e) { return {}; }
  }
  function writeAnswer(key, value){
    var empty = !value.choice && !value.note;
    kept[key] = empty ? {} : value;
    if (!store) return;
    if (empty) store.removeItem('pc-answer:' + key); else store.setItem('pc-answer:' + key, JSON.stringify(value));
  }
  var blocks = Array.prototype.slice.call(document.querySelectorAll('div.answer'));
  function current(block){
    var picked = block.querySelector('input[type=radio]:checked');
    return { choice: picked ? picked.value : '', note: block.querySelector('textarea').value.trim() };
  }
  function compile(){
    var lines = [];
    blocks.forEach(function(block){
      var a = current(block);
      if (!a.choice && !a.note) return;
      lines.push('- ' + block.dataset.title + ': ' + (a.choice || '(see note)') + (a.note ? ' | note: ' + a.note : ''));
    });
    return lines;
  }
  function show(){
    var lines = compile();
    blocks.forEach(function(block){
      var a = current(block);
      block.classList.toggle('done', !!(a.choice || a.note));
    });
    document.getElementById('count').textContent = lines.length + (lines.length === 1 ? ' answer' : ' answers') + ' ready';
    document.getElementById('out').value = lines.length ? 'My answers from the review queue:' + String.fromCharCode(10) + lines.join(String.fromCharCode(10)) : '';
    document.getElementById('copy').textContent = 'Copy my answers';
  }
  blocks.forEach(function(block){
    var saved = readAnswer(block.dataset.key);
    Array.prototype.forEach.call(block.querySelectorAll('input[type=radio]'), function(input){
      if (saved.choice && input.value === saved.choice) input.checked = true;
      input.addEventListener('change', function(){ writeAnswer(block.dataset.key, current(block)); show(); });
    });
    var note = block.querySelector('textarea');
    if (saved.note) note.value = saved.note;
    note.addEventListener('input', function(){ writeAnswer(block.dataset.key, current(block)); show(); });
  });
  document.getElementById('copy').addEventListener('click', function(){
    var out = document.getElementById('out');
    var text = out.value;
    if (!text) return;
    var done = function(){ document.getElementById('copy').textContent = 'Copied: paste it in the thread'; };
    var byHand = function(){ out.focus(); out.select(); try { if (document.execCommand('copy')) done(); } catch (e) {} };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(done, byHand); else byHand();
  });
  document.getElementById('clear').addEventListener('click', function(){
    blocks.forEach(function(block){
      Array.prototype.forEach.call(block.querySelectorAll('input[type=radio]'), function(input){ input.checked = false; });
      block.querySelector('textarea').value = '';
      writeAnswer(block.dataset.key, {});
    });
    show();
  });
  show();
})();
"""


def slug(text):
    """A file-safe name for a folder page."""
    return re.sub(r"[^a-z0-9]+", "-", text.lower()).strip("-") or "root"


def rel(target, base):
    """A URL from the page in ``base`` to ``target``, both under ROOT."""
    up = "../" * len(base.relative_to(ROOT).parts)
    return up + quote(target.relative_to(ROOT).as_posix())


def figure(path, caption, base, lazy):
    """One picture at its real size, with its caption and the path the owner quotes."""
    shown = "pictures/" + path.relative_to(ROOT).as_posix()
    if not path.exists():
        return ('<figure><figcaption><b>%s</b> <span class="missing">not on disk: %s</span>'
                '</figcaption></figure>' % (html.escape(caption), html.escape(shown)))
    url = rel(path, base)
    return ('<figure><figcaption><b>%s</b><a href="%s">%s</a></figcaption>'
            '<div class="shot"><img src="%s" alt="%s"%s></div></figure>'
            % (html.escape(caption), url, html.escape(shown), url, html.escape(caption),
               ' loading="lazy"' if lazy else ""))


def page(title, nav, body, script=""):
    """A whole page."""
    return ('<!doctype html><html lang="en"><head><meta charset="utf-8">'
            '<meta name="viewport" content="width=device-width, initial-scale=1">'
            '<title>%s</title><style>%s</style></head><body><nav>%s</nav><main>%s</main>%s</body></html>'
            % (html.escape(title), CSS, nav, body, script))


def picture_folders():
    """Every folder under ROOT that holds pictures itself, archives left out."""
    folders = {}
    for png in sorted(ROOT.rglob("*.png")):
        parts = png.relative_to(ROOT).parts
        if any(part.startswith("old") or part.startswith("_") for part in parts[:-1]):
            continue
        folders.setdefault(png.parent, []).append(png)
    return folders


def write_folders(folders):
    """One page per folder and the page that lists them; returns the total."""
    OUT.mkdir(exist_ok=True)
    names = {}
    for folder, files in folders.items():
        label = folder.relative_to(ROOT).as_posix() if folder != ROOT else "(top)"
        name = slug(label) + ".html"
        names[folder] = (label, name, len(files))
        nav = ('<h1>%s</h1><p>%d pictures, each at its real size.</p>'
               '<a href="../index.html">Back to the queue</a><a href="../all.html">All folders</a>'
               % (html.escape(label), len(files)))
        body = ['<section><h2>%s</h2>' % html.escape(label)]
        body += [figure(png, png.stem, OUT, True) for png in files]
        body.append("</section>")
        (OUT / name).write_text(page(label, nav, "".join(body)), encoding="utf-8")
    # A folder that is gone leaves its page behind, linking pictures that no longer exist.
    written = {name for _, name, _ in names.values()}
    for stale in OUT.glob("*.html"):
        if stale.name not in written:
            stale.unlink()
    total = sum(count for _, _, count in names.values())
    nav = ('<h1>Every picture</h1><p>%d pictures in %d folders.</p><a href="index.html">Back to the queue</a>'
           % (total, len(names)))
    body = ['<section><h2>Every picture, by folder</h2><p class="note">Nothing here needs you. This is the whole '
            'set, for looking something up. Archives of earlier rounds are in the folders named "old" on disk.</p>'
            '<ul class="folders">']
    for folder in sorted(names, key=lambda f: names[f][0]):
        label, name, count = names[folder]
        body.append('<li><a href="_gallery/%s">%s</a> <span>%d</span></li>' % (name, html.escape(label), count))
    body.append("</ul></section>")
    (ROOT / "all.html").write_text(page("Every picture", nav, "".join(body)), encoding="utf-8")
    return total


def item_links(item):
    """An item's links, the single one first."""
    links = []
    if item.get("link"):
        links.append(item["link"])
    links += item.get("links", [])
    return links


def answer_block(item, key):
    """Where the owner answers an item that asks something: the choices, if any, and a free note."""
    recommended = item.get("recommended")
    parts = ['<div class="answer" data-key="%s" data-title="%s"><h3>Your answer</h3>'
             % (html.escape(key), html.escape(item["title"]))]
    for choice, leads in item.get("options", []):
        parts.append('<label class="choice"><input type="radio" name="%s" value="%s"><span><b>%s</b>%s'
                     '<span class="leads">%s</span></span></label>'
                     % (html.escape("a:" + key), html.escape(choice), html.escape(choice),
                        '<span class="rec">Recommended</span>' if choice == recommended else "",
                        html.escape(leads)))
    parts.append('<textarea placeholder="%s"></textarea></div>'
                 % html.escape("Anything to add, or your own answer" if item.get("options") else "Your answer"))
    return "".join(parts)


def write_queue(queue, total):
    """The queue itself; returns the pictures named but not on disk."""
    stamp = datetime.now().strftime("%b %d, %I:%M %p").replace(" 0", " ")
    nav = ['<h1>Review queue</h1><p id="left"></p><p>Updated %s.</p>' % html.escape(stamp)]
    body = ['<section><p class="note">Read from the top. Each item is one thing to look at or one pick to make, '
            'and holds what is needed to decide it. Pick a choice or write your answer under the item, then press '
            '"Copy my answers" at the bottom right and paste into the lead\'s thread: this page cannot send '
            'anything by itself. Answers are kept in this browser until you clear them. "Seen" takes an item '
            'off this page on this computer; an item you answer is taken off for good.</p>'
            '<p class="empty" id="none" style="display:none">Nothing is waiting for you.</p>'
            + ('<div class="flag">%s</div>' % html.escape(queue["notice"]) if queue.get("notice") else '')
            + '</section>']
    missing = []
    group = None
    first = True
    for item in queue["items"]:
        anchor = "q-" + slug(item["id"])
        key = "pc-seen:%s@%s" % (item["id"], item.get("rev", 1))
        if item.get("group") != group:
            group = item.get("group")
            nav.append('<div class="sub">%s</div>' % html.escape(group or ""))
        nav.append('<a href="#%s">%s</a>' % (anchor, html.escape(item["title"])))
        body.append('<section class="item" id="%s" data-key="%s"><p class="group">%s</p>'
                    '<div class="head"><h2>%s</h2><button class="seen" type="button">Seen</button></div>'
                    % (anchor, html.escape(key), html.escape(group or ""), html.escape(item["title"])))
        if item.get("ask"):
            body.append('<div class="ask">%s</div>' % html.escape(item["ask"]))
        if item.get("note"):
            body.append('<p class="note">%s</p>' % html.escape(item["note"]))
        for address, words in item_links(item):
            body.append('<p><a href="%s">%s</a></p>' % (html.escape(address), html.escape(words)))
        if item.get("list"):
            body.append('<ul class="plain">%s</ul>' % "".join("<li>%s</li>" % html.escape(line) for line in item["list"]))
        for relative, caption in item.get("pictures", []):
            path = ROOT / relative
            if not path.exists():
                missing.append(relative)
            body.append(figure(path, caption, ROOT, not first))
        if item.get("ask"):
            body.append(answer_block(item, key))
        body.append("</section>")
        first = False
    body.append('<section id="answers"><p class="group">When you are done</p><h2>Your answers</h2>'
                '<p class="note">Everything you picked or wrote above, as it will be pasted. Press "Copy my answers" '
                'and paste it into the lead\'s thread.</p><textarea id="out" readonly></textarea></section>')
    if queue.get("coming"):
        nav.append('<div class="sub">Not ready yet</div><a href="#coming">Being drawn now</a>')
        body.append('<section id="coming"><p class="group">Not ready yet</p><h2>Being drawn now</h2>'
                    '<p class="note">Nothing to do here. Each of these joins the queue above when it is drawn and checked.</p>'
                    '<ul class="plain">%s</ul></section>'
                    % "".join("<li>%s</li>" % html.escape(line) for line in queue["coming"]))
    nav.append('<div class="sub">When you are done</div><a href="#answers">Your answers</a>')
    nav.append('<div class="sub">Elsewhere</div>')
    nav.append('<a href="all.html">Every picture, by folder (%d)</a>' % total)
    nav.append('<a href="#" id="showhidden" style="display:none"></a>')
    bar = ('<div id="bar"><span id="count"></span><button id="copy" type="button">Copy my answers</button>'
           '<button id="clear" type="button">Clear</button></div>')
    (ROOT / "index.html").write_text(
        page("Review queue: everything that waits on you", "".join(nav), "".join(body),
             bar + "<script>%s</script>" % QUEUE_JS),
        encoding="utf-8")
    return missing


def main():
    queue = json.loads(QUEUE.read_text(encoding="utf-8"))
    ids = [item["id"] for item in queue["items"]]
    repeated = sorted({i for i in ids if ids.count(i) > 1})
    total = write_folders(picture_folders())
    missing = write_queue(queue, total)
    print("queue:", ROOT / "index.html")
    print("items:", len(queue["items"]), "coming:", len(queue.get("coming", [])), "pictures in all:", total)
    print("repeated ids:", repeated or "none")
    print("missing from the queue:", missing or "none")


if __name__ == "__main__":
    main()
