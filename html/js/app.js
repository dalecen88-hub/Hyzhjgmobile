/* 汉源文旅移动端 UI
 * core.bundle.js 保留原型的业务数据、全部报告配置、原有业务表单与离线依赖。
 * 本文件负责移动端外壳、首页、登录、综合分析、视频监控、图表、弹层和演示数据保存。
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
    return el('img', { src: 'images/logo.png', alt: '汉源文旅正式标志', className: 'hy-official-logo', draggable: false });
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
    const activePath = /^\/mobile\/(analysis|reports|flow|tickets)(\/|$)/.test(pathname) ? '/mobile/analysis' : items.some(item => item.path === pathname) ? pathname : '/mobile/home';
    return el('nav', { className: 'mobile-bottom-nav', 'aria-label': '移动端主导航' }, items.map(item =>
      el('button', { key: item.path, className: activePath === item.path ? 'active' : '', 'aria-current': activePath === item.path ? 'page' : undefined, onClick: () => { if (pathname !== item.path) navigate(item.path); } }, icon(item.component, 22), el('span', null, item.label))));
  };
  const MobileBackContext = M.createContext(null);
  Vn = function MobilePage({ title, children, action, backTo, overview, profileStats }) {
    const goBack = M.useContext(MobileBackContext);
    const { pathname } = useLocation();
    const isHome = pathname === '/mobile/home';
    const header = el('header', { className: 'mobile-header', 'data-root': isHome || undefined },
      !isHome && el('button', { className: 'mobile-back', type: 'button', onClick: () => goBack(backTo), 'aria-label': '返回上一页' }, icon(n9, 22)),
      el('h1', null, title), el('div', { className: 'mobile-header-action' }, action));
    const cover = isHome
      ? el('div', { className: 'hy-home-top' }, header, overview)
      : profileStats && el('div', { className: 'hy-profile-top' },
          el('div', { className: 'hy-profile-cover' }, header, overview), profileStats);
    const content = cover
      ? el('main', null, cover, el('div', { className: 'mobile-content hy-page-enter' }, children))
      : el(M.Fragment, null, header, el('main', { className: 'mobile-content hy-page-enter', key: pathname }, children));
    return el('div', { className: 'mobile-page', 'data-page': pathname }, content, el(qae));
  };
  // 可关闭、支持 Escape 与键盘焦点约束的底部详情面板。
  Dl = function MobileSheet({ title, children, onClose, className = '' }) {
    const panel = useRef(null); const closeRef = useRef(onClose); closeRef.current = onClose;
    useEffect(() => {
      const previous = document.activeElement;
      const root = document.documentElement;
      const { overflow, overflowAnchor } = root.style;
      root.style.overflow = 'hidden';
      root.style.overflowAnchor = 'none'; window.scrollTo({ top: window.scrollY, behavior: 'instant' });
      panel.current?.focus({ preventScroll: true });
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
      return () => {
        root.style.overflow = overflow;
        root.style.overflowAnchor = overflowAnchor;
        window.removeEventListener('keydown', handleKey);
        previous?.focus?.({ preventScroll: true });
      };
    }, []);
    return fz().createPortal(el('div', { className: 'mobile-sheet-mask', onClick: event => { if (event.target === event.currentTarget) onClose(); } },
      el('section', { ref: panel, className: ['mobile-sheet', className].filter(Boolean).join(' '), role: 'dialog', 'aria-modal': true, 'aria-label': title, tabIndex: -1 },
        el('header', null, el('h2', null, title), el('button', { type: 'button', onClick: onClose, 'aria-label': '关闭弹窗' }, icon(Ia, 19))),
        el('div', { className: 'mobile-sheet-body' }, children))), document.querySelector('.mobile-app') || document.body);
  };
  // 表单和报表共用底部选择面板，取消时不提交草稿。
  function PickerTrigger({ title, display, expanded, onClick }) {
    return el('button', {
      type: 'button', className: 'hy-picker-trigger', onClick,
      'aria-label': title + '：' + display, 'aria-haspopup': 'dialog', 'aria-expanded': expanded
    }, el('span', { className: 'hy-picker-value' }, display), icon(JM, 16, { 'aria-hidden': true }));
  }

  function PickerActions({ onCancel, onConfirm, disabled }) {
    return el('div', { className: 'hy-picker-actions' },
      el('button', { type: 'button', className: 'mobile-secondary-button', onClick: onCancel }, '取消'),
      el('button', { type: 'button', className: 'mobile-primary-button', onClick: onConfirm, disabled }, '确定'));
  }

  window.HYMobileSelect = function MobileSelect({ title, value, onValueChange, children }) {
    const [draft, setDraft] = useState(null);
    const options = M.Children.toArray(children).map(({ props }) => ({
      value: String(props.value ?? props.children), label: props.children, disabled: props.disabled
    }));
    const selected = options.find(option => option.value === value);
    const expanded = draft !== null;
    const cancel = () => setDraft(null);
    const confirm = () => {
      if (draft !== value) onValueChange(draft);
      cancel();
    };

    return el(M.Fragment, null,
      el(PickerTrigger, { title, display: selected?.label ?? '请选择', expanded, onClick: () => setDraft(selected?.value ?? '') }),
      expanded && el(Dl, { title, className: 'hy-picker-sheet', onClose: cancel },
        el('div', { className: 'hy-picker-options', role: 'group', 'aria-label': title + '选项' }, options.map(option =>
          el('button', {
            type: 'button', key: option.value, className: 'hy-picker-option', disabled: option.disabled,
            'aria-pressed': option.value === draft, onClick: () => setDraft(option.value)
          }, el('span', null, option.label), option.value === draft && icon(Wo, 18, { 'aria-hidden': true })))),
        el(PickerActions, { onCancel: cancel, onConfirm: confirm, disabled: !options.some(option => option.value === draft && !option.disabled) })));
  };

  const weekDays = ['一', '二', '三', '四', '五', '六', '日'];
  function dateValue(year, month, day) {
    const pad = number => String(number).padStart(2, '0');
    return year + '-' + pad(month + 1) + '-' + pad(day);
  }
  window.HYMobileDate = function MobileDate({ title, value, onValueChange }) {
    const [draft, setDraft] = useState(null);
    const [monthView, setMonthView] = useState(null);
    const now = new Date();
    const today = dateValue(now.getFullYear(), now.getMonth(), now.getDate());
    const cancel = () => setDraft(null);
    const open = () => {
      const [year, month] = (value || today).split('-').map(Number);
      setMonthView(new Date(year, month - 1, 1));
      setDraft(value || today);
    };
    const trigger = el(PickerTrigger, { title, display: value || '请选择日期', expanded: draft !== null, onClick: open });
    if (draft === null || !monthView) return trigger;

    const year = monthView.getFullYear(), month = monthView.getMonth();
    const leading = (monthView.getDay() + 6) % 7;
    const days = new Date(year, month + 1, 0).getDate();
    const monthTitle = year + ' 年 ' + (month + 1) + ' 月';
    const step = direction => setMonthView(new Date(year, month + direction, 1));
    return el(M.Fragment, null, trigger,
      el(Dl, { title, className: 'hy-picker-sheet', onClose: cancel },
        el('div', { className: 'hy-calendar-toolbar' },
          el('button', { type: 'button', onClick: () => step(-1), 'aria-label': '上个月' }, icon(n9, 19)),
          el('strong', { role: 'status' }, monthTitle),
          el('button', { type: 'button', onClick: () => step(1), 'aria-label': '下个月' }, icon(En, 19))),
        el('div', { className: 'hy-calendar-grid', role: 'group', 'aria-label': monthTitle },
          weekDays.map(day => el('span', { key: day, className: 'hy-calendar-week', 'aria-hidden': true }, day)),
          Array.from({ length: leading }, (_, index) => el('span', { key: 'blank' + index, 'aria-hidden': true })),
          Array.from({ length: days }, (_, index) => {
            const day = index + 1;
            const date = dateValue(year, month, day);
            return el('button', {
              key: date, type: 'button', className: 'hy-calendar-day', 'aria-label': date,
              'aria-current': date === today ? 'date' : undefined, 'aria-pressed': date === draft, onClick: () => setDraft(date)
            }, day);
          })),
        el(PickerActions, { onCancel: cancel, onConfirm: () => { if (draft !== value) onValueChange(draft); cancel(); } })));
  };

  Bae = function Login({ notify }) {
    const navigate = useNavigate(); const [account, setAccount] = useState('hyAdmin'); const [password, setPassword] = useState('123456');
    const [visible, setVisible] = useState(false); const [error, setError] = useState('');
    const submit = event => { event.preventDefault(); if (account.trim() === 'hyAdmin' && password === '123456') { notify('登录成功，欢迎进入综合监管移动端'); navigate('/mobile/home', { replace: true }); } else setError('账号或密码错误，请重新输入'); };
    function fillDemo() {
      setAccount('hyAdmin');
      setPassword('123456');
      setError('');
    }
    return el('main', { className: 'mobile-login hy-page-enter' },
      el('header', { className: 'hy-login-hero' },
        el('div', { className: 'hy-login-brand' },
          el('span', { className: 'hy-brand-mark' }, el(BrandMark)), el('span', null, '汉源文旅综合监管')),
        el('div', { className: 'hy-login-heading' },
          el('h1', null, '欢迎登录'), el('p', null, '安全登录，保护您的账号安全'))),
      el('form', { className: 'mobile-login-form hy-login-panel', onSubmit: submit, 'aria-label': '账号登录' },
        el('div', { className: 'hy-login-field' },
          el('label', { htmlFor: 'hy-account' }, '登录账号'),
          el('div', { className: 'hy-login-input' }, icon(ef, 19),
            el('input', { id: 'hy-account', name: 'username', value: account, onChange: e => { setAccount(e.target.value); setError(''); },
              placeholder: '请输入账号', autoComplete: 'username', autoCapitalize: 'none', spellCheck: false }))),
        el('div', { className: 'hy-login-field' },
          el('label', { htmlFor: 'hy-password' }, '登录密码'),
          el('div', { className: 'hy-login-input' }, icon(n8, 19),
            el('input', { id: 'hy-password', name: 'password', type: visible ? 'text' : 'password', value: password,
              onChange: e => { setPassword(e.target.value); setError(''); }, placeholder: '请输入密码', autoComplete: 'current-password',
              'aria-invalid': !!error, 'aria-describedby': error ? 'hy-login-error' : undefined }),
            el('button', { type: 'button', onClick: () => setVisible(!visible), 'aria-label': visible ? '隐藏密码' : '显示密码', 'aria-pressed': visible }, icon(visible ? G9 : e8, 18)))),
        error && el('div', { id: 'hy-login-error', className: 'mobile-form-error', role: 'alert' }, icon(Ot, 14), error),
        el('button', { className: 'mobile-primary-button', type: 'submit' }, '登录'),
        el('div', { className: 'hy-secure-note' }, icon(yx, 14), '统一身份认证 · 安全访问'),
        el('footer', { className: 'hy-login-footer' },
          el('button', { type: 'button', onClick: fillDemo }, '填入演示账号'),
          el('p', null, '汉源县文化体育和旅游局'), el('p', null, '文旅综合监管 · 移动演示版'))));
  };

  Uae = function Home({ rows }) {
    const navigate = useNavigate();
    const apps = [['综合分析','analysis'],['资源地图','map'],['视频监控','video'],['信息发布','publish'],['客流监测','flow'],['票务分析','tickets'],['投诉监管','complaints'],['舆情监测','sentiment']];
    const iconNames = ['analysis','map','video','publish','flow','tickets','complaints','sentiment'];
    const pending = rows.filter(row => row.result === '待审核').length;
    const pendingComplaints = getSaved('complaints', tie).filter(row => row.status === '待处理').length + 1;
    const hour = new Date().getHours(), greeting = hour < 12 ? '上午好' : hour < 18 ? '下午好' : '晚上好';
    const section = (title, action, content) => el(jt, { title, action }, content);
    const overview = el('section', { className: 'mobile-home-hero' },
        el('div', { className: 'mobile-home-greeting' }, el('div', null, el('span', null, greeting + '，管理员'), el('h2', null, '汉源全域文旅运行一屏管')), el('div', { className: 'mobile-weather' }, icon(C9, 27), el('span', null, '16℃ · 多云'))),
        el('div', { className: 'hy-live-line' }, el('i'), el('span', null, '全域运行概览'), el('span', null, '11月30日 · 演示数据')),
        el('div', { className: 'mobile-home-metrics' }, [['28,642','今日客流（人次）','+12.6%','flow'],['12,386','当前在园（人）','全域实时','analysis'],['6,420','今日车流（辆）','+8.3%','analysis']].map(([value,label,note,route]) =>
          el('button', { key: label, onClick: () => navigate('/mobile/' + route) }, el('strong', null, value), el('span', null, label), el('em', { className: 'hy-metric-up' }, note)))));
    const notifications = el('button', { className: 'mobile-icon-button', type: 'button',
      onClick: () => navigate('/mobile/publish'), 'aria-label': '查看通知' }, icon(ej, 21), el('i', { 'aria-hidden': true }));
    return el(Vn, { title: '汉源文旅综合监管', action: notifications, overview },
      el('button', { className: 'mobile-alert-card', type: 'button', onClick: () => navigate('/mobile/flow') },
        el('span', null, image('shield')), el('div', null,
          el('small', { className: 'hy-alert-kicker' }, '运行预警 · 请及时关注'),
          el('b', { className: 'hy-home-card-title' }, '花海果乡客流接近预警值', icon(En, 14, { 'aria-hidden': true })),
          el('p', null, '当前在园 8,960 人，达到承载量的 80%'), el('div', { className: 'hy-alert-line' }, el('i')))),
      section('综合监管', el('span', { className: 'mobile-section-note' }, '8 项应用'), el('div', { className: 'mobile-feature-grid' }, apps.map(([label,route], index) =>
        el('button', { key: route, onClick: () => navigate('/mobile/' + route) }, el('span', null, image(iconNames[index])), el('b', null, label))))),
      el('button', { className: 'mobile-collect-entry mobile-report-entry', type: 'button', onClick: () => navigate('/mobile/reports') },
        el('span', null, image('report')), el('div', null,
          el('b', { className: 'hy-home-card-title' }, '数据报告', icon(En, 14, { 'aria-hidden': true })),
          el('p', null, '全域运营 · 景区酒店 · 游客与产业分析'))),
      section('今日待办', el('button', { className: 'mobile-text-link', onClick: () => navigate('/mobile/collect') }, '全部记录', icon(En, 13)), el('div', { className: 'mobile-todo-list' },
        el('button', { onClick: () => navigate('/mobile/collect') }, el('span', { className: 'todo-icon warning' }, icon(Jo, 19)), el('div', null, el('b', null, '移动采集待审核'), el('p', null, '景区与场馆业务数据统一审核')), el('strong', null, pending)),
        el('button', { onClick: () => navigate('/mobile/complaints') }, el('span', { className: 'todo-icon danger' }, icon(rj, 19)), el('div', null, el('b', null, '待处理投诉'), el('p', null, '请及时跟进游客诉求')), el('strong', null, pendingComplaints)))),
      el('p', { className: 'mobile-data-note' }, '数据更新于 2026-11-30 10:30 · 原型演示数据'));
  };
  // SVG 面积趋势图：本地绘制，支持触摸、鼠标、键盘读取每个数据点。
  im = function TrendChart({ data, color = '#1771f5' }) {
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
  // 统一滑动选中条，状态切换只更新数据区域，避免整页闪动。
  Gs = function SegmentedControl({ items, value, onChange, label }) {
    return el('div', { className: 'mobile-segmented hy-segmented', role: 'group', 'aria-label': label,
      style: { '--segment-count': items.length, '--segment-index': Math.max(0, items.indexOf(value)) } },
      items.map(item => el('button', { key: item, className: item === value ? 'active' : '', 'aria-pressed': item === value, onClick: () => onChange(item) }, item)));
  };
  function AnimatedMetric({ value }) {
    const [display, setDisplay] = useState(value); const initial = useRef(true);
    useEffect(() => {
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) { setDisplay(value); return; }
      const numeric = Number(String(value).replace(/[,万]/g, '')); if (!Number.isFinite(numeric)) { setDisplay(value); return; }
      const decimals = String(value).includes('.') ? 1 : 0, suffix = String(value).includes('万') ? '万' : '';
      let frame, start; const duration = initial.current ? 650 : 420; initial.current = false;
      function step(time) {
        start ??= time; const progress = Math.min(1, (time - start) / duration); const amount = numeric * (1 - Math.pow(1-progress, 3));
        setDisplay(progress === 1 ? value : amount.toLocaleString('zh-CN', { maximumFractionDigits: decimals, minimumFractionDigits: decimals }) + suffix);
        if (progress < 1) frame = requestAnimationFrame(step);
      }
      frame = requestAnimationFrame(step); return () => cancelAnimationFrame(frame);
    }, [value]);
    return el('span', { className: 'hy-metric-digits', 'aria-hidden': true }, display);
  }
  function AnalysisBar({ name, value, rate, rateLabel, index, symbol, onOpen }) {
    const label = rateLabel + ' ' + rate + '%';
    return el('button', { className: 'hy-analysis-row', onClick: onOpen, 'aria-label': name + '，' + value + '，' + label + '，查看详情' },
      symbol ? el('span', { className: 'hy-row-icon' }, icon(symbol, 17)) :
        el('span', { className: 'rank-index' }, index + 1),
      el('span', { className: 'hy-row-data' },
        el('span', { className: 'hy-row-caption' }, el('b', null, name), el('strong', null, value)),
        el('span', { className: 'hy-row-meter' },
          el('span', { className: 'mobile-progress', role: 'meter', 'aria-label': name + rateLabel, 'aria-valuemin': 0, 'aria-valuemax': 100, 'aria-valuenow': rate },
            el('i', { style: { width: rate + '%', backgroundColor: yn[index % yn.length] } })),
          el('small', null, rate + '%'))));
  }
  Hae = function IntelligentAnalysis() {
    const [period, setPeriod] = useState('今日');
    const [detail, setDetail] = useState(null);
    const navigate = useNavigate();
    const vehicleReport = la.find(report => report.title === '车辆分析');
    const metrics = [
      { name: '累计游客', value: { 今日: '28,642', 本周: '16.8万', 本月: '59.6万' }[period], icon: 'visitors', note: '同比 +12.6%', route: '/mobile/flow' },
      { name: '车辆总数', value: '6,420', icon: 'vehicles', note: '同比 +8.3%', route: '/mobile/reports/' + vehicleReport.seq },
      { name: '设备在线', value: '116', suffix: '/120', icon: 'devices', note: '在线率 96.7%', route: '/mobile/video' },
      { name: '预警事件', value: '3', icon: 'alerts', note: '2 条待处理', route: '/mobile/flow' }
    ];
    const flows = [['花海果乡', 8960, 80], ['汉源湖', 6250, 63], ['月亮湾·金钟山', 4380, 48], ['大渡河峡谷', 3620, 36]];
    const devices = [['视频监控', '82 / 85', 96, ij], ['客流设备', '18 / 18', 100, Go], ['停车设备', '16 / 17', 94, mL]];
    return el(Vn, { title: '综合分析' },
      el('section', { className: 'hy-analysis-intro', 'aria-labelledby': 'analysis-title' },
        el('span', { className: 'hy-sync-state' }, el('i'), '10:30 更新'),
        el('h2', { id: 'analysis-title' }, '全域综合数据'),
        el(Gs, { items: Object.keys(AM), value: period, onChange: setPeriod, label: '分析周期' })),
      el('div', { className: 'hy-intelligence-stats' }, metrics.map(metric =>
        el('button', { key: metric.icon, className: 'hy-stat-card ' + metric.icon,
          'aria-label': metric.name + ' ' + metric.value + (metric.suffix || '') + '，' + metric.note + '，查看详情', onClick: () => navigate(metric.route) },
          el('span', { className: 'hy-stat-name' }, metric.name),
          el('img', { src: 'images/icons/stat-' + metric.icon + '.webp', alt: '', draggable: false, width: 68, height: 68 }),
          el('strong', null, el(AnimatedMetric, { value: metric.value }), metric.suffix && el('em', null, metric.suffix)),
          el('small', { className: 'hy-stat-note' }, el('i'), metric.note)))),
      el(jt, { title: '客流变化趋势', action: el('span', { className: 'mobile-section-note' }, '单位：人次') }, el(im, { data: AM[period] })),
      el(jt, { title: '重点景区当前客流', action: el('span', { className: 'mobile-section-note' }, '在园人数 / 承载率') },
        el('div', { className: 'hy-analysis-bars' }, flows.map(([name, number, rate], index) =>
          el(AnalysisBar, { key: name, name, value: number.toLocaleString('zh-CN') + ' 人', rate, rateLabel: '承载率', index,
            onOpen: () => setDetail({ title: name + '客流概况', pairs: [['当前在园', number.toLocaleString('zh-CN') + ' 人'], ['实时承载率', rate + '%'], ['统计口径', '当前在园游客']] }) })))),
      el(jt, { title: '设备运行情况', action: el('span', { className: 'mobile-section-note' }, '在线 / 总数 · 在线率') },
        el('div', { className: 'hy-analysis-bars' }, devices.map(([name, count, rate, symbol], index) =>
          el(AnalysisBar, { key: name, name, value: count, rate, rateLabel: '在线率', index, symbol,
            onOpen: () => setDetail({ title: name + '运行概况', pairs: [['在线 / 总数', count], ['设备在线率', rate + '%']], video: index === 0 }) })))),
      el('p', { className: 'mobile-data-note' }, '统计口径与业务数据沿用原型 · 演示数据'),
      detail && el(Dl, { title: detail.title, onClose: () => setDetail(null) },
        el('div', { className: 'mobile-detail-pairs' }, detail.pairs.map(([label, value]) =>
          el('div', { key: label }, el('span', null, label), el('b', null, value)))),
        el('button', { className: 'mobile-primary-button', onClick: () => { setDetail(null); if (detail.video) navigate('/mobile/video'); } }, detail.video ? '查看视频监控' : '知道了')));
  };

  // 监控列表采用独立内边距和可动画展开区，长名称自然换行。
  Yae = function VideoMonitoring({ notify }) {
    const [selected,setSelected] = useState(TM[0].cameras[0]), [expanded,setExpanded] = useState(TM[0].name), [playing,setPlaying] = useState(false), [elapsed,setElapsed] = useState(0);
    useEffect(()=>{if(!playing)return;const timer=setInterval(()=>setElapsed(value=>value+1),1000);return()=>clearInterval(timer);},[playing]);
    const selectCamera = camera => {if(camera.status==='离线'){notify('该监控当前离线，暂时无法播放','error');return;}setSelected(camera);setPlaying(false);setElapsed(0);};
    const toggleArea = area => {const next=expanded===area.name?'':area.name;setExpanded(next);if(next&&selected.area!==area.name)selectCamera(area.cameras[0]);};
    const clock = new Date(new Date('2026-11-30T10:30:26').getTime()+elapsed*1000).toLocaleTimeString('zh-CN',{hour12:false});
    return el(Vn,{title:'视频监控',action:el('span',{className:'mobile-header-badge'},el('i',{className:'online-dot'}),'23 路在线')},
      el('div',{className:'mobile-video-stage hy-video-stage'+(playing?' is-playing':'')},
        el('div',{className:'video-stage-top'},el('span',null,el('i'),playing?'演示播放中':'画面待播放'),el('span',null,selected.id)),
        el('div',{className:'hy-video-idle','aria-hidden':true},icon(d9,42)),
        el('button',{className:'video-play',onClick:()=>setPlaying(!playing),'aria-label':playing?'暂停视频':'播放视频'},icon(playing?l8:mx,22)),
        el('div',{className:'video-stage-info'},el('b',null,selected.name),el('span',null,selected.area+' · 高清画面')),
        playing&&el('span',{className:'video-timecode'},'2026-11-30 '+clock)),
      el('p',{className:'mobile-video-note'},icon(Ot,12),'原型模拟监控画面，实施时对接景区视频流。'),
      el(jt,{title:'监控列表',action:el('span',{className:'mobile-section-note'},'3 个景区 · 26 个监控')},
        el('div',{className:'mobile-video-areas hy-video-areas'},TM.map(area=>{const open=expanded===area.name;return el('article',{key:area.name,className:open?'open':''},
          el('button',{className:'mobile-video-area-heading',onClick:()=>toggleArea(area),'aria-expanded':open,'aria-controls':'camera-'+area.name},
            el('span',{className:'camera-list-icon'},icon(ij,19)),el('div',null,el('b',null,area.name),el('p',null,area.region+' · '+area.total+' 个监控')),el('span',{className:'video-area-count'},el('i'),area.online+' 在线'),icon(JM,15)),
          el('div',{id:'camera-'+area.name,className:'hy-camera-accordion','aria-hidden':!open,inert:!open},el('div',{className:'hy-camera-inner'},
            el('div',{className:'mobile-camera-list'},area.cameras.map(camera=>el('button',{key:camera.id,className:(selected.id===camera.id?'active':'')+(camera.status==='离线'?' is-offline':''),onClick:()=>selectCamera(camera),tabIndex:open?0:-1,'aria-pressed':selected.id===camera.id},
              el('span',{className:'camera-list-icon'},icon(D7,17)),el('div',null,el('b',null,camera.name),el('p',null,camera.id)),el('span',{className:'camera-status '+(camera.status==='在线'?'online':'')},camera.status),icon(En,13)))),
            el('p',{className:'mobile-video-sample-note'},'展示 2 个示例点位，完整数量以后台监控目录为准'))));}))));
  };

  const pageRoutes = [
    ['/mobile/login','登录',Bae], ['/mobile/home','综合监管首页',Uae], ['/mobile/analysis','综合分析',Hae],
    ['/mobile/map','资源地图',Kae], ['/mobile/video','视频监控',Yae], ['/mobile/publish','信息发布',Qae],
    ['/mobile/flow','客流监测',Wae], ['/mobile/tickets','票务分析',eie], ['/mobile/complaints','投诉监管',rie],
    ['/mobile/sentiment','舆情监测',lie], ['/mobile/reports','数据报告',cie], ['/mobile/reports/:seq','报告详情',die],
    ['/mobile/profile','个人中心',oie], ['/mobile/collect','移动数据采集',sie]
  ];
  window.HY_PAGE_MANIFEST = pageRoutes.filter(item=>!item[0].includes(':')).map(([path,title])=>({path,title})).concat(la.map(item=>({path:'/mobile/reports/'+item.seq,title:item.title})));
  const appRoutes = new Set(window.HY_PAGE_MANIFEST.map(page => page.path));
  function TourismApp() {
    const location = useLocation(), navigate = useNavigate(); const [rows, setRows] = HYDemoState('records', _ae);
    const routeHistory = useRef(new Map());
    const entry = window.history.state;
    const entryIndex = Number.isInteger(entry?.idx) ? entry.idx : null;

    M.useLayoutEffect(() => {
      if (entryIndex === null) return;
      const stored = routeHistory.current.get(entryIndex);
      // 覆盖同一索引时丢弃旧分支上的前进记录。
      if (stored && stored.key !== location.key) {
        for (const index of routeHistory.current.keys()) {
          if (index > entryIndex) routeHistory.current.delete(index);
        }
      }
      routeHistory.current.set(entryIndex, { key: location.key, path: location.pathname });
    }, [entryIndex, location.key, location.pathname]);

    function goBack(fallback = '/mobile/home') {
      const previous = entryIndex === null ? undefined : routeHistory.current.get(entryIndex - 1);
      if (previous && previous.path !== '/mobile/login' && appRoutes.has(previous.path)) navigate(-1);
      else navigate(fallback, { replace: true });
    }

    const [toast, setToast] = useState(null); const notify = (message,type = 'success') => setToast({message,type});
    useEffect(() => {
      window.scrollTo({top:0,behavior:'instant'});
      const report = la.find(item=>location.pathname==='/mobile/reports/'+item.seq);
      document.title = (report?.navTitle || pageRoutes.find(item=>item[0]===location.pathname)?.[1] || '综合监管') + ' · 汉源文旅';
    }, [location.pathname]);
    return el('div', {className:'mobile-app'}, el('div',{className:'mobile-device-canvas'},
      el(MobileBackContext.Provider, { value: goBack }, el(YM,null,
        pageRoutes.map(([path,title,Component])=>el(Te,{key:path,path,element:el(Component,{rows,notify,onSubmit:row=>setRows(previous=>[row,...previous]),onLogout:()=>navigate('/mobile/login', { replace: true })})})),
        el(Te,{path:'*',element:el(Sr,{to:'/mobile/login',replace:true})}))),
      el(zae,{toast,onClose:()=>setToast(null)})));
  }
  if (!location.hash || !location.hash.startsWith('#/mobile/')) location.hash = '/mobile/login';
  pz.createRoot(document.getElementById('root')).render(el(M.StrictMode,null,el(qq,null,el(TourismApp))));
})();


