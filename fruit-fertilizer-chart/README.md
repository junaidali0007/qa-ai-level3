# Fruit fertilizer chart (پھلوں کے لیے کھادوں کی سفارشات): vector recreation

## Editable version (`editable/`)

**Step 1: install the fonts** in `editable/fonts/` (double-click each, then Install), then restart Illustrator:
`NotoNastaliqUrdu-Regular.ttf`, `NotoNastaliqUrdu-Bold.ttf`, `Roboto-Regular.ttf` (free, SIL Open Font License).

**Option A: native Illustrator file (recommended)**
1. In Illustrator: **File > Scripts > Other Script…** and pick `editable/Build_Fruit_Chart_in_Illustrator.jsx`
   (keep the `art` folder next to it).
2. The script builds the chart in a new document in a few seconds.
3. **File > Save As > Adobe Illustrator (.ai)**.

You get named layers: **Table** (each cell fill and each line is its own path, clipped by the rounded frame),
**Illustrations** (8 vector fruit drawings, fully editable), and **Text** (every label, number and paragraph is live text;
the method paragraphs are area-text boxes that reflow when you edit them).
Urdu frames use the World-Ready (Middle Eastern) composer with right-to-left paragraph direction.

**Option B: open `editable/Fruit_Fertilizer_Chart_editable.svg` directly** in Illustrator (or Inkscape/Figma).
All text is live, one text object per line. Use this if you cannot run scripts.

> Tip: if Urdu letters look disconnected after editing, select the text and choose
> Paragraph panel menu > **Middle Eastern & South Asian Every-line Composer**, and set the paragraph direction to right-to-left.

## Print-ready (non-editable) files

| File | Use |
|---|---|
| `Fruit_Fertilizer_Chart_outlined.ai` / `_outlined.pdf` / `_outlined.svg` | 100% vector, text converted to outlines. Opens identically anywhere, no fonts needed. |
| `Fruit_Fertilizer_Chart_live-text.pdf` | PDF with selectable text. |
| `Fruit_Fertilizer_Chart_preview.png` | 200 dpi preview. |

Artboard: 930 × 1192 pt (328 × 420 mm).
The footnote strip at the bottom of the source image was cut off and illegible, so it is not included.

## Regenerating (`source/`)
```
python3 source/gen.py chart.html art              # layout + art/*.svg
node source/extract.cjs $PWD/chart.html layout.json
python3 source/build_editable.py layout.json art chart.svg build.jsx
```
