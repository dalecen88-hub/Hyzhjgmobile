const fs = require('node:fs');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const { chromium } = require('playwright');
const pages=JSON.parse(fs.readFileSync('html/pages.json'));
(async () => {
  const browser = await chromium.launch({ executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe', headless:true, args:['--no-sandbox'] });
  try {
    const page = await browser.newPage({ viewport:{width:390,height:844}, reducedMotion:'reduce' });
    const base = pathToFileURL(path.resolve('html/index.html')).href;
    const vista = async () => page.evaluate(() => {
      const results = new Map();
      for (const node of document.querySelectorAll('main *')) {
        if (!(node instanceof HTMLElement)) continue;
        const rect = node.getBoundingClientRect();
        if (rect.width < 85 || rect.height < 30) continue;
        const s = getComputedStyle(node);
        const bg = s.backgroundColor;
        const solid = bg !== 'rgba(0, 0, 0, 0)' || s.backgroundImage !== 'none';
        if (!solid && s.boxShadow === 'none' && s.borderTopWidth === '0px') continue;
        const parent = node.parentElement;
        const nearestSurface = el => {
          for (let current = el; current && current.tagName !== 'BODY'; current=current.parentElement) {
            const c = getComputedStyle(current);
            if (c.backgroundColor !== 'rgba(0, 0, 0, 0)' || c.backgroundImage !== 'none') return current.className || current.tagName;
          }
          return 'BODY';
        };
        const label = node.className || node.tagName;
        const parentName = parent.className || parent.tagName;
        const under = nearestSurface(parent);
        const line = [label, 'parent='+parentName,'on='+under, 'edge='+s.borderTopWidth+'|'+s.borderBottomWidth, 'shadow='+ (s.boxShadow === 'none' ? 'none' : 'yes'), 'bg='+bg, 'width='+Math.round(rect.width)].join(' ');
        results.set(line,1);
      }
      return [...results.keys()];
    });
    const all={};
    for (const item of pages) {
      const route = item.path;
      await page.goto(base+'#'+route);
      await page.waitForSelector(route.endsWith('/login')?'.hy-login-hero':'.mobile-header');
      all[route]=await vista();
      if(route.endsWith('/publish')) {
        await page.getByRole('button',{name:'发布信息',exact:true}).first().click();
        all['publish-form']=await vista();
      }
      if(route.endsWith('/collect')) {
        await page.getByRole('button',{name:'采集记录',exact:true}).click();
        all['collect-records']=await vista();
      }
    }
    fs.writeFileSync('.work/surfaces-audit.json',JSON.stringify(all,null,2));
    for (const [route, lines] of Object.entries(all)) if(!/reports\/(?!50$)/.test(route)) console.log(route+'\n'+lines.join('\n'));
  } finally { await browser.close(); }
})().catch(e=>{console.error(e);process.exit(1);});

