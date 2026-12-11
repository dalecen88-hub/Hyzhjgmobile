const assert = require('node:assert/strict');
const path = require('node:path');
const {pathToFileURL} = require('node:url');
const {chromium} = require('playwright');
(async()=>{
 const browser = await chromium.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true,args:['--no-sandbox']});
 try {
  const page = await browser.newPage({reducedMotion:'reduce'});
  for (const width of [320,390,430]) {
   await page.setViewportSize({width,height:844});
   await page.goto(pathToFileURL(path.resolve('html/index.html')).href+'#/mobile/analysis');
   const card=page.locator('.hy-analysis-intro');
   await card.waitFor();
   const value=await card.evaluate(async e=>{
    const style=getComputedStyle(e);
    const image=new Image();
    image.src=style.backgroundImage.slice(5,-2);
    await image.decode();
    return {width:image.naturalWidth,height:image.naturalHeight,radius: style.borderRadius,style:style.backgroundSize,scroll:document.documentElement.scrollWidth};
   });
   assert.deepEqual(value,{width:750,height:293,radius:'18px',style:'cover',scroll:width});
   await card.getByRole('button',{name:'本周',exact:true}).click();
   assert.equal(await card.getByRole('button',{name:'本周',exact:true}).getAttribute('aria-pressed'),'true');
  }
  console.log('3 widths, 18px corners, correct decoded PNG and period switching');
 } finally {await browser.close();}
})().catch(err=>{console.error(err);process.exit(1)});
