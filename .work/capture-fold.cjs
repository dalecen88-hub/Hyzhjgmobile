const {chromium}=require('playwright'), fs=require('fs'), path=require('path'), {pathToFileURL}=require('url');
(async()=>{
 const browser=await chromium.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true,args:['--no-sandbox','--disable-gpu']});
 try{
 const context=await browser.newContext({viewport:{width:390,height:800},deviceScaleFactor:1,locale:'zh-CN',reducedMotion:'reduce'});
 const p=await context.newPage();
 const base=pathToFileURL(path.resolve('html/index.html')).href;
 p.on('pageerror',e=>console.error('PAGE',e.message));
 fs.mkdirSync('.work/fold-qa',{recursive:true});
 const results=[];
 for(const id of ['login','home','analysis','reports/50','video','flow','collect','profile','tickets','complaints','sentiment','publish','reports','map']){
  await p.goto(base+'#/mobile/'+id);
  await p.waitForSelector(id==='login'?'.mobile-login':'.mobile-page[data-page="/mobile/'+id+'"]',{timeout:4500});
  await p.evaluate(async()=>await Promise.all([...document.images].map(i=>i.decode().catch(()=>{}))));
  await p.screenshot({path:'.work/fold-qa/'+id.replace('/','-')+'.png',animations:'disabled'});
  results.push([id,await p.title()]);
  if(id==='analysis'){
   await p.getByRole('heading',{name:'重点景区当前客流'}).scrollIntoViewIfNeeded();
   await p.evaluate(()=>window.scrollBy(0,150)); await p.waitForTimeout(90);
   await p.screenshot({path:'.work/fold-qa/bars.png',animations:'disabled'});
  }
 }
 console.log(JSON.stringify(results));
 } finally {await browser.close()}
})().catch(e=>{console.error(e);process.exit(1)});
