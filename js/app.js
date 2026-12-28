// Ramadan 1448 app shell. Load order: i18n.js, store.js, ui.js, app.js.
const useStore=()=>{
  const [S,_setS]=useState(loadSettings);
  const [v1,setV1]=useState(()=>loadVersion('v1'));
  const [v2,setV2]=useState(()=>loadVersion('v2'));
  useEffect(()=>{save(LS.s,S)},[S]);
  useEffect(()=>{save(LS.v1,v1)},[v1]);
  useEffect(()=>{save(LS.v2,v2)},[v2]);
  const setS=p=>_setS(s=>({...s,...p}));
  const updateV=(fn,ver)=>((ver||S.activeVersion)==='v2'?setV2:setV1)(fn); // fn(prevVersion) => nextVersion
  const restoreAll=d=>{_setS(s=>mergeSettings({...d.settings,cloud:s.cloud}));setV1(mergeVer('v1',d.v1));setV2(mergeVer('v2',d.v2))};
  return {S,setS,v1,v2,updateV,restoreAll};
};
// Install button: only after beforeinstallprompt, never when already installed.
const useInstall=()=>{
  const [ev,setEv]=useState(()=>window.__bip||null);
  const [done,setDone]=useState(()=>matchMedia('(display-mode: standalone)').matches||!!navigator.standalone);
  useEffect(()=>{
    const a=()=>setEv(window.__bip),b=()=>{window.__bip=null;setEv(null);setDone(true)};
    addEventListener('bip',a);addEventListener('appinstalled',b);
    return()=>{removeEventListener('bip',a);removeEventListener('appinstalled',b)};
  },[]);
  return ev&&!done?async()=>{ev.prompt();await ev.userChoice;window.__bip=null;setEv(null)}:null;
};
const SelBar=()=>{ // selection exists only in Meals, for copy/paste
  const {t,V,sel,setSel}=useApp();
  const copy=()=>{ // cells -> flat item texts; days -> texts per slot key (a day selection wins over cells)
    const isDay=sel.items.some(x=>x.type==='day'),texts=[],slots={};
    sel.items.forEach(it=>{
      if(it.type==='cell'&&!isDay){const [i,key]=it.ref.split('|');texts.push(...V.mealsCalendar[+i].slots[key].map(x=>x.text).filter(Boolean))}
      if(it.type==='day')Object.entries(V.mealsCalendar[it.ref].slots).forEach(([k,a])=>{slots[k]=[...(slots[k]||[]),...a.map(x=>x.text).filter(Boolean)]});
    });
    setSel({items:[],clip:isDay?{mode:'day',slots}:{mode:'cell',texts}});
  };
  return <nav className="nav" style={{alignItems:'center',gap:6}}>
    <span className="text-xs flex-1 px-2">{sel.clip?t(sel.clip.mode==='day'?'tapDay':'tapCell'):t('nSel',{n:sel.items.length})}</span>
    {!sel.clip&&<button className="btn pri" onClick={copy}>{t('copy')}</button>}
    <button className="btn" onClick={()=>setSel({items:[],clip:null})}>{t('cancel')}</button>
  </nav>;
};
const Header=({install})=>{
  const {t,S}=useApp();
  return <header className="hdr"><div className="row" style={{justifyContent:'center',position:'relative'}}>
    <h1 className="ttl">{t('appTitle')}</h1>
    {S.activeVersion==='v2'&&<span className="badge">{t('planN',{n:2})}</span>}
    {install&&<button className="chip install" onClick={install}>{t('install')}</button>}
  </div></header>;
};
const Nav=({cur,setMod,visible})=>{
  const {t}=useApp(); // the selection bar replaces the nav while a Meals selection is active
  return <nav className="nav">{[...visible,'settings'].map(m=>
    <button key={m} className={m===cur?'on':''} aria-label={t('nav.'+m)} onClick={()=>setMod(m)}><NavIcon m={m}/><span>{t('nav.'+m)}</span></button>)}</nav>;
};
const statusCol=id=>STATUSES.find(x=>x.id===id).c;
const ActCard=({a,t,onClick})=>{
  const sp=a.supplies,rdy=sp.length>0&&sp.every(s=>s.statuses.includes('ready')),need=[...new Set(sp.flatMap(s=>s.statuses).filter(x=>x!=='ready'))],some=sp.some(s=>s.statuses.includes('ready'));
  return <div className={'pc'+(rdy?' rdy':'')} onClick={onClick} style={{cursor:'pointer'}}>
    <div className="row sp" style={{marginBottom:14}}><span className="lbl2">{t('activityLabel')}</span>
      {rdy?<span style={{opacity:.6}}><Icon n="st.ready" size={20}/></span>
      :<span className="ics2">{some&&<span style={{color:statusCol('ready'),opacity:.6}}><Icon n="st.ready" size={16}/></span>}{need.map(x=><span key={x} style={{color:statusCol(x),opacity:.8}}><Icon n={'st.'+x} size={16}/></span>)}</span>}</div>
    <h3 className="an hd-activities">{a.name}</h3>
    <div className="row wrap">{sp.map(s=>{const c=s.statuses.length?statusCol(s.statuses[0]):null;return <span key={s.id} className="pill hd-activities" style={rdy||!c?{}:{borderColor:`color-mix(in srgb,${c} 27%,transparent)`,color:c}}>{s.name}</span>})}</div>
  </div>;
};
const MealsCard=({d,t,onClick})=>{
  const sl=d.slots,gs=['shared','adult','kids'].filter(g=>Object.keys(sl).some(k=>k.startsWith(g+'.')));
  const col=g=><div key={g}>{g!=='shared'&&<div className="cl">{t(g==='adult'?'adults':'kids')}</div>}{Object.keys(sl).filter(k=>k.startsWith(g+'.')).map(k=><div key={k} className="ms"><p className="mk">{t(k.split('.')[1])}</p><p className="mv hd-meals">{sl[k].map(x=>x.text).filter(Boolean).join(' • ')||'—'}</p></div>)}</div>;
  return <div className="pc" onClick={onClick} style={{cursor:'pointer'}}><div className="row sp" style={{marginBottom:14}}><span className="lbl2">{t('nav.meals')}</span></div>{gs.length>1?<div className="g2">{gs.map(col)}</div>:gs.map(col)}</div>;
};
const NoteCard=({n,t,onClick})=><div className="pc" onClick={onClick} style={{cursor:'pointer'}}><div className="row sp" style={{marginBottom:14}}><span className="lbl2 hd-notes">{n.title||t('untitled')}</span></div><p className="nb hd-notes">{linkify(n.content)}</p></div>;
const Today=({st,setSt})=>{
  const {t,lang,V,go}=useApp();
  const {pre,day,n}=st;
  const i=pre?1-n:day; // day index relative to Day 0; "1 day to Ramadan" = Day 0
  const wdName=t('wdl'+weekdayOf(i,V.startWeekday));
  const label=pre?t(pk(lang,n,'dtr'),{n}):dayLabel(t,day);
  const onSlide=e=>{const v=+e.target.value;setSt(pre?{...st,n:60-v}:{...st,day:v})};
  const acts=V.activities.filter(a=>a.day!==null&&dayIdx(a.day)===day);
  const notes=V.notes.filter(x=>x.assignedDay!==null&&dayIdx(x.assignedDay)===day);
  const task=V.preplan[60-n];
  return <div>
    <div className="day"><h2>{label}</h2><div className="wd">{wdName}{!pre&&day===1&&` · ${t('firstFast')}`}</div></div>
    <div style={{padding:'0 40px'}}><input key={pre?'pre':'ram'} type="range" min="0" max={pre?59:31} value={pre?60-n:day} onChange={onSlide} aria-label={label}/></div>
    {pre?<div className={'pc'+(task&&task.task&&task.completed?' rdy':'')}><div className="row sp" style={{marginBottom:14}}><span className="lbl2">{t('nav.preplan')}</span>{task&&task.task&&task.completed&&<span style={{opacity:.6}}><Icon n="st.ready" size={20}/></span>}</div><p className="hd-preplan" style={{margin:0,fontSize:15,fontWeight:300,color:task&&task.task&&task.completed?'var(--on)':'var(--dark)'}}>{(task&&task.task)||t('noTask')}</p></div>:<>
      {acts.length?acts.map(a=><ActCard key={a.id} a={a} t={t} onClick={()=>go('activities',{day})}/>):<p className="noact">{t('noActToday')}</p>}
      <MealsCard d={V.mealsCalendar[day]} t={t} onClick={()=>go('meals',{day})}/>
      {notes.map(x=><NoteCard key={x.id} n={x} t={t} onClick={()=>go('notes',{noteId:x.id})}/>)}
    </>}
    {/* Icon shows the current mode: hourglass = pre-Ramadan, moon = Ramadan. */}
    <button className="fab" onClick={()=>setSt({...st,pre:!pre})} aria-label={t(pre?'toRamadan':'toPre')}><Icon n={pre?'hourglass':'moon'} size={18}/></button>
  </div>;
};
const Soon=({k})=>{
  const {t}=useApp();
  return <div className="card text-center py-16"><div className="mb-3 flex justify-center" style={{color:'var(--primary)'}}><Icon n={k} size={32}/></div><div className="lbl">{t('nav.'+k)}</div><p className="text-sm mt-2" style={{color:'var(--muted)'}}>{t('soon',{p:2})}</p></div>;
};
const Sec=({title,hint,children})=><section className="card mb-4"><div className="lbl mb-3">{title}</div>{children}{hint&&<p className="text-xs mt-2" style={{color:'var(--muted)'}}>{hint}</p>}</section>;
const CATS=['mealLib','cal','actCal','actLib','actFull','notes','preplan','shop'];
const Dialogs=({dlg,setDlg})=>{
  const {t,S,v1,v2,updateV,restoreAll}=useApp();
  const [c,setC]=useState({}),[warn,setWarn]=useState(null);
  useEffect(()=>{setC({});setWarn(null)},[dlg&&dlg.k]);
  if(!dlg)return null;
  const close=()=>setDlg(null),k=dlg.k;
  if(k==='msg')return <Sheet open title={t('cloud')} onClose={close} actions={<button className="btn pri" onClick={close}>{t('ok')}</button>}>{dlg.text}</Sheet>;
  if(k==='clearVersion')return <Sheet open title={t('clearVersion')} onClose={close} actions={<TwoStep className="btn" onConfirm={()=>{updateV(v=>emptyVersion(v.startWeekday));close()}}>{t('clearVersion')}</TwoStep>}>{t('clearBody',{v:t('planN',{n:S.activeVersion==='v1'?1:2})})}</Sheet>;
  if(k==='restore')return <Sheet open title={t('restore')} onClose={close} actions={<TwoStep className="btn" onConfirm={()=>{restoreAll(dlg.data);close()}}>{t('restore')}</TwoStep>}>{t('restoreBody')}</Sheet>;
  const [from,to]=k==='copy12'?['v1','v2']:['v2','v1'],src=from==='v1'?v1:v2;
  // Calendar + Library together copy the section as is. Full (everything unscheduled) is exclusive with them.
  const flip=key=>setC(p=>{const n={...p,[key]:!p[key]};if((key==='actCal'||key==='actLib')&&n[key])n.actFull=false;if(key==='actFull'&&n.actFull)n.actCal=n.actLib=false;return n});
  const doCopy=()=>updateV(tg=>{
    const n={...tg},s=src;
    if(c.mealLib)n.mealLibrary=clone(s.mealLibrary);
    if(c.cal)n.mealsCalendar=clone(s.mealsCalendar);
    if(c.actFull)n.activities=clone(s.activities).map(a=>({...a,day:null}));
    if(c.actCal)n.activities=[...n.activities.filter(a=>a.day===null),...clone(s.activities.filter(a=>a.day!==null))];
    if(c.actLib)n.activities=[...n.activities.filter(a=>a.day!==null),...clone(s.activities.filter(a=>a.day===null))];
    if(c.notes)n.notes=clone(s.notes);
    if(c.preplan){n.preplan=clone(s.preplan);n.preplanGroups=clone(s.preplanGroups)}
    if(c.shop)n.shoppingList=s.shoppingList;
    return n},to); // dangling links are pruned automatically
  const run=()=>{doCopy();close()};
  return <Sheet open title={t(k)} onClose={close} actions={<button className="btn pri" disabled={!CATS.some(x=>c[x])} onClick={run}>{t('copy')}</button>}>
    {CATS.map(key=>{return <label key={key} className="flex items-center gap-3 py-1.5"><input type="checkbox" checked={!!c[key]} onChange={()=>flip(key)}/>{t('c.'+key)}</label>})}
    
  </Sheet>;
};
const Settings=()=>{
  const {t,S,setS,v1,v2,updateV}=useApp();
  const [pm,setPm]=useState(pmUnlocked),[code,setCode]=useState(''),[badCode,setBadCode]=useState(false);
  const themes=pm||S.theme==='promuslimky'?[...THEMES,{id:'promuslimky'}]:THEMES;
  const redeem=e=>{e.preventDefault();if(code.trim().toLowerCase()!=='promuslimky')return setBadCode(true);unlockPm();setPm(true);setS({theme:'promuslimky'})};
  const [dlg,setDlg]=useState(null),[help,setHelp]=useState(false);
  const [open,setOpen]=useState(()=>{try{return JSON.parse(localStorage.getItem('r1448_set_open'))||{ap:true}}catch(e){return{ap:true}}});
  const tog=k=>{const n={...open,[k]:!open[k]};setOpen(n);try{localStorage.setItem('r1448_set_open',JSON.stringify(n))}catch(e){}};
  const vis=MODULE_IDS.filter(m=>S.moduleVisibility[m]),cloud=(k,v)=>setS({cloud:{...S.cloud,[k]:v}});
  const payload=()=>({app:'ramadan-1448',v1,v2,settings:{...S,cloud:undefined}}); // cloud keys never leave the device
  const valid=d=>d&&d.v1&&d.v2&&Array.isArray(d.v1.mealsCalendar)&&Array.isArray(d.v2.mealsCalendar);
  const msg=text=>setDlg({k:'msg',text});
  const download=()=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(payload())],{type:'application/json'}));a.download='ramadan-1448-backup.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)};
  const upload=e=>{const f=e.target.files[0];e.target.value='';if(!f)return;const r=new FileReader();r.onload=()=>{try{const d=JSON.parse(r.result);valid(d)?setDlg({k:'restore',data:d}):msg(t('badFile'))}catch(x){msg(t('badFile'))}};r.readAsText(f)};
  const cloudCall=async push=>{ // last-write-wins: Save replaces the bin, Load asks before replacing local data
    const {binId,masterKey}=S.cloud;if(!binId||!masterKey)return msg(t('cloudMissing'));
    try{const r=await fetch('https://api.jsonbin.io/v3/b/'+binId,{method:push?'PUT':'GET',headers:push?{'Content-Type':'application/json','X-Master-Key':masterKey}:{'X-Master-Key':masterKey},body:push?JSON.stringify(payload()):undefined});
      if(!r.ok)throw 0;if(push)return msg(t('pushed'));const d=(await r.json()).record;valid(d)?setDlg({k:'restore',data:d}):msg(t('badFile'))}catch(x){msg(t('cloudFail'))}};
  const plan=v=>t('planN',{n:v==='v1'?1:2});
  const cat=(id,title,sum,body)=><div className="pc cat"><button className="ch2" aria-expanded={!!open[id]} onClick={()=>tog(id)}><span><b>{title}</b>{!open[id]&&<small>{sum}</small>}</span><span className={'chev'+(open[id]?' o':'')}>›</span></button>{open[id]&&<div className="cb3">{body}</div>}</div>;
  const sub=(l,h)=><div className="sub"><span className="lbl">{l}</span>{h}</div>;
  const sw=(label,on,fn,dis)=><div key={label} className="row sp" style={{padding:'6px 0'}}><span>{label}</span><button role="switch" aria-checked={on} disabled={dis} className="sw" onClick={fn}/></div>;
  const wk=v=><div key={v} className="row wrap" style={{marginTop:8,gap:6}}><span className="sm mut" style={{width:'100%'}}>{plan(v)}</span>{WEEK_ORDER.map(d=><button key={d} className={'chip'+((v==='v1'?v1:v2).startWeekday===d?' on':'')} onClick={()=>updateV(x=>({...x,startWeekday:d}),v)}>{t('wds'+d)}</button>)}</div>;
  const hint=x=><p className="sm mut" style={{margin:'0 0 6px',lineHeight:1.6}}>{x}</p>;
  const act=S.activeVersion==='v1'?v1:v2;
  return <div>
    {cat('ap',t('appearance'),`${t('theme.'+S.theme)} · ${S.lang.toUpperCase()}`,<>
      {sub(t('orientation'),<OrientPick/>)}
      {sub(t('theme'),<div className="g7" style={{marginTop:10,...(themes.length>7&&{gridTemplateColumns:'repeat(8,minmax(0,1fr))',gap:4})}}>{themes.map(h=><button key={h.id} className={'tile'+(S.theme===h.id?' on':'')} aria-label={t('theme.'+h.id)} onClick={()=>setS({theme:h.id})}><ThemeIcon t={h.id}/></button>)}</div>)}
      {!pm&&sub(t('themeCode'),<form className="row" style={{marginTop:8}} onSubmit={redeem}><input className="inp" style={{flex:1,minWidth:0,width:'100%'}} value={code} onChange={e=>{setCode(e.target.value);setBadCode(false)}} aria-label={t('themeCode')} autoCapitalize="none" autoComplete="off" autoCorrect="off" spellCheck={false}/><button className="btn" style={{flex:'none',width:'auto'}}>{t('unlock')}</button></form>)}
      {!pm&&badCode&&<p className="sm mut" role="alert">{t('badCode')}</p>}
      {sub(t('language'),<div className="row" style={{marginTop:8}}>{LANGS.map(l=><button key={l.id} className={'chip'+(S.lang===l.id?' on':'')} onClick={()=>setS({lang:l.id})}>{l.label}</button>)}</div>)}
      {sub(t('handwritingFor'),Object.keys(S.handdrawnFonts).map(k=>sw(t('hd.'+k),S.handdrawnFonts[k],()=>setS({handdrawnFonts:{...S.handdrawnFonts,[k]:!S.handdrawnFonts[k]}}))))}</>)}
    {cat('mo',t('modules'),t('nShown',{n:vis.length}),<>{hint(t('introModules'))}{MODULE_IDS.map(m=>{const on=S.moduleVisibility[m];return sw(t('nav.'+m),on,()=>setS({moduleVisibility:{...S.moduleVisibility,[m]:!on}}),on&&vis.length===1)})}{hint(t('modulesHint'))}</>)}
    {cat('ra',t('startOfRamadan'),`${plan(S.activeVersion)} · ${t('firstFastOn',{d:t('wdl'+act.startWeekday)})}`,<>
      {hint(t('introStart'))}
      {sub(t('planInUse'),<div className="row" style={{marginTop:8}}>{['v1','v2'].map(v=><button key={v} className={'chip'+(S.activeVersion===v?' on':'')} onClick={()=>setS({activeVersion:v})}>{plan(v)}</button>)}</div>)}
      {sub(t('firstFallsOn'),<>{wk('v1')}{wk('v2')}</>)}
      {sub(t('plansLabel'),<>{['copy12','copy21','clearVersion'].map(k=><button key={k} className="btn" style={{width:'100%',marginTop:8}} onClick={()=>setDlg({k})}>{t(k)}</button>)}</>)}</>)}
    {cat('bk',t('backup'),t(S.cloud.binId?'cloudSet':'cloudNotSet'),<>
      {hint(t('introBackup'))}
      {sub(t('pr.title'),<PrintPick/>)}
      {sub(t('backupFile'),<div className="row" style={{marginTop:8}}><button className="btn" style={{flex:1}} onClick={download}>{t('saveDevice')}</button><button className="btn" style={{flex:1}} onClick={()=>document.getElementById('bk').click()}>{t('restoreFile')}</button><input id="bk" type="file" accept=".json,application/json" className="hidden" onChange={upload}/></div>)}
      {sub(t('onlineBackup'),<>
        <input className="inp" style={{marginTop:8}} placeholder={t('binId')} value={S.cloud.binId} onChange={e=>cloud('binId',e.target.value)} autoComplete="off"/>
        <input className="inp" style={{marginTop:8}} type="password" placeholder={t('masterKey')} value={S.cloud.masterKey} onChange={e=>cloud('masterKey',e.target.value)} autoComplete="off"/>
        <div className="row" style={{marginTop:8}}><button className="btn" style={{flex:1}} onClick={()=>cloudCall(true)}>{t('saveCloud')}</button><button className="btn" style={{flex:1}} onClick={()=>cloudCall(false)}>{t('loadCloud')}</button></div>
        <p className="sm mut" style={{margin:'8px 0 0',lineHeight:1.6}}>{t('cloudHint')}</p>
        <button className="lk" style={{marginTop:12}} onClick={()=>setHelp(!help)}>{t('howSetup')} {help?'−':'+'}</button>
        {help&&<ol className="sm" style={{paddingLeft:18,margin:'8px 0 0',lineHeight:1.7}}><li>{t('step1')}</li><li>{t('step2')}</li><li>{t('step3')}</li></ol>}</>)}</>)}
    <Dialogs dlg={dlg} setDlg={setDlg}/>
  </div>;
};
// Module registry: later phases swap the placeholders for real modules.
const VIEWS={today:Today,meals:Meals,activities:Activities,preplan:Preplan,notes:Notes,settings:Settings};
const App=()=>{
  const store=useStore(),{S}=store;
  const t=useMemo(()=>makeT(S.lang),[S.lang]);
  const install=useInstall();
  const [mod,setMod]=useKept('module','today');
  const [focus,setFocus]=useState(null); // {day} or {noteId}: set when a Today card opens a module
  const [sel,setSel]=useState({items:[],clip:null}); // selection + pending Meals paste; cleared on module change
  const go=(m,f)=>{setFocus(f||null);setSel({items:[],clip:null});setMod(m)};
  const [today,setToday]=useState(()=>({pre:false,day:1,n:60,...read('r1448_today')})); // mode + both slider positions
  useEffect(()=>{save('r1448_today',today)},[today]);
  const visible=MODULE_IDS.filter(m=>S.moduleVisibility[m]);
  const cur=mod==='settings'||S.moduleVisibility[mod]?mod:(visible[0]||'settings');
  const V=S.activeVersion==='v2'?store.v2:store.v1;
  useEffect(()=>{
    const d=document.documentElement;
    d.dataset.theme=S.theme;d.lang=S.lang==='cz'?'cs':S.lang;
    Object.entries(S.handdrawnFonts).forEach(([k,v])=>{d.dataset['hd'+k[0].toUpperCase()+k.slice(1)]=v?'1':'0'});
    const m=document.querySelector('meta[name=theme-color]');
    if(m)m.content=getComputedStyle(d).getPropertyValue('--bg').trim();
    document.title=t('appTitle');
  },[S.theme,S.lang,S.handdrawnFonts]);
  const View=VIEWS[cur];
  // Scroll position per module: restore on entering, then keep saving it.
  React.useLayoutEffect(()=>{
    const k='r1448_view_scroll_'+cur;
    let y=0;try{y=+localStorage.getItem(k)||0}catch(e){}
    window.scrollTo(0,y);
    const f=()=>{try{localStorage.setItem(k,String(window.scrollY))}catch(e){}};
    addEventListener('scroll',f);return()=>removeEventListener('scroll',f);
  },[cur]);
  return <Ctx.Provider value={{...store,t,lang:S.lang,V,go,focus,sel,setSel}}>
    <div className="app"><Header install={install}/>
    <main onClick={e=>{if(e.target===e.currentTarget)setSel({items:[],clip:null})}}><section key={cur} className="scr on" id={cur}><View st={today} setSt={setToday}/></section></main></div>
    {sel.items.length>0||sel.clip?<SelBar/>:<Nav cur={cur} setMod={m=>go(m,null)} visible={visible}/>}
  </Ctx.Provider>;
};
ReactDOM.createRoot(document.getElementById('root')).render(<App/>);
