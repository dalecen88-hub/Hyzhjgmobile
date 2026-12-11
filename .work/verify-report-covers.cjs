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
    if(report.path.endsWith('/67')){
     const colors=await p.locator('.mobile-report-metrics > div').evaluateAll(cards=>cards.map(e=>getComputedStyle(e).backgroundImage));
     assert.equal(new Set(colors).size,4);
     assert(colors.every(c=>c.startsWith('linear-gradient(')));
    }
    details++;
    await p.goBack();
   }
  }
  console.log('3 mobile widths, '+details+' report details reached from the list, both original backgrounds decoded, vehicle gradients retained');
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exit(1)});
