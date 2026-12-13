#!/usr/bin/env python3
"""Generates chart.html — vector recreation of the Urdu fruit fertilizer chart."""
import re, sys, pathlib

FONTS = str(pathlib.Path(__file__).resolve().parent.parent / "editable" / "fonts")
OUT = pathlib.Path(sys.argv[1])

DASH = "—"
# ---------------------------------------------------------------- data
# columns: stage, FYM, urea, DAP, SOP, MOP ; ranges written "a~b" (a تا b)
ROWS = [
  ("avocado", "ایووکیڈو", "(مکھن پھل)", [
     ("پودے لگاتے وقت", "10~12", DASH, DASH, DASH, DASH),
     ("پھل دار پودے", "30~40", "1 1/2", "1 1/2", "1", "3/4")],
   "پھلدار پودوں کو ہر سال دسمبر، جنوری میں فی پودا گوبر کی ساری کھاد ڈالیں۔ کیمیائی کھادوں میں تمام سونا ڈی اے پی اور سونا ایس او پی یا سونا ایم او پی اور نصف سونا یوریا پھول آنے سے قبل جبکہ بقیہ سونا یوریا پھل بننے پر استعمال کریں۔"),
  ("persimmon", "جاپانی پھل", "(پرسیمن)", [
     ("پودے لگاتے وقت", "10~12", DASH, DASH, DASH, DASH),
     ("پھل دار پودے", "20~40", "2~2 1/2", "1~1 1/2", "1~1 1/2", "3/4~1 1/4")],
   "گوبر کی کھاد دسمبر میں دیں۔ پھل دینے والے پودوں کو تمام سونا ڈی اے پی اور سونا ایس او پی یا سونا ایم او پی اور نصف سونا یوریا پھول آنے سے قبل اور بقیہ سونا یوریا جب پھل مٹر کے دانے کے برابر ہو جائے تو استعمال کریں۔"),
  ("coconut", "ناریل", "", [
     ("پودے لگاتے وقت", "10", DASH, DASH, DASH, DASH),
     ("پھل دار پودے", "50", "1~2", "1~1 1/2", "1~1 1/2", "3/4~1 1/2")],
   "گوبر کی کھاد دسمبر میں دیں۔ پھل دار پودوں کو سونا یوریا، سونا ڈی اے پی، سونا ایس او پی یا سونا ایم او پی دو حصوں میں پھول آنے سے پہلے اور پھل بننے پر دیں۔"),
  ("ber", "بیر", "", [
     ("پودے لگاتے وقت", "20", DASH, DASH, DASH, DASH),
     ("پھل دار پودے", "20~40", "1 1/2~2", "1/2~1 1/2", "1/2~1 1/2", "1/2~1 1/4")],
   "گوبر کی کھاد دسمبر میں ڈالیں۔ تمام ڈی اے پی، سونا ایس او پی یا سونا ایم او پی نصف یوریا پھول آنے سے قبل اور بقیہ سونا یوریا جب پھل مٹر کے دانے کے برابر ہو جائے تو ڈالیں۔"),
  ("mulberry", "شہتوت", "", [
     ("پودے لگاتے وقت", "10", DASH, DASH, DASH, DASH),
     ("پھل دار پودے", "20", "1~2", "1/2~1", "1 1/2", "1")],
   "گوبر کی کھاد دسمبر میں ہر دوسرے سال استعمال کریں۔ سونا یوریا، سونا ڈی اے پی، سونا ایس او پی یا سونا ایم او پی کو دو حصوں میں موسمِ بہار اور برسات میں استعمال کریں۔"),
  ("chikoo", "چیکو", "", [
     ("پودے لگاتے وقت", "20", DASH, DASH, DASH, DASH),
     ("پھل دار پودے", "20", "1/2~3/4", "1/4~1/2", "1/2~3/4", "1/2")],
   "گوبر کی کھاد دسمبر میں استعمال کریں۔ تمام سونا ڈی اے پی، سونا ایس او پی یا سونا ایم او پی اور سونا یوریا کی نصف مقدار پھول آنے سے دو ہفتے قبل اور بقیہ سونا یوریا پھل بننے کے بعد ڈالیں۔"),
  ("pear", "ناشپاتی", "", [
     ("پودے لگاتے وقت", "15", DASH, DASH, DASH, DASH),
     ("پھل دار پودے", "20~30", "1~2 1/2", "3/4~1 1/2", "1/2~1", "1/2~3/4")],
   "گوبر کی گلی سڑی کھاد کے ساتھ سونا ڈی اے پی، سونا ایس او پی یا سونا ایم او پی دسمبر میں ڈالیں، جبکہ سونا یوریا کی نصف مقدار پھول آنے سے 15 سے 20 دن قبل اور بقیہ آدھی مقدار پھل بننے کے بعد دیں۔"),
  ("olive", "زیتون", "", [
     ("پھل نہ دینے والے پودے", "10", "1/4~1/2", "1/4~3/4", "1/4~3/4", "1/2"),
     ("پھل دار پودے", "15~25", "1~2 1/2", "3/4~1 3/4", "1 1/4~3", "1~2 1/2")],
   "گوبر کی گلی سڑی کھاد ہر سال دسمبر میں ڈالیں۔ سفارش کردہ سونا ڈی اے پی اور سونا ایس او پی یا سونا ایم او پی دو برابر اقساط میں پھل کی برداشت کے بعد اور پھل بننے کے بعد (مٹر کی جسامت ہونے پر) استعمال کریں۔ سونا یوریا تین اقساط میں پھل کی برداشت، پھل بننے کے بعد اور پھل کی بڑھوتری کے دوران ڈالیں۔"),
]

def num(tok):
    """'1 1/2' -> whole + stacked fraction html"""
    tok = tok.strip()
    m = re.fullmatch(r"(?:(\d+)\s*)?(?:(\d+)/(\d+))?", tok)
    if not m or not tok:
        return tok
    w, a, b = m.groups()
    h = f'<span class="w">{w}</span>' if w else ""
    if a:
        h += f'<span class="fr"><span>{a}</span><span>{b}</span></span>'
    return f'<span class="n">{h}</span>'

def val(v):
    if v == DASH:
        return '<span class="dash"></span>'
    parts = v.split("~")
    if len(parts) == 2:
        return f'{num(parts[0])}<span class="ta">تا</span>{num(parts[1])}'
    return num(v)

# ---------------------------------------------------------------- vector fruit art (viewBox 0 0 140 100)
def leaf(x, y, rot, s=1, c1="#4f9a2e", c2="#2f6e1c"):
    return (f'<g transform="translate({x} {y}) rotate({rot}) scale({s})">'
            f'<path d="M0 0 C10 -10 30 -10 42 0 C30 10 10 10 0 0Z" fill="url(#lf)"/>'
            f'<path d="M2 0 L40 0" stroke="{c2}" stroke-width="1" fill="none"/></g>')

DEFS = """
<linearGradient id="lf" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6cbf3b"/><stop offset="1" stop-color="#2f7a1f"/></linearGradient>
<radialGradient id="avo" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#5a8f2a"/><stop offset=".6" stop-color="#2d5a17"/><stop offset="1" stop-color="#173a0c"/></radialGradient>
<radialGradient id="avoF" cx=".5" cy=".55" r=".6"><stop offset="0" stop-color="#f4f1a0"/><stop offset=".7" stop-color="#d6e273"/><stop offset="1" stop-color="#8fbf3a"/></radialGradient>
<radialGradient id="pit" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#c98a52"/><stop offset="1" stop-color="#6b3a17"/></radialGradient>
<radialGradient id="pers" cx=".35" cy=".35" r=".75"><stop offset="0" stop-color="#ffb066"/><stop offset=".55" stop-color="#f26a1b"/><stop offset="1" stop-color="#b8400a"/></radialGradient>
<radialGradient id="coco" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#c58f5a"/><stop offset=".6" stop-color="#8a5a2e"/><stop offset="1" stop-color="#4e2f14"/></radialGradient>
<radialGradient id="cocoW" cx=".45" cy=".45" r=".6"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#e9e6dc"/></radialGradient>
<radialGradient id="ber" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#eef7b0"/><stop offset=".6" stop-color="#b6d45a"/><stop offset="1" stop-color="#7c9e2a"/></radialGradient>
<linearGradient id="mul" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#c2413a"/><stop offset=".55" stop-color="#8a1f2c"/><stop offset="1" stop-color="#4a0f1c"/></linearGradient>
<radialGradient id="chk" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#e8bf86"/><stop offset=".6" stop-color="#b9834a"/><stop offset="1" stop-color="#7a5126"/></radialGradient>
<radialGradient id="chkF" cx=".5" cy=".5" r=".6"><stop offset="0" stop-color="#f7b55e"/><stop offset="1" stop-color="#d9832e"/></radialGradient>
<linearGradient id="pear" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#d8352a"/><stop offset=".45" stop-color="#f2a33a"/><stop offset="1" stop-color="#f6dc62"/></linearGradient>
<radialGradient id="pearF" cx=".5" cy=".5" r=".6"><stop offset="0" stop-color="#fffbe8"/><stop offset="1" stop-color="#f1e7b8"/></radialGradient>
<radialGradient id="olG" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#e4e87a"/><stop offset=".6" stop-color="#a8b02c"/><stop offset="1" stop-color="#5f6612"/></radialGradient>
<radialGradient id="olB" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#5b6a4e"/><stop offset=".6" stop-color="#1f2a1a"/><stop offset="1" stop-color="#0b100a"/></radialGradient>
<radialGradient id="shadow" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#000" stop-opacity=".22"/><stop offset="1" stop-color="#000" stop-opacity="0"/></radialGradient>
"""

def shine(cx, cy, rx, ry):
    return f'<ellipse cx="{cx}" cy="{cy}" rx="{rx}" ry="{ry}" fill="#ffffff" fill-opacity=".38"/>'

ART_BODY = {}
FR = {"1/2": "½", "1/4": "¼", "3/4": "¾"}
def uni(v):
    """plain-text value for Illustrator: '1 1/2~2' -> '1½ تا 2'"""
    if v == DASH: return DASH
    def one(t):
        t = t.strip()
        for k, r in FR.items():
            t = t.replace(" " + k, r).replace(k, r)
        return t
    return " تا ".join(one(x) for x in v.split("~"))

def art(kind):
    sh = '<ellipse cx="70" cy="92" rx="54" ry="5.5" fill="#e9eaee"/><ellipse cx="70" cy="92" rx="40" ry="4" fill="#dcdde3"/>'
    g = sh
    if kind == "avocado":
        g += leaf(18, 82, -25, 1.1) + leaf(78, 84, -10, 1.2) + leaf(60, 88, 200, .9)
        g += '<path d="M78 20 C96 6 124 18 120 48 C118 70 98 82 84 74 C66 64 62 34 78 20Z" fill="url(#avo)"/>'
        g += '<path d="M44 24 C62 10 92 24 86 54 C82 76 58 86 44 76 C26 64 28 36 44 24Z" fill="url(#avo)"/>'
        g += shine(90, 26, 9, 4) + shine(54, 30, 9, 4)
        g += '<path d="M66 44 C84 36 104 50 100 72 C96 92 70 96 60 84 C48 70 52 50 66 44Z" fill="#2a5214"/>'
        g += '<path d="M68 48 C83 42 99 54 96 72 C92 88 72 91 63 81 C53 70 57 53 68 48Z" fill="url(#avoF)"/>'
        g += '<circle cx="79" cy="70" r="11" fill="url(#pit)"/>' + shine(75, 65, 4, 2.5)
    elif kind == "persimmon":
        for (cx, cy, r) in [(102, 46, 22), (40, 54, 26), (76, 64, 27)]:
            g += f'<circle cx="{cx}" cy="{cy}" r="{r}" fill="url(#pers)"/>' + shine(cx - r*.35, cy - r*.35, r*.3, r*.18)
            ty = cy - r + 4
            g += (f'<g transform="translate({cx} {ty})"><path d="M0 0 L-14 -4 L-6 2 L-12 9 L0 4 L12 9 L6 2 L14 -4Z" '
                  f'fill="#3f7a22" stroke="#2a5516" stroke-width="1"/><rect x="-2" y="-8" width="4" height="7" rx="1.5" fill="#5a4320"/></g>')
    elif kind == "coconut":
        for i in range(7):
            g += f'<path d="M80 30 Q{60+i*10} {6-i} {44+i*16} {4+i*2}" stroke="#4f9a2e" stroke-width="4" fill="none" stroke-linecap="round"/>'
        g += '<circle cx="92" cy="52" r="34" fill="url(#coco)"/>'
        for i in range(14):
            g += f'<path d="M{66+i*4} {24+(i%3)*3} q6 26 {-2+(i%4)} 58" stroke="#5e3a18" stroke-width=".8" fill="none"/>'
        g += '<ellipse cx="46" cy="66" rx="30" ry="25" fill="#6a4019"/>'
        g += '<ellipse cx="47" cy="64" rx="25" ry="20" fill="url(#cocoW)"/>'
        g += '<ellipse cx="49" cy="64" rx="19" ry="14" fill="#f6f4ee" stroke="#e2ddcf" stroke-width="1"/>'
    elif kind == "ber":
        g += '<path d="M14 86 C40 70 70 60 128 30" stroke="#7a5a2e" stroke-width="3" fill="none"/>'
        g += leaf(36, 40, -60, 1.2) + leaf(98, 16, -20, 1) + leaf(20, 56, 40, 1) + leaf(112, 56, 10, .9)
        for (cx, cy, rx, ry) in [(52, 58, 12, 10), (72, 46, 12, 10), (90, 56, 12, 10), (66, 70, 12, 10),
                                 (110, 40, 11, 9), (86, 74, 12, 10), (40, 74, 11, 9), (104, 64, 11, 9)]:
            g += f'<ellipse cx="{cx}" cy="{cy}" rx="{rx}" ry="{ry}" fill="url(#ber)" stroke="#86a535" stroke-width=".6"/>' + shine(cx-4, cy-4, 3.5, 2)
    elif kind == "mulberry":
        berries = [(26, 56, -18), (34, 44, -12), (30, 68, -4), (44, 54, -8), (40, 34, -20), (52, 66, 4), (56, 42, -6), (62, 56, 8)]
        for (x, y, r) in berries:
            g += f'<g transform="translate({x} {y}) rotate({r})"><rect x="0" y="-7" width="70" height="14" rx="7" fill="url(#mul)"/>'
            for k in range(9):
                g += f'<circle cx="{6+k*7.4}" cy="-3" r="2.4" fill="#b8443f"/><circle cx="{9+k*7.4}" cy="3" r="2.4" fill="#651425"/>'
            g += '<path d="M70 0 l7 -2" stroke="#6b8a2e" stroke-width="2"/></g>'
    elif kind == "chikoo":
        g += leaf(10, 52, -20, 1.1)
        for (cx, cy, rx, ry) in [(42, 62, 26, 24), (104, 58, 24, 22), (70, 42, 22, 20)]:
            g += f'<ellipse cx="{cx}" cy="{cy}" rx="{rx}" ry="{ry}" fill="url(#chk)"/>' + shine(cx-rx*.35, cy-ry*.4, rx*.28, ry*.15)
        g += '<g transform="translate(78 72) rotate(-15)"><ellipse rx="24" ry="17" fill="#8a5a2c"/><ellipse rx="21" ry="14" fill="url(#chkF)"/>'
        g += '<ellipse cx="-3" cy="0" rx="7" ry="3.5" fill="#1d120b"/><ellipse cx="8" cy="-2" rx="5" ry="2.5" fill="#1d120b"/></g>'
        g += '<path d="M104 18 q22 4 30 20 q-20 -2 -30 -20Z" fill="#e7a65a" stroke="#8a5a2c" stroke-width="1"/>'
    elif kind == "pear":
        g += leaf(18, 84, -30, 1.1) + leaf(96, 86, -15, 1.1)
        g += '<path d="M54 8 C62 8 64 22 66 30 C72 44 84 54 82 72 C80 90 36 92 30 74 C26 58 42 44 44 30 C46 20 48 8 54 8Z" fill="url(#pear)"/>'
        g += '<path d="M54 9 q2 -8 6 -10" stroke="#5a3a1a" stroke-width="2.5" fill="none" stroke-linecap="round"/>' + shine(46, 40, 4, 10)
        g += '<path d="M98 30 C106 30 108 42 110 48 C116 58 124 66 122 78 C120 92 84 94 80 80 C76 68 88 58 90 48 C92 40 92 30 98 30Z" fill="#e9c24a"/>'
        g += '<path d="M98 34 C104 34 106 44 107 49 C112 58 119 66 117 77 C115 88 87 89 84 79 C81 69 91 60 93 50 C94 42 94 34 98 34Z" fill="url(#pearF)"/>'
        g += '<ellipse cx="100" cy="68" rx="4" ry="7" fill="none" stroke="#d8c27a" stroke-width="1"/><ellipse cx="98" cy="66" rx="1.5" ry="3" fill="#4a2a12"/><ellipse cx="103" cy="68" rx="1.5" ry="3" fill="#4a2a12"/>'
    elif kind == "olive":
        g += '<path d="M8 46 C40 40 70 38 120 22" stroke="#8a8a6a" stroke-width="2.5" fill="none"/>'
        for (x, y, r) in [(20, 44, -40), (40, 40, 20), (60, 36, -50), (78, 32, 15), (96, 28, -35), (30, 44, 50)]:
            g += (f'<g transform="translate({x} {y}) rotate({r})"><path d="M0 0 C8 -4 24 -4 34 0 C24 4 8 4 0 0Z" fill="#6f8a4a"/>'
                  f'<path d="M0 0 C8 -2 24 -2 34 0" stroke="#c9d6b0" stroke-width=".8" fill="none"/></g>')
        for (cx, cy, k) in [(56, 60, "olG"), (76, 56, "olB"), (96, 60, "olG"), (66, 76, "olG"), (88, 78, "olB"),
                            (110, 74, "olG"), (46, 78, "olB"), (118, 52, "olB"), (78, 90, "olG")]:
            g += f'<ellipse cx="{cx}" cy="{cy}" rx="10" ry="8" fill="url(#{k})"/>' + shine(cx-3, cy-3, 3, 1.6)
    ART_BODY[kind] = g
    return f'<svg class="art" data-kind="{kind}" viewBox="0 0 140 100" xmlns="http://www.w3.org/2000/svg">{g}</svg>'

# ---------------------------------------------------------------- html
body = []
for i, (kind, name, sub, stages, method) in enumerate(ROWS):
    for j, st in enumerate(stages):
        cls = "first" if j == 0 else "second"
        tr = f'<tr class="{cls} {"alt" if i % 2 else ""}">'
        if j == 0:
            subh = f'<span class="sub">{sub}</span>' if sub else ""
            tr += (f'<td class="fruit" rowspan="2"><div class="fname">{name}{subh}</div>{art(kind)}</td>')
        tr += f'<td class="stage">{st[0]}</td>'
        tr += "".join(f'<td class="v" data-txt="{uni(x)}">{val(x)}</td>' for x in st[1:])
        if j == 0:
            tr += f'<td class="method" rowspan="2">{method}</td>'
        body.append(tr + "</tr>")

html = f"""<!DOCTYPE html><html lang="ur" dir="rtl"><head><meta charset="utf-8">
<style>
@font-face {{ font-family: Nastaliq; src: url('file://{FONTS}/NotoNastaliqUrdu-Regular.ttf'); font-weight: 400 500; }}
@font-face {{ font-family: Nastaliq; src: url('file://{FONTS}/NotoNastaliqUrdu-Bold.ttf'); font-weight: 600 700; }}
@font-face {{ font-family: Num; src: url('file://{FONTS}/Roboto-Regular.ttf'); font-weight: 100 900; }}
@page {{ margin: 0; }}
html, body {{ margin: 0; padding: 0; background: #fff; }}
.sheet {{ width: 1240px; padding: 34px 40px 40px; box-sizing: border-box; font-family: Nastaliq, serif; color: #1b1b1b; }}
.unit {{ text-align: center; font-size: 19px; font-weight: 600; color: #1d2a64; margin: 0 0 14px; line-height: 2; }}
.wrap {{ border: 2px solid #1d2a64; border-radius: 22px; overflow: hidden; }}
table {{ width: 100%; border-collapse: collapse; table-layout: fixed; }}
col.c-fruit {{ width: 150px; }} col.c-stage {{ width: 128px; }} col.c-fym {{ width: 106px; }}
col.c-v {{ width: 96px; }} col.c-method {{ width: auto; }}
thead th {{ background: #1d2b6b; color: #fff; font-weight: 700; font-size: 16px; line-height: 1.9;
  padding: 10px 6px 14px; border-left: 1.5px solid #8f9bd0; border-bottom: 5px solid #ee7a2c; vertical-align: middle; }}
thead th:last-child {{ border-left: none; }}
thead th.big {{ font-size: 23px; }}
thead th .ya {{ font-size: 24px; display: inline-block; margin: 0 4px; vertical-align: middle; }}
thead th .pair {{ display: inline-block; vertical-align: middle; font-size: 14px; line-height: 1.7; }}
td {{ border: 1.4px solid #1d2a64; border-top-color: #9aa2c4; vertical-align: middle; text-align: center; }}
tr:first-child td, tr.first td {{ border-top-color: #1d2a64; }}
tr.first td.v, tr.first td.stage {{ border-bottom-color: #9aa2c4; }}
tr.alt td {{ background: #f5f7fc; }}
td:first-child {{ border-right: none; }} td:last-child {{ border-left: none; }}
tbody tr:last-child td {{ border-bottom: none; }}
td.fruit {{ padding: 6px 8px 8px; }}
.fname {{ font-size: 24px; font-weight: 700; line-height: 2; color: #111; text-align: right; padding-right: 12px; white-space: nowrap; }}
.fname .sub {{ display: block; font-size: 12px; font-weight: 400; line-height: 1.6; margin-top: 8px; }}
svg.art {{ display: block; width: 128px; height: 92px; margin: 4px auto 0; }}
td.stage {{ font-size: 15px; line-height: 1.9; padding: 8px 6px; }}
td.v {{ font-family: Num, sans-serif; font-size: 19px; padding: 8px 4px; white-space: nowrap; }}
td.v .ta {{ font-family: Nastaliq; font-size: 16px; margin: 0 6px; }}
.n {{ display: inline-flex; align-items: center; direction: ltr; unicode-bidi: isolate; vertical-align: middle; }}
.fr {{ display: inline-flex; flex-direction: column; align-items: center; font-size: 12px; line-height: 1.05; margin-left: 1px; }}
.fr span:first-child {{ border-bottom: 1px solid currentColor; padding: 0 1px; }}
.dash {{ display: inline-block; width: 18px; border-top: 2px solid #222; vertical-align: middle; }}
td.method {{ font-size: 15.5px; line-height: 2.25; text-align: justify; text-align-last: right; padding: 10px 16px 14px; }}
</style></head><body><div class="sheet">
<div class="unit">(مقدار: کلوگرام فی پودا سالانہ)</div>
<div class="wrap"><table>
<colgroup><col class="c-fruit"><col class="c-stage"><col class="c-fym"><col class="c-v"><col class="c-v"><col class="c-v"><col class="c-v"><col class="c-method"></colgroup>
<thead><tr>
<th class="big">پھل</th><th class="big">مراحل</th><th>گوبر کی گلی<br>سڑی کھاد</th><th>سونا یوریا</th>
<th>سونا<br>ڈی اے پی</th>
<th colspan="2"><span class="pair">سونا<br>ایس او پی</span><span class="ya">یا</span><span class="pair">سونا<br>ایم او پی</span></th>
<th>کھادوں کا طریقہ استعمال</th></tr></thead>
<tbody>{"".join(body)}</tbody></table></div></div>
<svg width="0" height="0" style="position:absolute"><defs>{DEFS}</defs></svg>
</body></html>"""
OUT.write_text(html, encoding="utf-8")
if len(sys.argv) > 2:  # standalone vector art files for Illustrator
    d = pathlib.Path(sys.argv[2]); d.mkdir(parents=True, exist_ok=True)
    for k, g in ART_BODY.items():
        (d / f"{k}.svg").write_text(f'<?xml version="1.0" encoding="UTF-8"?>\n<svg xmlns="http://www.w3.org/2000/svg" width="140" height="100" viewBox="0 0 140 100"><defs>{DEFS}</defs>{g}</svg>', encoding="utf-8")
print("wrote", OUT)
