const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const { chromium } = require('playwright');
const base = pathToFileURL(path.resolve('html/index.html')).href;
for (const [source, target] of [
  ['首页客流接近预警值背景.png','home-alert.png'],
  ['首页数据报告背景.png','home-report.png']
]) {
  assert(fs.readFileSync('html/images/'+target).equals(fs.readFileSync('参考素材/'+source)));
}
(async () => {
  const browser = await chromium.launch({
    executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',
    headless:true, args:['--no-sandbox','--disable-gpu']
  });
  try {
    for (const width of [320,390,430]) {
      const page = await browser.newPage({viewport:{width,height:844},isMobile:true,hasTouch:true,reducedMotion:'reduce'});
      const errors = [];
      page.on('pageerror',e=>errors.push(e.message));
      page.on('requestfailed',req=>errors.push(req.url()));
      await page.goto(base+'#/mobile/home');
      await page.locator('.hy-home-top').waitFor();
      const geometry = await page.evaluate(async () => {
        const cs = el => getComputedStyle(el);
        const banner = document.querySelector('.hy-home-top');
        const todos = document.querySelector('.mobile-todo-list');
        const todoSection = todos.closest('.mobile-section');
        const todoHeading = todoSection.querySelector('.mobile-section-heading');
        const alert = document.querySelector('.mobile-alert-card');
        const report = document.querySelector('.mobile-report-entry');
        const cards = await Promise.all([alert,report].map(async card => {
          const url = cs(card).backgroundImage.match(/url\("(.+)"\)/)[1];
          const img = new Image();
          img.src = url;
          await img.decode();
          const arrow = card.querySelector('.hy-home-card-title svg');
          const rect = card.getBoundingClientRect();
          return { src:url.split('/').pop(), size:img.naturalWidth, radius:cs(card).borderRadius,
            hasArrow:!!arrow, arrowRight:arrow.getBoundingClientRect().right, cardRight:rect.right,
            directIcon:card.querySelectorAll(':scope > svg').length };
        }));
        return {
          pageWidth:document.documentElement.scrollWidth,
          banner:[cs(banner).borderTopLeftRadius,cs(banner).borderTopRightRadius,cs(banner).borderBottomRightRadius,cs(banner).borderBottomLeftRadius],
          todoRadius:cs(todoSection).borderRadius,
          todoGap:Math.round(todos.getBoundingClientRect().top - todoHeading.getBoundingClientRect().bottom),
          todoRow:Math.round(todos.firstElementChild.getBoundingClientRect().height),
          cards
        };
      });
      assert.deepEqual(geometry.banner,['0px','0px',geometry.todoRadius,geometry.todoRadius]);
      assert.equal(geometry.pageWidth,width);
      assert.equal(geometry.todoGap,4);
      assert(geometry.todoRow>=44 && geometry.todoRow<70);
      assert.deepEqual(geometry.cards.map(c=>c.src),['home-alert.png','home-report.png']);
      for (const card of geometry.cards) {
        assert.equal(card.radius,geometry.todoRadius);
        assert.equal(card.size,750);
        assert(card.hasArrow && card.directIcon===0 && card.arrowRight < card.cardRight-20);
      }
      if(width===390) {
        fs.mkdirSync('.work/home-cards-qa',{recursive:true});
        await page.screenshot({path:'.work/home-cards-qa/home-390.png',animations:'disabled',fullPage:true});
      }
      await page.locator('.mobile-alert-card').click();
      await page.waitForURL('**/mobile/flow');
      await page.goBack();
      await page.locator('.mobile-report-entry').click();
      await page.waitForURL('**/mobile/reports');
      await page.goBack();
      await page.getByRole('button',{name:/移动采集待审核/}).click();
      await page.waitForURL('**/mobile/collect');
      assert.deepEqual(errors,[]);
      console.log(width,geometry);
      await page.close();
    }
  } finally {
    await browser.close();
  }
})().catch(e=>{console.error(e);process.exit(1);});

