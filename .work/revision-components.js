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
  Hae = function IntelligentAnalysis() {
    const [period, setPeriod] = useState('今日'), [detail, setDetail] = useState(null); const navigate = useNavigate();
    const metrics = [
      { name:'累计游客', value:period === '今日' ? '28,642' : period === '本周' ? '16.8万' : '59.6万', icon:'stat-visitors', note:'同比 +12.6%', tone:'blue', route:'/mobile/flow' },
      { name:'车辆总数', value:'6,420', icon:'stat-vehicles', note:'同比 +8.3%', tone:'cyan', route: '/mobile/reports/' + (la.find(item=>item.title==='车辆分析')?.seq || '67') },
      { name:'设备在线', value:'116', suffix:'/120', icon:'stat-devices', note:'在线率 96.7%', tone:'indigo', route:'/mobile/video' },
      { name:'预警事件', value:'3', icon:'stat-alerts', note:'2 条待处理', tone:'amber', route:'/mobile/flow' }
    ];
    const flows = [['花海果乡',8960,80],['汉源湖',6250,63],['月亮湾·金钟山',4380,48],['大渡河峡谷',3620,36]];
    const devices = [['视频监控','82 / 85',96,ij],['客流设备','18 / 18',100,Go],['停车设备','16 / 17',94,mL]];
    const gradients = ['linear-gradient(90deg,#b9ddff 0%,#4674fa 100%)','linear-gradient(90deg,#b2e5ff 0%,#4c9ae8 100%)','linear-gradient(90deg,#c3e2ff 0%,#749cf1 100%)','linear-gradient(90deg,#c9ebff 0%,#8abbe9 100%)'];
    const deviceGradients = ['linear-gradient(90deg,#b3d6ff,#5c7df3)','linear-gradient(90deg,#a7e5f9,#3daddc)','linear-gradient(90deg,#ced9ff,#919cea)'];
    return el(Vn, {title:'综合分析'},
      el('div', {className:'hy-analysis-intro'}, el('div',null,el('span',{className:'hy-section-eyebrow'},'全域综合数据'),el('small',null,'多维感知 · 运行态势')), el('span',{className:'hy-sync-state'},el('i'), '10:30 更新')),
      el(Gs,{items:Object.keys(AM),value:period,onChange:setPeriod,label:'分析周期'}),
      el('div',{className:'hy-intelligence-stats'}, metrics.map(metric=>el('button',{key:metric.name,className:'hy-stat-card '+metric.tone,onClick:()=>navigate(metric.route),'aria-label':metric.name+' '+metric.value+(metric.suffix||'')+'，查看详情'},
        el('div',{className:'hy-stat-heading'},el('span',null,metric.name),image(metric.icon)),
        el('strong',{'aria-label':metric.value+(metric.suffix||'')},el(AnimatedMetric,{value:metric.value}),metric.suffix&&el('em',null,metric.suffix)),
        el('small',{className:'hy-stat-note'},el('i'),metric.note)))),
      el(jt,{title:'客流变化趋势',action:el('span',{className:'mobile-section-note'},'单位：人次')},el(im,{data:AM[period]})),
      el(jt,{title:'重点景区当前客流',action:el('span',{className:'hy-micro-badge'},'在园人数')},
        el('div',{className:'hy-flow-bars'}, flows.map(([name,value,percent],index)=>el('button',{key:name,className:'hy-flow-row',onClick:()=>setDetail({title:name+'客流概况',pairs:[['当前在园',value.toLocaleString()+' 人'],['实时承载率',percent+'%'],['统计口径','当前在园游客']]}),'aria-label':'查看'+name+'客流概况'},
          el('div',{className:'hy-flow-row-head'},el('span',{className:'hy-rank-number rank-'+index},String(index+1).padStart(2,'0')),el('b',null,name),el('strong',null,value.toLocaleString(),el('small',null,' 人'))),
          el('div',{className:'hy-bar-line'},el('div',{className:'hy-bar-track',role:'progressbar','aria-label':name+'承载率','aria-valuenow':percent,'aria-valuemin':0,'aria-valuemax':100},el('i',{style:{width:percent+'%',background:gradients[index]}})),el('span',null,percent+'%')))))),
      el(jt,{title:'设备运行情况',action:el('span',{className:'hy-micro-badge'},'在线 / 总数')},
        el('div',{className:'hy-device-bars'},devices.map(([name,count,percent,Component],index)=>el('button',{key:name,className:'hy-device-row',onClick:()=>setDetail({title:name+'运行概况',pairs:[['在线 / 总数',count],['设备在线率',percent+'%']],video:index===0}),'aria-label':'查看'+name+'运行概况'},
          el('div',{className:'hy-device-row-head'},el('span',{className:'hy-device-symbol device-'+index},icon(Component,16)),el('b',null,name),el('strong',null,count)),
          el('div',{className:'hy-bar-line'},el('div',{className:'hy-bar-track',role:'progressbar','aria-label':name+'在线率','aria-valuenow':percent,'aria-valuemin':0,'aria-valuemax':100},el('i',{style:{width:percent+'%',background:deviceGradients[index]}})),el('span',null,percent+'%')))))),
      el('p',{className:'mobile-data-note'},'统计口径与业务数据沿用原型 · 演示数据'),
      detail&&el(Dl,{title:detail.title,onClose:()=>setDetail(null)},el('div',{className:'mobile-detail-pairs'},detail.pairs.map(([label,value])=>el('div',{key:label},el('span',null,label),el('b',null,value)))),el('button',{className:'mobile-primary-button',onClick:()=>{setDetail(null);if(detail.video)navigate('/mobile/video');}},detail.video?'查看视频监控':'知道了')));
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
        el('div',{className:'video-grid-lines'}),el('div',{className:'hy-video-reticle','aria-hidden':true}),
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
            el('p',{className:'mobile-video-sample-note'},'展示 2 个示例点位，完整数量以后台监控目录为准'))));})))));
  };
