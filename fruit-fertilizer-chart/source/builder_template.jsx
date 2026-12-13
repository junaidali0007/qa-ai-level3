/*  Fruit fertilizer chart - native Illustrator builder
    -------------------------------------------------------------
    1. Install the fonts in the "fonts" folder (NotoNastaliqUrdu-Regular, NotoNastaliqUrdu-Bold, Roboto-Regular)
       and restart Illustrator.
    2. Illustrator > File > Scripts > Other Script...  and choose this file.
       (Keep the "art" folder next to this script.)
    3. When the build finishes: File > Save As > Adobe Illustrator (.ai).
    Every table line, colour block, illustration and text frame is a separate, editable object on named layers.
*/
#target illustrator
(function () {
    var D = /*__DATA__*/null;
    var here = File($.fileName).parent;

    function hex(c) {
        var col = new RGBColor();
        col.red = parseInt(c.substr(1, 2), 16); col.green = parseInt(c.substr(3, 2), 16); col.blue = parseInt(c.substr(5, 2), 16);
        return col;
    }
    function findFont(ps) {
        try { return app.textFonts.getByName(ps); } catch (e) {}
        var want = ps.toLowerCase().replace(/[^a-z]/g, "");
        for (var i = 0; i < app.textFonts.length; i++) {
            var f = app.textFonts[i];
            if (f.name.toLowerCase().replace(/[^a-z]/g, "") === want) return f;
        }
        return null;
    }
    var fonts = { reg: findFont(D.fonts.reg), bold: findFont(D.fonts.bold), num: findFont(D.fonts.num) };
    var missing = [];
    for (var k in fonts) if (!fonts[k]) missing.push(D.fonts[k]);
    if (missing.length) {
        if (!confirm("These fonts are not installed:\n  " + missing.join("\n  ") +
            "\n\nInstall them from the 'fonts' folder and restart Illustrator for correct Urdu text.\nContinue anyway?")) return;
    }
    var FONTMAP = {}; FONTMAP[D.fonts.reg] = fonts.reg; FONTMAP[D.fonts.bold] = fonts.bold; FONTMAP[D.fonts.num] = fonts.num;

    var doc = app.documents.add(DocumentColorSpace.RGB, D.W, D.H);
    doc.artboards[0].artboardRect = [0, 0, D.W, -D.H];
    doc.rulerOrigin = [0, 0];

    function layer(name) { var l = doc.layers.add(); l.name = name; return l; }
    // created bottom-up: each new layer goes on top
    var LTable = layer("Table"), LArt = layer("Illustrations"), LText = layer("Text");
    try { doc.layers.getByName("Layer 1").remove(); } catch (e) {}

    // ---------------------------------------------------------- table (clipped by rounded frame)
    var tbl = LTable.groupItems.add(); tbl.name = "Table cells";
    for (var i = 0; i < D.rects.length; i++) {
        var r = D.rects[i];
        var pr = tbl.pathItems.rectangle(-r.y, r.x, r.w, r.h);
        pr.name = r.name; pr.stroked = false; pr.filled = true; pr.fillColor = hex(r.fill);
    }
    for (i = 0; i < D.lines.length; i++) {
        var L = D.lines[i];
        var pl = tbl.pathItems.add();
        pl.setEntirePath([[L.x1, -L.y1], [L.x2, -L.y2]]);
        pl.name = L.name; pl.filled = false; pl.stroked = true; pl.strokeWidth = L.w; pl.strokeColor = hex(L.color);
    }
    var F = D.frame;
    var clip = tbl.pathItems.roundedRectangle(-F.y, F.x, F.w, F.h, F.r, F.r);
    clip.move(tbl, ElementPlacement.PLACEATBEGINNING);
    tbl.clipped = true;
    clip.clipping = true;
    var fr = LTable.pathItems.roundedRectangle(-F.y, F.x, F.w, F.h, F.r, F.r);
    fr.name = "Frame"; fr.filled = false; fr.stroked = true; fr.strokeWidth = 1.5; fr.strokeColor = hex(D.navy);

    // ---------------------------------------------------------- illustrations (vector SVG, embedded)
    for (i = 0; i < D.arts.length; i++) {
        var a = D.arts[i], f = File(here + "/art/" + a.kind + ".svg");
        if (!f.exists) continue;
        var g = null;
        try { g = LArt.groupItems.createFromFile(f); }
        catch (e) { try { g = LArt.placedItems.add(); g.file = f; g.embed(); g = null; } catch (e2) {} }
        if (!g) continue;
        g.name = a.kind;
        var sc = Math.min(a.w / g.width, a.h / g.height) * 100;
        g.resize(sc, sc);
        g.position = [a.x + (a.w - g.width) / 2, -(a.y + (a.h - g.height) / 2)];
    }

    // ---------------------------------------------------------- text
    function urduPara(tr) {
        var pa = tr.paragraphAttributes;
        try { pa.composerEngine = ComposerEngineType.adornmentComposer; } catch (e) {}   // World-Ready composer
        try { pa.paragraphDirection = ParagraphDirectionType.RIGHTTOLEFT_DIRECTION; } catch (e) {}
    }
    function style(tr, t) {
        var ca = tr.characterAttributes;
        if (FONTMAP[t.font]) ca.textFont = FONTMAP[t.font];
        ca.size = t.size;
        ca.fillColor = hex(t.color);
    }
    var AR = /[؀-ۿﭐ-﷿ﹰ-﻿]/;

    for (i = 0; i < D.texts.length; i++) {
        var t = D.texts[i], tf;
        if (t.kind === "area") {
            var b = t.box;
            var box = LText.pathItems.rectangle(-b.y, b.x, b.w, b.h);
            tf = LText.textFrames.areaText(box);
            tf.contents = t.text;
            style(tf.textRange, t); urduPara(tf.textRange);
            try { tf.textRange.paragraphAttributes.justification = Justification.FULLJUSTIFYLASTLINERIGHT; }
            catch (e) { tf.textRange.paragraphAttributes.justification = Justification.RIGHT; }
            tf.textRange.characterAttributes.autoLeading = false;
            tf.textRange.characterAttributes.leading = t.leading;
            try { tf.firstBaseline = FirstBaselineType.LEADING; } catch (e) {}
            // shrink slightly if the paragraph does not fit its cell
            for (var guard = 0; guard < 12; guard++) {
                var shown = 0;
                for (var li = 0; li < tf.lines.length; li++) shown += tf.lines[li].characters.length;
                if (shown >= tf.characters.length - 1) break;
                tf.textRange.characterAttributes.size *= 0.97;
                tf.textRange.characterAttributes.leading *= 0.97;
            }
            tf.name = t.name;
            continue;
        }
        for (var j = 0; j < t.lines.length; j++) {
            var ln = t.lines[j];
            tf = LText.textFrames.pointText([ln.cx, -ln.base]);
            tf.contents = ln.text;
            style(tf.textRange, t);
            tf.textRange.paragraphAttributes.justification = Justification.CENTER;
            if (t.kind === "value") {
                if (AR.test(ln.text)) {
                    // left-to-right line (keeps 1½ intact); World-Ready composer still shapes the Urdu word
                    try { tf.textRange.paragraphAttributes.composerEngine = ComposerEngineType.adornmentComposer; } catch (e) {}
                    for (var c = 0; c < tf.characters.length; c++) {
                        var ch = tf.characters[c];
                        if (AR.test(ch.contents) && fonts.reg) { ch.characterAttributes.textFont = fonts.reg; ch.characterAttributes.size = t.size * 16 / 19; }
                    }
                }
            } else {
                urduPara(tf.textRange);
            }
            tf.name = t.name;
        }
    }
    LTable.locked = false;
    app.redraw();
    alert("Chart built: " + D.texts.length + " text items on layer 'Text'.\nNow use File > Save As > Adobe Illustrator (.ai).");
})();
