// node render.js <html> <out.pdf> <preview.png>
const { chromium } = require('playwright');
(async () => {
  const [html, pdf, png] = process.argv.slice(2);
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1240, height: 1000 }, deviceScaleFactor: 2 });
  await p.goto('file://' + html);
  await p.evaluate(() => document.fonts.ready);
  const h = await p.evaluate(() => Math.ceil(document.querySelector('.sheet').getBoundingClientRect().height));
  await p.setViewportSize({ width: 1240, height: h });
  if (png) await p.screenshot({ path: png, fullPage: true });
  await p.pdf({ path: pdf, width: '1240px', height: h + 'px', printBackground: true, pageRanges: '1' });
  console.log('height', h);
  await b.close();
})();
