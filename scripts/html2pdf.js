// Convertit des pages HTML en PDF A4 avec Chromium (Playwright)
const { chromium } = require('playwright');
const jobs = require(require('path').resolve(process.argv[2]));
(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage();
  for (const [html, pdf] of jobs) {
    await page.goto('file://' + html, { waitUntil: 'load' });
    await page.pdf({
      path: pdf, format: 'A4', printBackground: true,
      margin: { top: '16mm', bottom: '16mm', left: '14mm', right: '14mm' },
      displayHeaderFooter: true, headerTemplate: '<span></span>',
      footerTemplate: '<div style="font-size:8px;width:100%;text-align:center;color:#64748b">Page <span class="pageNumber"></span> / <span class="totalPages"></span></div>'
    });
    console.log('PDF :', pdf);
  }
  await browser.close();
})();
