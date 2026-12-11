const {chromium}=require('playwright'),{pathToFileURL}=require('node:url'),path=require('node:path');
(async()=>{
const b=await chromium.launch({headless:true,executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',args:['--no-sandbox']});
try {
 const p=await b.newPage({viewport:{width:390,height:844},locale:'zh-CN'});
 const base=pathToFileURL(path.resolve('html/index.html')).href;
 await p.goto(base+'#/mobile/collect');
 await p.getByRole('button',{name:/^所属景区：/}).click();
 await p.getByRole('dialog',{name:'所属景区'}).waitFor();
 console.log(await p.getByRole('dialog').ariaSnapshot());
 for (const ms of [0,100,320]) {
   if(ms) await p.waitForTimeout(ms);
   console.log(await p.evaluate(()=>[window.scrollY,window.visualViewport.offsetTop,...['.mobile-app','.mobile-sheet-mask','.hy-picker-sheet','.hy-picker-actions'].map(x=>{const e=document.querySelector(x),r=e.getBoundingClientRect();return [x,r.top,r.bottom,getComputedStyle(e).transform]})]));
 }
 await p.screenshot({path:'.work/fold-qa/new-picker.png'});
 await p.keyboard.press('Escape');
 await p.getByRole('button',{name:/^统计日期：/}).click();
 await p.screenshot({path:'.work/fold-qa/new-calendar.png',animations:'disabled'});
}finally{await b.close()}
})().catch(e=>{console.error(e);process.exit(1)});

