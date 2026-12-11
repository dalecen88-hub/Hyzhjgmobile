const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const { chromium } = require('playwright');
const base = pathToFileURL(path.resolve('html/index.html')).href;
(async () => {
  const browser = await chromium.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true,args:['--no-sandbox']});
  try {
    for (const width of [320,390,430]) {
      const page=await browser.newPage({viewport:{width,height:844},isMobile:true,hasTouch:true,reducedMotion:'reduce'});
      const errors=[];
      page.on('pageerror',e=>errors.push(e.message));
      page.on('requestfailed',req=>errors.push(req.url()));
      await page.goto(base+'#/mobile/profile');
      const top=page.locator('.hy-profile-top');
      await top.waitFor();
      const view=await top.evaluate(async top=>{
        const cover=top.querySelector('.hy-profile-cover');
        const stats=top.querySelector('.mobile-profile-stats');
        const identity=cover.querySelector('.mobile-profile-card');
        const boundary=cover.getBoundingClientRect();
        const columns=stats.getBoundingClientRect();
        const style=getComputedStyle(cover,'::before');
        const asset=new Image();
        asset.src=style.backgroundImage.slice(5,-2);
        await asset.decode();
        return {cover:[boundary.left,boundary.right,boundary.top], corners:getComputedStyle(cover).borderBottomLeftRadius,
          spans:columns.top < boundary.bottom && columns.bottom > boundary.bottom,
          topGap:Math.round(boundary.bottom-columns.top),
          art:asset.naturalWidth,
          stats:[...stats.querySelectorAll('button span')].map(e=>e.textContent),
          numbers:[...stats.querySelectorAll('button strong')].every(e=>/^\d+$/.test(e.textContent)),
          identity:identity.innerText,
          title:getComputedStyle(cover.querySelector('h1')).color,
          width:top.scrollWidth};
      });
      assert.deepEqual(view.cover,[0,width,0]);
      assert.equal(view.corners,'50% 19%');
      assert(view.spans && view.topGap===55);
      assert.equal(view.art,750);
      assert.deepEqual(view.stats,['采集记录','待审核','已通过']);
      assert(view.numbers);
      assert(view.identity.includes('系统管理员') && view.identity.includes('汉源县文化体育和旅游局'));
      assert.equal(view.title,'rgb(255, 255, 255)');
      assert.equal(view.width,width);
      if(width===390){
        fs.mkdirSync('.work/profile-cover-qa',{recursive:true});
        await page.screenshot({path:'.work/profile-cover-qa/profile-390.png',animations:'disabled'});
      }
      await page.getByRole('button',{name:'账号信息',exact:true}).click();
      await page.getByRole('dialog',{name:'账号信息'}).waitFor();
      await page.getByRole('button',{name:'关闭弹窗'}).click();
      await page.getByRole('button',{name:'修改密码',exact:true}).click();
      await page.getByRole('dialog',{name:'修改密码'}).waitFor();
      await page.getByRole('button',{name:'关闭弹窗'}).click();
      const accountCard=page.locator('.mobile-profile-stats');
      await accountCard.getByRole('button',{name:/待审核/}).click();
      await page.waitForURL('**/mobile/collect');
      await page.locator('[data-page="/mobile/collect"] .mobile-header').waitFor();
      await page.getByRole('button',{name:'返回上一页'}).click();
      await page.waitForURL('**/mobile/profile');
      await page.getByRole('button',{name:'退出登录'}).click();
      await page.waitForURL('**/mobile/login');
      assert.deepEqual(errors,[]);
      console.log(width,view.topGap,view.stats.join(','));
      await page.close();
    }
  } finally { await browser.close(); }
})().catch(e=>{console.error(e);process.exit(1);});

