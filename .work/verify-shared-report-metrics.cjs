const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const path=require('node:path');
const {pathToFileURL}=require('node:url');
const fs=require('node:fs');
(async()=>{
 const b=await chromium.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true,args:['--no-sandbox']});
 try{
  const p=await b.newPage({viewport:{width:390,height:844},reducedMotion:'reduce'});
  const base=pathToFileURL(path.resolve('html/index.html')).href;
  const reports=JSON.parse(fs.readFileSync('html/pages.json','utf8')).filter(r=>/^\/mobile\/reports\/\d+$/.test(r.path));
  let details=0;
  const verifyBackground=async (card,asset,width)=>{
   const result=await card.evaluate(async e=>{
    const st=getComputedStyle(e), image=new Image();
    image.src=st.backgroundImage.slice(5,-2);
    await image.decode();
    return {size:image.naturalWidth,radius:st.borderRadius,scroll:document.documentElement.scrollWidth,src:image.src};
   });
   assert.equal(result.size,750);
   assert.equal(result.radius,'18px');
   assert.equal(result.scroll,width);
   assert(result.src.endsWith(asset),result.src);
  };
  for(const width of [320,390,430]){
   await p.setViewportSize({width,height:844});
   await p.goto(base+'#/mobile/reports');
   const pool=p.locator('.mobile-report-list .mobile-report-card');
   for(const report of reports){
    await verifyBackground(p.locator('.mobile-report-hero'),'report-center-top.png',width);
    assert.equal(await pool.count(),18);
    await pool.filter({has:p.getByRole('heading',{name:report.title,exact:true})}).click();
    await p.waitForURL(url=>url.hash.startsWith('#'+report.path+'?') || url.hash==='#'+report.path);
    const intro=p.locator('.mobile-report-detail-intro');
    assert.equal(await intro.locator('h2').innerText(),report.title);
    await verifyBackground(intro,'report-detail-top.png',width);
    const cards=await p.locator('.mobile-report-metrics > div').evaluateAll(nodes=>nodes.map(e=>({
     gradient:getComputedStyle(e).backgroundImage,
     ring:getComputedStyle(e,'::after').borderTopColor,
     border:getComputedStyle(e).borderTopWidth,
     radius:getComputedStyle(e).borderRadius
    })));
    const tints=['rgb(231, 241, 255)','rgb(229, 247, 241)','rgb(255, 242, 224)','rgb(240, 233, 255)'];
    const rings=['rgb(207, 226, 255)','rgb(205, 238, 227)','rgb(251, 229, 196)','rgb(229, 216, 252)'];
    assert.equal(cards.length,4,report.title);
    for(let i=0;i<4;i++){
     assert.equal(cards[i].gradient,'linear-gradient(135deg, rgb(255, 255, 255), '+tints[i]+')',report.title);
     assert.equal(cards[i].ring,rings[i],report.title);
     assert.equal(cards[i].border,'0px');
     assert.equal(cards[i].radius,'18px');
    }
    details++;
    await p.goBack();
   }
  }
  console.log('3 mobile widths, '+details+' report details reached from the list, shared vehicle gradients, rings and corners verified on all details');
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exit(1)});
