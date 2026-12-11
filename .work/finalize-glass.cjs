const fs = require('node:fs');
const path = require('node:path');
const files = ['html/css/base.css', 'html/css/theme.css', 'html/css/intelligence.css'];
for (const file of files) {
  const css = fs.readFileSync(file, 'utf8');
  const revised = css.replace(/url\(['"]?\.\.\/images\/tech-(?:mesh|circuit)\.svg['"]?\)/g,'none');
  if (revised !== css) fs.writeFileSync(file, revised);
}
const imageDir = fs.realpathSync('html/images');
const scratch = path.resolve('.work/revision2');
fs.mkdirSync(scratch,{recursive:true});
for (const filename of ['tech-mesh.svg', 'tech-circuit.svg']) {
  const source = path.join(imageDir, filename);
  if (fs.existsSync(source) && path.dirname(fs.realpathSync(source)) === imageDir) {
    fs.renameSync(source, path.join(scratch, filename));
  }
}
const readme = 'html/README.md';
let text = fs.readFileSync(readme, 'utf8');
text = text.replace('| css/intelligence.css | 科技视觉增强、品牌、四组指标卡、渐变柱图及监控列表 |', '| css/intelligence.css | 四组指标卡、渐变柱图与监控列表 |\n| css/glass.css | 冰蓝渐变、主视觉、浅色页头与摘要卡 |');
text = text.replace('| images/tech-mesh.svg / tech-circuit.svg | 原创几何数据网格、连线与模块纹理 |','| images/glass-forms.webp | 手机页头和摘要卡使用的透明玻璃几何插画 |');
text = text.replace('按优化文档及最新反馈使用蓝色渐变、几何数据网格和科技连线。登录及首页采用用户提供的正式 LOGO；全部装饰性山水底纹已移除。', '背景从冰蓝过渡到雾白，登录页和首页沿用正式 LOGO。玻璃几何图用于首页、综合分析、报告等页头或摘要区域。');
fs.writeFileSync(readme,text);
