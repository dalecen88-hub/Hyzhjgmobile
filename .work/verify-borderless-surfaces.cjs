const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const { chromium } = require('playwright');
const pages=JSON.parse(fs.readFileSync('html/pages.json'));
const selector = [
  '.mobile-section','.mobile-alert-card','.mobile-report-entry','.hy-stat-card',
  '.mobile-map-canvas','.hy-video-stage','.mobile-warning-banner','.mobile-inline-stats',
  '.mobile-flow-thresholds > div','.mobile-notice-list > button','.mobile-collection-scope',
  '.mobile-collection-records > button','.mobile-content .mobile-form','.mobile-profile-stats',
  '.mobile-settings-list','.mobile-report-card','.mobile-report-filter','.mobile-report-metrics > div',
  '.mobile-report-source','.hy-login-panel','.mobile-search','.mobile-select-field',
  '.hy-analysis-intro','.mobile-ticket-summary','.mobile-profile-card','.mobile-report-hero',
  '.mobile-report-detail-intro','.mobile-sentiment-summary','.mobile-complaint-stats','.mobile-flow-hero'
].join(',');

(async () => {
  const browser = await chromium.launch({
    executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',
    headless:true, args:['--no-sandbox','--disable-gpu']
  });
  try {
    const page = await browser.newPage({viewport:{width:390,height:844},reducedMotion:'reduce'});
    const errors=[];
    page.on('pageerror',e=>errors.push(e.message));
    page.on('requestfailed',r=>errors.push(r.url()));
    const base=pathToFileURL(path.resolve('html/index.html')).href;
    const checked = new Set();
    async function verify(sel, route) {
      const result = await page.locator(sel).evaluateAll(nodes => nodes.filter(n=>n.getClientRects().length).map(el => {
        const s = getComputedStyle(el);
        return {name:el.className || el.parentElement.className || el.tagName,
          border:[s.borderTopWidth,s.borderRightWidth,s.borderBottomWidth,s.borderLeftWidth],
          shadow:s.boxShadow, outline:s.outlineStyle};
      }));
      assert(result.length>0,route+' has no content surfaces');
      for(const el of result) {
        assert.deepEqual(el.border,['0px','0px','0px','0px'],route+' '+el.name);
        assert.notEqual(el.shadow,'none',route+' '+el.name+' needs shadow');
        assert(!el.shadow.includes('inset'),route+' '+el.name+' has an inset stroke');
        checked.add(el.name);
      }
      return result.length;
    }

    let count=0, surfaces=0;
    for (const width of [320,390,430]) {
      await page.setViewportSize({width,height:844});
      for (const {path:route} of pages) {
        await page.goto(base+'#'+route);
        await page.waitForSelector(route.endsWith('/login')?'.hy-login-hero':'.mobile-header');
        surfaces += await verify(selector,route);
        assert((await page.evaluate(()=>document.documentElement.scrollWidth)) <= width, route+' overflow');
        count++;
      }
    }

    const border = async s => page.locator(s).first().evaluate(el=>getComputedStyle(el).borderTopWidth);
    await page.goto(base+'#/mobile/login');
    assert.equal(await border('.hy-login-input'),'1px');
    await page.goto(base+'#/mobile/analysis');
    await page.locator('.hy-stat-card').first().hover();
    await verify('.hy-stat-card','analysis hover');
    await page.goto(base+'#/mobile/publish');
    await page.getByRole('button',{name:'发布信息',exact:true}).first().click();
    await verify('.mobile-form','publish form');
    assert.equal(await border('.mobile-form input'),'1px');
    await page.goto(base+'#/mobile/collect');
    await page.getByRole('button',{name:'采集记录',exact:true}).click();
    await verify('.mobile-collection-records > button','collection records');
    await page.goto(pathToFileURL(path.resolve('html/pages.html')).href);
    await verify('section a, aside','directory');
    assert.deepEqual(errors,[]);
    console.log(JSON.stringify({routes:pages.length,viewports:count,instances:surfaces,styles:checked.size,errors}));
  } finally {
    await browser.close();
  }
})().catch(e=>{console.error(e);process.exit(1);});

