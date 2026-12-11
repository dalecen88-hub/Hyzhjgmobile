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
   await p.goto(base+'#/mobile/flow');
   const hero=p.locator('.mobile-flow-hero');
   await hero.waitFor();
   const expected=[['较拥堵',80],['较舒适',63],['舒适',36]];
   for(const [label,percent] of expected){
    if(label!=='较拥堵'){
     await p.getByRole('button',{name:/^选择景区/}).click();
     await p.getByRole('button',{name:label==='较舒适'?'汉源湖':'大渡河峡谷',exact:true}).click();
     await p.getByRole('button',{name:'确定',exact:true}).click();
    }
    await hero.locator('.mobile-flow-status').filter({hasText:label}).waitFor();
    const result=await hero.evaluate(async el=>{
     const st=getComputedStyle(el), chip=el.querySelector('.mobile-flow-status'),bar=el.querySelector('.mobile-flow-progress i');
     const image=new Image();
     image.src=st.backgroundImage.slice(5,-2);
     await image.decode();
     const textRange=document.createRange();
     textRange.selectNodeContents(chip);
     const textBox=textRange.getBoundingClientRect(), chipBox=chip.getBoundingClientRect();
     const centers=[(textBox.left+textBox.right-chipBox.left-chipBox.right)/2,(textBox.top+textBox.bottom-chipBox.top-chipBox.bottom)/2];
     const threshold=getComputedStyle(document.querySelector('.mobile-flow-thresholds .threshold-warning')).backgroundImage;
     return {centers,threshold,image: image.naturalWidth, corner:st.borderRadius,text:chip.textContent,
      chipColor:getComputedStyle(chip).color,chipBackground:getComputedStyle(chip).backgroundColor,
      edge:getComputedStyle(chip).borderTopWidth, progress:getComputedStyle(bar).backgroundColor,
      opacity:getComputedStyle(bar).opacity, percent:bar.style.width, pageWidth:document.documentElement.scrollWidth};
    });
    assert.equal(result.image,750); assert(result.centers.every(offset=>Math.abs(offset)<=1.5),JSON.stringify(result.centers)); assert.equal(result.threshold,'linear-gradient(135deg, rgb(255, 255, 255), rgb(255, 244, 243))');
    assert.equal(result.corner,'18px');
    assert.equal(result.percent,percent+'%');
    assert.equal(result.progress,'rgb(255, 255, 255)');
    assert.equal(result.opacity,'1');
    assert.equal(result.pageWidth,width);
    assert.equal(result.text,label);
    assert.equal(result.chipBackground,'rgb(255, 255, 255)');
    assert.equal(result.edge,'0px');
    assert.equal(result.chipColor,{'较拥堵':'rgb(198, 62, 70)','较舒适':'rgb(153, 99, 17)','舒适':'rgb(32, 124, 82)'}[label]);
   }
   await p.goto(base+'#/mobile/home');
   await p.locator('.hy-home-top').waitFor();
  }
  console.log('3 widths, 3 visitor states, centered status text, white-to-pale-red warning threshold');
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exit(1)});
