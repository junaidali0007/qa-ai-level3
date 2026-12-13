# Fruit fertilizer chart (پھلوں کے لیے کھادوں کی سفارشات) — vector recreation

| File | Use |
|---|---|
| `Fruit_Fertilizer_Chart.ai` | Open in Adobe Illustrator (PDF-compatible .ai). 100% vector, all text outlined — no fonts needed, no raster images. |
| `Fruit_Fertilizer_Chart_outlined.pdf` | Same artwork as a print-ready PDF. |
| `Fruit_Fertilizer_Chart_outlined.svg` | Same artwork as SVG (web / other vector tools). |
| `Fruit_Fertilizer_Chart_live-text.pdf` | Version with real (selectable) Urdu text, Noto Nastaliq Urdu embedded. |
| `Fruit_Fertilizer_Chart_preview.png` | 200 dpi preview. |
| `source/` | Generator (`gen.py` + Chromium/Playwright scripts) and fonts (SIL OFL) to change text or numbers and re-export. |

Artboard: 930 × 1192 pt (328 × 420 mm). Fonts: Noto Nastaliq Urdu (Urdu), Roboto (numerals).

Fruit pictures are redrawn as vector illustrations (the photos in the source scan were low resolution).
The partial footnote strip at the bottom of the source image was cut off and illegible, so it is not included.

Rebuild: `python3 source/gen.py chart.html && node source/render.js $PWD/chart.html $PWD/chart.pdf $PWD/preview.png`
