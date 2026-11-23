"""Critic's helper: read direction.css and direction.js for what RULES.md puts out, and list every colour literal.

Reads the designer's two files; writes nothing.
Usage: py -3 -I scan_rules.py <direction.css> <direction.js>
"""
import colorsys
import re
import sys

css_path, js_path = sys.argv[1], sys.argv[2]
css_full = open(css_path, "r", encoding="utf-8").read()
js = open(js_path, "r", encoding="utf-8").read()
data_urls = re.findall(r"data:[^)\"']+", css_full)
css = re.sub(r"data:[^)\"']+", "data:CUT", css_full)
css_nocomment = re.sub(r"/\*.*?\*/", "", css, flags=re.S)
js_nocomment = re.sub(r"/\*.*?\*/", "", js, flags=re.S)
js_nocomment = re.sub(r"(?m)^\s*//.*$", "", js_nocomment)

print("css characters", len(css_full), "of which data URLs", sum(len(d) for d in data_urls), "in", len(data_urls), "url(s):", [d[:28] for d in data_urls])
print("css rules (count of '{')", css_nocomment.count("{"), "; js lines", js.count("\n") + 1)
print()

checks = [
    ("grid", r"\bgrid\b|grid-template|display:\s*grid"),
    ("float", r"\bfloat\s*:"),
    ("table", r"display:\s*table|<table"),
    ("position fixed or sticky", r"position:\s*(fixed|sticky)"),
    ("gradient", r"gradient"),
    ("blur / filter / backdrop / blend", r"blur\(|\bfilter\s*:|backdrop-filter|mix-blend-mode"),
    ("hover / focus / active looks", r":hover|:focus|:active"),
    ("pseudo-element", r"::?before|::?after"),
    ("content property", r"\bcontent\s*:"),
    ("nth-child and kin", r":nth-|:first-child|:last-child|:not\("),
    ("sibling or child combinators", r"[^\s,{}]\s*[+~>]\s*\.[a-z]"),
    ("transition / animation / keyframes", r"transition|animation|@keyframes"),
    ("box-shadow", r"box-shadow"),
    ("text-shadow", r"text-shadow"),
    ("url(", r"url\("),
    ("@import / @media / @supports", r"@import|@media|@supports"),
    ("opacity", r"\bopacity\s*:"),
    ("outline", r"\boutline\s*:"),
    ("inline-flex / inline-block / block", r"display:\s*(inline-flex|inline-block|block|inline)\b"),
    ("-webkit-box / line-clamp", r"-webkit-box|line-clamp"),
    ("text-decoration thickness / offset", r"text-decoration-thickness|text-underline-offset"),
    ("white-space / text-overflow / overflow-wrap", r"white-space|text-overflow|overflow-wrap"),
    ("transform", r"\btransform\s*:"),
    ("calc / var fallback / min / max / clamp", r"calc\(|clamp\(|\bmin\(|\bmax\("),
    ("vh / vw / % / em / rem units", r"\d(vh|vw|rem|em)\b|\d%"),
    ("z-index", r"z-index"),
    ("cursor / user-select / pointer-events", r"cursor|user-select|pointer-events"),
    ("letter-spacing / text-transform", r"letter-spacing|text-transform"),
    ("border-style dashed or dotted", r"dashed|dotted"),
    ("font shorthand families", r"font-family"),
]
print("== CSS ==")
for name, pat in checks:
    hits = [m.group(0) for m in re.finditer(pat, css_nocomment)]
    lines = [i + 1 for i, line in enumerate(css.split("\n")) if re.search(pat, re.sub(r"/\*.*?\*/", "", line))]
    print(f"{name}: {len(hits)}" + (f"  lines {lines[:30]}" if hits else ""))

print()
print("== JS ==")
js_checks = [
    ("clock", r"Date\b|performance\.now"),
    ("timers / frames / observers", r"setTimeout|setInterval|requestAnimationFrame|Observer"),
    ("network", r"fetch\(|XMLHttpRequest|WebSocket|import\(|\.src\s*="),
    ("window / document reads other than createElement and DIRECTIONS", r"window\.(?!DIRECTIONS)\w+|document\.(?!createElement|createTextNode)\w+"),
    ("storage", r"localStorage|sessionStorage|indexedDB|cookie"),
    ("matchMedia / navigator / location / screen", r"matchMedia|navigator\.|location\.|screen\."),
    ("innerHTML", r"innerHTML|insertAdjacentHTML"),
    ("img / svg / canvas", r"\"img\"|\"svg\"|\"canvas\"|createElementNS"),
    ("scene name", r"scene"),
    ("Math.random", r"Math\.random"),
    ("string literals with a letter and a space (possible own words)", r"\"[A-Za-z][A-Za-z ,.'…]* [A-Za-z ,.'…]+\""),
    ("colour set from script", r"#[0-9a-fA-F]{3,8}\b|rgba?\(|hsla?\(|\.color\s*=|backgroundColor|borderColor"),
    ("model.ui reads", r"model\.ui\.\w+"),
    ("env reads", r"env\.\w+(\.\w+)?"),
]
for name, pat in js_checks:
    hits = sorted(set(m.group(0) for m in re.finditer(pat, js_nocomment)))
    print(f"{name}: {len(hits)}  {hits[:24]}")

print()
print("== every colour literal in the CSS ==")


def to_rgb(tok):
    tok = tok.strip()
    if tok.startswith("#"):
        h = tok[1:]
        if len(h) == 3:
            h = "".join(c * 2 for c in h)
        return int(h[0:2], 16), int(h[2:4], 16), int(h[4:6], 16), 1.0
    m = re.match(r"rgba?\(([^)]+)\)", tok)
    p = [float(x) for x in re.split(r"[,\s/]+", m.group(1).strip()) if x]
    return int(p[0]), int(p[1]), int(p[2]), (p[3] if len(p) > 3 else 1.0)


seen = {}
for i, line in enumerate(css.split("\n")):
    for m in re.finditer(r"#[0-9a-fA-F]{3,8}\b|rgba?\([^)]+\)|hsla?\([^)]+\)", re.sub(r"/\*.*?\*/", "", line)):
        seen.setdefault(m.group(0), []).append(i + 1)
for tok, lines in seen.items():
    r, g, b, a = to_rgb(tok)
    h, l, s = colorsys.rgb_to_hls(r / 255, g / 255, b / 255)
    print(f"{tok:28s} hue {round(h * 360):3d}  saturation {round(s * 100):3d}%  lightness {round(l * 100):3d}%  alpha {a}  lines {lines}")
named = sorted(set(re.findall(r":\s*(transparent|white|black|red|green|blue|gray|grey|currentColor|inherit)\b", css_nocomment)))
print("named colour keywords used as values:", named)
print("every var(--e-*) token defined:", sorted(set(re.findall(r"--e-[a-z]+(?=\s*:)", css_nocomment))))
print("tokens referenced:", sorted(set(re.findall(r"var\((--e-[a-z]+)\)", css_nocomment))))
