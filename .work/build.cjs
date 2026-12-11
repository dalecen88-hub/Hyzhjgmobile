const fs = require('fs');
const path = require('path');
const root = path.resolve(__dirname, '..');
const out = path.join(root, 'html');
for (const p of ['css','js','images/icons']) fs.mkdirSync(path.join(out,p),{recursive:true});
const source = fs.readFileSync(path.join(root,'汉源综合监管移动端原型_单文件.html'),'utf8');
let seq=0;const assets=new Map();
const external = source.replace(/data:image\/([\w+.-]+);base64,([A-Za-z0-9+/=]+)/g,(full,ext,data)=>{
  if(assets.has(full))return assets.get(full);
  const name=`images/source-${++seq}.${ext==='svg+xml'?'svg':ext==='jpeg'?'jpg':ext}`;
  fs.writeFileSync(path.join(out,name),Buffer.from(data,'base64')); assets.set(full,name); return name;
});
let script=external.match(/<script type="module">([\s\S]*?)<\/script>/)[1];
script=script.slice(0,script.lastIndexOf('window.location.hash||'));
script=script.replace('yn=["#2676b9","#35a7a0","#f0a44a","#7889d8","#e27272"]','yn=["#4275ff","#27c4bb","#ffae52","#8b85ef","#f57f91","#6bc5ed"]');
script=script.replaceAll('M.useState(Vae)','HYDemoState("notices",Vae)').replaceAll('M.useState(tie)','HYDemoState("complaints",tie)');
script=script.replaceAll('isAnimationActive:!1','isAnimationActive:!0');
fs.writeFileSync(path.join(out,'js/core.bundle.js'),script);
fs.writeFileSync(path.join(out,'css/base.css'),[...external.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/g)].map(x=>x[1]).join('\n'));
const icon=external.match(/<link rel="icon"[^>]*href="([^"]+)"/)[1];
fs.writeFileSync(path.join(out,'index.html'),`<!doctype html>
<html lang="zh-CN"><head><meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="theme-color" content="#315cfc"><meta name="color-scheme" content="light">
<meta name="description" content="汉源文旅综合监管移动端，覆盖全域分析、监管应用、数据报告与移动采集。">
<title>汉源文旅 · 综合监管移动端</title><link rel="icon" href="${icon}">
<link rel="stylesheet" href="css/base.css"><link rel="stylesheet" href="css/theme.css">
</head><body><div id="root"></div><noscript>请启用 JavaScript 后查看汉源文旅综合监管移动端。</noscript>
<script src="js/core.bundle.js"></script><script src="js/app.js"></script></body></html>`);
fs.writeFileSync(path.join(root,'.work/build-result.json'),JSON.stringify({assets:seq,scriptBytes:script.length,sourceMobileRoutes:[...new Set(source.match(/\/mobile\/[a-z-]+/g))]},null,2));
console.log(JSON.stringify({out,assets:seq,scriptBytes:script.length}));
