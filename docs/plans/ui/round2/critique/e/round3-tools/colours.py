"""Round-3 critic's helper: the three figure colours of direction e, measured.

Reads nothing but the colour values typed below (copied from direction.css,
lines 11 to 37). Prints: WCAG contrast of each colour against the grounds and
the ink it sits beside; hue, saturation and lightness; CIELAB lightness and
chroma; and the difference between each pair of colours (CIE76 and CIEDE2000)
as seen with ordinary vision and as simulated for the three common kinds of
colour blindness (Machado, Oliveira and Fernandes 2009, severity 1.0, applied
in linear RGB). The simulation is a model, not a person: it is reasoning from
the values.

Usage: py -3 -I colours.py
"""
import colorsys
import math

LIGHT = {
    "paper": "#F6F6F6", "raised": "#FFFFFF", "ink": "#151515", "grey": "#5C5C5C", "faint": "#8A8A8A",
    "brass": "#8A6514", "teal p0": "#2C7A72", "red p1": "#B03A3A", "blue p2": "#33669A",
}
DARK = {
    "paper": "#171717", "raised": "#222222", "ink": "#EBEBEB", "grey": "#A6A6A6", "faint": "#747474",
    "brass": "#D2A64E", "teal p0": "#3A8F86", "red p1": "#C85A55", "blue p2": "#4F82B6",
}


def rgb(h):
    h = h.lstrip("#")
    return tuple(int(h[i:i + 2], 16) for i in (0, 2, 4))


def lin(v):
    v /= 255.0
    return v / 12.92 if v <= 0.04045 else ((v + 0.055) / 1.055) ** 2.4


def unlin(v):
    v = max(0.0, min(1.0, v))
    return 255.0 * (v * 12.92 if v <= 0.0031308 else 1.055 * v ** (1 / 2.4) - 0.055)


def lum(c):
    r, g, b = (lin(x) for x in c)
    return 0.2126 * r + 0.7152 * g + 0.0722 * b


def ratio(a, b):
    la, lb = lum(a), lum(b)
    return (max(la, lb) + 0.05) / (min(la, lb) + 0.05)


def lab(c):
    r, g, b = (lin(x) for x in c)
    x = (0.4124564 * r + 0.3575761 * g + 0.1804375 * b) / 0.95047
    y = (0.2126729 * r + 0.7151522 * g + 0.0721750 * b)
    z = (0.0193339 * r + 0.1191920 * g + 0.9503041 * b) / 1.08883

    def f(t):
        return t ** (1 / 3) if t > 216 / 24389 else (24389 / 27 * t + 16) / 116

    fx, fy, fz = f(x), f(y), f(z)
    return (116 * fy - 16, 500 * (fx - fy), 200 * (fy - fz))


def de76(a, b):
    return math.sqrt(sum((p - q) ** 2 for p, q in zip(lab(a), lab(b))))


def de2000(c1, c2):
    L1, a1, b1 = lab(c1)
    L2, a2, b2 = lab(c2)
    C1, C2 = math.hypot(a1, b1), math.hypot(a2, b2)
    Cm = (C1 + C2) / 2
    G = 0.5 * (1 - math.sqrt(Cm ** 7 / (Cm ** 7 + 25 ** 7)))
    a1p, a2p = (1 + G) * a1, (1 + G) * a2
    C1p, C2p = math.hypot(a1p, b1), math.hypot(a2p, b2)
    h1p = math.degrees(math.atan2(b1, a1p)) % 360
    h2p = math.degrees(math.atan2(b2, a2p)) % 360
    dLp, dCp = L2 - L1, C2p - C1p
    if C1p * C2p == 0:
        dhp = 0
    elif abs(h2p - h1p) <= 180:
        dhp = h2p - h1p
    elif h2p - h1p > 180:
        dhp = h2p - h1p - 360
    else:
        dhp = h2p - h1p + 360
    dHp = 2 * math.sqrt(C1p * C2p) * math.sin(math.radians(dhp / 2))
    Lpm, Cpm = (L1 + L2) / 2, (C1p + C2p) / 2
    if C1p * C2p == 0:
        hpm = h1p + h2p
    elif abs(h1p - h2p) <= 180:
        hpm = (h1p + h2p) / 2
    elif h1p + h2p < 360:
        hpm = (h1p + h2p + 360) / 2
    else:
        hpm = (h1p + h2p - 360) / 2
    T = (1 - 0.17 * math.cos(math.radians(hpm - 30)) + 0.24 * math.cos(math.radians(2 * hpm))
         + 0.32 * math.cos(math.radians(3 * hpm + 6)) - 0.20 * math.cos(math.radians(4 * hpm - 63)))
    dth = 30 * math.exp(-(((hpm - 275) / 25) ** 2))
    Rc = 2 * math.sqrt(Cpm ** 7 / (Cpm ** 7 + 25 ** 7))
    Sl = 1 + 0.015 * (Lpm - 50) ** 2 / math.sqrt(20 + (Lpm - 50) ** 2)
    Sc = 1 + 0.045 * Cpm
    Sh = 1 + 0.015 * Cpm * T
    Rt = -math.sin(math.radians(2 * dth)) * Rc
    return math.sqrt((dLp / Sl) ** 2 + (dCp / Sc) ** 2 + (dHp / Sh) ** 2 + Rt * (dCp / Sc) * (dHp / Sh))


# Machado et al. 2009, severity 1.0, for linear RGB.
CVD = {
    "protan (no red cones)": [[0.152286, 1.052583, -0.204868], [0.114503, 0.786281, 0.099216], [-0.003882, -0.048116, 1.051998]],
    "deutan (no green cones)": [[0.367322, 0.860646, -0.227968], [0.280085, 0.672501, 0.047413], [-0.011820, 0.042940, 0.968881]],
    "tritan (no blue cones)": [[1.255528, -0.076749, -0.178779], [-0.078411, 0.930809, 0.147602], [0.004733, 0.691367, 0.303900]],
}


def simulate(c, m):
    v = [lin(x) for x in c]
    out = [sum(m[i][j] * v[j] for j in range(3)) for i in range(3)]
    return tuple(unlin(x) for x in out)


def hexof(c):
    return "#" + "".join("%02X" % int(round(max(0, min(255, x)))) for x in c)


def show(title, pal):
    print("=" * 78)
    print(title)
    print("-" * 78)
    cols = ["teal p0", "red p1", "blue p2", "brass"]
    print("%-10s %-8s %5s %5s %5s | %6s %6s | vs paper  vs raised  vs ink  vs brass" % ("colour", "value", "hue", "sat%", "lig%", "Lab L", "chroma"))
    for name in cols:
        c = rgb(pal[name])
        h, l, s = colorsys.rgb_to_hls(*(x / 255.0 for x in c))
        L, a, b = lab(c)
        print("%-10s %-8s %5.0f %5.0f %5.0f | %6.1f %6.1f | %8.2f  %9.2f  %6.2f  %8.2f" % (
            name, pal[name], h * 360, s * 100, l * 100, L, math.hypot(a, b),
            ratio(c, rgb(pal["paper"])), ratio(c, rgb(pal["raised"])), ratio(c, rgb(pal["ink"])), ratio(c, rgb(pal["brass"]))))
    print()
    pairs = [("teal p0", "red p1"), ("teal p0", "blue p2"), ("red p1", "blue p2"), ("teal p0", "brass"), ("red p1", "brass"), ("blue p2", "brass"),
             ("teal p0", "ink"), ("red p1", "ink"), ("blue p2", "ink"), ("teal p0", "grey"), ("red p1", "grey"), ("blue p2", "grey")]
    print("Difference between two colours: CIEDE2000 (CIE76 in brackets), and the lightness contrast between them.")
    print("%-22s %-16s %-22s %-22s %-22s" % ("pair", "ordinary", "protan", "deutan", "tritan"))
    for a, b in pairs:
        ca, cb = rgb(pal[a]), rgb(pal[b])
        row = "%-22s %5.1f (%5.1f) %4.2f " % (a + " / " + b, de2000(ca, cb), de76(ca, cb), ratio(ca, cb))
        for kind in CVD:
            sa, sb = simulate(ca, CVD[kind]), simulate(cb, CVD[kind])
            row += " %5.1f (%5.1f) %4.2f   " % (de2000(sa, sb), de76(sa, sb), ratio(sa, sb))
        print(row)
    print()
    print("As simulated:")
    for name in cols:
        c = rgb(pal[name])
        print("  %-10s %s -> %s" % (name, pal[name], "  ".join(k.split(" ")[0] + " " + hexof(simulate(c, CVD[k])) for k in CVD)))
    print()


show("LIGHT", LIGHT)
show("DARK", DARK)
