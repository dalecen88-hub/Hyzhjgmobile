const fs=require('node:fs');
const path=require('node:path');
const root=path.resolve(__dirname,'../html');
const read=file=>fs.readFileSync(path.join(root,file),'utf8');
const save=(file,content)=>fs.writeFileSync(path.join(root,file),content,'utf8');
const archive=path.join(__dirname,'edition-before-fold');
fs.mkdirSync(archive,{recursive:true});
for (const file of ['js/app.js','css/base.css','css/theme.css','css/intelligence.css','css/directory.css','README.md','QA.md','index.html','pages.html']){
  const copy=path.join(archive,file);
  fs.mkdirSync(path.dirname(copy),{recursive:true});
  fs.copyFileSync(path.join(root,file),copy,fs.constants.COPYFILE_EXCL);
}
let app=read('js/app.js');
function between(start,end,content){
 const a=app.indexOf(start),b=app.indexOf(end,a+start.length);
 if(a<0||b<0)throw Error('Missing edit anchor '+start);
 app=app.slice(0,a)+content+app.slice(b);
}
app=app.replace("const activePath = /\\/mobile\\/(reports|flow|tickets)/.test(pathname) ? '/mobile/analysis' : pathname;",
"const activePath = /^\\/mobile\\/(analysis|reports|flow|tickets)(\\/|$)/.test(pathname) ? '/mobile/analysis' : items.some(item => item.path === pathname) ? pathname : '/mobile/home';");
app=app.replace("isHome ? ' hy-home-header' : ''","isHome ? ' hy-home-header' : home ? ' hy-tab-header' : ''");
app=app.replace("    return el('div', { className: 'mobile-sheet-mask',","    return fz().createPortal(el('div', { className: 'mobile-sheet-mask',");
app=app.replace("el('div', { className: 'mobile-sheet-body' }, children)));","el('div', { className: 'mobile-sheet-body' }, children))), document.querySelector('.mobile-app') || document.body);");
app=app.replace("el('small', { className: 'hy-report-kicker' }, 'TOURISM DATA INSIGHTS'), ",'');

const start='  Hae = function IntelligentAnalysis()';
const end='  // 监控列表采用独立内边距';
between(start,end,fs.readFileSync(path.join(__dirname,'analysis-ui.txt'),'utf8').replace(/^\uFEFF/,'')+'\n');
app=app.replace("        el('div',{className:'video-grid-lines'}),el('div',{className:'hy-video-reticle','aria-hidden':true}),\n",'');
save('js/app.js',app);
const legacy=read('css/theme.css').replace(/[^{}]*\{[^{}]*url\(['"]?\.\.\/images\/tech-(?:circuit|mesh)\.svg[^{}]+\}/g,'');
save('css/theme.css',legacy);
save('css/base.css',read('css/base.css').replace(',url(../images/tech-mesh.svg)',''));
let intel=read('css/intelligence.css');
intel=intel.slice(intel.indexOf('/* 监控区'),intel.indexOf('@media(hover:hover)'))+
intel.slice(intel.indexOf('  .hy-video-areas .mobile-video-area-heading { grid-template-columns: 31px')).replace(/^/,'@media(max-width:365px) {\n');
intel=intel.replace(/\.hy-video-stage\.is-playing \.video-grid-lines\s*\{[^}]*\}/g,'').replace(/  \.hy-bar-track i,\s*\n\}/g,'}');
save('css/intelligence.css',intel+'\n'+fs.readFileSync(path.join(__dirname,'system.css'),'utf8').replace(/^\uFEFF/,''));
for(const f of ['images/tech-circuit.svg','images/tech-mesh.svg',...['visitors','vehicles','alerts','devices'].map(k=>'images/icons/stat-'+k+'.svg')]){
 const old=path.join(root,f),copy=path.join(archive,f);
 fs.mkdirSync(path.dirname(copy),{recursive:true});fs.copyFileSync(old,copy);fs.unlinkSync(old);
}
const tokens='<link rel="stylesheet" href="css/tokens.css">';
save('index.html',read('index.html').replace('content="#315cfc"','content="#f3f5f9"').replace('<link rel="stylesheet" href="css/intelligence.css">',tokens+'<link rel="stylesheet" href="css/intelligence.css">'));
save('pages.html',read('pages.html').replace('<link rel="stylesheet" href="css/directory.css">',tokens+'<link rel="stylesheet" href="css/directory.css">'));

