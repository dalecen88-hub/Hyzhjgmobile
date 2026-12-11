const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const path=require('node:path');
const {pathToFileURL}=require('node:url');
(async()=>{
 const b=await chromium.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true,args:['--no-sandbox']});
 try{
  const p=await b.newPage({viewport:{width:390,height:844},reducedMotion:'reduce'});
  const base=pathToFileURL(path.resolve('html/index.html')).href;
  await p.goto(base+'#/mobile/analysis');
  await p.locator('.hy-stat-card.vehicles').click();
  await p.waitForURL('**/mobile/reports/67');
  const title=p.locator('.mobile-report-detail-intro h2');
  await title.waitFor();
  assert.equal(await title.innerText(),'车辆分析');
  for(const width of [320,390,430]){
   await p.setViewportSize({width,height:844});
   const view=await p.locator('[data-page="/mobile/reports/67"]').evaluate(async root=>{
    const hero=root.querySelector('.mobile-report-detail-intro'), bg=getComputedStyle(hero).backgroundImage;
    const image=new Image();
    image.src=bg.slice(5,-2);
    await image.decode();
    return {image:[image.naturalWidth,image.naturalHeight],path:bg,radius:getComputedStyle(hero).borderRadius,
     overflow:document.documentElement.scrollWidth,
     cards:[...root.querySelectorAll('.mobile-report-metrics > div')].map(card=>({
      title:card.querySelector('span').innerText,
      gradient:getComputedStyle(card).backgroundImage,
      ring:getComputedStyle(card,'::after').borderTopColor,
      ringWidth:getComputedStyle(card,'::after').borderTopWidth
     }))};
   });
   assert.deepEqual(view.image,[750,363]);
   assert(view.path.includes('vehicles-top.png'));
   assert.equal(view.radius,'18px');
   assert.equal(view.overflow,width);
   assert.deepEqual(view.cards.map(c=>c.title),['今日车流量','本月车流量','本年累计车流量','外地车辆占比']);
   const tints=['rgb(231, 241, 255)','rgb(229, 247, 241)','rgb(255, 242, 224)','rgb(240, 233, 255)'];
   const rings=['rgb(207, 226, 255)','rgb(205, 238, 227)','rgb(251, 229, 196)','rgb(229, 216, 252)'];
   for(let i=0;i<view.cards.length;i++){
    assert.equal(view.cards[i].gradient,'linear-gradient(135deg, rgb(255, 255, 255), '+tints[i]+')');
    assert.equal(view.cards[i].ring,rings[i]);
    assert.equal(view.cards[i].ringWidth,'12px');
   }
  }
  await p.getByRole('button',{name:'月报',exact:true}).click();
  assert.match(await p.locator('.mobile-report-detail-intro footer').innerText(),/月报/);
  await p.goto(base+'#/mobile/reports/66');
  await p.locator('.mobile-report-detail-intro h2').waitFor();
  const adjacent=await p.locator('[data-page="/mobile/reports/66"]').evaluate(root=>[getComputedStyle(root.querySelector('.mobile-report-detail-intro')).backgroundImage,...[...root.querySelectorAll('.mobile-report-metrics > div')].map(c=>getComputedStyle(c).backgroundImage)]);
  assert(adjacent.every(s=>s==='none'));
  console.log('3 widths, vehicle background decoded, all four gradients and rings verified, period switching and adjacent report checked');
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exit(1)});
