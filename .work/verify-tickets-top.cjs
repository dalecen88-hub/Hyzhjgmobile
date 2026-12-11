const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const path=require('node:path');
const {pathToFileURL}=require('node:url');
(async()=>{
 const b=await chromium.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true,args:['--no-sandbox']});
 try{
  const p=await b.newPage({viewport:{width:390,height:844},reducedMotion:'reduce'});
  const base=pathToFileURL(path.resolve('html/index.html')).href;
  for(const width of [320,390,430]){
   await p.setViewportSize({width,height:844});
   await p.goto(base+'#/mobile/tickets');
   const card=p.locator('.mobile-ticket-summary');
   await card.waitFor();
   const result=await card.evaluate(async e=>{
    const style=getComputedStyle(e);
    const image=new Image();
    image.src=style.backgroundImage.slice(5,-2);
    await image.decode();
    return {width:image.naturalWidth,height:image.naturalHeight,radius:style.borderRadius,style:style.backgroundSize,scroll:document.documentElement.scrollWidth,src:image.src};
   });
   assert.equal(result.width,750);
   assert.equal(result.height,483);
   assert.equal(result.radius,'18px');
   assert.equal(result.style,'cover');
   assert.equal(result.scroll,width);
   assert(result.src.endsWith('tickets-top.png'));
   const amount=card.locator('strong');
   const original=await amount.innerText();
   await p.getByRole('button',{name:'近7日',exact:true}).click();
   assert.notEqual(await amount.innerText(),original);
   await p.getByRole('button',{name:'今日',exact:true}).click();
   assert.equal(await amount.innerText(),original);
  }
  console.log('3 widths, original PNG decoded, 18px radius retained, period buttons verified');
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exit(1)});
