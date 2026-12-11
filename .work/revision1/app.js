/* 汉源文旅移动端 UI
 * core.bundle.js 保留原型的业务数据、全部报告配置、原有业务表单与离线依赖。
 * 本文件负责移动端外壳、首页、登录、图表、弹层和演示数据保存。
 * 纯静态、无接口调用；直接打开 index.html 即可使用。
 */
(function () {
  'use strict';
  const el = M.createElement;
  const useState = M.useState;
  const useEffect = M.useEffect;
  const useRef = M.useRef;
  const useLocation = jn;
  const useNavigate = Rr;
  const storagePrefix = 'hanyuan-ui-v2:';
  const getSaved = (key, fallback) => {
    try { const value = JSON.parse(localStorage.getItem(storagePrefix + key)); return Array.isArray(value) ? value : fallback; }
    catch (_) { return fallback; }
  };
  window.HYDemoState = function useDemoState(key, fallback) {
    const [value, setValue] = useState(() => getSaved(key, fallback));
    useEffect(() => { try { localStorage.setItem(storagePrefix + key, JSON.stringify(value)); } catch (_) {} }, [key, value]);
    return [value, setValue];
  };
  const icon = (Component, size = 20, extra = {}) => el(Component, { size, ...extra });
  const image = name => el('img', { src: 'images/icons/' + name + '.svg', alt: '', draggable: false });
  function BrandMark() {
    return el('svg', { viewBox: '0 0 40 40', fill: 'none', 'aria-hidden': true },
      el('path', { d: 'M5 27L16 10l7 11 5-8 8 14M5 31c9-5 19 5 31 0M10 35c7-3 14 3 21 0', stroke: 'currentColor', strokeWidth: 2.2, strokeLinecap: 'round', strokeLinejoin: 'round' }),
      el('circle', { cx: 30, cy: 7, r: 3, fill: 'currentColor', opacity: .7 }));
  }
  // 各页共享导航；报告、客流、票务统一归入“分析”导航。
  qae = function BottomNavigation() {
    const { pathname } = useLocation(); const navigate = useNavigate();
    const items = [
      { path: '/mobile/home', label: '首页', component: o7 },
      { path: '/mobile/analysis', label: '分析', component: pc },
      { path: '/mobile/collect', label: '采集', component: Jo },
      { path: '/mobile/profile', label: '我的', component: ef }
    ];
    const activePath = /\/mobile\/(reports|flow|tickets)/.test(pathname) ? '/mobile/analysis' : pathname;
    return el('nav', { className: 'mobile-bottom-nav', 'aria-label': '移动端主导航' }, items.map(item =>
      el('button', { key: item.path, className: activePath === item.path ? 'active' : '', 'aria-current': activePath === item.path ? 'page' : undefined, onClick: () => navigate(item.path) }, icon(item.component, 22), el('span', null, item.label))));
  };
  Vn = function MobilePage({ title, children, action, home = false, backTo }) {
    const navigate = useNavigate(); const { pathname } = useLocation(); const isHome = pathname === '/mobile/home';
    return el('div', { className: 'mobile-page', 'data-page': pathname },
      el('header', { className: 'mobile-header' + (isHome ? ' hy-home-header' : '') },
        isHome ? el('span', { className: 'hy-brand-mark' }, el(BrandMark)) : !home ? el('button', { className: 'mobile-back', onClick: () => navigate(backTo || '/mobile/home'), 'aria-label': backTo ? '返回报告中心' : '返回首页' }, icon(n9, 21)) : el('span'),
        el('h1', null, title), el('div', { className: 'mobile-header-action' }, action)),
      el('main', { className: 'mobile-content hy-page-enter', key: pathname }, children), el(qae));
  };
  // 可关闭、支持 Escape 与键盘焦点约束的底部详情面板。
  Dl = function MobileSheet({ title, children, onClose }) {
    const panel = useRef(null); const closeRef = useRef(onClose); closeRef.current = onClose;
    useEffect(() => {
      const previous = document.activeElement; const overflow = document.body.style.overflow;
      document.body.style.overflow = 'hidden'; panel.current?.focus();
      const handleKey = event => {
        if (event.key === 'Escape') closeRef.current();
        if (event.key !== 'Tab') return;
        const focusable = [...panel.current.querySelectorAll('button,input,select,textarea,a[href],[tabindex="0"]')].filter(node => !node.disabled && node.getClientRects().length);
        if (!focusable.length) { event.preventDefault(); return; }
        const first = focusable[0], last = focusable[focusable.length - 1];
        if (event.shiftKey && (document.activeElement === first || document.activeElement === panel.current)) { event.preventDefault(); last.focus(); }
        else if (!event.shiftKey && (document.activeElement === last || document.activeElement === panel.current)) { event.preventDefault(); first.focus(); }
      };
      window.addEventListener('keydown', handleKey);
      return () => { document.body.style.overflow = overflow; window.removeEventListener('keydown', handleKey); previous?.focus?.(); };
    }, []);
    return el('div', { className: 'mobile-sheet-mask', onClick: event => { if (event.target === event.currentTarget) onClose(); } },
      el('section', { ref: panel, className: 'mobile-sheet', role: 'dialog', 'aria-modal': true, 'aria-label': title, tabIndex: -1 },
        el('header', null, el('h2', null, title), el('button', { onClick: onClose, 'aria-label': '关闭弹窗' }, icon(Ia, 19))),
        el('div', { className: 'mobile-sheet-body' }, children)));
  };
  Bae = function Login({ notify }) {
    const navigate = useNavigate(); const [account, setAccount] = useState('hyAdmin'); const [password, setPassword] = useState('123456');
    const [visible, setVisible] = useState(false); const [error, setError] = useState('');
    const submit = event => { event.preventDefault(); if (account.trim() === 'hyAdmin' && password === '123456') { notify('登录成功，欢迎进入综合监管移动端'); navigate('/mobile/home'); } else setError('账号或密码错误，请重新输入'); };
    return el('main', { className: 'mobile-login hy-page-enter' },
      el('div', { className: 'mobile-login-brand' }, el('div', { className: 'hy-login-mark' }, el(BrandMark)), el('span', null, '汉 源 文 旅'), el('h1', null, '综合监管移动端'), el('p', null, '掌上看全域 · 移动强监管 · 随时可采集')),
      el('form', { className: 'mobile-login-form', onSubmit: submit },
        el('h2', null, '欢迎登录'), el('p', null, '连接全域文旅，开启高效监管'),
        el('label', null, icon(ef, 18), el('input', { 'aria-label': '登录账号', value: account, onChange: e => { setAccount(e.target.value); setError(''); }, placeholder: '请输入账号', autoComplete: 'username', spellCheck: false })),
        el('label', null, icon(n8, 18), el('input', { 'aria-label': '登录密码', value: password, type: visible ? 'text' : 'password', onChange: e => { setPassword(e.target.value); setError(''); }, placeholder: '请输入密码', autoComplete: 'current-password' }), el('button', { type: 'button', onClick: () => setVisible(!visible), 'aria-label': visible ? '隐藏密码' : '显示密码' }, icon(visible ? G9 : e8, 18))),
        error && el('p', { className: 'mobile-form-error', role: 'alert' }, icon(Ot, 14), error),
        el('button', { className: 'mobile-primary-button', type: 'submit' }, '登 录'),
        el('div', { className: 'hy-secure-note' }, icon(yx, 12), '统一身份认证 · 安全访问')),
      el('div', { className: 'hy-demo-account' }, '演示账号 ', el('button', { type: 'button', onClick: () => { setAccount('hyAdmin'); setPassword('123456'); setError(''); } }, 'hyAdmin / 123456')),
      el('footer', null, '汉源县文化体育和旅游局', el('br'), '文旅综合监管 · 移动演示版'));
  };
  Uae = function Home({ rows }) {
    const navigate = useNavigate();
    const apps = [['综合分析','analysis'],['资源地图','map'],['视频监控','video'],['信息发布','publish'],['客流监测','flow'],['票务分析','tickets'],['投诉监管','complaints'],['舆情监测','sentiment']];
    const iconNames = ['analysis','map','video','publish','flow','tickets','complaints','sentiment'];
    const pending = rows.filter(row => row.result === '待审核').length;
    const pendingComplaints = getSaved('complaints', tie).filter(row => row.status === '待处理').length + 1;
    const hour = new Date().getHours(), greeting = hour < 12 ? '上午好' : hour < 18 ? '下午好' : '晚上好';
    const section = (title, action, content) => el(jt, { title, action }, content);
    return el(Vn, { title: '汉源文旅综合监管', home: true, action: el('button', { className: 'mobile-icon-button', onClick: () => navigate('/mobile/publish'), 'aria-label': '查看通知' }, icon(ej, 21), el('i')) },
      el('section', { className: 'mobile-home-hero' },
        el('div', { className: 'mobile-home-greeting' }, el('div', null, el('span', null, greeting + '，管理员'), el('h2', null, '汉源全域文旅运行一屏管')), el('div', { className: 'mobile-weather' }, icon(C9, 27), el('span', null, '16℃ · 多云'))),
        el('div', { className: 'hy-live-line' }, el('i'), el('span', null, '全域运行概览'), el('span', null, '11月30日 · 演示数据')),
        el('div', { className: 'mobile-home-metrics' }, [['28,642','今日客流（人次）','+12.6%','flow'],['12,386','当前在园（人）','全域实时','analysis'],['6,420','今日车流（辆）','+8.3%','analysis']].map(([value,label,note,route]) =>
          el('button', { key: label, onClick: () => navigate('/mobile/' + route) }, el('strong', null, value), el('span', null, label), el('em', { className: 'hy-metric-up' }, note))))),
      el('button', { className: 'mobile-alert-card', onClick: () => navigate('/mobile/flow') }, el('span', null, image('shield')), el('div', null, el('small', { className: 'hy-alert-kicker' }, '运行预警 · 请及时关注'), el('b', null, '花海果乡客流接近预警值'), el('p', null, '当前在园 8,960 人，达到承载量的 80%'), el('div', { className: 'hy-alert-line' }, el('i'))), icon(En, 17)),
      section('综合监管', el('span', { className: 'mobile-section-note' }, '8 项应用'), el('div', { className: 'mobile-feature-grid' }, apps.map(([label,route], index) =>
        el('button', { key: route, onClick: () => navigate('/mobile/' + route) }, el('span', null, image(iconNames[index])), el('b', null, label))))),
      el('button', { className: 'mobile-collect-entry mobile-report-entry', onClick: () => navigate('/mobile/reports') }, el('span', null, image('report')), el('div', null, el('small', { className: 'hy-report-kicker' }, 'TOURISM DATA INSIGHTS'), el('b', null, '数据报告'), el('p', null, '全域运营 · 景区酒店 · 游客与产业分析')), icon(En, 18)),
      section('今日待办', el('button', { className: 'mobile-text-link', onClick: () => navigate('/mobile/collect') }, '全部记录', icon(En, 13)), el('div', { className: 'mobile-todo-list' },
        el('button', { onClick: () => navigate('/mobile/collect') }, el('span', { className: 'todo-icon warning' }, icon(Jo, 19)), el('div', null, el('b', null, '移动采集待审核'), el('p', null, '景区与场馆业务数据统一审核')), el('strong', null, pending)),
        el('button', { onClick: () => navigate('/mobile/complaints') }, el('span', { className: 'todo-icon danger' }, icon(rj, 19)), el('div', null, el('b', null, '待处理投诉'), el('p', null, '请及时跟进游客诉求')), el('strong', null, pendingComplaints)))),
      el('p', { className: 'mobile-data-note' }, '数据更新于 2026-11-30 10:30 · 原型演示数据'));
  };
  // SVG 面积趋势图：本地绘制，支持触摸、鼠标、键盘读取每个数据点。
  im = function TrendChart({ data, color = '#4275ff' }) {
    const [active, setActive] = useState(null);
    const uid = M.useId().replace(/[^a-z0-9]/gi, '');
    const values = data.map(item => Number(item.value));
    const maxValue = Math.max(...values, 1); const max = Math.ceil(maxValue / 4) * 4;
    const left = 35, right = 317, top = 25, bottom = 163;
    const points = data.map((item, index) => ({ ...item, x: left + index * (right-left) / Math.max(data.length-1,1), y: bottom - Number(item.value) / max * (bottom-top) }));
    let curve = points.length ? `M${points[0].x} ${points[0].y}` : '';
    points.slice(1).forEach((point, index) => { const prev = points[index], mid = (prev.x + point.x) / 2; curve += `C${mid} ${prev.y} ${mid} ${point.y} ${point.x} ${point.y}`; });
    const signature = data.map(item => item.value).join('-');
    useEffect(() => setActive(null), [signature]);
    const compact = value => value >= 10000 ? (value/10000).toFixed(1) + '万' : value >= 1000 ? (value/1000).toFixed(1) + 'k' : value.toFixed(value < 10 && value % 1 ? 1 : 0);
    return el('div', { className: 'hy-chart', onMouseLeave: () => setActive(null) },
      active !== null && points[active] && el('div', { className: 'hy-chart-tip', role: 'status' }, points[active].name + ' · ' + Number(points[active].value).toLocaleString('zh-CN')),
      el('svg', { viewBox: '0 0 330 195', role: 'img', 'aria-label': '趋势图：' + data.map(item => item.name + ' ' + item.value).join('，') },
        el('defs', null, el('linearGradient', { id: 'area' + uid, x1: '0', y1: '0', x2: '0', y2: '1' }, el('stop', { offset: '0%', stopColor: color, stopOpacity: .23 }), el('stop', { offset: '100%', stopColor: color, stopOpacity: .015 }))),
        [0,1,2,3,4].map(tick => { const y = bottom-tick*(bottom-top)/4; return el('g', { key: tick }, el('line', { x1: left, x2: right, y1: y, y2: y, stroke: '#eaf0f8', strokeDasharray: '3 4' }), el('text', { x: left-9, y: y+3, textAnchor: 'end' }, compact(max*tick/4))); }),
        el('path', { key: signature+'area', d: curve + `L${right} ${bottom}L${left} ${bottom}Z`, fill: `url(#area${uid})`, className: 'hy-chart-area' }),
        el('path', { key: signature+'line', d: curve, fill: 'none', stroke: color, strokeWidth: 2.5, strokeLinecap: 'round', className: 'hy-chart-line' }),
        active !== null && points[active] && el('line', { x1: points[active].x, x2: points[active].x, y1: top, y2: bottom, stroke: color, strokeOpacity: .3, strokeDasharray: '3 4' }),
        points.map((point,index) => el('g', { key: index, className: 'hy-chart-point', role: 'button', tabIndex: 0, 'aria-label': point.name + '：' + point.value, onMouseEnter: () => setActive(index), onClick: () => setActive(active === index ? null : index), onFocus: () => setActive(index), onKeyDown: event => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); setActive(index); } } },
          el('circle', { cx: point.x, cy: point.y, r: 17, fill: 'transparent' }), el('circle', { cx: point.x, cy: point.y, r: active === index ? 4.5 : 2.7, fill: '#fff', stroke: color, strokeWidth: 2 }),
          (points.length < 9 || index % 2 === 0 || index === points.length-1) && el('text', { x: point.x, y: bottom+22, textAnchor: index === 0 ? 'start' : index === points.length-1 ? 'end' : 'middle' }, point.name)))));
  };
  Lae = function BarChart({ data }) {
    const [active, setActive] = useState(null); const uid = M.useId().replace(/[^a-z0-9]/gi, ''); const max = Math.max(...data.map(item => item.value),1);
    return el('div', { className: 'hy-chart' }, active !== null && el('div', { className: 'hy-chart-tip', role: 'status' }, data[active].name + ' · ' + Number(data[active].value).toLocaleString()),
      el('svg', { viewBox: '0 0 330 195', role: 'img', 'aria-label': '分类统计柱状图' },
        el('defs', null, data.map((item,index) => el('linearGradient', { key: index, id: 'bar' + uid + index, x2: '0', y2: '1' }, el('stop', { stopColor: yn[index%yn.length], stopOpacity: .8 }), el('stop', { offset: 1, stopColor: yn[index%yn.length] })))),
        [0,1,2,3].map(tick => el('line', { key: tick, x1: 24, x2: 322, y1: 160-tick*42, y2: 160-tick*42, stroke: '#eaf0f8', strokeDasharray: '3 4' })),
        data.map((item,index) => { const width = 280/data.length, x = 32+index*width, barHeight = item.value/max*125; return el('g', { key: item.name, className: 'hy-chart-point', role: 'button', tabIndex: 0, 'aria-label': item.name + '：' + item.value, onClick: () => setActive(index), onMouseEnter: () => setActive(index), onMouseLeave: () => setActive(null), onFocus: () => setActive(index), onKeyDown: event => { if(event.key==='Enter') setActive(index); } }, el('rect', { x: x+width/2-14, y: 160-barHeight, width: 28, height: barHeight, rx: 5, fill: `url(#bar${uid}${index})` }), el('text', { x: x+width/2, y: 150-barHeight, textAnchor: 'middle' }, Number(item.value).toLocaleString()), el('text', { x: x+width/2, y: 184, textAnchor: 'middle' }, item.name)); })));
  };
  const pageRoutes = [
    ['/mobile/login','登录',Bae], ['/mobile/home','综合监管首页',Uae], ['/mobile/analysis','综合分析',Hae],
    ['/mobile/map','资源地图',Kae], ['/mobile/video','视频监控',Yae], ['/mobile/publish','信息发布',Qae],
    ['/mobile/flow','客流监测',Wae], ['/mobile/tickets','票务分析',eie], ['/mobile/complaints','投诉监管',rie],
    ['/mobile/sentiment','舆情监测',lie], ['/mobile/reports','数据报告',cie], ['/mobile/reports/:seq','报告详情',die],
    ['/mobile/profile','个人中心',oie], ['/mobile/collect','移动数据采集',sie]
  ];
  window.HY_PAGE_MANIFEST = pageRoutes.filter(item=>!item[0].includes(':')).map(([path,title])=>({path,title})).concat(la.map(item=>({path:'/mobile/reports/'+item.seq,title:item.title})));
  function TourismApp() {
    const location = useLocation(), navigate = useNavigate(); const [rows, setRows] = HYDemoState('records', _ae);
    const [toast, setToast] = useState(null); const notify = (message,type = 'success') => setToast({message,type});
    useEffect(() => {
      window.scrollTo({top:0,behavior:'instant'});
      const report = la.find(item=>location.pathname==='/mobile/reports/'+item.seq);
      document.title = (report?.navTitle || pageRoutes.find(item=>item[0]===location.pathname)?.[1] || '综合监管') + ' · 汉源文旅';
    }, [location.pathname]);
    return el('div', {className:'mobile-app'}, el('div',{className:'mobile-device-canvas'},
      el(YM,null,
        pageRoutes.map(([path,title,Component])=>el(Te,{key:path,path,element:el(Component,{rows,notify,onSubmit:row=>setRows(previous=>[row,...previous]),onLogout:()=>navigate('/mobile/login')})})),
        el(Te,{path:'*',element:el(Sr,{to:'/mobile/login',replace:true})})),
      el(zae,{toast,onClose:()=>setToast(null)})));
  }
  if (!location.hash || !location.hash.startsWith('#/mobile/')) location.hash = '/mobile/login';
  pz.createRoot(document.getElementById('root')).render(el(M.StrictMode,null,el(qq,null,el(TourismApp))));
})();

