#!/usr/bin/env python3
"""layout.json (+ art/*.svg) -> editable SVG with live text  and  Illustrator ExtendScript builder (.jsx)
usage: build_editable.py layout.json art_dir out_svg out_jsx"""
import json, re, sys, pathlib, html

lay = json.load(open(sys.argv[1], encoding="utf-8"))
ART = pathlib.Path(sys.argv[2])
OUT_SVG, OUT_JSX = pathlib.Path(sys.argv[3]), pathlib.Path(sys.argv[4])

S = 0.75                      # CSS px -> pt
NAVY, ORANGE, HDRLINE, SOFT, ALT, INK = "#1d2a64", "#ee7a2c", "#8f9bd0", "#9aa2c4", "#f5f7fc", "#1b1b1b"
HDRBG = "#1d2b6b"
NASC = 1.904                  # Noto Nastaliq ascent (em) -> baseline = line top + NASC*size
F_REG, F_BOLD, F_NUM = "NotoNastaliqUrdu-Regular", "NotoNastaliqUrdu-Bold", "Roboto-Regular"
FAM = {F_REG: ("Noto Nastaliq Urdu", 400), F_BOLD: ("Noto Nastaliq Urdu", 700), F_NUM: ("Roboto", 400)}

def p(v): return round(v * S, 2)

W, H = p(lay["sheet"]["w"]), p(round(lay["sheet"]["h"] + 0.5))
wrap = lay["wrap"]
cells, header = lay["cells"], lay["header"]

# ------------------------------------------------------------------ primitives (pt, y down)
rects, lines, texts, arts = [], [], [], []

hx0, hy0 = wrap["x"], header[0]["rect"]["y"]
hx1 = wrap["x"] + wrap["w"]
hy1 = max(h["rect"]["y"] + h["rect"]["h"] for h in header)
body_y0, body_y1 = hy1, wrap["y"] + wrap["h"]

rects.append(dict(name="Body background", x=p(wrap["x"]), y=p(wrap["y"]), w=p(wrap["w"]), h=p(wrap["h"]), fill="#ffffff"))
for c in cells:
    if c["bg"].startswith("rgb(245"):
        r = c["rect"]; rects.append(dict(name="Row tint", x=p(r["x"]), y=p(r["y"]), w=p(r["w"]), h=p(r["h"]), fill=ALT))
rects.append(dict(name="Header background", x=p(hx0), y=p(wrap["y"]), w=p(hx1 - hx0), h=p(hy1 - wrap["y"]), fill=HDRBG))
rects.append(dict(name="Header accent", x=p(hx0), y=p(hy1 - 5), w=p(hx1 - hx0), h=p(5), fill=ORANGE))

for h in header[:-1]:                         # header separators (all but the method column)
    x = h["rect"]["x"]
    lines.append(dict(name="Header divider", x1=p(x), y1=p(hy0), x2=p(x), y2=p(hy1 - 5), color=HDRLINE, w=1.1))

xs = sorted({round(c["rect"]["x"], 2) for c in cells} - {round(min(c["rect"]["x"] for c in cells), 2)})
for x in xs:
    lines.append(dict(name="Column line", x1=p(x), y1=p(body_y0), x2=p(x), y2=p(body_y1), color=NAVY, w=1.05))
firsts = [c for c in cells if c["cls"] == "fruit"]
for c in firsts[1:]:
    y = c["rect"]["y"]
    lines.append(dict(name="Row line", x1=p(wrap["x"]), y1=p(y), x2=p(hx1), y2=p(y), color=NAVY, w=1.05))
meth = [c for c in cells if c["cls"] == "method"]
for f, m in zip(firsts, meth):
    fy0, fy1 = f["rect"]["y"], f["rect"]["y"] + f["rect"]["h"]
    sec = [c for c in cells if c["rowCls"].startswith("second") and fy0 < c["rect"]["y"] < fy1]
    y = min(c["rect"]["y"] for c in sec)
    lines.append(dict(name="Stage line", x1=p(m["rect"]["x"] + m["rect"]["w"]), y1=p(y), x2=p(f["rect"]["x"]), y2=p(y), color=SOFT, w=1.05))

def nlines(obj, font, size, color, name):
    """point-text lines measured in the browser -> centred at the measured line centre"""
    out = []
    for l in obj["lines"]:
        out.append(dict(text=l["text"], cx=p((l["x0"] + l["x1"]) / 2), base=p(l["top"] + NASC * size)))
    texts.append(dict(kind="point", name=name, font=font, size=p(size), color=color, lines=out))

u = lay["unit"]; nlines(u, F_BOLD, u["size"], NAVY, "Unit note")
HNAMES = ["پھل", "مراحل", "گوبر کی گلی سڑی کھاد", "سونا یوریا", "سونا ڈی اے پی", "سونا ایس او پی یا سونا ایم او پی", "کھادوں کا طریقہ استعمال"]
for h, hn in zip(header, HNAMES):
    for part in h["parts"]:
        nlines(part, F_BOLD, part["size"], "#ffffff", "Header: " + part["text"].replace("\n", " "))

for c in cells:
    r = c["rect"]
    if c["cls"] == "fruit":
        nm = c["name"]
        texts.append(dict(kind="point", name="Fruit: " + nm["text"], font=F_BOLD, size=p(nm["size"]), color="#111111",
                          lines=[dict(text=nm["text"], cx=p(nm["rect"]["x"] + nm["rect"]["w"] / 2), base=p(nm["rect"]["y"] + NASC * nm["size"]))]))
        if "sub" in c:
            nlines(c["sub"], F_REG, c["sub"]["size"], "#111111", "Fruit note: " + c["sub"]["text"])
        a = c["art"]["rect"]
        arts.append(dict(kind=c["art"]["kind"], x=p(a["x"]), y=p(a["y"]), w=p(a["w"]), h=p(a["h"])))
    elif c["cls"] == "stage":
        nlines(c, F_REG, c["size"], INK, "Stage: " + c["text"].replace("\n", " "))
    elif c["cls"] == "v":
        size = c["size"]
        vis = " \u200eتا\u200e ".join(reversed(c["text"].split(" تا ")))   # LTR visual order: max تا min (min on the right)
        texts.append(dict(kind="value", name="Value: " + c["text"], font=F_NUM, size=p(size), color=INK,
                          lines=[dict(text=vis, cx=p(r["x"] + r["w"] / 2), base=p(r["y"] + r["h"] / 2 + 0.3555 * size))]))
    elif c["cls"] == "method":
        pd = c["pad"]
        texts.append(dict(kind="area", name="Method text", font=F_REG, size=p(c["size"]), color=INK, leading=p(c["lineHeight"]),
                          box=dict(x=p(r["x"] + pd["l"]), y=p(r["y"] + pd["t"]), w=p(r["w"] - pd["l"] - pd["r"]), h=p(r["h"] - pd["t"] - pd["b"] + 4)),
                          text=c["text"],
                          lines=[dict(text=l["text"], cx=p((l["x0"] + l["x1"]) / 2), x1=p(l["x1"]), base=p(l["top"] + NASC * c["size"])) for l in c["lines"]]))

frame = dict(x=p(wrap["x"]), y=p(wrap["y"]), w=p(wrap["w"]), h=p(wrap["h"]), r=p(22))

# ------------------------------------------------------------------ editable SVG
ARABIC = re.compile(r"[؀-ۿݐ-ݿﭐ-﷿ﹰ-﻿]+")
def esc(t): return html.escape(t, quote=True)

def svg_text(t, l):
    fam, wt = FAM[t["font"]]
    attrs = f'x="{l["cx"]}" y="{l["base"]}" text-anchor="middle" fill="{t["color"]}" font-size="{t["size"]}"'
    if t["kind"] == "value":
        parts, pos = [], 0
        for m in ARABIC.finditer(l["text"]):
            if m.start() > pos: parts.append(f'<tspan font-family="Roboto">{esc(l["text"][pos:m.start()])}</tspan>')
            parts.append(f'<tspan font-family="Noto Nastaliq Urdu" font-size="{round(t["size"]*16/19,2)}">{esc(m.group())}</tspan>')
            pos = m.end()
        if pos < len(l["text"]): parts.append(f'<tspan font-family="Roboto">{esc(l["text"][pos:])}</tspan>')
        return f'<text {attrs} direction="ltr" font-family="Roboto" xml:space="preserve">{"".join(parts)}</text>'
    if t["kind"] == "area":   # right-aligned line, like the original
        attrs = f'x="{l["x1"]}" y="{l["base"]}" text-anchor="start" fill="{t["color"]}" font-size="{t["size"]}"'
    return f'<text {attrs} direction="rtl" font-family="{fam}" font-weight="{wt}" xml:space="preserve">{esc(l["text"])}</text>'

defs, art_svg = [], []
for a in arts:
    s = (ART / f'{a["kind"]}.svg').read_text(encoding="utf-8")
    d = re.search(r"<defs>(.*?)</defs>", s, re.S).group(1)
    body = s.split("</defs>", 1)[1].rsplit("</svg>", 1)[0]
    if not defs: defs.append(d)          # gradients are shared by all fruit drawings
    sx = a["w"] / 140
    art_svg.append(f'<g id="art-{a["kind"]}" transform="translate({a["x"]} {a["y"]}) scale({round(sx,5)})">{body}</g>')

out = [f'<?xml version="1.0" encoding="UTF-8"?>\n<svg xmlns="http://www.w3.org/2000/svg" width="{W}pt" height="{H}pt" viewBox="0 0 {W} {H}">',
       f'<defs>{defs[0]}<clipPath id="frameclip"><rect x="{frame["x"]}" y="{frame["y"]}" width="{frame["w"]}" height="{frame["h"]}" rx="{frame["r"]}"/></clipPath></defs>',
       '<g id="Table">', '<g clip-path="url(#frameclip)">']
out += [f'<rect x="{r["x"]}" y="{r["y"]}" width="{r["w"]}" height="{r["h"]}" fill="{r["fill"]}"/>' for r in rects]
out += [f'<line x1="{l["x1"]}" y1="{l["y1"]}" x2="{l["x2"]}" y2="{l["y2"]}" stroke="{l["color"]}" stroke-width="{l["w"]}"/>' for l in lines]
out += ['</g>', f'<rect id="Frame" x="{frame["x"]}" y="{frame["y"]}" width="{frame["w"]}" height="{frame["h"]}" rx="{frame["r"]}" fill="none" stroke="{NAVY}" stroke-width="1.5"/>', '</g>']
out += ['<g id="Illustrations">'] + art_svg + ['</g>', '<g id="Text">']
for t in texts:
    out += [svg_text(t, l) for l in t["lines"]]
out += ['</g>', '</svg>']
OUT_SVG.write_text("\n".join(out), encoding="utf-8")

# ------------------------------------------------------------------ Illustrator ExtendScript
data = dict(W=W, H=H, rects=rects, lines=lines, texts=texts, arts=arts, frame=frame, navy=NAVY,
            fonts=dict(reg=F_REG, bold=F_BOLD, num=F_NUM))
tpl = (pathlib.Path(__file__).parent / "builder_template.jsx").read_text(encoding="utf-8")
OUT_JSX.write_text("﻿" + tpl.replace("/*__DATA__*/null", json.dumps(data, ensure_ascii=True)), encoding="utf-8")
print("svg texts:", sum(len(t["lines"]) for t in texts), "rects", len(rects), "lines", len(lines), "arts", len(arts))
