const fs=require('node:fs');
const read=f=>fs.readFileSync(f,'utf8'),save=(f,s)=>fs.writeFileSync(f,s);
let doc=read('html/README.md');
doc=doc.replace('| css/intelligence.css | 科技视觉增强、品牌、四组指标卡、渐变柱图及监控列表 |','| css/tokens.css | 共用颜色、材质、间距与动效参数 |\n| css/intelligence.css | 页面外壳、登录、指标卡、排行、监控与移动端适配 |')
.replace('| images/icons | 14 个原创轻立体 SVG 图标，含游客、车辆、设备和预警专属图标 |','| images/icons | 业务入口 SVG 图标与四个透明 WebP 指标图标 |')
.replace('| images/tech-mesh.svg / tech-circuit.svg | 原创几何数据网格、连线与模块纹理 |','| images/brand-fold.webp | 首页、综合分析和业务报告共用的钴蓝折带背景 |\n| images/login-security.webp | 从登录参考素材中提取的盾牌头图 |')
.replace(/按优化文档及最新反馈使用蓝色渐变[^\n]+/,'登录页按参考图采用左侧标题、右侧盾牌和白色表单。登录与首页均使用正式 LOGO。业务首页、分析和报告采用钴蓝折带主视觉，管理页面统一导航、白色卡片和控件。综合分析四项指标使用行李箱、汽车、摄像头和警示灯。景区与设备的横条沿用运营报告排行色板，比例分别表示承载率和在线率。');
save('html/README.md',doc);
const qa=read('html/QA.md').split('## 本轮科技视觉优化复核')[0].trimEnd();
save('html/QA.md',qa+'\n\n## 本次移动端复核\n\n- 使用本地 HTML 入口，在 320、390、430 像素三个宽度分别打开全部 31 个页面，检查标题、横向滚动范围和图片加载。\n- 登录页使用参考图盾牌背景与正式 LOGO。密码显示与隐藏、错误提示、演示账号回填、回车登录均通过。\n- 逐一点击四张指标卡和七条横向数据行。弹层可打开、关闭，细节内容位于底部导航之上。\n- 读取浏览器的实际填充色，综合分析的两组横条分别与全域运营情况报告接待排行的前四项和前三项一致。\n- 复核本周切换、设备详情跳转视频、播放及暂停、页面目录的 31 个入口。\n');
