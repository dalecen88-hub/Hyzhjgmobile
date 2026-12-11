const fs=require('fs'),sharp=require('sharp');
function decoded(name,size){
 const data=fs.readFileSync('.work/'+name+'.b64','utf8');
 if(data.length!==size)throw Error('Incomplete '+name+' '+data.length);
 return Buffer.from(data,'base64');
}
(async()=>{
 const atlas=decoded('metric-studio',1573324);
 const {width,height,hasAlpha}=await sharp(atlas).metadata();
 if(!hasAlpha)throw Error('Icon sheet requires transparency');
 const halfW=Math.floor(width/2),halfH=Math.floor(height/2);
 for(const [n,name] of ['visitors','vehicles','devices','alerts'].entries()){
   const crop=await sharp(atlas).extract({left:(n%2)*halfW,top:Math.floor(n/2)*halfH,width:halfW,height:halfH}).png().toBuffer();
   const trimmed=await sharp(crop).trim({threshold:16}).png().toBuffer();
   await sharp(trimmed).resize(192,192,{fit:'contain',background:{r:0,g:0,b:0,alpha:0}}).webp({quality:89,alphaQuality:96}).toFile('html/images/icons/stat-'+name+'.webp');
 }
 await sharp(decoded('brand-fold',2285012)).resize(1000).webp({quality:87}).toFile('html/images/brand-fold.webp');
 console.log('4 transparent miniatures and brand artwork ready');
})().catch(e=>{console.error(e);process.exit(1)});
