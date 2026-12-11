const fs = require('node:fs');
const dir = 'html/css/';
const read = file => fs.readFileSync(dir+file,'utf8').replace(/^\uFEFF/,'');
const write = (file, data) => fs.writeFileSync(dir+file,data,'utf8');

let tokens = read('tokens.css');
tokens = tokens.replace('--hy-blue: #294fcf;', '--hy-blue: #1771f5;');
tokens = tokens.replace('  --hy-deep: #122980;\n','');
tokens = tokens.replace('--hy-ink: #172844;', '--hy-ink: #20252d;');
tokens = tokens.replace('--hy-body: #40516c;', '--hy-body: #485363;');
tokens = tokens.replace(/  --hy-art:[^\n]+\n  --hy-feature:[^\n]+\n/, '  --hy-feature: var(--hy-blue);\n');
write('tokens.css',tokens);

let app = read('intelligence.css');
const a = app.indexOf('.mobile-header, .hy-home-header {');
const b = app.indexOf('.hy-brand-mark img',a);
if(a<0||b<0) throw Error('Missing navbar styles');
app = app.slice(0,a)+`.mobile-header {
  --hy-header-side: clamp(66px, 18vw, 78px);
  display: grid; grid-template-columns: var(--hy-header-side) minmax(0,1fr) var(--hy-header-side);
  gap: 0; min-height: calc(56px + env(safe-area-inset-top)); padding: env(safe-area-inset-top) 16px 0;
  background: var(--hy-bg); color: var(--hy-ink); border: 0; box-shadow: none;
}
.mobile-header h1 {
  grid-column: 2; color: var(--hy-ink); text-align: center; letter-spacing: 0; font-size: 17px;
  font-weight: 700; line-height: 1.3; padding-block: 5px; min-width: 0; white-space: normal; overflow-wrap: anywhere;
}
.mobile-back, .mobile-icon-button {
  display: grid; place-items: center; width: 44px; height: 44px; color: var(--hy-blue);
  background: transparent; border-radius: var(--hy-control);
}
.mobile-back:hover, .mobile-icon-button:hover { background: #e8f0ff; }
.mobile-icon-button i { border-color: var(--hy-bg); }
.mobile-header-badge {
  padding: 4px 0; margin-left: auto; background: none; color: var(--hy-muted); font-size: 10px; white-space: nowrap;
}
.mobile-header-action > button:not(.mobile-icon-button) { color: var(--hy-blue); }
.hy-brand-mark { display: grid; place-items: center; width: 36px; height: 36px; background: var(--hy-blue); border: 0; border-radius: 10px; }
`+app.slice(b);
const rules = [
  ['.mobile-bottom-nav button.active::after { width: 43px; height: 25px; top: 3px; border-radius: 14px; background: #e8edff; }','.mobile-bottom-nav button.active::before, .mobile-bottom-nav button.active::after { content: none; }'],
  ['box-shadow: 0 3px 8px #2748ba18','box-shadow: 0 3px 8px #1771f51c'],
  ['color: #fff; box-shadow: var(--hy-shadow);','color: #fff; box-shadow: var(--hy-shadow);'],
  ['/* 登录、工作台与业务封面使用同一张品牌主视觉。 */','/* 工作台与业务封面使用登录按钮同款主题色。 */'],
  ['.mobile-home-hero, .hy-analysis-intro, .mobile-login-brand, .mobile-profile-card,','.mobile-home-hero, .hy-analysis-intro, .mobile-profile-card,'],
  ['background: #112b838f;','background: #ffffff12;'],
  ['background: #244a9e;','background: var(--hy-blue);'],
  ['color: #142849;','color: var(--hy-ink);'],
  ['color: #1a2d4c;','color: var(--hy-ink);'],
  ['color: #1973f4;','color: var(--hy-blue);'],
  ['background: #1771f5;','background: var(--hy-blue);'],
  ['color: #1874f2;','color: var(--hy-blue);'],
  ['background: #112c77ab;','background: #ffffff20;'],
  ['.mobile-report-detail-intro { background-image: linear-gradient(90deg,#12247476,#182e7999),var(--hy-art); }\n',''],
  ['.mobile-business-types button.active { border-color: #a4b7ed; background: #eaf0ff; color: var(--hy-blue); }', `.mobile-business-types button.active { border-color: var(--hy-blue); background: var(--hy-blue); color: #fff; }
.mobile-business-types button.active svg, .mobile-business-types button.active span { color: inherit; }
.mobile-business-types button.active > svg:last-child { background: none; border-radius: 0; }
.mobile-form-section-title {
  display: flex; align-items: center; gap: 8px; margin: 0; padding: 2px 0 10px; color: var(--hy-ink);
  border-left: 0; border-bottom: 1px solid var(--hy-line); line-height: 1.5;
}
.mobile-form-section-title::before {
  content: ''; width: 3px; height: 13px; flex: 0 0 3px; border-radius: 2px; background: var(--hy-blue);
}`],
  ['background: #12297c9e;','background: #ffffff20;'],
  ['color: var(--hy-deep);','color: var(--hy-blue);'],
  ['background: radial-gradient(ellipse at top right,#364b80,transparent 64%),#192a4a;','background: var(--hy-blue);'],
  ['color: #244fc1;','color: var(--hy-blue);'],
  ['  .mobile-header, .hy-home-header { padding-inline: 12px; gap: 6px; }\n  .hy-tab-header { gap: 0; }\n','']
];
for (const [old,value] of rules) {
  if (!app.includes(old)) throw Error('Missing style '+old);
  app=app.replace(old,value);
}
app=app.replace('border: 1px solid #d7e9ff45 !important; background: #b7d5ff13;', 'border: 1px solid #ffffff83 !important; background: #ffffff2b;');
app=app.replace('border-color: #ffffff12; color: #acbfdc;', 'border-color: #ffffff50; color: #fff;');
app=app.replace('left: 16px; bottom: 17px;', 'left: 16px; bottom: 17px;');
app=app.replace('color: #a0b5d3; font-size: 8px;', 'color: #fff; font-size: 9px;');
app=app.replace('background: #8195b8;', 'background: #dceaff;');
app=app.replace('background: #13223863;', 'background: #161c2868;');
app += '\n'+fs.readFileSync('.work/app-control-styles.css','utf8').replace(/^\uFEFF/,'');
write('intelligence.css',app);

const base=read('base.css').replace('.mobile-business-types button>svg:last-child:not(:first-child){position:absolute;top:3px;right:3px}','');
write('base.css',base);
let theme=read('theme.css').replace(/\.mobile-bottom-nav button\.active:after\{[^}]+}/,'');
theme=theme.replace(/\.mobile-business-types button\.active>svg:last-child\{[^}]+}/,'');
theme=theme.replace(/--m-primary-dark:#2247dc;/,'--m-primary-dark:var(--hy-blue);');
theme=theme.replace(/#315cfc(?![a-fA-F0-9])/g,'var(--hy-blue)');
theme=theme.replace(/--hy-blue:var\(--hy-blue\);/,'');
theme=theme.replace('background:#273c5dee;','background:#272f3b;');
theme=theme.replace('.mobile-select-field{min-height:50px;padding:0 15px;border-color:#fff;border-radius:14px;color:var(--hy-blue);', '.mobile-select-field{min-height:50px;padding:0 15px;border-color:#fff;border-radius:14px;color:var(--hy-blue);');
write('theme.css',theme);
write('directory.css',read('directory.css').replace('var(--hy-deep)','var(--hy-blue)'));

