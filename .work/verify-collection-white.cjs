const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const{pathToFileURL}=require('node:url');
const path=require('node:path');
(async()=>{
 const b=await chromium.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true,args:['--no-sandbox']});
 try{
  const p=await b.newPage({viewport:{width:390,height:844},reducedMotion:'reduce'});
  const base=pathToFileURL(path.resolve('html/index.html')).href;
  for(const width of [320,390,430]){
   await p.setViewportSize({width,height:844});
   await p.goto(base+'#/mobile/collect');
   const card=p.locator('.mobile-collection-scope');
   await card.waitFor();
   const bg=()=>card.evaluate(e=>getComputedStyle(e).backgroundColor);
   assert.match(await card.innerText(),/业务数据采集/);
   assert.equal(await bg(),'rgb(255, 255, 255)');
   await p.getByRole('button',{name:'采集记录',exact:true}).click();
   await card.waitFor({state:'detached'});
   await p.getByRole('button',{name:'填写采集',exact:true}).click();
   assert.equal(await bg(),'rgb(255, 255, 255)');
  }
  await p.goto(base+'#/mobile/home');
  const report=await p.locator('.mobile-report-entry').evaluate(e=>{
   const s=getComputedStyle(e);
   return [s.backgroundColor,s.backgroundImage];
  });
  assert.equal(report[0],'rgb(234, 240, 255)');
  assert(report[1].includes('home-report.png'));
  console.log('3 widths, white collection card before and after tab switch, home report banner verified');
 } finally {await b.close();}
})().catch(e=>{console.error(e);process.exit(1)});
