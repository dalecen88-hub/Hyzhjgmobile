const fs = require('node:fs');

function replace(source, before, after) {
  if (!source.includes(before)) throw new Error('Missing source anchor: ' + before);
  return source.replace(before, after);
}
const appPath = 'html/js/app.js';
let app = fs.readFileSync(appPath, 'utf8');
app = replace(app,
  'function MobilePage({ title, children, action, backTo, overview })',
  'function MobilePage({ title, children, action, backTo, overview, profileStats })');
app = replace(app, [
  '    const content = isHome',
  "      ? el('main', null, el('div', { className: 'hy-home-top' }, header, overview),",
  "          el('div', { className: 'mobile-content hy-page-enter' }, children))",
].join('\n'), [
  '    const cover = isHome',
  "      ? el('div', { className: 'hy-home-top' }, header, overview)",
  "      : profileStats && el('div', { className: 'hy-profile-top' },",
  "          el('div', { className: 'hy-profile-cover' }, header, overview), profileStats);",
  '    const content = cover',
  "      ? el('main', null, cover, el('div', { className: 'mobile-content hy-page-enter' }, children))",
].join('\n'));

const corePath = 'html/js/core.bundle.js';
const core = fs.readFileSync(corePath,'utf8');
const profileStart = core.indexOf('function oie(');
const overviewStart = core.indexOf('return o.jsxs(Vn,{title:"个人中心",home:!0,children:[', profileStart);
const statsStart = core.indexOf('o.jsxs("div",{className:"mobile-profile-stats"', overviewStart);
const settingsStart = core.indexOf('o.jsxs("section",{className:"mobile-settings-list"', statsStart);
if (profileStart < 0 || overviewStart < 0 || statsStart < 0 || settingsStart < 0) {
  throw new Error('Missing profile layout anchors');
}
const routeStart = 'return o.jsxs(Vn,{title:"个人中心",home:!0,children:[';
const overview = core.slice(overviewStart + routeStart.length, statsStart).replace(/,$/,'');
const stats = core.slice(statsStart,settingsStart).replace(/,$/,'');
const revisedCore = core.slice(0,overviewStart) +
  'return o.jsxs(Vn,{title:"个人中心",home:!0,overview:' + overview + ',profileStats:' + stats + ',children:[' +
  core.slice(settingsStart);

const cssPath = 'html/css/intelligence.css';
let css = fs.readFileSync(cssPath,'utf8');
css = replace(css, '.hy-analysis-intro, .mobile-profile-card,', '.hy-analysis-intro,');
css = replace(css, '.mobile-profile-card::after, .mobile-flow-hero::after { content: none; }', [
  '.mobile-profile-card::after, .mobile-flow-hero::after { content: none; }',
  '',
  '/* 个人中心的通栏封面与跨越弧线的统计卡。 */',
  '.hy-profile-top { --hy-profile-gutter: 16px; }',
  '.hy-profile-cover {',
  '  position: relative; isolation: isolate; overflow: hidden;',
  '  border-radius: 0 0 50% 50% / 0 0 19% 19%;',
  '  background: linear-gradient(160deg, #1769ea, #1669ec 52%, #1768e5);',
  '}',
  '.hy-profile-cover::before {',
  "  content: ''; position: absolute; z-index: -1; inset: 0 0 auto auto;",
  '  width: 59%; aspect-ratio: 442.5 / 372;',
  "  background: url('../images/profile-cover.png') right top / 169.49% auto no-repeat;",
  '  -webkit-mask-image: linear-gradient(to right, transparent 9%, #000 42%), linear-gradient(to top, transparent, #000 22%);',
  '  -webkit-mask-composite: source-in;',
  '  mask-image: linear-gradient(to right, transparent 9%, #000 42%), linear-gradient(to top, transparent, #000 22%);',
  '  mask-composite: intersect;',
  '}',
  '.hy-profile-cover .mobile-header { background: transparent; }',
  '.hy-profile-cover .mobile-header h1, .hy-profile-cover .mobile-back { color: #fff; }',
  '.hy-profile-cover .mobile-back:hover { background: #ffffff20; }',
  '.hy-profile-cover .mobile-back:focus-visible { outline-color: #fff; }',
  '.hy-profile-cover .mobile-profile-card {',
  '  min-height: clamp(171px, 50vw, 211px); padding: 20px var(--hy-profile-gutter) 84px;',
  '  background: transparent; border-radius: 0; box-shadow: none;',
  '}',
  '.hy-profile-top .mobile-profile-stats {',
  '  position: relative; margin: -55px var(--hy-profile-gutter) 0;',
  '}',
  '.hy-profile-top + .mobile-content { padding-top: 0; }',
  '@media (max-width: 365px) { .hy-profile-top { --hy-profile-gutter: 12px; } }',
].join('\n'));

fs.copyFileSync('参考素材/我的界面参考.png','html/images/profile-cover.png');
fs.writeFileSync(appPath,app);
fs.writeFileSync(corePath,revisedCore);
fs.writeFileSync(cssPath,css);

