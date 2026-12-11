const fs = require('node:fs');
const path = require('node:path');

const backup = '.work/before-full-bleed-home';
const files = ['js/app.js', 'css/intelligence.css', 'README.md', 'QA.md'];
for (const file of files) {
  const destination = path.join(backup, file);
  fs.mkdirSync(path.dirname(destination), { recursive: true });
  fs.copyFileSync(path.join('html', file), destination, fs.constants.COPYFILE_EXCL);
}

function replace(source, before, after) {
  if (!source.includes(before)) throw new Error('Missing anchor: ' + before);
  return source.replace(before, after);
}

const js = 'html/js/app.js';
let app = fs.readFileSync(js, 'utf8');
app = replace(app, 'function MobilePage({ title, children, action, backTo })', 'function MobilePage({ title, children, action, backTo, overview })');
const start = app.indexOf("    return el('div', { className: 'mobile-page', 'data-page': pathname }");
const end = app.indexOf('\n  };', start);
if (start < 0 || end < 0) throw new Error('Missing page shell');
app = app.slice(0, start) + [
  "    const header = el('header', { className: 'mobile-header', 'data-root': isHome || undefined },",
  "      !isHome && el('button', { className: 'mobile-back', type: 'button', onClick: () => goBack(backTo), 'aria-label': '返回上一页' }, icon(n9, 22)),",
  "      el('h1', null, title), el('div', { className: 'mobile-header-action' }, action));",
  "    const content = isHome",
  "      ? el('main', null, el('div', { className: 'hy-home-top' }, header, overview),",
  "          el('div', { className: 'mobile-content hy-page-enter' }, children))",
  "      : el(M.Fragment, null, header, el('main', { className: 'mobile-content hy-page-enter', key: pathname }, children));",
  "    return el('div', { className: 'mobile-page', 'data-page': pathname }, content, el(qae));"
].join('\n') + app.slice(end);
const homeStart = app.indexOf("    return el(Vn, { title: '汉源文旅综合监管', home: true");
const introStart = app.indexOf("      el('section', { className: 'mobile-home-hero' }", homeStart);
const alertStart = app.indexOf("      el('button', { className: 'mobile-alert-card'", introStart);
if (homeStart < 0 || introStart < 0 || alertStart < 0) throw new Error('Missing home overview');
const overview = app.slice(introStart, alertStart).trim().slice(0, -1);
app = app.slice(0, homeStart) + '    const overview = ' + overview + ';\n' +
  "    const notifications = el('button', { className: 'mobile-icon-button', type: 'button',\n" +
  "      onClick: () => navigate('/mobile/publish'), 'aria-label': '查看通知' }, icon(ej, 21), el('i', { 'aria-hidden': true }));\n" +
  "    return el(Vn, { title: '汉源文旅综合监管', action: notifications, overview },\n" + app.slice(alertStart);

const cssFile = 'html/css/intelligence.css';
let css = fs.readFileSync(cssFile, 'utf8');
css = replace(css, '.mobile-home-hero, .hy-analysis-intro, .mobile-profile-card,', '.hy-analysis-intro, .mobile-profile-card,');
css = replace(css, '.mobile-home-hero { margin: 0; padding: 20px 17px 15px; }', [
  '.hy-home-top {',
  "  background: var(--hy-blue) url('../images/home-top.png') center 62% / cover no-repeat;",
  '}',
  '.hy-home-top .mobile-header { background: transparent; color: #fff; }',
  '.hy-home-top .mobile-header h1, .hy-home-top .mobile-icon-button { color: #fff; }',
  '.hy-home-top .mobile-icon-button:hover { background-color: #ffffff20; }',
  '.hy-home-top .mobile-icon-button:focus-visible { outline-color: #fff; }',
  '.hy-home-top .mobile-icon-button i { border-color: var(--hy-blue); }',
  '.hy-home-top + .mobile-content { padding-top: 0; }',
  '.mobile-home-hero { margin: 0; padding: 16px 17px 16px; background: none; border-radius: 0; }'
].join('\n'));

const readme = 'html/README.md';
let readmeText = fs.readFileSync(readme, 'utf8');
readmeText = replace(readmeText, '登录与首页均使用正式 LOGO。', '登录页使用正式 LOGO。首页标题栏与运行概览共用参考背景图，标题和通知图标为白色。');
readmeText = replace(readmeText, '| images/login-security.webp', '| images/home-top.png | 首页顶部通栏背景，使用项目参考素材原图 |\n| images/login-security.webp');

fs.copyFileSync(path.join('参考素材', '首页顶部全屏背景图.png'), 'html/images/home-top.png');
fs.writeFileSync(js, app);
fs.writeFileSync(cssFile, css);
fs.writeFileSync(readme, readmeText);

