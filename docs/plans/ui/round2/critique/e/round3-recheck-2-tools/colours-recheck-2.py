"""Second re-check critic's helper: the round-3 critic's colours.py, run again
on this round's colour values.

It reads the earlier script, swaps the six figure colours for the ones now in
direction.css (lines 18 to 20 and 34 to 36), and runs it unchanged otherwise.
Nothing is written.

Usage: py -3 -I colours-recheck-2.py <path to round3-tools/colours.py>
"""
import pathlib
import sys

src = pathlib.Path(sys.argv[1]).read_text(encoding="utf-8")
SWAPS = [
    ('"teal p0": "#2C7A72"', '"teal p0": "#2D9D81"'),
    ('"red p1": "#B03A3A"', '"red p1": "#B33456"'),
    ('"blue p2": "#33669A"', '"blue p2": "#3C78C7"'),
    ('"teal p0": "#3A8F86"', '"teal p0": "#32957D"'),
    ('"red p1": "#C85A55"', '"red p1": "#C3385D"'),
    ('"blue p2": "#4F82B6"', '"blue p2": "#447AC1"'),
]
for old, new in SWAPS:
    if old not in src:
        raise SystemExit("not found in the earlier script: " + old)
    src = src.replace(old, new)
exec(compile(src, "colours.py (this round's values)", "exec"))
