const fs=require('fs'),path=require('path');const out=path.resolve(__dirname,'../html');
const source=fs.readFileSync(path.join(out,'js/core.bundle.js'),'utf8');
const reports=[...source.matchAll(/path:"\/reports\/([^"]+)",seq:"(\d+)",title:"([^"]+)",navTitle:"([^"]+)",group:"([^"]+)"/g)].map(m=>({path:'/mobile/reports/'+m[2],title:m[3],group:m[5]}));
const pages=[['login','登录'],['home','综合监管首页'],['analysis','综合分析'],['map','资源地图'],['video','视频监控'],['publish','信息发布'],['flow','客流监测'],['tickets','票务分析'],['complaints','投诉监管'],['sentiment','舆情监测'],['collect','移动数据采集'],['profile','个人中心'],['reports','数据报告中心']].map(([slug,title])=>({path:'/mobile/'+slug,title,group:'基础页面'}));
const all=[...pages,...reports];fs.writeFileSync(path.join(out,'pages.json'),JSON.stringify(all,null,2));
const cards=list=>list.map((page,index)=>`<a href="index.html#${page.path}"><span>${String(index+1).padStart(2,'0')}</span><div><b>${page.title}</b><small>${page.group}</small></div><em>↗</em></a>`).join('');
fs.writeFileSync(path.join(out,'pages.html'),`<!doctype html><html lang="zh-CN"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>页面目录 · 汉源文旅</title><link rel="stylesheet" href="css/directory.css"></head><body><main><header><span>HANYUAN TOURISM</span><h1>移动端页面目录</h1><p>13 个基础页面 · 18 类分析报告 · 完整交互演示</p><a class="primary" href="index.html">进入演示 →</a></header><h2>监管与业务 <small>13 PAGES</small></h2><section>${cards(pages)}</section><h2>数据报告 <small>18 REPORTS</small></h2><section>${cards(reports)}</section><aside><h2>弹层与业务状态</h2><p>资源详情、信息详情、投诉详情、舆情详情、采集记录详情、账号信息、修改密码；信息发布表单；景区票务、景区客流、场馆票务、场馆客流；筛选空状态与校验提示均可从对应页面操作进入。</p><p>演示账号：hyAdmin / 123456。新发布通知、投诉状态与采集记录会保存在当前浏览器。</p><button id="reset">恢复初始演示数据</button><span id="reset-status" role="status"></span></aside><footer>汉源文旅综合监管移动端 · UI 优化演示</footer></main><script src="js/directory.js"></script></body></html>`);
fs.writeFileSync(path.join(out,'js/directory.js'),`document.getElementById('reset').addEventListener('click',function(){if(!confirm('恢复当前浏览器的初始演示数据？本地新增的演示通知和采集记录将被清除。'))return;try{for(const key of ['records','notices','complaints'])localStorage.removeItem('hanyuan-ui-v2:'+key);document.getElementById('reset-status').textContent='已恢复初始演示数据，请刷新演示页面。';}catch(error){document.getElementById('reset-status').textContent='当前浏览器限制本地存储，请在浏览器设置中清理本站数据。';}});`);
const readme=`# 汉源文旅综合监管移动端 UI 优化版

## 打开方式

解压完整文件夹后，双击 html/index.html 即可打开。不要只复制 HTML 文件，请保持 css、js、images 与入口文件的相对位置。

演示账号：hyAdmin；演示密码：123456。登录框已预填。

打开 html/pages.html 可查看全部 ${all.length} 个页面入口。手机访问时可将整个 html 目录上传至静态服务器；电脑打开时居中显示移动端画幅，没有电脑端管理界面。

## 文件结构

| 文件 | 用途 |
| --- | --- |
| index.html | 移动端演示入口 |
| pages.html / pages.json | 完整页面目录与路由清单 |
| css/base.css | 从原型保留的基础组件样式 |
| css/theme.css | 新版色彩、排版、组件、动效及适配样式 |
| css/directory.css | 页面目录样式 |
| js/core.bundle.js | 原型业务组件、数据报告配置、React / 路由 / 图表等离线依赖 |
| js/app.js | 可读的移动端外壳、登录、首页、导航、图表与弹层代码 |
| js/directory.js | 页面目录的演示数据复位 |
| images/icons | 10 个原创渐变轻立体 SVG 图标 |
| images/landscape.svg / contours.svg | 原创山水背景与等高线底纹 |
| images/source-* | 原型所用图片资源 |
| QA.md | 已完成的验收记录 |

## 视觉与交互

按优化文档统一使用蓝色渐变与底纹。首页采用山水主视觉，保留原功能图标含义并改为轻立体表现；预警区采用暖色盾牌与承载进度；个人中心使用统一彩色图标。统一了卡片间距、圆角、数字排版、表单、筛选、状态标签与图表配色。

包含页面入场、卡片入场、底部弹层、曲线绘制、进度条动画、按钮按压、图表触摸及键盘提示、视频模拟播放状态。尊重系统的减少动态效果偏好。详情弹层支持遮罩关闭、Escape、焦点约束与关闭后恢复焦点。

通知发布、投诉办结和采集记录会保存在当前浏览器的 localStorage 中。pages.html 提供“恢复初始演示数据”。浏览器限制本地存储时仍可使用当前会话。

## 页面覆盖

| 页面 | 路由 |
| --- | --- |
${all.map(page=>'| '+page.title+' | #'+page.path+' |').join('\n')}

## 二级交互覆盖

| 模块 | 可进入的页面与状态 |
| --- | --- |
| 登录 | 显示/隐藏密码、错误校验、预填演示账号、登录成功 |
| 综合分析 | 今日/本周/本月切换、趋势节点提示 |
| 资源地图 | 名称搜索、四类筛选、地图点位/列表进入资源详情、无结果状态 |
| 视频监控 | 景区展开/折叠、切换摄像头、模拟播放/暂停、离线提示 |
| 信息发布 | 信息列表/详情、发布表单、正文加粗/标题/列表、图片/PDF附件选择和移除、校验、发布完成 |
| 客流监测 | 景区选择、舒适度与阈值预警联动、实时趋势 |
| 票务分析 | 今日/近7日/本月、渠道环图、类型柱图、销售排行 |
| 投诉监管 | 状态筛选、投诉详情、确认办结、列表与状态更新 |
| 舆情监测 | 文章详情、加入/取消重点关注、来源与热词 |
| 移动数据采集 | 四类表单、字段联动、必填及数值校验、提交、记录筛选、记录详情、驳回后重新填报 |
| 个人中心 | 账号信息、修改密码弹层、消息开关、监管工作台、退出登录 |
| 数据报告 | 年度/周期/分类/搜索、18类详情、年度/周期切换、趋势/环图/排行/画像 |

## 演示范围

本交付是可交互的静态前端演示，业务数据沿用原型。登录、修改密码、投诉办结与发布均不请求真实后台。地图保留原型的示意点位，视频保留模拟播放；真实地图坐标、视频流、身份认证与业务入库需要后续接入接口。上传附件在本地演示中记录名称、类型和大小，不上传或持久保存文件本体。报告的年份/周期切换沿用原型数据规则，不能用于真实统计。

没有在线 CDN、字体或图片依赖；采用 hash 路由，可在普通静态目录直接打开及部署。
`;
fs.writeFileSync(path.join(out,'README.md'),readme);
console.log(JSON.stringify({basePages:pages.length,reports:reports.length,total:all.length}));
