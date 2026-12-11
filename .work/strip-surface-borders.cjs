const fs = require('node:fs');

function replace(source, before, after) {
  if (!source.includes(before)) throw new Error('Missing style anchor: ' + before);
  return source.replace(before, after);
}
function update(file, edit) {
  const old = fs.readFileSync(file, 'utf8');
  fs.writeFileSync(file, edit(old));
}

update('html/css/tokens.css', css => replace(css,
  '--hy-shadow: 0 2px 6px rgba(25, 45, 79, .035);',
  '--hy-shadow: 0 3px 12px rgba(25, 45, 79, .06), 0 1px 3px rgba(25, 45, 79, .035);'));

update('html/css/intelligence.css', css => {
  css = replace(css,
    'background: var(--hy-surface); border: 1px solid var(--hy-line); border-radius: var(--hy-radius); box-shadow: var(--hy-shadow);',
    'background: var(--hy-surface); border-radius: var(--hy-radius);');
  css = replace(css,
    'min-height: 96px; padding: 12px 14px; margin-top: 13px; border-color: #efdec9 !important;',
    'min-height: 96px; padding: 12px 14px; margin-top: 13px;');
  css = replace(css,
    "background: #fff7ed url('../images/home-alert.png') right center / cover no-repeat; box-shadow: none;",
    "background: #fff7ed url('../images/home-alert.png') right center / cover no-repeat;");
  css = replace(css, 'background: #eaf0ff; border: 1px solid #d6e0fa; box-shadow: none; color: var(--hy-ink);', 'background: #eaf0ff; color: var(--hy-ink);');
  css = replace(css, 'border: 1px solid #fff; border-radius: 15px; background: #fff; color: var(--hy-ink);\n  box-shadow: 0 3px 18px #344c7010; backdrop-filter: none;',
    'border-radius: 15px; background: #fff; color: var(--hy-ink); backdrop-filter: none;');
  css = replace(css, 'text-align: left; border: 1px solid var(--hy-line) !important; border-radius: 16px;',
    'text-align: left; border-radius: 16px;');
  css = replace(css, 'var(--glow),transparent 63%),var(--hy-surface); box-shadow: var(--hy-shadow);',
    'var(--glow),transparent 63%),var(--hy-surface);');
  css = replace(css, '.hy-stat-card:hover { border-color: #abc0eb !important; box-shadow: 0 3px 12px #1b3c8210; }',
    '.hy-stat-card:hover { box-shadow: 0 5px 16px rgba(25, 45, 79, .1); }');
  return css.trimEnd() + [
    '',
    '',
    '/* 页面底色上的独立内容卡片共用无描边投影。 */',
    '.mobile-section, .mobile-alert-card, .mobile-collect-entry.mobile-report-entry,',
    '.hy-stat-card, .mobile-map-canvas, .hy-video-stage, .mobile-warning-banner,',
    '.mobile-inline-stats, .mobile-flow-thresholds > div, .mobile-notice-list > button,',
    '.mobile-collection-scope, .mobile-collection-records > button, .mobile-form,',
    '.mobile-profile-stats, .mobile-settings-list, .mobile-report-card, .mobile-report-filter,',
    '.mobile-report-metrics > div, .mobile-report-source, .mobile-login-form.hy-login-panel,',
    '.mobile-search, .mobile-select-field {',
    '  border: 0;',
    '  box-shadow: var(--hy-shadow);',
    '}',
    '.mobile-search:focus-within, .mobile-select-field:focus-within {',
    '  box-shadow: var(--hy-shadow), 0 0 0 2px #7995e7;',
    '}',
    ''
  ].join('\n');
});

update('html/css/theme.css', css => replace(css,
  'padding:15px 14px;border:1px solid #ffe9d4!important;border-radius:18px;',
  'padding:15px 14px;border-radius:18px;'));

update('html/css/directory.css', css => {
  css = replace(css, 'background: #fff; border: 1px solid var(--hy-line); box-shadow: var(--hy-shadow); text-decoration: none;',
    'background: #fff; box-shadow: var(--hy-shadow); text-decoration: none;');
  css = replace(css, 'section a:hover, section a:focus-visible { border-color: #9db1e9; }',
    'section a:hover { box-shadow: 0 5px 16px rgba(25, 45, 79, .1); }\nsection a:focus-visible { outline: 2px solid #7995e7; outline-offset: 2px; }');
  css = replace(css, 'margin-top: 22px; border: 1px solid var(--hy-line); background: #fff; border-radius: var(--hy-radius);',
    'margin-top: 22px; background: #fff; border-radius: var(--hy-radius); box-shadow: var(--hy-shadow);');
  return css;
});

