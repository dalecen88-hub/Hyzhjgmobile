const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const path=require('node:path');
const {pathToFileURL}=require('node:url');
(async()=>{
 const b=await chromium.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true,args:['--no-sandbox']});
 try{
  const p=await b.newPage({viewport:{width:390,height:844},reducedMotion:'reduce'});
  const base=pathToFileURL(path.resolve('html/index.html')).href;
  const expected={blue:'rgb(234, 240, 255)',orange:'rgb(255, 241, 222)',green:'rgb(224, 246, 238)',purple:'rgb(237, 232, 254)'};
  for(const width of [320,390,430]){
   await p.setViewportSize({width,height:844});
   await p.goto(base+'#/mobile/complaints');
   const card=p.locator('.mobile-complaint-stats');
   await card.waitFor();
   const result=await card.evaluate(async e=>{
    const st=getComputedStyle(e), image=new Image();
    image.src=st.backgroundImage.slice(5,-2);
    await image.decode();
    const cards=[...document.querySelectorAll('.mobile-complaint-source-card')].map(c=>[c.classList.item(1),getComputedStyle(c).backgroundImage]);
    return {image:[image.naturalWidth,image.naturalHeight],radius:st.borderRadius,
      width:document.documentElement.scrollWidth,labels:[...e.querySelectorAll('span')].map(s=>s.textContent),
      source:image.src,cards};
   });
   assert.deepEqual(result.image,[750,194]);
   assert.equal(result.radius,'18px');
   assert.equal(result.width,width);
   assert(result.source.endsWith('complaints-top.png'));
   assert.deepEqual(result.labels,['投诉总量','待处理','处理中','按期办结率']);
   assert.equal(result.cards.length,4);
   for(const [color,gradient] of result.cards){
    assert.equal(gradient,'linear-gradient(135deg, rgb(255, 255, 255), '+expected[color]+')');
   }
   await p.getByRole('button',{name:/待处理/}).first().click();
   assert.equal(await p.locator('.mobile-list-filters .active').innerText(),'待处理');
   await p.getByRole('button',{name:/投诉总量/}).click();
   assert.equal(await p.locator('.mobile-list-filters .active').innerText(),'全部');
  }
  console.log('3 widths, original header image decoded, all four original gradient end colors verified, filters working');
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exit(1)});
