// node extract.js <chart.html> <layout.json>  — dumps geometry/text of the rendered chart (CSS px)
const { chromium } = require('playwright');
const fs = require('fs');
(async () => {
  const [html, out] = process.argv.slice(2);
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1240, height: 1600 } });
  await p.goto('file://' + html);
  await p.evaluate(() => document.fonts.ready);
  const data = await p.evaluate(() => {
    const R = el => { const r = el.getBoundingClientRect(); return { x: r.left, y: r.top, w: r.width, h: r.height }; };
    const cs = el => getComputedStyle(el);
    const txt = el => el.innerText.replace(/\s*\n\s*/g, '\n').trim();

    // split an element's text into rendered lines: [{text, x0, x1, top, h}]
    const lines = (el) => {
      const out = [];
      const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
      let n; const words = [];
      while ((n = walker.nextNode())) {
        const re = /\S+/g; let m;
        while ((m = re.exec(n.data))) {
          const rg = document.createRange(); rg.setStart(n, m.index); rg.setEnd(n, m.index + m[0].length);
          const rs = [...rg.getClientRects()]; if (!rs.length) continue;
          const r = rs[0]; words.push({ t: m[0], x0: Math.min(...rs.map(q => q.left)), x1: Math.max(...rs.map(q => q.right)), top: r.top, h: r.height });
        }
      }
      for (const w of words) {
        let L = out.find(l => Math.abs(l.top - w.top) < 4);
        if (!L) { L = { words: [], x0: w.x0, x1: w.x1, top: w.top, h: w.h }; out.push(L); }
        L.words.push(w.t); L.x0 = Math.min(L.x0, w.x0); L.x1 = Math.max(L.x1, w.x1);
      }
      return out.map(l => ({ text: l.words.join(' '), x0: l.x0, x1: l.x1, top: l.top, h: l.h }));
    };
    const o = { sheet: R(document.querySelector('.sheet')), wrap: R(document.querySelector('.wrap')) };
    const u = document.querySelector('.unit');
    o.unit = { rect: R(u), text: txt(u), lines: lines(u), size: parseFloat(cs(u).fontSize), color: cs(u).color };
    o.header = [];
    document.querySelectorAll('thead th').forEach(th => {
      const c = cs(th);
      const h = { rect: R(th), bg: c.backgroundColor, size: parseFloat(c.fontSize), parts: [] };
      const kids = th.querySelectorAll('.pair, .ya');
      if (kids.length) kids.forEach(k => h.parts.push({ text: txt(k), rect: R(k), size: parseFloat(cs(k).fontSize), lines: lines(k) }));
      else h.parts.push({ text: txt(th), rect: R(th), size: h.size, lines: lines(th) });
      o.header.push(h);
    });
    o.cells = [];
    document.querySelectorAll('tbody td').forEach(td => {
      const c = cs(td), tr = td.parentElement;
      const cell = { cls: td.className, rowCls: tr.className, rect: R(td), bg: c.backgroundColor,
        pad: { t: parseFloat(c.paddingTop), r: parseFloat(c.paddingRight), b: parseFloat(c.paddingBottom), l: parseFloat(c.paddingLeft) },
        size: parseFloat(c.fontSize), lineHeight: parseFloat(c.lineHeight) };
      if (td.classList.contains('fruit')) {
        const fn = td.querySelector('.fname'), sub = fn.querySelector('.sub');
        const nameNode = [...fn.childNodes].find(n => n.nodeType === 3);
        const rg = document.createRange(); rg.selectNodeContents(nameNode);
        const nr = rg.getBoundingClientRect();
        cell.name = { text: nameNode.textContent.trim(), rect: { x: nr.left, y: nr.top, w: nr.width, h: nr.height }, size: parseFloat(cs(fn).fontSize) };
        if (sub) cell.sub = { text: sub.textContent.trim(), rect: R(sub), size: parseFloat(cs(sub).fontSize), lines: lines(sub) };
        const sv = td.querySelector('svg.art');
        cell.art = { kind: sv.dataset.kind, rect: R(sv) };
      } else if (td.classList.contains('v')) {
        cell.text = td.dataset.txt;
      } else {
        cell.text = txt(td); cell.lines = lines(td);
      }
      o.cells.push(cell);
    });
    return o;
  });
  fs.writeFileSync(out, JSON.stringify(data, null, 1));
  console.log('cells', data.cells.length, 'header', data.header.length, 'sheet', data.sheet);
  await b.close();
})();
