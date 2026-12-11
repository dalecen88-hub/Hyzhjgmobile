const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const { chromium } = require('playwright');
const fileUrl = pathToFileURL(path.resolve('html/index.html')).href;
assert(fs.readFileSync('html/images/home-top.png').equals(fs.readFileSync('参考素材/首页顶部全屏背景图.png')));

(async () => {
  const browser = await chromium.launch({
    executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe',
    headless: true, args: ['--no-sandbox', '--disable-gpu']
  });
  try {
    for (const width of [320,390,430]) {
      const page = await browser.newPage({ viewport: { width, height: 844 }, locale: 'zh-CN', reducedMotion: 'reduce', isMobile: true, hasTouch: true });
      const errors = [];
      page.on('pageerror', error => errors.push(error.message));
      page.on('requestfailed', request => errors.push(request.url()));
      await page.goto(fileUrl);
      assert(await page.locator('.hy-login-brand .hy-official-logo').isVisible());
      await page.getByRole('button', { name: '登录', exact: true }).click();
      await page.getByRole('heading', { name:'汉源文旅综合监管', exact: true }).waitFor();
      const result = await page.locator('.hy-home-top').evaluate(async top => {
        const header = top.querySelector('.mobile-header');
        const hero = top.querySelector('.mobile-home-hero');
        const title = header.querySelector('h1');
        const bell = header.querySelector('.mobile-icon-button svg');
        const box = top.getBoundingClientRect();
        const headerBox = header.getBoundingClientRect();
        const titleBox = title.getBoundingClientRect();
        const style = getComputedStyle(top);
        const url = style.backgroundImage.match(/url\("(.+)"\)/)[1];
        const img = new Image();
        img.src = url;
        await img.decode();
        return {
          left: box.left, right: box.right, top: box.top,
          header: headerBox.top, includesHero: hero.getBoundingClientRect().bottom <= box.bottom,
          title: getComputedStyle(title).color, bell: getComputedStyle(bell).stroke,
          centered: Math.abs((titleBox.left + titleBox.right - box.left - box.right)/2) < 1,
          logo: !!header.querySelector('img'), size: style.backgroundSize, image: img.naturalWidth,
          transparent: [header, hero].every(e=>getComputedStyle(e).backgroundColor==='rgba(0, 0, 0, 0)'),
          pageWidth: document.documentElement.scrollWidth
        };
      });
      assert.deepEqual(result,{left:0,right:width,top:0,header:0,includesHero:true,title:'rgb(255, 255, 255)',bell:'rgb(255, 255, 255)',centered:true,logo:false,size:'cover',image:750,transparent:true,pageWidth:width});
      if (width === 390) {
        fs.mkdirSync('.work/full-bleed-home-qa',{recursive:true});
        await page.screenshot({path:'.work/full-bleed-home-qa/home-390.png',animations:'disabled'});
      }
      await page.getByRole('button', { name: '查看通知' }).click();
      await page.waitForURL('**/mobile/publish'); await page.locator('[data-page="/mobile/publish"] .mobile-header h1').waitFor();
      assert.equal(await page.locator('.mobile-header h1').evaluate(e=>getComputedStyle(e).color),'rgb(32, 37, 45)');
      await page.getByRole('button', { name: '返回上一页' }).click();
      await page.waitForURL('**/mobile/home'); await page.locator('.hy-home-top').waitFor();
      await page.getByRole('button', { name: /28,642/ }).click();
      await page.waitForURL('**/mobile/flow');
      assert.deepEqual(errors,[]);
      await page.close();
    }
    console.log('Verified original background, edge-to-edge layout, white centered title and notification, no home logo, login logo and working navigation at 320, 390 and 430 pixels.');
  } finally { await browser.close(); }
})().catch(error=>{console.error(error);process.exit(1);});

