const { chromium } = require('playwright');
(async () => {
  const [svg, pdf, png] = process.argv.slice(2);
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1240, height: Math.ceil(Number(process.argv[5])) } });
  await p.goto('file://' + svg);
  
  await p.screenshot({ path: png });
  await p.pdf({ path: pdf, width: '1240px', height: process.argv[5] + 'px', printBackground: true, pageRanges: '1' });
  await b.close();
})();
