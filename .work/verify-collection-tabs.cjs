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
   const tabs=p.getByRole('group',{name:'采集功能'});
   for(const name of ['填写采集','采集记录','填写采集']){
    const button=tabs.getByRole('button',{name,exact:true});
    await button.click();
    const styles=await tabs.evaluate((el)=>{
     const s=getComputedStyle(el), highlight=getComputedStyle(el,'::before');
     const selected=el.querySelector('.active');
     return {surface:s.backgroundColor,shadow:s.boxShadow,theme:highlight.backgroundColor,offset:highlight.transform,
      text:getComputedStyle(selected).color,selected:selected.textContent,scroll:document.documentElement.scrollWidth};
    });
    assert.equal(styles.surface,'rgb(255, 255, 255)');
    assert.equal(styles.theme,'rgb(23, 113, 245)');
    assert.equal(styles.text,'rgb(255, 255, 255)');
    assert.equal(styles.selected,name);
    assert.equal(styles.scroll,width);
    const card=p.locator('.mobile-collection-scope');
    if(name==='填写采集'){
     assert.equal(styles.offset,'matrix(1, 0, 0, 1, 0, 0)');
     assert.equal(styles.shadow,await card.evaluate(e=>getComputedStyle(e).boxShadow));
     assert.equal(await card.evaluate(e=>getComputedStyle(e).backgroundColor),'rgb(255, 255, 255)');
    }else{
     assert.notEqual(styles.offset,'matrix(1, 0, 0, 1, 0, 0)');
     await card.waitFor({state:'detached'});
    }
   }
  }
  await p.goto(base+'#/mobile/tickets');
  assert.equal(await p.locator('.hy-segmented').evaluate(e=>getComputedStyle(e).backgroundColor),'rgb(233, 237, 244)');
  console.log('3 widths, both tabs switched, white surface and matching shared shadow, blue slider and white selected type, ticket tabs verified');
 } finally {await b.close();}
})().catch(e=>{console.error(e);process.exit(1)});
