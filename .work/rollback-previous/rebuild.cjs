const fs = require('node:fs');
const path = require('node:path');
const staging = path.resolve('.work/rollback-previous/html');
const update = (file, edits) => {
  const dest = path.join(staging, file);
  let content = fs.readFileSync(dest, 'utf8');
  for (const [from, to] of edits) {
    if (!content.includes(from)) throw new Error(`Missing expected marker in ${file}: ${from}`);
    content = content.replace(from, to);
  }
  fs.writeFileSync(dest, content);
};
const circuit = "url('../images/tech-circuit.svg')";
const mesh = "url('../images/tech-mesh.svg')";
update('css/base.css', [[',none;background-position:center,center top;', ',url(../images/tech-mesh.svg);background-position:center,center top;']]);
update('css/theme.css', [
  ['background:none right center/230px auto;opacity:.16;', `background:${circuit} right center/230px auto;opacity:.16;`],
  ['background:none right bottom/100% auto no-repeat;z-index:-1;', `background:${mesh} right bottom/100% auto no-repeat;z-index:-1;`],
  ['background:none center/cover;opacity:.65;', `background:${circuit} center/cover;opacity:.65;`],
  ['background:none right/240px auto;opacity:.22;', `background:${circuit} right/240px auto;opacity:.22;`],
  ['background:none center bottom/100% auto no-repeat;opacity:.7}', `background:${mesh} center bottom/100% auto no-repeat;opacity:.7}`],
  ['background:none center/cover;opacity:.22}', `background:${mesh} center/cover;opacity:.22}`],
]);
update('index.html', [
  ['content="#e9f3ff"','content="#315cfc"'],
  ['<link rel="stylesheet" href="css/glass.css">',''],
  [/(<\/html>\r?\n\r?\n)\r?\n$/, '$1'],
].slice(0,2));
const indexFile = path.join(staging,'index.html');
const index = fs.readFileSync(indexFile,'utf8');
fs.writeFileSync(indexFile,index.replace(/\r?\n$/, ''));
update('js/app.js', [
  ["return fz().createPortal(el('div', { className: 'mobile-sheet-mask',", "return el('div', { className: 'mobile-sheet-mask',"],
  ["el('div', { className: 'mobile-sheet-body' }, children))),\n      document.querySelector('.mobile-app') || document.body);", "el('div', { className: 'mobile-sheet-body' }, children)));"],
]);
update('README.md', [
  ['| css/intelligence.css | 四组指标卡、渐变柱图与监控列表 |\n| css/glass.css | 冰蓝渐变、主视觉、浅色页头与摘要卡 |', '| css/intelligence.css | 科技视觉增强、品牌、四组指标卡、渐变柱图及监控列表 |'],
  ['| images/glass-forms.webp | 手机页头和摘要卡使用的透明玻璃几何插画 |','| images/tech-mesh.svg / tech-circuit.svg | 原创几何数据网格、连线与模块纹理 |'],
  ['背景从冰蓝过渡到雾白，登录页和首页沿用正式 LOGO。玻璃几何图用于首页、综合分析、报告等页头或摘要区域。', '按优化文档及最新反馈使用蓝色渐变、几何数据网格和科技连线。登录及首页采用用户提供的正式 LOGO；全部装饰性山水底纹已移除。'],
]);
const qaFile = path.join(staging,'QA.md');
const qa = fs.readFileSync(qaFile,'utf8');
const end = qa.indexOf('## 浅色科技背景复核');
if (end < 0) throw new Error('Missing QA revision boundary');
fs.writeFileSync(qaFile,qa.slice(0,end).replace(/\r?\n$/, ''));
for (const file of ['tech-circuit.svg', 'tech-mesh.svg']) {
  fs.copyFileSync(path.resolve('.work/revision2', file), path.join(staging,'images',file));
}
for (const file of ['css/glass.css', 'images/glass-forms.webp']) {
  fs.unlinkSync(path.join(staging,file));
}
for (const file of ['css/base.css','css/theme.css','css/intelligence.css','index.html']) {
  console.log(file, fs.statSync(path.join(staging,file)).size);
}

