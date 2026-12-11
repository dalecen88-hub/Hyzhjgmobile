const assert=require('node:assert/strict'), fs=require('node:fs'), path=require('node:path'), {pathToFileURL}=require('node:url'),{chromium}=require('playwright');
(async()=>{
 const browser=await chromium.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true,args:['--no-sandbox','--disable-gpu']});
 try {
 const context=await browser.newContext({viewport:{width:390,height:800},reducedMotion:'reduce',locale:'zh-CN'});
 const page=await context.newPage();
 page.setDefaultTimeout(5500);
 const failures=[];
 page.on('pageerror',e=>failures.push(e.message));
 page.on('requestfailed',r=>failures.push(r.url()+' '+r.failure().errorText));
 const base=pathToFileURL(path.resolve('html/index.html')).href;
 const routes=JSON.parse(fs.readFileSync('html/pages.json'));
 async function route(name){await page.goto(base+'#'+name);await page.waitForSelector(name==='/mobile/login'?'.hy-login-hero':'.mobile-page[data-page="'+name+'"]');}
 let screens=0;
 for(const [width,height] of [[320,568],[390,800],[430,932]]){
   await page.setViewportSize({width,height});
   for(const item of routes){
     await route(item.path);
     const result=await page.evaluate(async()=>{
       await Promise.all([...document.images].map(img=>img.decode().catch(()=>{})));
       return {width:document.documentElement.scrollWidth,badImages:[...document.images].filter(img=>!img.naturalWidth).map(img=>img.src)};
     });
     assert(result.width<=width,item.path+' width '+result.width);assert.equal(result.badImages.length,0,JSON.stringify(result));screens++;
   }
 }
 await page.setViewportSize({width:390,height:800});await route('/mobile/login');
 assert((await page.locator('.hy-login-hero').evaluate(e=>getComputedStyle(e).backgroundImage)).includes('login-security.webp'));
 await page.getByLabel('登录账号',{exact:true}).fill('wrong');await page.getByRole('button',{name:'登录',exact:true}).click();
 assert(await page.getByRole('alert').isVisible());
 await page.getByRole('button',{name:'填入演示账号'}).click();
 assert.equal(await page.getByLabel('登录账号',{exact:true}).inputValue(),'hyAdmin');
 await page.getByRole('button',{name:'显示密码'}).click();assert.equal(await page.locator('#hy-password').getAttribute('type'),'text');
 await page.getByRole('button',{name:'隐藏密码'}).click();assert.equal(await page.locator('#hy-password').getAttribute('type'),'password');
 await page.locator('#hy-password').press('Enter');await page.waitForSelector('.mobile-header[data-root]');
 await page.getByRole('button',{name:'综合分析',exact:true}).click();
 await page.getByRole('button',{name:'本周',exact:true}).click();await page.locator('.hy-stat-card.visitors').filter({hasText:'16.8万'}).waitFor();
 const colors=loc=>loc.evaluateAll(items=>items.map(el=>getComputedStyle(el).backgroundColor));
 const observed=await colors(page.locator('.hy-row-meter i'));assert.equal(observed.length,7);
 for(const sel of ['.visitors','.vehicles','.devices','.alerts']){
   await page.locator('.hy-stat-card'+sel).click();assert(!page.url().endsWith('/analysis'));
   await route('/mobile/analysis');
 }
 for(let i=0;i<7;i++){
   await page.locator('.hy-analysis-row').nth(i).click();
   const dialog=page.getByRole('dialog');assert(await dialog.isVisible());
   const correctLayer=await dialog.evaluate(n=>{const r=n.getBoundingClientRect();return n.contains(document.elementFromPoint(r.x+r.width/2,r.bottom-4))});
   assert(correctLayer,'sheet overlay row '+i);
   if(i===1)assert((await dialog.innerText()).includes('6,250'));
   if(i===4){await dialog.getByRole('button',{name:'查看视频监控'}).click();await page.waitForSelector('.hy-video-stage');await page.getByRole('button',{name:'播放视频'}).click();await page.waitForSelector('.video-timecode');await page.getByRole('button',{name:'暂停视频'}).click();await route('/mobile/analysis');}
   else await page.keyboard.press('Escape');
 }
 await route('/mobile/reports/50');
 const reference=await colors(page.locator('.mobile-report-rank .mobile-progress i'));
 assert.deepEqual(observed.slice(0,4),reference.slice(0,4));
 assert.deepEqual(observed.slice(4),reference.slice(0,3));
 await page.goto(pathToFileURL(path.resolve('html/pages.html')).href);
 assert.equal(await page.locator('section a').count(),31);
 assert.deepEqual(failures,[]);
 console.log(JSON.stringify({screens,routes:routes.length,colors:reference,login:'error, autofill, visibility, submit',analysis:'period, 4 cards, 7 dialogs, reference colors',video:'play/pause',errors:failures}));
 } finally { await browser.close(); }
})().catch(e=>{console.error(e);process.exit(1)});
