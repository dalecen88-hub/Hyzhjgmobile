const fs = require('node:fs');
const path = require('node:path');

function replace(source, before, after) {
  if (!source.includes(before)) throw new Error('Missing anchor: ' + before);
  return source.replace(before, after);
}

const appPath = 'html/js/app.js';
let app = fs.readFileSync(appPath, 'utf8');
app = replace(app,
  "el('button', { className: 'mobile-alert-card', onClick: () => navigate('/mobile/flow') }, el('span', null, image('shield')), el('div', null, el('small', { className: 'hy-alert-kicker' }, '运行预警 · 请及时关注'), el('b', null, '花海果乡客流接近预警值'), el('p', null, '当前在园 8,960 人，达到承载量的 80%'), el('div', { className: 'hy-alert-line' }, el('i'))), icon(En, 17)),",
  [
    "el('button', { className: 'mobile-alert-card', type: 'button', onClick: () => navigate('/mobile/flow') },",
    "        el('span', null, image('shield')), el('div', null,",
    "          el('small', { className: 'hy-alert-kicker' }, '运行预警 · 请及时关注'),",
    "          el('b', { className: 'hy-home-card-title' }, '花海果乡客流接近预警值', icon(En, 14, { 'aria-hidden': true })),",
    "          el('p', null, '当前在园 8,960 人，达到承载量的 80%'), el('div', { className: 'hy-alert-line' }, el('i')))),"
  ].join('\n'));
app = replace(app,
  "el('button', { className: 'mobile-collect-entry mobile-report-entry', onClick: () => navigate('/mobile/reports') }, el('span', null, image('report')), el('div', null, el('b', null, '数据报告'), el('p', null, '全域运营 · 景区酒店 · 游客与产业分析')), icon(En, 18)),",
  [
    "el('button', { className: 'mobile-collect-entry mobile-report-entry', type: 'button', onClick: () => navigate('/mobile/reports') },",
    "        el('span', null, image('report')), el('div', null,",
    "          el('b', { className: 'hy-home-card-title' }, '数据报告', icon(En, 14, { 'aria-hidden': true })),",
    "          el('p', null, '全域运营 · 景区酒店 · 游客与产业分析'))),"
  ].join('\n'));

const cssPath = 'html/css/intelligence.css';
let css = fs.readFileSync(cssPath, 'utf8');
css = replace(css, "  background: var(--hy-blue) url('../images/home-top.png') center 62% / cover no-repeat;",
  "  background: var(--hy-blue) url('../images/home-top.png') center 62% / cover no-repeat;\n  border-radius: 0 0 var(--hy-radius) var(--hy-radius);");
css = replace(css,
  ".mobile-alert-card { min-height: 84px; padding: 12px 14px; margin-top: 13px; border-color: #efdec9 !important; border-radius: var(--hy-radius); background: #fff7ed; box-shadow: none; }",
  [
    ".mobile-alert-card {",
    "  min-height: 96px; padding: 12px 14px; margin-top: 13px; border-color: #efdec9 !important;",
    "  border-radius: var(--hy-radius); background: #fff7ed url('../images/home-alert.png') right center / cover no-repeat; box-shadow: none;",
    "}",
    ".hy-home-card-title { display: inline-flex; align-items: center; gap: 4px; }",
    ".hy-home-card-title svg { flex: 0 0 14px; opacity: .8; }"
  ].join('\n'));
css = replace(css,
  '.mobile-collect-entry.mobile-report-entry { min-height: 77px; padding: 12px 16px; margin-top: 14px; }',
  [
    ".mobile-collect-entry.mobile-report-entry {",
    "  min-height: 96px; padding: 12px 16px; margin-top: 14px;",
    "  background: #eaf0ff url('../images/home-report.png') right center / cover no-repeat;",
    "}",
    ".mobile-report-entry .hy-home-card-title svg { color: var(--hy-blue); }",
    ".mobile-section:has(> .mobile-todo-list) > .mobile-section-heading { margin-bottom: 4px; }",
    ".mobile-todo-list > button { min-height: 62px; padding-block: 8px; }",
    ".mobile-todo-list > button:first-child { padding-top: 3px; }"
  ].join('\n'));

const readmePath = 'html/README.md';
const readme = replace(fs.readFileSync(readmePath, 'utf8'), '| images/login-security.webp',
  '| images/home-alert.png、images/home-report.png | 首页客流预警和数据报告卡片的参考素材原图 |\n| images/login-security.webp');
for (const [source, target] of [
  ['首页客流接近预警值背景.png', 'home-alert.png'],
  ['首页数据报告背景.png', 'home-report.png']
]) {
  fs.copyFileSync(path.join('参考素材', source), path.join('html/images', target));
}
fs.writeFileSync(appPath, app);
fs.writeFileSync(cssPath, css);
fs.writeFileSync(readmePath, readme);

