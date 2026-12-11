const fs=require('fs'),path=require('path'); const root=path.resolve(__dirname,'..'), out=path.join(root,'html');
let readme=fs.readFileSync(path.join(out,'README.md'),'utf8');
readme=readme.replace('原型基础组件样式','原型基础组件样式').replace('| css/theme.css | 新版色彩、排版、组件、动效及适配样式 |','| css/theme.css | 基础移动端主题与通用组件样式 |\n| css/intelligence.css | 科技视觉增强、品牌、四组指标卡、渐变柱图及监控列表 |');
readme=readme.replace('| js/app.js | 可读的移动端外壳、登录、首页、导航、图表与弹层代码 |','| js/app.js | 可读的移动端外壳、登录、首页、综合分析、视频监控、导航、图表与弹层代码 |');
readme=readme.replace('| images/icons | 10 个原创渐变轻立体 SVG 图标 |','| images/icons | 14 个原创轻立体 SVG 图标，含游客、车辆、设备和预警专属图标 |');
readme=readme.replace('| images/landscape.svg / contours.svg | 原创山水背景与等高线底纹 |','| images/tech-mesh.svg / tech-circuit.svg | 原创几何数据网格、连线与模块纹理 |\n| images/logo.png | 用户提供的正式透明 LOGO，保留原文件 |');
readme=readme.replace('按优化文档统一使用蓝色渐变与底纹。首页采用山水主视觉，保留原功能图标含义并改为轻立体表现；预警区采用暖色盾牌与承载进度；个人中心使用统一彩色图标。统一了卡片间距、圆角、数字排版、表单、筛选、状态标签与图表配色。','按优化文档及最新反馈使用蓝色渐变、几何数据网格和科技连线。登录及首页采用用户提供的正式 LOGO；全部装饰性山水底纹已移除。综合分析的四组指标使用语义匹配的立体图标，重点景区客流和设备运行的七条横向柱图分别使用同色系不同层次的渐变。监控列表重做标题区、独立摄像头卡片和内边距，改善窄屏信息密度。');
readme=readme.replace('包含页面入场、卡片入场、底部弹层、曲线绘制、进度条动画、按钮按压、图表触摸及键盘提示、视频模拟播放状态。','包含页面与卡片入场、数字过渡、周期滑块、柱条渐进、底部弹层、曲线绘制、按钮按压、图表触摸及键盘提示、监控列表平滑展开与模拟播放时钟。四组指标可进入对应业务页面，七条横向柱图可查看详情。');
fs.writeFileSync(path.join(out,'README.md'),readme);
let app=fs.readFileSync(path.join(out,'js/app.js'),'utf8');app=app.replace('本文件负责移动端外壳、首页、登录、图表、弹层和演示数据保存。','本文件负责移动端外壳、首页、登录、综合分析、视频监控、图表、弹层和演示数据保存。');fs.writeFileSync(path.join(out,'js/app.js'),app);
for(const name of ['landscape.svg','contours.svg']){
 const file=path.join(out,'images',name), target=path.join(root,'.work/revision1',name);
 const safeBase=path.join(root,'html/images')+path.sep;
 if(!file.startsWith(safeBase))throw Error('Unsafe asset path');
 if(fs.existsSync(file)){fs.copyFileSync(file,target);fs.unlinkSync(file);}
}
console.log('Updated documentation and removed unused scenic textures');
