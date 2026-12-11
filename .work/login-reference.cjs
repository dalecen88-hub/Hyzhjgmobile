const fs=require('node:fs'),sharp=require('sharp');
(async()=>{
 const source='参考素材/登录界面参考.png';
 // 完整保留右侧盾牌和底座的原图像素。将标题区留给可响应的 HTML 文本。
 const {data,info}=await sharp(source).extract({left:0,top:0,width:897,height:617}).removeAlpha().raw().toBuffer({resolveWithObject:true});
 const original=Buffer.from(data);
 const offset=(x,y,k)=>(y*info.width+x)*3+k;
 function clearType(left,top,right,bottom){
  const feather=7;
  for(let y=top;y<=bottom;y++){
   const t=(y-top)/(bottom-top);
   for(let x=left;x<=right;x++){
    const blend=Math.min(1,(x-left)/feather,(right-x)/feather,(y-top)/feather,(bottom-y)/feather);
    for(let k=0;k<3;k++){
     const at=offset(x,y,k);
     const fill=(1-t)*original[offset(x,top,k)]+t*original[offset(x,bottom,k)];
     data[at]=Math.round(original[at]*(1-blend)+fill*blend);
    }
   }
  }
 }
 clearType(44,265,361,358);
 clearType(45,373,495,429);
 await sharp(data,{raw:info}).webp({quality:94}).toFile('html/images/login-security.webp');
 const file='html/js/app.js';let s=fs.readFileSync(file,'utf8');
 const a=s.indexOf("    return el('main', { className: 'mobile-login hy-page-enter' }");
 const b=s.indexOf('  Uae = function Home(',a);
 if(a<0||b<0)throw Error('Login component not found');
 s=s.slice(0,a)+fs.readFileSync('.work/login-layout.txt','utf8').replace(/^\uFEFF/,'')+'\n'+s.slice(b);
 fs.writeFileSync(file,s);
 const cssFile='html/css/intelligence.css';
 let css=fs.readFileSync(cssFile,'utf8');
 const i=css.indexOf('.mobile-login { padding: 0 20px 24px; }');
 const j=css.indexOf('.mobile-report-detail-intro { padding: 20px; }',i);
 if(i<0||j<0)throw Error('Login style not found');
 css=css.slice(0,i)+fs.readFileSync('.work/login-layout.css','utf8').replace(/^\uFEFF/,'')+'\n'+css.slice(j);
 fs.writeFileSync(cssFile,css);
})().catch(e=>{console.error(e);process.exit(1)});
