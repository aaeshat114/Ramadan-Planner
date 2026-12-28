const {useState,useEffect,useMemo,useContext,createContext}=React;
const Ctx=createContext(null);
const useApp=()=>useContext(Ctx);
// Screen orientation. 'system' releases any lock, so the device's own rotation setting decides.
const applyOrient=async o=>{
  const so=screen.orientation;
  if(o==='system'){try{so.unlock()}catch(e){}return true}
  try{await so.lock(o+'-primary');return true}catch(e){return false}
};
try{applyOrient(JSON.parse(localStorage.getItem('r1448_view_orient'))||'system')}catch(e){}
const OrientPick=()=>{
  const {t}=useApp();
  const [o,setO]=useKept('orient','system'),[fail,setFail]=useState(false);
  const pick=async x=>{setO(x);setFail(!await applyOrient(x))};
  return <><div className="seg" style={{marginTop:10}}>{['system','portrait','landscape'].map(x=><button key={x} className={o===x?'on':''} onClick={()=>pick(x)}>{t('or.'+x)}</button>)}</div>
    {fail&&<p className="mut sm">{t('orFail')}</p>}</>;
};
// Like useState, but remembered on this device: where each module was left off.
const useKept=(key,init)=>{
  const k='r1448_view_'+key;
  const [v,setV]=useState(()=>{try{const x=JSON.parse(localStorage.getItem(k));return x===null?init:x}catch(e){return init}});
  useEffect(()=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}},[v]);
  return [v,setV];
};
const ICONS={
today:'M12 8a4 4 0 100 8 4 4 0 000-8zM12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6l1.4 1.4M17 17l1.4 1.4M5.6 18.4L7 17M17 7l1.4-1.4',
meals:'M7 3v8M5 3v5a2 2 0 004 0V3M7 11v10M16 3c-2 2-3 5-3 8h3v10',
activities:'M12 3l2.4 5.2 5.6.7-4.1 3.9 1 5.7-4.9-2.8-4.9 2.8 1-5.7L4 8.9l5.6-.7z',
preplan:'M9 6h11M9 12h11M9 18h11M4 6l1 1 2-2M4 12l1 1 2-2M4 18l1 1 2-2',
notes:'M6 3h9l4 4v14H6zM15 3v4h4M9 12h7M9 16h5',
settings:'M4 7h10M18 7h2M4 17h2M10 17h10M14 5v4M8 15v4',
hourglass:'M6 3h12M6 21h12M7 3v4l5 5-5 5v4M17 3v4l-5 5 5 5v4',
moon:'M20 14.5A8 8 0 019.5 4 8 8 0 1020 14.5z',
leaf:'M5 19c0-8 5-14 15-14 0 10-6 15-14 15M5 19c3-5 6-8 10-10'};
const Icon=({n,size=22})=><svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={ICONS[n]}/></svg>;
// Shared modal: bottom sheet on mobile, centered on desktop. Every confirm, picker, editor and warning uses it.
const Sheet=({open,title,onClose,children,actions})=>{
  const {t}=useApp();
  if(!open)return null;
  return <div className="scrim" onClick={onClose}>
    <div className="sheet" role="dialog" aria-modal="true" onClick={e=>e.stopPropagation()}>
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-lg font-medium" style={{color:'var(--dark)'}}>{title}</h3>
        <button onClick={onClose} aria-label={t('close')} style={{color:'var(--muted)',background:'none',border:0}}>✕</button>
      </div>
      <div className="text-sm leading-relaxed">{children}</div>
      {actions&&<div className="flex gap-2 mt-5 justify-end">{actions}</div>}
    </div>
  </div>;
};
Object.assign(ICONS,{copy:'M9 9h10v11H9zM5 15V4h10',link:'M10 14a4 4 0 005.7 0l3-3a4 4 0 00-5.7-5.7l-1 1M14 10a4 4 0 00-5.7 0l-3 3a4 4 0 005.7 5.7l1-1','st.ready':'M5 13l4 4L19 7','st.buy':'M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z','st.find':'M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z','st.prepare':'M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4','st.print':'M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z',lock:'M6 11h12v9H6zM8 11V8a4 4 0 018 0v3',unlock:'M6 11h12v9H6zM8 11V8a4 4 0 017.5-1.5'});
// Two-step confirm: first tap arms it, second tap runs onConfirm; reverts after 3 s.
const TwoStep=({onConfirm,children,className='',style})=>{
  const {t}=useApp();const [p,setP]=useState(false);
  useEffect(()=>{if(!p)return;const x=setTimeout(()=>setP(false),3000);return()=>clearTimeout(x)},[p]);
  return <button className={className} style={p?{...style,color:'#b5605a',fontWeight:600}:style} onBlur={()=>setP(false)} onClick={e=>{e.stopPropagation();if(p){setP(false);onConfirm()}else setP(true)}}>{p?t('confirm'):children}</button>;
};
const URL_RE=/(https?:\/\/[^\s]+)/g;
const linkify=s=>s.split(URL_RE).map((p,i)=>i%2?<a key={i} href={p} target="_blank" rel="noopener noreferrer" onClick={e=>e.stopPropagation()} style={{color:'var(--primary)',textDecoration:'underline'}}>{p}</a>:p);
// Day input shared by Activities and Notes: number 0-30 + Eid toggle; null = unassigned.
const DayField=({value,onChange,start,wd})=>{
  const {t}=useApp();const eid=value==='eid',has=value!==null&&value!==undefined;
  return <div className="flex items-center gap-2">
    <span className="lbl">{t('dayWord')}</span>
    <input className="inp" style={{width:64}} inputMode="numeric" disabled={eid} value={eid?'':(has?value:'')} onChange={e=>{const v=e.target.value.replace(/\D/g,'');onChange(v===''?null:Math.min(30,+v))}}/>
    <button className={'chip'+(eid?' on':'')} onClick={()=>onChange(eid?null:'eid')}>{t('eid')}</button>
    {wd&&has&&<span className="text-xs" style={{color:'var(--muted)'}}>{t('wdl'+weekdayOf(dayIdx(value),start))}</span>}
  </div>;
};
// Drag-and-drop (hand-rolled pointer events, touch + mouse). Drag sources start it from a handle
// (touch-action:none); drop zones carry data-drop="zone" and list their items as direct children with data-drag.
// A module assigns dnd.drop=(payload,zone,index)=>... while it is mounted.
const dnd={drop:()=>{}};
const startDrag=(e,payload,label)=>{
  if(e.button>0)return;
  e.preventDefault();e.stopPropagation();clearTimeout(LPTIMER);
  const g=document.createElement('div');g.className='ghost';g.textContent=label;document.body.appendChild(g);
  let hit=null;
  const tm=ev=>ev.preventDefault();addEventListener('touchmove',tm,{passive:false}); // belt and braces: no page scroll while dragging
  const clr=()=>document.querySelectorAll('.drop-on').forEach(x=>x.classList.remove('drop-on'));
  const mv=ev=>{
    g.style.transform=`translate(${ev.clientX+8}px,${ev.clientY+8}px)`;
    if(ev.clientY<80)scrollBy(0,-14);else if(innerHeight-ev.clientY<80)scrollBy(0,14);
    const d=document.elementFromPoint(ev.clientX,ev.clientY),z=d&&d.closest('[data-drop]');
    clr();hit=z?{zone:z.dataset.drop,el:z,y:ev.clientY}:null;if(z)z.classList.add('drop-on');
  };
  const up=ev=>{
    removeEventListener('pointermove',mv);removeEventListener('pointerup',up);removeEventListener('pointercancel',up);removeEventListener('touchmove',tm);g.remove();clr();
    if(hit&&ev.type==='pointerup'){
      const kids=[...hit.el.querySelectorAll(':scope > [data-drag]')];
      let idx=kids.findIndex(k=>{const r=k.getBoundingClientRect();return hit.y<r.top+r.height/2});
      dnd.drop(payload,hit.zone,idx<0?kids.length:idx);
    }
  };
  addEventListener('pointermove',mv);addEventListener('pointerup',up);addEventListener('pointercancel',up);mv(e);
};
// Long-press (450 ms) starts selection. lp(fn,skipSelector) returns pointer props; a long press also suppresses the click that follows (check lpOk()).
let LPTIMER=null,LPT=0,LPX=0,LPY=0;
const lpOk=()=>Date.now()-LPT>700;
const lp=(fn,skip='input,textarea')=>({
  onPointerDown:e=>{e.stopPropagation();if(e.target.closest(skip))return;LPX=e.clientX;LPY=e.clientY;clearTimeout(LPTIMER);LPTIMER=setTimeout(()=>{LPT=Date.now();if(navigator.vibrate)navigator.vibrate(12);fn()},450)},
  onPointerMove:e=>{if(Math.hypot(e.clientX-LPX,e.clientY-LPY)>8)clearTimeout(LPTIMER)},
  onPointerUp:()=>clearTimeout(LPTIMER),onPointerCancel:()=>clearTimeout(LPTIMER),onPointerLeave:()=>clearTimeout(LPTIMER),
  onContextMenu:e=>e.preventDefault()});
// Selection holds items of one type: {type,ref}. toggle = tap, add = long-press. Ignored while a paste is pending.
const useSel=()=>{
  const {sel,setSel}=useApp();
  const upd=(items,flip)=>setSel(s=>{if(s.clip)return s;let cur=s.items;items.forEach(it=>{cur=cur.filter(x=>x.type===it.type);const k=cur.findIndex(x=>x.ref===it.ref);cur=k<0?[...cur,it]:flip?cur.filter((_,j)=>j!==k):cur});return{...s,items:cur}});
  return{has:(type,ref)=>sel.items.some(x=>x.type===type&&x.ref===ref),on:sel.items.length>0,toggle:i=>upd(i,true),add:i=>upd(i,false)};
};
Object.assign(ICONS,{lantern:'M12 2v2M9 4h6l2 4H7zM7 8l1 11h8l1-11M9 19v2h6v-2M10 12h4',tree:'M12 3l-5 6h3l-4 5h4l-3 4h10l-3-4h4l-4-5h3zM12 18v3',camel:'M5 15c0-4 3-5 4-2 1-3 4-3 5 2h2c0-4 1-7 3-8l2 1-2 1M6 15v5M9 15v5M13 15v5M16 15v5',sunrise:'M3 18h18M7 18a5 5 0 0110 0M12 6v3M5.6 10.6l1.4 1.4M18.4 10.6L17 12M3 14h2M19 14h2',dates:'M12 5c-4 0-6 5-5 9s5 6 8 3 1-9-3-12zM12 5c0-2 1-3 3-3M10 10c1 2 1 4 0 6'});

// Icons from the approved design (24x24 line icons that take the current text colour)
const NI={"today": "<path d=\"M12.100 7.500C14.700 7.500 16.600 9.500 16.500 12.100C16.500 14.700 14.500 16.500 11.900 16.500C9.300 16.500 7.500 14.600 7.500 12C7.500 9.400 9.500 7.500 12.100 7.500Z\"/> <path d=\"M12 2.700V4.600M12 19.400V21.300M2.700 12H4.600M19.400 12H21.300M5.400 5.400L6.800 6.800M17.200 17.200L18.600 18.600M5.400 18.600L6.800 17.200M17.200 6.800L18.600 5.400\"/>", "meals": "<path d=\"M3.200 11.700C6.200 11.200 9 11.200 12 11.500C15 11.800 17.800 11.800 20.800 11.300C20.700 14.900 18.800 17.800 15.700 19.200L15.400 20.700C13.200 21.200 10.800 21.200 8.600 20.700L8.300 19.200C5.200 17.800 3.300 15.100 3.200 11.700Z\"/> <path d=\"M8.400 3.800C7.200 5.200 9.600 6.600 8.400 8.600M12.200 2.900C10.900 4.600 13.500 6.200 12.200 8.600M16 3.800C14.800 5.200 17.200 6.600 16 8.600\"/>", "activities": "<g transform=\"rotate(12 12 12)\"> <path d=\"M7.100 14.500C9 14.300 10 15.600 9.600 17.400C9.100 19.600 7.300 21.200 5.400 20.800C3.600 20.400 3.100 18.600 3.900 16.900C4.600 15.500 5.700 14.700 7.100 14.500Z\"/> <path d=\"M16.900 14.500C18.300 14.700 19.400 15.500 20.100 16.900C20.900 18.600 20.400 20.400 18.600 20.800C16.700 21.200 14.900 19.600 14.400 17.400C14 15.600 15 14.300 16.900 14.500Z\"/> <path d=\"M9 15.200C11.600 12.800 13.900 9.600 15.200 6.200C15.700 4.900 16 3.800 16.300 3C17.900 4.700 18.200 7 17 8.900C16.100 10.400 14.700 11.700 13.200 12.900\"/> <path d=\"M15 15.200C12.400 12.800 10.100 9.600 8.800 6.200C8.300 4.900 8 3.800 7.700 3C6.100 4.700 5.800 7 7 8.900C7.900 10.400 9.300 11.700 10.800 12.900\"/> </g>", "preplan": "<path d=\"M7 5.100C10.300 4.700 13.700 4.700 17 5.100C19 5.400 20.200 6.600 20.400 8.600C20.800 11.800 20.800 14.600 20.400 17.700C20.100 19.700 19 20.800 17 21C13.700 21.400 10.300 21.400 7 21C5 20.800 3.900 19.700 3.600 17.700C3.200 14.600 3.200 11.800 3.600 8.600C3.800 6.600 5 5.400 7 5.100Z\"/> <path d=\"M8 2.900V6.800M16 2.900V6.800M3.600 9.900C9.200 9.400 14.800 9.400 20.400 9.900\"/> <path d=\"M8 15.500C10.600 15.100 13.200 15.200 15.800 15.400M13.300 12.800C14 14 14.900 14.900 16.100 15.400C14.900 16.100 14 17 13.400 18.100\"/>", "notes": "<path d=\"M14.600 20.700C12 20.900 9.200 20.900 6.700 20.600C4.800 20.400 3.700 19.300 3.500 17.400C3.100 13.800 3.100 10.200 3.500 6.600C3.700 4.800 4.800 3.700 6.600 3.500C10.200 3.100 13.800 3.100 17.400 3.500C19.200 3.700 20.300 4.800 20.500 6.600C20.800 9.200 20.900 12 20.700 14.600C18.800 16.800 16.800 18.800 14.600 20.700Z\"/> <path d=\"M14.600 20.700C14.400 19.300 14.300 17.900 14.500 16.600C14.700 15.400 15.400 14.700 16.600 14.500C17.900 14.300 19.300 14.400 20.700 14.600\"/> <path d=\"M7.400 8.200C10.400 7.900 13.500 7.900 16.500 8.200M7.400 12.200C9.300 12 11.200 12 13.100 12.200\"/>", "settings": "<path d=\"M9.53 5.29Q10.08 5.06 10.26 4.29L10.43 3.57Q10.61 2.80 11.56 2.80L12.44 2.80Q13.39 2.80 13.57 3.57L13.74 4.29Q13.92 5.06 14.47 5.29L15.00 5.51Q15.55 5.74 16.22 5.32L16.85 4.93Q17.52 4.52 18.19 5.18L18.82 5.81Q19.48 6.48 19.07 7.15L18.68 7.78Q18.26 8.45 18.49 9.00L18.71 9.53Q18.94 10.08 19.71 10.26L20.43 10.43Q21.20 10.61 21.20 11.56L21.20 12.44Q21.20 13.39 20.43 13.57L19.71 13.74Q18.94 13.92 18.71 14.47L18.49 15.00Q18.26 15.55 18.68 16.22L19.07 16.85Q19.48 17.52 18.82 18.19L18.19 18.82Q17.52 19.48 16.85 19.07L16.22 18.68Q15.55 18.26 15.00 18.49L14.47 18.71Q13.92 18.94 13.74 19.71L13.57 20.43Q13.39 21.20 12.44 21.20L11.56 21.20Q10.61 21.20 10.43 20.43L10.26 19.71Q10.08 18.94 9.53 18.71L9.00 18.49Q8.45 18.26 7.78 18.68L7.15 19.07Q6.48 19.48 5.81 18.82L5.18 18.19Q4.52 17.52 4.93 16.85L5.32 16.22Q5.74 15.55 5.51 15.00L5.29 14.47Q5.06 13.92 4.29 13.74L3.57 13.57Q2.80 13.39 2.80 12.44L2.80 11.56Q2.80 10.61 3.57 10.43L4.29 10.26Q5.06 10.08 5.29 9.53L5.51 9.00Q5.74 8.45 5.32 7.78L4.93 7.15Q4.52 6.48 5.18 5.81L5.81 5.18Q6.48 4.52 7.15 4.93L7.78 5.32Q8.45 5.74 9.00 5.51Z\"/> <path d=\"M12.100 8.900C13.900 8.900 15.200 10.300 15.100 12.100C15.100 13.900 13.700 15.100 11.900 15.100C10.100 15.100 8.900 13.800 8.900 12C8.900 10.200 10.300 8.900 12.100 8.900Z\"/>"};
const TI={"promuslimky":"<path d=\"M12 20C7 16.500 3.500 13.300 3.500 9.300C3.500 6.700 5.500 4.800 7.900 4.800C9.700 4.800 11.200 5.800 12 7.400C12.800 5.800 14.300 4.800 16.100 4.800C18.500 4.800 20.500 6.700 20.500 9.300C20.500 13.300 17 16.500 12 20Z\"/>","sage": "<path d=\"M6.6 17.6C4.3 15 4.4 10.800 7.400 8.400C10.500 5.900 14.800 6.700 19.700 4.100C20.700 8.700 20.300 13.500 17.200 16.400C14.200 19.200 9.700 19.700 6.600 17.600Z\"/> <path d=\"M3.900 20.400C5.700 17.200 8.800 13.600 14.300 10.700\"/>", "midnight": "<path d=\"M10.900 3.900C8.500 6.400 7.700 10.400 9.600 13.500C11.700 16.800 15.900 17.200 20.200 14.500C19.100 18.100 15.900 20.500 12.100 20.400C7.400 20.300 3.700 16.800 3.700 12.200C3.700 8.100 6.700 4.700 10.900 3.900Z\"/>", "mystic": "<circle cx=\"12\" cy=\"3\" r=\"1.300\"/> <path d=\"M7.400 8.900C9.500 8.200 10.900 6.600 12 4.400C13.100 6.600 14.500 8.200 16.600 8.900C14.100 9.500 9.900 9.500 7.400 8.900Z\"/> <path d=\"M8.200 9.400C6.700 12.400 7.100 15.400 9 18.200M15.800 9.400C17.300 12.400 16.900 15.400 15 18.200\"/> <path d=\"M8.200 18.400C10.400 17.900 13.600 17.900 15.800 18.400C15.700 19.500 15.400 20.400 14.900 21.100C13 21.500 11 21.500 9.100 21.100C8.600 20.400 8.300 19.500 8.200 18.400Z\"/> <path d=\"M12 11.300C13.100 12.700 13.800 13.700 13.800 14.700C13.800 15.800 13 16.500 12 16.500C11 16.500 10.200 15.800 10.200 14.700C10.200 13.700 10.900 12.700 12 11.300Z\"/>", "emerald": "<path d=\"M12 2.800C13.200 5 14.600 6.800 16.500 8.200C15.600 8.600 14.800 8.700 14.100 8.600C15.300 10.700 16.900 12.400 18.800 13.600C17.700 14.100 16.700 14.200 15.800 14C17.100 15.800 18.500 17 20.200 17.900C15.200 19 8.800 19 3.800 17.900C5.500 17 6.900 15.800 8.200 14C7.300 14.200 6.300 14.100 5.200 13.600C7.100 12.400 8.700 10.700 9.900 8.600C9.200 8.700 8.400 8.600 7.500 8.200C9.400 6.800 10.800 5 12 2.800Z\"/> <path d=\"M12 18.800V21.500\"/>", "desert": "<path d=\"M3.800 12.200C4.500 10.700 5.700 10.100 7 9.900C8.100 7.300 9.300 6 10.700 6C12.200 6 13.300 7.600 14.200 10C15.100 11 16 11 16.600 10C17.200 8.900 17.200 7.200 17.600 5.900C18.100 4.500 19.600 4.300 20.500 5.200L22 6.400C22.400 7.100 22 7.800 21.100 7.800L19.800 7.700C19.500 9.700 19.400 12 18.200 13.400C17.700 14 17 14.400 16.300 14.600L16.700 20.500H15L13.800 15.200C12.200 15.600 10.200 15.600 8.700 15.100L8 20.500H6.300L6.200 14.700C5 14.100 4.200 13.300 3.800 12.200Z\"/> <path d=\"M3.800 12.200C3 13.200 2.700 14.500 2.800 16\"/>", "fajr": "<path d=\"M7 16.100C7 13.300 9.200 11.200 12.100 11.200C14.900 11.200 17 13.300 17 16.400\"/> <path d=\"M2.800 16.600C6 16 9 16 12 16.300C15 16.600 18 16.600 21.200 16\"/> <path d=\"M6 20C8.200 19.500 10 19.600 12 19.900C14 20.200 15.800 20.200 18 19.700\"/> <path d=\"M12 4.500V7.600M5.400 7.900L7.400 10M18.600 7.900L16.600 10M2.900 13H4.900M19.100 13H21.100\"/>", "sunset": "<g transform=\"rotate(35 12 12)\"> <path d=\"M10.200 5.200C11.300 4.800 12.700 4.800 13.800 5.200C15.700 6.200 16.600 8.800 16.500 12.200C16.400 17.400 14.700 21.200 11.900 21.200C9.100 21.200 7.500 17.500 7.500 12.400C7.500 8.900 8.400 6.200 10.200 5.200Z\"/> <path d=\"M10.200 5.200C11 6.100 13 6.100 13.800 5.200M12 4.900C11.900 3.900 12.100 3.100 12.600 2.400\"/> <path d=\"M10.400 9.200C9.800 11.100 10.600 12.400 10.200 14.400M13.600 11.400C14.200 13.300 13.400 14.900 13.500 17\"/> </g> <metadata><c2pa:manifest>AAAWgmp1bWIAAAAeanVtZGMycGEAEQAQgAAAqgA4m3EDYzJwYQAAABZcanVtYgAAAEdqdW1kYzJtYQARABCAAACqADibcQN1cm46YzJwYTpiMTM1YTdjMC1jNTgxLTQ5NDAtYWNlYi1lM2UxNzk1OTc1MTUAAAADl2p1bWIAAAApanVtZGMyYXMAEQAQgAAAqgA4m3EDYzJwYS5hc3NlcnRpb25zAAAAALxqdW1iAAAARGp1bWRjYm9yABEAEIAAAKoAOJtxE2MycGEuaW5ncmVkaWVudC52MwAAAAAYYzJzaBdXe0uaDaH8DqCtqDY0fIwAAABwY2JvcqNpZGM6Zm9ybWF0bWltYWdlL3N2Zyt4bWxqaW5zdGFuY2VJRHgseG1wOmlpZDo4NjA1MGJlMy01MmIzLTQzYTAtOGY1YS02MDg0MjAxOGJiOGRscmVsYXRpb25zaGlwaHBhcmVudE9mAAAB4mp1bWIAAABBanVtZGNib3IAEQAQgAAAqgA4m3ETYzJwYS5hY3Rpb25zLnYyAAAAABhjMnNo5mFIXakUNDmKXHpxfGqAeQAAAZljYm9yomdhY3Rpb25zgqJmYWN0aW9ua2MycGEub3BlbmVkanBhcmFtZXRlcnOha2luZ3JlZGllbnRzgaJjdXJseC1zZWxmI2p1bWJmPWMycGEuYXNzZXJ0aW9ucy9jMnBhLmluZ3JlZGllbnQudjNkaGFzaFgg6CF4TJdSo51QNMGW/SU+dCPscUnDe3pgJC8iOoPo7mSkZmFjdGlvbngdY29tLmFudGhyb3BpYy5jbGF1ZGUucHJvdmlkZWRqcGFyYW1ldGVyc6F4H2NvbS5hbnRocm9waWMub3JpZ2luLWNvbmZpZGVuY2VndW5rbm93bmtkZXNjcmlwdGlvbnhmQ2xhdWRlIHByb3ZpZGVkIHRoaXMgZmlsZSBhdCB0aGUgcmVxdWVzdCBvZiBhIHVzZXIgYW5kIG1heSBoYXZlIGNyZWF0ZWQgb3IgbW9kaWZpZWQgdGhlIGZpbGUgY29udGVudHMubXNvZnR3YXJlQWdlbnShZG5hbWVmQ2xhdWRlcmFsbEFjdGlvbnNJbmNsdWRlZPUAAADIanVtYgAAAEBqdW1kY2JvcgARABCAAACqADibcRNjMnBhLmhhc2guZGF0YQAAAAAYYzJzaFgXPj08lZO1J65pxAqWXVYAAACAY2JvcqVjYWxnZnNoYTI1NmNwYWRMAAAAAAAAAAAAAAAAZGhhc2hYIII0Wz2UxGbR9kmhS8H4AEB15Ype3vzR+FhXdmj1S5soZG5hbWVuanVtYmYgbWFuaWZlc3RqZXhjbHVzaW9uc4GiZXN0YXJ0GQLtZmxlbmd0aBkeBAAAAj5qdW1iAAAAJ2p1bWRjMmNsABEAEIAAAKoAOJtxA2MycGEuY2xhaW0udjIAAAACD2Nib3KlY2FsZ2ZzaGEyNTZpc2lnbmF0dXJleE1zZWxmI2p1bWJmPS9jMnBhL3VybjpjMnBhOmIxMzVhN2MwLWM1ODEtNDk0MC1hY2ViLWUzZTE3OTU5NzUxNS9jMnBhLnNpZ25hdHVyZWppbnN0YW5jZUlEeCx4bXA6aWlkOjUyMWMzNWQ2LWViOTktNGU4OS04YjhmLTkxZmU1N2I3NDZhZXJjcmVhdGVkX2Fzc2VydGlvbnODomN1cmx4LXNlbGYjanVtYmY9YzJwYS5hc3NlcnRpb25zL2MycGEuaW5ncmVkaWVudC52M2RoYXNoWCDoIXhMl1KjnVA0wZb9JT50I+xxScN7emAkLyI6g+juZKJjdXJseCpzZWxmI2p1bWJmPWMycGEuYXNzZXJ0aW9ucy9jMnBhLmFjdGlvbnMudjJkaGFzaFggLnuZ30xplVB5a+ZTgtvNzkECALylKYfbsjB+1WUdo6+iY3VybHgpc2VsZiNqdW1iZj1jMnBhLmFzc2VydGlvbnMvYzJwYS5oYXNoLmRhdGFkaGFzaFggm3I/aE87rB45tZVIt9ClW4FUZ9Uu8lEHh6NfjfRdAOR0Y2xhaW1fZ2VuZXJhdG9yX2luZm+jZG5hbWVvQW50aHJvcGljIEZpbGVzZ3ZlcnNpb25lMS4wLjBrc3BlY1ZlcnNpb25lMi40LjAAABA4anVtYgAAAChqdW1kYzJjcwARABCAAACqADibcQNjMnBhLnNpZ25hdHVyZQAAABAIY2JvctKEWQISogEmGCFZAgowggIGMIIBjaADAgECAhRA5aAK7sI50L64g/oGQgU9Z1UTADAKBggqhkjOPQQDAzBJMRcwFQYDVQQKEw5BbnRocm9waWMsIFBCQzEuMCwGA1UEAxMlQW50aHJvcGljIENvbnRlbnQgQ3JlZGVudGlhbHMgUm9vdCBDQTAeFw0yNjA4MDcxODQzNTZaFw0yODA4MDYxOTQzNTZaMEQxFzAVBgNVBAoTDkFudGhyb3BpYywgUEJDMSkwJwYDVQQDEyBBbnRocm9waWMgQ2xhdWRlIENvbnRlbnQgU2lnbmluZzBZMBMGByqGSM49AgEGCCqGSM49AwEHA0IABJh6CmvLUBgFFNU0vUKlOVtE6djd17L5SuwX0LemFisBM3dkd/3cyjxFA3Qo5S46fX0/ihY0VZ7mfb9KF703t5OjWDBWMA4GA1UdDwEB/wQEAwIHgDAVBgNVHSUEDjAMBgorBgEEAYPoXgIBMAwGA1UdEwEB/wQCMAAwHwYDVR0jBBgwFoAUzlHiBIFOZFsj+OPEz5o+nMHXXMIwCgYIKoZIzj0EAwMDZwAwZAIwMXMdFJ4BetLLVY7ORuE9noqbbAZOZn/aArXyTwFAZfKrPzxF2vPoJNf1+UCdg1XGAjBwX1zd9WGqYkqmL5SFqw1QySjr1zJfpJM9+1rdDwSPLMOPOjKuiXjoU/pUUeG9RwmhY3BhZFkNngAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAPZYQBy0nr7Xj+dF3zP10pTliHMTv1fKcOllC8WaaprlOMsIAgedGCdzSNPq6iBzpi1ebb4yXGBmVvahgcAyXn0/zJ0=</c2pa:manifest></metadata>"};
const SvgIcon=({html,size})=><svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" dangerouslySetInnerHTML={{__html:html}}/>;
const NavIcon=({m,size=22})=><SvgIcon html={NI[m]} size={size}/>;
const ThemeIcon=({t,size=22})=><SvgIcon html={TI[t]} size={size}/>;

// Hold ~0.25 s (touch) or just drag (mouse) on an element, then drop on an element matching zoneSel.
let DRAG_T=0;const justDragged=()=>Date.now()-DRAG_T<400;
const holdDrag=(e,label,onDrop,zoneSel)=>{
  const d=e.currentTarget,x0=e.clientX,y0=e.clientY,mouse=e.pointerType==='mouse';let on=false,g,hit,timer;
  const clr=()=>document.querySelectorAll('.drop-on').forEach(z=>z.classList.remove('drop-on'));
  const tm=ev=>{if(on)ev.preventDefault()};
  const begin=()=>{on=true;if(navigator.vibrate)navigator.vibrate(12);g=document.createElement('div');g.className='ghost';g.textContent=label;document.body.appendChild(g);d.style.opacity=.35};
  const end=()=>{clearTimeout(timer);removeEventListener('pointermove',mv);removeEventListener('pointerup',up);removeEventListener('pointercancel',up);removeEventListener('touchmove',tm);if(g)g.remove();clr();d.style.opacity=''};
  const mv=ev=>{
    if(!on){if(Math.hypot(ev.clientX-x0,ev.clientY-y0)<=8)return;if(mouse)begin();else{end();return}}
    g.style.transform=`translate(${ev.clientX+8}px,${ev.clientY+8}px)`;
    if(ev.clientY<130)scrollBy(0,-14);else if(innerHeight-ev.clientY<110)scrollBy(0,14);
    const z=document.elementFromPoint(ev.clientX,ev.clientY),zz=z&&z.closest(zoneSel);clr();hit=zz;if(zz)zz.classList.add('drop-on');
  };
  const up=ev=>{const was=on,z=hit;end();if(was){DRAG_T=Date.now();if(z&&ev.type==='pointerup')onDrop(z,ev.clientX,ev.clientY)}};
  addEventListener('pointermove',mv);addEventListener('pointerup',up);addEventListener('pointercancel',up);addEventListener('touchmove',tm,{passive:false});
  if(!mouse)timer=setTimeout(begin,260);
};

// Print art per theme. Palette: ink, accent, cell, cell edge, pill, pill text.
const PAL={bw:'#000 #000 #fff #555 #fff #000',sage:'#4a5750 #7c9082 #fff #c5cfc6 #e1e7e1 #4a5750',desert:'#4e3a26 #a8794a #fffaf0 #d8c5a3 #eadfcb #4e3a26',fajr:'#2f3470 #5560c0 #ffffffcc #fff #e6e4f4 #2f3470',sunset:'#5a2a36 #b5501a #fff7ead9 #fff7ea #f9e2c4 #5a2a36',promuslimky:'#341978 #5f3fa2 #fffffff0 #ddd0ef #e9bbfe #341978',midnight:'#ffffff #ffb48a #0b2a52 #2a4a75 #ffb48a #051d3b',mystic:'#f7ecf8 #f2c14e #2c2058f2 #5a4690 #f2c14e #1f1448',emerald:'#eaf3ea #b9cfa3 #2a5045f5 #b9cfa38c #cfe2bb #0f2622'};
const art=th=>{
  const bg=c=>'<linearGradient id="pbg" x1="0" y1="0" x2="0" y2="1">'+c.map((x,i)=>'<stop offset="'+i/(c.length-1)+'" stop-color="'+x+'"/>').join('')+'</linearGradient><rect width="380" height="286" fill="url(#pbg)"/>';
  const glow=(id,c,o)=>'<radialGradient id="'+id+'"><stop offset="0" stop-color="'+c+'" stop-opacity="'+o+'"/><stop offset="1" stop-color="'+c+'" stop-opacity="0"/></radialGradient>';
  const oval=(x,y,rx,ry,f,o=1)=>'<ellipse cx="'+x+'" cy="'+y+'" rx="'+rx+'" ry="'+ry+'" fill="'+f+'" opacity="'+o+'"/>';
  const dots=(c,l)=>l.map(([x,y,r])=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+c+'"/>').join('');
  const stars=[[22,18,1.5],[72,20,.9],[104,44,1.2],[96,13,.8],[280,17,1.4],[284,46,.9],[50,50,.8],[315,20,1]];
  const moon=(x,y,c)=>'<path transform="translate('+x+' '+y+')" d="M0 0a10 10 0 1 0 10 14a8 8 0 0 1-10-14z" fill="'+c+'"/>';
  const leaf='<g id="plf" fill="#7c9082"><path d="M0 0Q22 3 34 20" fill="none" stroke="#7c9082"/><path d="M8 2q5-9 13-6q-4 9-13 6zM18 7q-2 10-11 11q0-10 11-11zM26 12q9-5 14 1q-7 7-14-1z"/></g>';
  const arch='M70 286V100C70 62 140 40 190 6C240 40 310 62 310 100V286Z';
  return {
    sage:()=>bg(['#f0f3f0','#f0f3f0'])+leaf.replace('<g id="plf"','<g transform="translate(19 21)"')+'<g transform="translate(361 265) rotate(180)">'+leaf+'</g>'+moon(92,20,'#7c9082'),
    desert:()=>bg(['#f6efe1','#f6efe1'])+'<path d="M0 262Q70 244 140 262T260 258T380 250V286H0Z" fill="#e3cfa9"/><path d="M0 274Q90 260 180 273T380 266V286H0Z" fill="#cfa977"/><path d="M92 48V32Q100 15 190 14Q280 15 288 32V48" fill="none" stroke="#a8794a"/>'+['32 28','348 28','52 44','328 44'].map(p=>'<path transform="translate('+p+')" d="M0-6L1.5-1.5L6 0L1.5 1.5L0 6L-1.5 1.5L-6 0L-1.5-1.5Z" fill="#a8794a"/>').join(''),
    fajr:()=>bg(['#b4c2f0','#d3d2ee','#e9dcee','#f8d4c8'])+glow('pg','#ffcdb0',.95)+oval(190,286,230,130,'url(#pg)')+dots('#fff',stars),
    sunset:()=>bg(['#e8b9ae','#f2c4a4','#f8d59a','#f7d586'])+glow('pg','#ffe9a6',1)+'<linearGradient id="pa" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff6d8" stop-opacity=".9"/><stop offset="1" stop-color="#ffd27c" stop-opacity="0"/></linearGradient><path d="'+arch+'" fill="url(#pa)"/>'+oval(260,286,180,70,'url(#pg)')+oval(45,34,26,26,'url(#pg)')+moon(45,23,'#fffaf0'),
    promuslimky:()=>bg(['#f9eaff','#f9eaff'])+'<circle r="56" fill="#9e88c0"/><circle cx="380" cy="100" r="34" fill="#9e88c0" opacity=".55"/><circle cy="286" r="78" fill="#e9bbfe"/>',
    midnight:()=>bg(['#021730','#05204a','#072a58'])+[[58,.08],[40,.13],[24,.4]].map(([r,o])=>'<circle cx="355" cy="14" r="'+r+'" fill="#fff" opacity="'+o+'"/>').join('')+dots('#fff',stars),
    mystic:()=>bg(['#150d36','#26164f','#40226a'])+glow('pg','#ffc95a',.65)+oval(42,38,28,30,'url(#pg)')+'<path d="M42 9V23M36 28Q42 19 48 28ZM36 28L33 38L37 49H47L51 38L48 28M42 28V49M39 52H45" fill="none" stroke="#f2c14e"/><circle cx="345" cy="30" r="11" fill="#f6e7b4"/><circle cx="340" cy="26" r="10" fill="#1a103f"/>'+dots('#ffffffbb',[[315,20,1],[357,52,1.2],[296,44,.8],[92,24,1.2],[116,48,.8]]),
    emerald:()=>bg(['#2b4b46','#183430','#0b1f1b'])+glow('pg','#d2ebe4',.3)+'<filter id="pb" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="14"/></filter><path filter="url(#pb)" fill="#ffecaa" fill-opacity=".08" d="M80-20H110L40 190H0ZM180-20H225L140 210H95ZM290-20H310L245 180H215Z"/>'+[[90,55,200,30,1],[300,150,210,34,.6],[70,245,200,42,.7],[300,282,190,36,1]].map(a=>oval(a[0],a[1],a[2],a[3],'url(#pg)',a[4])).join('')
  }[th]();
};

// Printable sheets: rendered outside the app and shown only on paper.
const PrintPick=()=>{
  const {t,V}=useApp();
  const [style,setStyle]=useKept('print','bw'),[what,setWhat]=useState(null),[view,setView]=useKept('print_view','cal');
  const go=w=>{
    ReactDOM.flushSync(()=>setWhat(w));
    const p=document.getElementById('printout');
    if(view==='cal'){ // shrink the text until every day fits on the single page
      const full=()=>[...p.querySelectorAll('.pcal>div')].some(c=>c.scrollHeight>c.clientHeight+1);
      let f=Math.floor(80/p.style.getPropertyValue('--rows'));p.style.fontSize=f+'px';
      while(f>5&&full()){f-=.5;p.style.fontSize=f+'px'}
    } else p.style.fontSize='';
    window.print();
  };
  const days=Array.from({length:V.mealsCalendar.length},(_,i)=>i);
  const acts=i=>V.activities.filter(a=>a.day!==null&&dayIdx(a.day)===i);
  const meals=(i,k)=>(V.mealsCalendar[i].slots[k]||[]).map(x=>x.text).join(', ');
  const labelled=(i,g,ks)=>ks.map(s=><div key={s}><b>{t(s)}: </b>{meals(i,g+'.'+s)}</div>);
  const mealRow=i=>{const L=SLOT_LAYOUT(i);return <tr key={i}><th>{dayLabel(t,i)}</th>
    {L.shared?<td colSpan="5">{labelled(i,'shared',L.shared)}</td>
    :L.adult.length>2?<><td colSpan="2">{labelled(i,'adult',L.adult)}</td><td colSpan="3">{labelled(i,'kids',L.kids)}</td></>
    :[...L.adult.map(s=>'adult.'+s),...L.kids.map(s=>'kids.'+s)].map(k=><td key={k}>{meals(i,k)}</td>)}</tr>};
  const actRows=[...days.flatMap(i=>acts(i).map(a=>[dayLabel(t,i),a])),...V.activities.filter(a=>a.day===null).map(a=>[t('library'),a])];
  const th=style==='bw'?'bw':(PAL[document.documentElement.dataset.theme]?document.documentElement.dataset.theme:'sage');
  const vars=Object.fromEntries(PAL[th].split(' ').map((c,i)=>[['--pi','--pa','--pc','--pe','--pp','--pt'][i],c]));
  const first=((V.startWeekday+6)%7+6)%7; // Monday-first column of Day 0
  const cal=<div className="pcal">{WEEK_ORDER.map(k=><b key={k}>{t('wds'+k)[0]}</b>)}
    {Array.from({length:first},(_,i)=><i key={'b'+i}/>)}
    {days.map(i=><div key={i}><strong>{i===EID?t('eid'):i}</strong>
      {what==='act'?acts(i).map(a=><span key={a.id}>{a.name}</span>)
      :Object.entries(SLOT_LAYOUT(i)).map(([g,ks])=>ks.some(s=>meals(i,g+'.'+s))&&<React.Fragment key={g}>{g!=='shared'&&<em>{t(g==='adult'?'adults':'kids')}</em>}{ks.map(s=>meals(i,g+'.'+s)&&<small key={s}><b>{t(s)}:</b> {meals(i,g+'.'+s)}</small>)}</React.Fragment>)}</div>)}
    {Array.from({length:(7-(first+days.length)%7)%7},(_,i)=><div key={'e'+i} className="blank"/>)}</div>;
  return <>
    <div className="seg" style={{marginTop:10,marginRight:8}}>{['cal','table'].map(x=><button key={x} className={view===x?'on':''} onClick={()=>setView(x)}>{t('pr.'+x)}</button>)}</div>
    <div className="seg" style={{marginTop:10}}>{['bw','theme'].map(x=><button key={x} className={style===x?'on':''} onClick={()=>setStyle(x)}>{t('pr.'+x)}</button>)}</div>
    <div className="row" style={{marginTop:8}}>{['act','meal'].map(w=><button key={w} className="btn" style={{flex:1}} onClick={()=>go(w)}>{t('pr.'+w)}</button>)}</div>
    {what&&ReactDOM.createPortal(<div id="printout" className={view==='cal'?'one':''} data-th={th} style={{...vars,'--rows':Math.ceil((first+days.length)/7)}}>
      <div className="pbg">{th!=='bw'&&<svg viewBox="0 0 380 286" preserveAspectRatio="none" dangerouslySetInnerHTML={{__html:art(th)}}/>}</div>
      <div className="pin"><h1>Ramadan 1448</h1><h2>{t('pr.'+what)}</h2>
      {view==='cal'?cal:what==='meal'?<table><thead><tr><th></th>{['suhoor','iftar','breakfast','lunch','dinner'].map((s,i)=><th key={s}>{t(i<2?'adults':'kids')} · {t(s)}</th>)}</tr></thead><tbody>{days.map(mealRow)}</tbody></table>
      :<table><thead><tr>{['pr.day','pr.name','topic','pr.supplies'].map(k=><th key={k}>{t(k)}</th>)}</tr></thead>
        <tbody>{actRows.map(([d,a])=><tr key={a.id}><th>{d}</th><td>{a.name}</td><td>{a.topic}</td>
          <td>{a.supplies.map(s=><div key={s.id}>{s.name}{s.statuses.length>0&&' ('+s.statuses.map(x=>t('st.'+x)).join(', ')+')'}</div>)}</td></tr>)}</tbody></table>}
    </div></div>,document.body)}
  </>;
};
