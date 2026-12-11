const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const { chromium } = require('playwright');
const base = pathToFileURL(path.resolve('html/index.html')).href;
const pages = JSON.parse(fs.readFileSync('html/pages.json'));
const theme = 'rgb(23, 113, 245)';
const selectorLabels = new Set();

(async () => {
  const browser = await chromium.launch({
    executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe',
    headless: true, args: ['--no-sandbox', '--disable-gpu']
  });
  try {
    const page = await browser.newPage({ viewport: { width: 390, height: 844 }, locale: 'zh-CN', reducedMotion: 'reduce' });
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    page.on('requestfailed', req => errors.push(req.url() + ' ' + req.failure().errorText));
    page.on('console', msg => { if (msg.type() === 'error') errors.push(msg.text()); });
    page.setDefaultTimeout(4500);
    async function route(name) {
      await page.goto(base + '#/mobile/' + name);
      await page.locator(name === 'login' ? '.hy-login-hero' : '.mobile-header').waitFor();
    }
    const activeColor = await (async () => {
      await route('login');
      return page.locator('.hy-login-panel .mobile-primary-button').evaluate(e => getComputedStyle(e).backgroundColor);
    })();
    assert.equal(activeColor, theme);
    const brandPanels = '.hy-analysis-intro,.mobile-ticket-summary,.mobile-report-hero,.mobile-report-detail-intro,.mobile-sentiment-summary,.mobile-complaint-stats,.mobile-flow-hero,.hy-video-stage,.mobile-header .hy-brand-mark';
    let checked = 0;
    for (const [width,height] of [[320,568],[390,844],[430,932]]) {
      await page.setViewportSize({ width,height });
      for (const routeInfo of pages) {
        const id = routeInfo.path.slice('/mobile/'.length);
        await route(id);
        const actual = await page.evaluate(async ({brandPanels}) => {
          await Promise.all([...document.images].map(img => img.decode().catch(() => {})));
          const header = document.querySelector('.mobile-header');
          const label = header?.querySelector('h1');
          const title = label?.getBoundingClientRect();
          const frame = header?.getBoundingClientRect();
          const active = document.querySelector('.mobile-bottom-nav button.active');
          const style = getComputedStyle;
          return {
            width: document.documentElement.scrollWidth, images: [...document.images].filter(e=>!e.naturalWidth).map(e=>e.src),
            title: label?.textContent, titleCenter: title && title.left + title.width / 2 - (frame.left + frame.width / 2),
            back: !!header?.querySelector('.mobile-back'),
            unifiedHeader: header && style(header).backgroundColor === style(header.parentElement).backgroundColor && style(header).boxShadow === 'none',
            activeBackground: active && style(active).backgroundColor,
            activeDecoration: active && style(active,'::after').content,
            activeColor: active && style(active).color,
            panels: [...document.querySelectorAll(brandPanels)].map(e=>[e.className, style(e).backgroundColor, style(e).backgroundImage]),
            native: document.querySelectorAll('select,input[type=date]').length
          };
        }, {brandPanels});
        assert(actual.width <= width, id + ' horizontal overflow ' + actual.width);
        assert.deepEqual(actual.images, [], id);
        assert.equal(actual.native, 0, id + ' native control');
        if (id !== 'login') {
          assert(actual.title && Math.abs(actual.titleCenter) < 1, JSON.stringify({id,actual}));
          assert.equal(actual.back, id !== 'home', id + ' return');
          if (id !== 'home' && id !== 'profile') assert(actual.unifiedHeader, id + ' header layer');
          assert.equal(actual.activeBackground, 'rgba(0, 0, 0, 0)', id + ' active tab');
          assert.equal(actual.activeDecoration, 'none', id + ' active tab decoration');
          assert.equal(actual.activeColor, theme);
        }
        for (const [panel, color, bg] of actual.panels) {
          assert.equal(color, theme, panel);
          if (panel === 'hy-analysis-intro') assert(bg.includes('analysis-top.png'), bg); else if (panel.startsWith('mobile-flow-hero')) assert(bg.includes('flow-top.png'), bg); else assert.equal(bg, 'none', panel);
        }
        checked++;
      }
    }
    await page.setViewportSize({width:390,height:844});
    await page.goto(base + '#/mobile/login');
    await page.getByRole('button', {name:'登录', exact:true}).click();
    await page.locator('[data-page="/mobile/home"]').waitFor();
    await page.getByRole('button',{name:'数据报告 全域运营 · 景区酒店 · 游客与产业分析'}).click();
    await page.locator('[data-page="/mobile/reports"]').waitFor();
    await page.locator('.mobile-report-card').first().click();
    await page.locator('[data-page="/mobile/reports/50"]').waitFor();
    const back = page.getByRole('button',{name:'返回上一页'});
    await back.click();
    await page.locator('[data-page="/mobile/reports"]').waitFor();
    await back.click();
    await page.locator('[data-page="/mobile/home"]').waitFor();

    const fresh = await browser.newPage({viewport:{width:320,height:568},reducedMotion:'reduce'});
    await fresh.goto(base + '#/mobile/reports/50');
    await fresh.getByRole('button',{name:'返回上一页'}).click();
    await fresh.waitForURL(/\/mobile\/reports$/);
    await fresh.getByRole('button',{name:'返回上一页'}).click();
    await fresh.waitForURL(/\/mobile\/home$/);
    await fresh.close();

    async function checkPicker(label, action='确定', wanted) {
      const trigger = page.getByRole('button',{name:new RegExp('^'+label+'：')});
      const before = await trigger.getAttribute('aria-label');
      await trigger.click();
      const dialog = page.getByRole('dialog',{name:label,exact:true});
      assert(await dialog.isVisible(), label);
      const bounds = await dialog.boundingBox();
      const viewport = page.viewportSize();
      assert(Math.abs(bounds.y + bounds.height - viewport.height) <= 1,label+' sheet positioning');
      const choices = dialog.locator('.hy-picker-option[aria-pressed=false]');
      const choice = wanted ? dialog.getByRole('button',{name:wanted,exact:true}) : choices.first();
      const selectedName=(await choice.innerText()).trim();
      await choice.click();
      await dialog.getByRole('button',{name:action,exact:true}).click();
      await dialog.waitFor({state:'hidden'});
      assert.equal(await trigger.getAttribute('aria-label'), action === '取消' ? before : label+'：'+selectedName, label);
      selectorLabels.add(label);
    }

    await route('flow');
    await checkPicker('选择景区','取消');
    await checkPicker('选择景区');
    await route('publish');
    await page.getByRole('button',{name:'新建信息'}).click();
    await checkPicker('信息类型');
    await checkPicker('发布范围');
    await route('reports');
    await checkPicker('报告年度','确定','2025');
    await page.locator('.mobile-report-card').first().click();
    await page.locator('[data-page^="/mobile/reports/"]').waitFor();
    assert((await page.locator('.mobile-header-badge').innerText()).includes('2025'));
    await checkPicker('统计年度','确定','2024');
    assert((await page.locator('.mobile-header-badge').innerText()).includes('2024'));
    await route('collect');
    const business = page.locator('.mobile-business-types');
    for (const label of ['景区票务','景区客流','场馆票务','场馆客流']) {
      const button = business.getByRole('button',{name:label,exact:true});
      await button.click();
      assert.equal(await button.getAttribute('aria-pressed'),'true');
      assert.equal(await button.locator('svg').count(),1);
      const colors = await button.evaluate(el=>[getComputedStyle(el).backgroundColor,getComputedStyle(el).color]);
      assert.deepEqual(colors,[theme,'rgb(255, 255, 255)']);
    }
    await checkPicker('业务板块','取消');
    await checkPicker('数据类型','取消');
    await checkPicker('所属场馆');
    await checkPicker('所属地区');
    await checkPicker('资源类型');
    await checkPicker('地区类型');
    await business.getByRole('button',{name:'景区票务',exact:true}).click();
    await checkPicker('所属景区');
    await checkPicker('票务类型');
    await checkPicker('销售渠道');
    await checkPicker('团／散类型');
    await checkPicker('订单状态');

    const date = page.getByRole('button',{name:/^统计日期：/});
    await date.click();
    const calendar = page.getByRole('dialog',{name:'统计日期',exact:true});
    await calendar.getByRole('button',{name:'下个月'}).click();
    const day = calendar.locator('.hy-calendar-day').first();
    const dateValue = await day.getAttribute('aria-label');
    await day.click();
    await calendar.getByRole('button',{name:'确定',exact:true}).click();
    assert.equal(await date.getAttribute('aria-label'),'统计日期：'+dateValue);
    await page.getByPlaceholder('如 成人票').fill('验收票');
    const numbers=page.locator('form input[type=number]');
    await numbers.nth(0).fill('3');
    await numbers.nth(1).fill('135');
    await page.getByRole('button',{name:'提交业务数据'}).click();
    await page.getByRole('button',{name:'采集记录',exact:true}).click();
    const entry = page.locator('.mobile-collection-records > button').first();
    assert((await entry.innerText()).includes('135 元'));
    await entry.click();
    const record = page.getByRole('dialog',{name:'采集记录详情'});
    assert((await record.innerText()).includes(dateValue));
    assert((await record.innerText()).includes('3 张'));
    assert((await record.innerText()).includes('135 元'));
    assert.equal(selectorLabels.size,16);
    assert.deepEqual(errors,[]);
    console.log(JSON.stringify({routes:pages.length,screens:checked,theme,selectors:selectorLabels.size,dateValue,back:'history and deep-link fallback',collection:'4 choices and submitted record',errors}));
  } finally { await browser.close(); }
})().catch(e=>{ console.error(e); process.exitCode=1; });
