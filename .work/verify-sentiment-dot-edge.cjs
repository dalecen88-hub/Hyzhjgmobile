const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const fs=require('node:fs');
const path=require('node:path');
const {pathToFileURL}=require('node:url');
(async()=>{
 const b=await chromium.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true,args:['--no-sandbox']});
 try{
  const p=await b.newPage({viewport:{width:390,height:844},reducedMotion:'reduce'});
  const base=pathToFileURL(path.resolve('html/index.html')).href;
  for(const width of [320,390,430]){
   await p.setViewportSize({width,height:844});
   await p.goto(base+'#/mobile/sentiment');
   const card=p.locator('.mobile-sentiment-summary');
   await card.waitFor();
   const result=await card.evaluate(async e=>{
    const st=getComputedStyle(e), image=new Image();
    image.src=st.backgroundImage.slice(5,-2);
    await image.decode();
    const rect=e.getBoundingClientRect(), [first,last]=e.children;
    const r1=first.getBoundingClientRect(),r2=last.getBoundingClientRect();
    const dot=last.firstElementChild.getBoundingClientRect(),label=first.firstElementChild.getBoundingClientRect();
    const safeLeft=rect.left+parseFloat(st.paddingLeft),safeRight=rect.right-parseFloat(st.paddingRight);
    return {image:[image.naturalWidth,image.naturalHeight],radius:st.borderRadius,
     scroll:document.documentElement.scrollWidth,src:image.src,labels:[first.innerText,last.innerText],
     commonLeft:Math.abs(dot.left-label.left), textAfterDot:last.querySelector("b").getBoundingClientRect().left>dot.right,
     headings:[...document.querySelectorAll('.mobile-section-heading h2')].map(h=>[h.innerText,Math.abs(h.getBoundingClientRect().left-label.left)]),
     vertical:Math.abs((r1.top+r2.bottom-rect.top-rect.bottom)/2),
     fits:last.lastElementChild.getBoundingClientRect().right<=safeRight+1};
   });
   assert.deepEqual(result.image,[750,281]);
   assert.equal(result.radius,'18px');
   assert.equal(result.scroll,width);
   assert(result.src.endsWith('sentiment-top.png'));
   assert.match(result.labels[0],/今日舆情\s*64\s*篇／条/);
   assert.match(result.labels[1],/正面 68%\s*中性 24%\s*负面 8%/);
   assert(result.commonLeft<1 && result.textAfterDot && result.headings.length===4 && result.headings.every(([,offset])=>offset<1) && result.vertical<1 && result.fits,JSON.stringify(result));
   fs.mkdirSync('.work/sentiment-qa',{recursive:true});
   await p.screenshot({path:'.work/sentiment-qa/sentiment-'+width+'.png',animations:'disabled'});
  }
  console.log('3 widths, decoded original image, first text row and leading dot aligned with all four section headings and vertically centered, no overflow');
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exit(1)});
