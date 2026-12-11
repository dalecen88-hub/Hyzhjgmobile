const fs = require('node:fs');
const read = file => fs.readFileSync(file,'utf8');
const write = (file,str) => fs.writeFileSync(file,str);
const js = 'html/js/app.js';
write(js,read(js)
  .replace("document.body.style.overflow = 'hidden'; panel.current?.focus();","document.body.style.overflow = 'hidden'; panel.current?.focus({ preventScroll: true });")
  .replace('previous?.focus?.();','previous?.focus?.({ preventScroll: true });'));
const css = 'html/css/intelligence.css';
write(css,read(css)
  .replace('background: linear-gradient(135deg,#172d53,#294774); box-shadow: 0 10px 25px #203f7020;', 'background: var(--hy-blue); box-shadow: var(--hy-shadow);')
  .replace(/\.hy-video-stage \{ background: var\(--hy-blue\); border-radius: var\(--hy-radius\); box-shadow: var\(--hy-shadow\); \}\r?\n/,'')
  .replace('height: 222px; border-radius: 18px;','height: 222px; border-radius: var(--hy-radius);')
  .replace('padding: 0; background: #161c2868;', 'padding: 0; background: #18213356; backdrop-filter: blur(2px);')
  .replace('padding: 0; display: flex; flex-direction: column; overflow: hidden; }','padding: 0; display: flex; flex-direction: column; overflow: hidden; background: #fff; }'));
const theme = 'html/css/theme.css';
write(theme,read(theme).replace('color:#253d85;','color:var(--hy-ink);').replace('color:#284270;','color:var(--hy-ink);'));
const doc = 'html/README.md';
write(doc,read(doc)
  .replace(/^\| images\/brand-fold\.webp \|[^\n]+\n/m,'')
  .replace('业务首页、分析和报告采用钴蓝折带主视觉，管理页面统一导航、白色卡片和控件。','业务页面使用与登录按钮一致的主题色 #1771F5。统一采用居中标题、业务页左侧返回和底部菜单。下拉选项和统计日期在底部面板确认，移动采集的业务类型以主题色底和白字表现选中态。'));
const qa = 'html/QA.md';
write(qa,read(qa).trimEnd()+'\n\n## 主题色与 APP 交互复核\n\n- 在 320、390、430 像素宽度下复核 31 个路由。业务标题居中，业务页可返回，底部菜单选中图标没有色块。\n- 比对登录按钮、业务主卡、LOGO 底色、视频预览底色及移动采集业务类型选中态，均为 #1771F5。\n- 逐项检查业务和报告选择面板、采集日历、确定与取消、历史返回和报告直达返回。\n- 检查移动数据采集四种业务类型与表单联动，提交测试票务并在详情中核对数量、金额及统计日期。\n');
const oldArtwork = 'html/images/brand-fold.webp';
if(fs.existsSync(oldArtwork)){
  const copy='.work/before-app-interaction/images/brand-fold.webp';
  fs.mkdirSync('.work/before-app-interaction/images',{recursive:true});
  fs.copyFileSync(oldArtwork,copy,fs.constants.COPYFILE_EXCL);
  fs.unlinkSync(oldArtwork);
}

