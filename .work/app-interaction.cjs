const fs = require('node:fs');
const path = require('node:path');
const archive = '.work/before-app-interaction';
const files = ['js/app.js','js/core.bundle.js','css/tokens.css','css/intelligence.css','css/theme.css','css/base.css','css/directory.css','index.html','README.md','QA.md'];
const read = file => fs.readFileSync(file,'utf8').replace(/^\uFEFF/,'');
const readHtml = file => read('html/'+file);
const replace = (text, old, update) => {
  if (!text.includes(old)) throw Error('Missing source anchor: '+String(old).slice(0,100));
  return text.replace(old, update);
};

let app = readHtml('js/app.js');
const pageStart = app.indexOf('  Vn = function MobilePage');
const pageEnd = app.indexOf('  // 可关闭',pageStart);
if(pageStart<0||pageEnd<0) throw Error('Missing page layout');
app = app.slice(0,pageStart) + read('.work/native-app-components.txt').trimEnd() + '\n' + app.slice(pageEnd);
app = replace(app, 'const { pathname } = useLocation(); const navigate = useNavigate();', 'const { pathname } = useLocation(); const navigate = useNavigate();');
app = replace(app, 'onClick: () => navigate(item.path)', 'onClick: () => { if (pathname !== item.path) navigate(item.path); }');
app = replace(app, 'function MobileSheet({ title, children, onClose })', "function MobileSheet({ title, children, onClose, className = '' })");
app = replace(app, "className: 'mobile-sheet', role: 'dialog'", "className: ['mobile-sheet', className].filter(Boolean).join(' '), role: 'dialog'");
app = replace(app, "el('button', { onClick: onClose, 'aria-label': '关闭弹窗' }", "el('button', { type: 'button', onClick: onClose, 'aria-label': '关闭弹窗' }");
app = replace(app, '  Bae = function Login', read('.work/native-picker-components.txt').trimEnd()+'\n\n  Bae = function Login');
app = replace(app, "navigate('/mobile/home'); } else setError", "navigate('/mobile/home', { replace: true }); } else setError");
app = replace(app, "color = '#4275ff'", "color = '#1771f5'");
app = replace(app, "  function TourismApp() {", "  const appRoutes = new Set(window.HY_PAGE_MANIFEST.map(page => page.path));\n  function TourismApp() {");
app = replace(app, '    const [toast, setToast]', `    const routeHistory = useRef(new Map());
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

    const [toast, setToast]`.replaceAll('\\`','`'));
app = replace(app, "el('div',{className:'mobile-device-canvas'},\n      el(YM,null,", "el('div',{className:'mobile-device-canvas'},\n      el(MobileBackContext.Provider, { value: goBack }, el(YM,null,");
app = replace(app, "onLogout:()=>navigate('/mobile/login')", "onLogout:()=>navigate('/mobile/login', { replace: true })");
app = replace(app, "el(Te,{path:'*',element:el(Sr,{to:'/mobile/login',replace:true})})),", "el(Te,{path:'*',element:el(Sr,{to:'/mobile/login',replace:true})}))),");

let core = readHtml('js/core.bundle.js');
const start = core.indexOf('function Kae(');
const before = core.slice(0,start);
let mobile = core.slice(start);
const labels = ['信息类型','发布范围','选择景区','业务板块','数据类型',null,'所属地区','票务类型','销售渠道','团／散类型','订单状态','资源类型','地区类型','报告年度','统计年度'];
let idx = 0;
mobile = mobile.replace(/(o\.jsx[s]?)\("select",\{(.*?)value:(.*?),onChange:([A-Za-z_$][\w$]*)=>(.*?),children:/g,
  (_,factory,_rest,value,arg,body) => {
    if (idx >= labels.length) throw Error('Unexpected mobile select');
    const title = labels[idx++];
    return factory+'(window.HYMobileSelect,{title:'+(title?JSON.stringify(title):'(j?"所属场馆":"所属景区")')+',value:'+value+',onValueChange:'+arg+'=>'+body.replaceAll(arg+'.target.value',arg)+',children:';
  });
if(idx!==labels.length) throw Error('Missing mobile select: '+idx);
mobile = replace(mobile, 'children:sx.map(s=>o.jsx("option",{children:s.name},s.name))}),o.jsx(Jc,{size:17})', 'children:sx.map(s=>o.jsx("option",{children:s.name},s.name))})');
mobile = replace(mobile, 'o.jsx("input",{type:"date",value:d.date,onChange:N=>T("date",N.target.value)})', 'o.jsx(window.HYMobileDate,{title:"统计日期",value:d.date,onValueChange:N=>T("date",N)})');
mobile = replace(mobile, 'className:s===N?"active":"",onClick:()=>E(N),children:[o.jsx($,{size:20}),o.jsx("span",{children:D}),s===N&&o.jsx(Wo,{size:13})]', 'className:s===N?"active":"", "aria-pressed":s===N,onClick:()=>E(N),children:[o.jsx($,{size:20}),o.jsx("span",{children:D})]');
core = replace(before+mobile, 'yn=["#4275ff",', 'yn=["#1771f5",');

for (const file of files){
  const old='html/'+file,copy=path.join(archive,file);
  fs.mkdirSync(path.dirname(copy),{recursive:true});
  fs.copyFileSync(old,copy,fs.constants.COPYFILE_EXCL);
}
fs.writeFileSync('html/js/app.js',app);
fs.writeFileSync('html/js/core.bundle.js',core);

