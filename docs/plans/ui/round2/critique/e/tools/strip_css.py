"""Critic's helper: print direction.css with every data: URL cut to its head, so it can be read.

Reads the designer's file, writes only to the critic's own folder.
Usage: py -3 -I strip_css.py <direction.css> <out.txt>
"""
import re
import sys

src, out = sys.argv[1], sys.argv[2]
text = open(src, "r", encoding="utf-8").read()
total = len(text)


def cut(m):
    body = m.group(0)
    return body[:60] + "...[" + str(len(body)) + " characters of data URL cut]..."


stripped = re.sub(r"data:[^)\"']+", cut, text)
open(out, "w", encoding="utf-8").write(stripped)
print("read", total, "characters; wrote", len(stripped), "characters;", stripped.count("\n") + 1, "lines")
