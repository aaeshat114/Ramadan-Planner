const mealMove=(v,p,i,key,idx)=>{ // move a cell item or drop a library name into slot (i,key) at idx
  let cal=v.mealsCalendar,item;
  if(p.kind==='lib')item={id:uid(),text:p.text};
  else{const src=cal[p.i].slots[p.key],k=src.findIndex(x=>x.id===p.id);item=src[k];if(p.i===i&&p.key===key&&k<idx)idx--;cal=cal.map((d,j)=>j!==p.i?d:{...d,slots:{...d.slots,[p.key]:src.filter(x=>x.id!==p.id)}})}
  return{...v,mealsCalendar:cal.map((d,j)=>{if(j!==i)return d;const a=[...d.slots[key]];a.splice(Math.min(idx,a.length),0,item);return{...d,slots:{...d.slots,[key]:a}}})};
};
const Meals=()=>{
  const {t,V,updateV,focus}=useApp();
  const [win,setWin]=useKept('meal_win',0);
  React.useLayoutEffect(()=>{if(focus&&focus.day!==undefined)setWin(Math.min(25,focus.day))},[]); // opened from Today
  const [libOpen,setLibOpen]=useKept('meal_lib',true),[shop,setShop]=useState(false),[clip,setClip]=useState(null),[pick,setPick]=useState(null),[edit,setEdit]=useState(null),[q,setQ]=useState(''),[nl,setNl]=useState(''),[w,setW]=useState(innerWidth);
  useEffect(()=>{const f=()=>setW(innerWidth);addEventListener('resize',f);return()=>removeEventListener('resize',f)},[]);
  const tc=!libOpen||w>=760; // Adults | Kids side by side when the library is collapsed or the screen is wide
  useEffect(()=>{const el=document.getElementById('meals');if(!el)return;el.classList.toggle('lo',libOpen);el.classList.toggle('tc',tc);return()=>el.classList.remove('lo','tc')},[libOpen,tc]);
  const items=(i,key)=>V.mealsCalendar[i].slots[key]||[];
  const setSlot=(i,key,fn)=>updateV(v=>({...v,mealsCalendar:v.mealsCalendar.map((d,j)=>j!==i?d:{...d,slots:{...d.slots,[key]:fn(d.slots[key])}})}));
  const addLib=n=>{n=n.trim();if(n)updateV(v=>v.mealLibrary.some(x=>x.name===n)?v:{...v,mealLibrary:[{id:uid(),name:n},...v.mealLibrary]})};
  const addTo=(i,key,text)=>{setSlot(i,key,a=>[...a,{id:uid(),text}]);addLib(text)};
  const drop=p=>(z,x,y)=>{const [i,...r]=z.dataset.slot.split('|'),key=r.join('|');const idx=[...z.querySelectorAll('.ch[data-e]')].filter(c=>{const b=c.getBoundingClientRect();return b.bottom<y||(y>=b.top&&b.left+b.width/2<x)}).length;updateV(v=>mealMove(v,p,+i,key,idx))};
  const copyDay=d=>{const sl={};Object.entries(V.mealsCalendar[d].slots).forEach(([k,a])=>{sl[k]=a.map(x=>x.text)});setClip({type:'day',slots:sl,label:dayLabel(t,d)})};
  const paste=(i,key,list)=>{setSlot(i,key,a=>[...a,...list.map(x=>({id:uid(),text:x}))]);setClip(null)};
  const pasteDay=d=>{Object.entries(clip.slots).forEach(([k,l])=>{if(k in V.mealsCalendar[d].slots)setSlot(d,k,a=>[...a,...l.map(x=>({id:uid(),text:x}))])});setClip(null)};
  const row=(d,g,s)=>{const key=g+'.'+s,list=items(d,key);return <div className="sr" key={key}>
    <button className="sl2" onClick={()=>setClip({type:'slot',list:list.map(x=>x.text),label:t(s)+' · '+dayLabel(t,d)})}>{t(s)}<Icon n="copy" size={11}/></button>
    <div className="sz" data-slot={d+'|'+key}>
      {list.map(it=><span key={it.id} className="ch hd-meals" data-e="1" onContextMenu={e=>e.preventDefault()} onPointerDown={e=>holdDrag(e,it.text||'·',drop({kind:'meal',i:d,key,id:it.id}),'[data-slot]')} onClick={()=>{if(!justDragged())setEdit({kind:'item',d,key,id:it.id})}}>{it.text}</span>)}
      {clip&&clip.type==='slot'&&<button className="ch pst" onClick={()=>paste(d,key,clip.list)}>{t('paste')}</button>}
      <button className="ch ad" aria-label={t('addMeal')} onClick={()=>setPick({d,key,s})}>+</button>
    </div></div>};
  const day=d=><div className="pc" key={d}>
    <div className="row sp"><h3 className="dt">{dayLabel(t,d)}</h3><span className="sa">{clip&&clip.type==='day'&&<button className="lk" onClick={()=>pasteDay(d)}>{t('pasteDay')}</button>}<button className="ib" aria-label={t('copyDay')} onClick={()=>copyDay(d)}><Icon n="copy" size={16}/></button></span></div>
    <div className="gcs">{Object.entries(SLOT_LAYOUT(d)).map(([g,ss])=><div className="gc" key={g}><div className="gl">{t(g==='shared'?'everyone':g==='adult'?'adults':'kids')}</div>{ss.map(s=>row(d,g,s))}</div>)}</div></div>;
  const b=Math.min(31,win+6),ed=edit&&(edit.kind==='lib'?V.mealLibrary.find(x=>x.id===edit.id):items(edit.d,edit.key).find(x=>x.id===edit.id));
  const setEd=txt=>edit.kind==='lib'?updateV(v=>({...v,mealLibrary:v.mealLibrary.map(x=>x.id===edit.id?{...x,name:txt}:x)})):setSlot(edit.d,edit.key,a=>a.map(x=>x.id===edit.id?{...x,text:txt}:x));
  const delEd=()=>{if(edit.kind==='lib')updateV(v=>({...v,mealLibrary:v.mealLibrary.filter(x=>x.id!==edit.id)}));else setSlot(edit.d,edit.key,a=>a.filter(x=>x.id!==edit.id));setEdit(null)};
  const qq=q.trim(),match=V.mealLibrary.filter(x=>x.name.toLowerCase().includes(qq.toLowerCase())),have=pick?items(pick.d,pick.key).map(x=>x.text):[];
  const addNew=e=>{if(e.key==='Enter'&&nl.trim()){addLib(nl);setNl('')}};
  return <div>
    <div className="row sp" style={{marginBottom:10}}>
      <div className="row" style={{gap:4}}><button className="ib" aria-label="‹" onClick={()=>setWin(Math.max(0,win-7))}>‹</button>
        <input className="inp" value={win} inputMode="numeric" style={{width:54,textAlign:'center',padding:'8px 6px'}} onChange={e=>{const v=e.target.value.replace(/\D/g,'');setWin(v===''?0:Math.min(25,+v))}}/>
        <button className="ib" aria-label="›" onClick={()=>setWin(Math.min(25,win+7))}>›</button><span className="mut sm" style={{marginLeft:4}}>{dayLabel(t,win)} – {dayLabel(t,b)}</span></div>
      <button className="lk" onClick={()=>setShop(!shop)}>{t('shopping')} {shop?'−':'+'}</button></div>
    {shop&&<div className="pc"><textarea className="inp hd-meals" rows="5" value={V.shoppingList} onChange={e=>updateV(v=>({...v,shoppingList:e.target.value}))}/></div>}
    <div className="days">{Array.from({length:b-win+1},(_,k)=>day(win+k))}</div>
    <p className="qt">{t('quote')}<br/><span className="lbl2" style={{fontStyle:'normal'}}>{t('quoteRef')}</span></p>
    {clip&&<div className="clip" style={{display:'flex'}}><span>{t('copiedHint',{x:clip.label})}</span><button className="lk" style={{background:'rgba(255,255,255,.15)',color:'inherit'}} onClick={()=>setClip(null)}>{t('cancel')}</button></div>}
    {libOpen?<aside className="lp"><div className="row sp"><span className="lbl2">{t('library')}</span><button className="ib" style={{width:26,height:26}} aria-label="›" onClick={()=>setLibOpen(false)}>›</button></div>
      <input className="inp" placeholder={t('libAdd')} autoComplete="off" value={nl} onChange={e=>setNl(e.target.value)} onKeyDown={addNew}/>
      <div className="lpl">{V.mealLibrary.map(x=><span key={x.id} className="ch lc hd-meals" onContextMenu={e=>e.preventDefault()} onPointerDown={e=>holdDrag(e,x.name,drop({kind:'lib',text:x.name}),'[data-slot]')} onClick={()=>{if(!justDragged())setEdit({kind:'lib',id:x.id})}}>{x.name}</span>)}</div></aside>
    :<button className="lh" aria-label={t('library')} onClick={()=>setLibOpen(true)}><NavIcon m="meals" size={16}/></button>}
    <Sheet open={!!ed} title={edit&&edit.kind==='lib'?t('libMeal'):t('editMeal')} onClose={()=>setEdit(null)} actions={<><TwoStep className="btn" onConfirm={delEd}>{t('delete')}</TwoStep><button className="btn pri" onClick={()=>setEdit(null)}>{t('done')}</button></>}>
      {ed&&<input className="inp hd-meals" value={edit.kind==='lib'?ed.name:ed.text} onChange={e=>setEd(e.target.value)}/>}</Sheet>
    <Sheet open={!!pick} title={pick?t(pick.s)+' · '+dayLabel(t,pick.d):''} onClose={()=>{setPick(null);setQ('')}} actions={<button className="btn pri" onClick={()=>{setPick(null);setQ('')}}>{t('done')}</button>}>
      <input className="inp" placeholder={t('searchMeal')} autoComplete="off" value={q} onChange={e=>setQ(e.target.value)}/>
      <div style={{margin:'10px 0'}}>{qq&&!V.mealLibrary.some(x=>x.name.toLowerCase()===qq.toLowerCase())&&<button className="pr new" onClick={()=>{addTo(pick.d,pick.key,qq);setQ('')}}>{t('addAsNew',{q:qq})}</button>}
        {match.map(x=><button key={x.id} className="pr" onClick={()=>addTo(pick.d,pick.key,x.name)}><span className="hd-meals">{x.name}</span><span>{have.includes(x.name)?<Icon n="st.ready" size={16}/>:'+'}</span></button>)}</div></Sheet>
  </div>;
};
const Activities=()=>{
  const {t,V,updateV,focus}=useApp();
  const [view,setView]=useKept('act',  'cal'),[libOpen,setLibOpen]=useKept('act_lib',true),[w,setW]=useState(innerWidth),[ed,setEd]=useState(null),[dsh,setDsh]=useState(focus&&focus.day!==undefined?focus.day:null),[nl,setNl]=useState(''),[nd,setNd]=useState(''),[ns,setNs]=useState('');
  useEffect(()=>{const f=()=>setW(innerWidth);addEventListener('resize',f);return()=>removeEventListener('resize',f)},[]);
  useEffect(()=>{const el=document.getElementById('activities');if(!el)return;el.classList.toggle('lo',libOpen);return()=>el.classList.remove('lo')},[libOpen]);
  const A=V.activities,room7=Math.min(w,1400)-32-(libOpen?(w>=1100?212:w>=760?172:98):0), // width left for the calendar
    cols=room7>=560?7:!libOpen?5:room7>=360?5:3,Z='[data-day],[data-libz]';
  const rdy=a=>a.supplies.length>0&&a.supplies.every(s=>s.statuses.includes('ready'));
  const byDay=d=>A.filter(a=>a.day!==null&&dayIdx(a.day)===d);
  const upd=(id,fn)=>updateV(v=>({...v,activities:v.activities.map(a=>a.id===id?fn(a):a)}));
  const add=(name,day)=>{name=name.trim();if(name)updateV(v=>({...v,activities:[...v.activities,{id:uid(),name,topic:'',description:'',day,supplies:[]}]}))};
  const drop=id=>z=>upd(id,x=>({...x,day:z.dataset.libz!==undefined?null:dayKey(+z.dataset.day)}));
  const wl=d=>t('wds'+weekdayOf(d,V.startWeekday))[0];
  const drag=a=>({onContextMenu:e=>e.preventDefault(),onPointerDown:e=>holdDrag(e,a.name,drop(a.id),Z)});
  const pill=(a,lines)=><span key={a.id} {...drag(a)} className={'cp hd-activities'+(rdy(a)?' r':'')} onClick={e=>{e.stopPropagation();if(!justDragged())setEd(a.id)}}>{lines?<span className="cpn" style={{WebkitLineClamp:lines}}>{a.name}</span>:a.name}</span>;
  const cell=(d,k,tot)=>{const list=byDay(d),wide=d===0||d===31,lim=cols===7?4:3,shown=wide?9:list.length>lim?lim-1:lim,n=Math.min(list.length,shown)||1,room=cols===7?96:68,
    lines=wide?0:list.length>lim?1:Math.max(1,Math.floor(((room-3*(n-1))/n-6)/12.5));return <div key={d} data-day={d} className={'cc'+(wide?' wide':'')+(!wide&&(k+1)%cols===0?' er':'')+(!wide&&k>=tot-cols?' eb':'')} onClick={()=>{if(!justDragged())setDsh(d)}}>
    <span className="cn"><span>{d===0?dayLabel(t,0):d===31?t('eid'):String(d).padStart(2,'0')}</span><span className="wl">{wl(d)}</span></span>
    {list.slice(0,shown).map(a=>pill(a,lines))}{!wide&&list.length>lim&&<span className="cm">{t('moreN',{n:list.length-shown})}</span>}</div>};
  const off=cols===7?(V.startWeekday+6)%7:0,tot=Math.ceil((off+30)/cols)*cols; // 7 columns = real weeks, Monday first, Day 1 under its weekday
  const grid=<div className={'cal1'+' c'+cols}>{cols===7&&WEEK_ORDER.map(k=><span className="wh" key={'h'+k}>{t('wds'+k)[0]}</span>)}
    {Array.from({length:tot},(_,i)=>{const d=i-off+1;return d>=1&&d<=30?cell(d,i,tot):<div key={'b'+i} className={'cc blank'+((i+1)%cols===0?' er':'')+(i>=tot-cols?' eb':'')}/>})}</div>;
  const aCard=a=>{const r=rdy(a),u=[...new Set(a.supplies.flatMap(s=>s.statuses))];return <div key={a.id} {...drag(a)} className={'ac'+(r?' r':'')} onClick={()=>{if(!justDragged())setEd(a.id)}}>
    <div className="row sp"><h4 className="an hd-activities">{a.name}</h4><span className="ics2">{r?<Icon n="st.ready" size={16}/>:u.map(x=><span key={x} style={{color:statusCol(x)}}><Icon n={'st.'+x} size={12}/></span>)}</span></div>
    {a.supplies.length>0&&<div style={{marginTop:8,display:'flex',flexWrap:'wrap',gap:6}}>{a.supplies.map(s=>{const c=s.statuses.length?statusCol(s.statuses[0]):'var(--muted)';return <span key={s.id} className="pill hd-activities" style={r?{}:{borderColor:`color-mix(in srgb,${c} 35%,transparent)`,color:c}}>{s.name}</span>})}</div>}</div>};
  const lrow=d=><div key={d} className="lr" data-day={d}><div className="ld">{dayLabel(t,d)}<div className="sm" style={{opacity:.7}}>{wl(d)}</div></div><div className="lz">{byDay(d).map(aCard)}<button className="ch ad" style={{alignSelf:'flex-start'}} aria-label={t('newAct')} onClick={()=>setDsh(d)}>+</button></div></div>;
  const D=Array.from({length:30},(_,k)=>k+1),a=A.find(x=>x.id===ed),lib=A.filter(x=>x.day===null);
  const topics=[...new Set(A.map(x=>(x.topic||'').trim()).filter(Boolean))].sort((x,y)=>x.localeCompare(y));
  const setSup=(id,p)=>upd(a.id,x=>({...x,supplies:x.supplies.map(s=>s.id===id?{...s,...p}:s)}));
  // Save anything still typed in an add box, so Done / close never drops or carries it over.
  const addSup=()=>{const n=ns.trim();if(a&&n)upd(a.id,x=>({...x,supplies:[...x.supplies,{id:uid(),name:n,statuses:[]}]}));setNs('')};
  const closeEd=()=>{addSup();setEd(null)};
  const addDay=()=>{if(dsh!==null&&nd.trim())add(nd,dayKey(dsh));setNd('')};
  const closeDay=()=>{addDay();setDsh(null)};
  return <div>
    <div className="seg" style={{marginBottom:12}}><button className={view==='cal'?'on':''} onClick={()=>setView('cal')}>{t('viewCal')}</button><button className={view==='list'?'on':''} onClick={()=>setView('list')}>{t('viewList')}</button><button className={view==='sup'?'on':''} onClick={()=>setView('sup')}>{t('viewSup')}</button></div>
    {view==='sup'?<SupplyList onOpen={setEd}/>:view==='cal'?<div className="cal">{cell(0)}{grid}{cell(31)}</div>:<div className="card" style={{padding:'4px 16px'}}>{[0,...D,31].map(lrow)}</div>}
    {libOpen?<aside className="lp" data-libz="1"><div className="row sp"><span className="lbl2">{t('library')}</span><button className="ib" style={{width:26,height:26}} aria-label="›" onClick={()=>setLibOpen(false)}>›</button></div>
      <input className="inp" placeholder={t('newAct')} autoComplete="off" value={nl} onChange={e=>setNl(e.target.value)} onKeyDown={e=>{if(e.key==='Enter'){add(nl,null);setNl('')}}}/>
      <div className="lpl">{lib.map(x=><span key={x.id} {...drag(x)} className="ch lc hd-activities" onClick={()=>{if(!justDragged())setEd(x.id)}}>{x.name}</span>)}</div></aside>
    :<button className="lh" aria-label={t('library')} onClick={()=>setLibOpen(true)}><NavIcon m="activities" size={16}/></button>}
    <Sheet open={!!a} title={t('editAct')} onClose={closeEd} actions={a&&<><TwoStep className="btn" onConfirm={()=>{updateV(v=>({...v,activities:v.activities.filter(x=>x.id!==a.id)}));setNs('');setEd(null)}}>{t('remove')}</TwoStep><button className="btn pri" onClick={closeEd}>{t('done')}</button></>}>
      {a&&<div style={{display:'grid',gap:10}}>
        <input className="inp hd-activities" value={a.name} onChange={e=>upd(a.id,x=>({...x,name:e.target.value}))}/>
        <div style={{display:'flex',gap:8}}>
          <input className="inp hd-activities" style={{flex:1,minWidth:0}} placeholder={t('topic')} value={a.topic} onChange={e=>upd(a.id,x=>({...x,topic:e.target.value}))}/>
          {topics.length>0&&<select className="inp hd-activities" aria-label={t('topic')} style={{width:46,flex:'none',padding:0,textAlign:'center',textAlignLast:'center',appearance:'none',WebkitAppearance:'none'}} value="" onChange={e=>{const v=e.target.value;upd(a.id,x=>({...x,topic:v}))}}>
            <option value="" disabled hidden>▾</option>{topics.map(x=><option key={x} value={x}>{x}</option>)}</select>}
        </div>
        <textarea className="inp hd-activities" rows="2" placeholder={t('description')} value={a.description} onChange={e=>upd(a.id,x=>({...x,description:e.target.value}))}/>
        <div className="row wrap"><DayField value={a.day} start={V.startWeekday} onChange={d=>upd(a.id,x=>({...x,day:d}))}/>{a.day!==null&&<button className="chip" onClick={()=>upd(a.id,x=>({...x,day:null}))}>{t('toLibrary')}</button>}</div>
        <span className="lbl">{t('supplies')}</span>
        <form onSubmit={e=>{e.preventDefault();addSup()}}><input className="inp hd-activities" enterKeyHint="done" placeholder={t('addSupply')} value={ns} onChange={e=>setNs(e.target.value)}/></form>
        {a.supplies.map(s=><div className="sup" key={s.id}><input className="inp hd-activities" value={s.name} onChange={e=>setSup(s.id,{name:e.target.value})}/>
          <div className="row wrap" style={{gap:6}}>{STATUSES.map(st=><button key={st.id} className={'stb'+(s.statuses.includes(st.id)?' on':'')} style={{'--c':st.c}} aria-label={t('st.'+st.id)} onClick={()=>setSup(s.id,{statuses:s.statuses.includes(st.id)?s.statuses.filter(y=>y!==st.id):[...s.statuses,st.id]})}><Icon n={'st.'+st.id} size={14}/><span>{t('st.'+st.id)}</span></button>)}
            <span style={{flex:1}}/><TwoStep className="del" onConfirm={()=>upd(a.id,x=>({...x,supplies:x.supplies.filter(y=>y.id!==s.id)}))}>×</TwoStep></div></div>)}
      </div>}</Sheet>
    <Sheet open={dsh!==null} title={dsh===null?'':dayLabel(t,dsh)} onClose={closeDay} actions={<button className="btn pri" onClick={closeDay}>{t('done')}</button>}>
      {dsh!==null&&<div>{byDay(dsh).map(x=><button key={x.id} className="pr" onClick={()=>{closeDay();setEd(x.id)}}><span className="hd-activities">{x.name}</span><span>›</span></button>)}
        <form onSubmit={e=>{e.preventDefault();addDay()}}><input className="inp" enterKeyHint="done" placeholder={t('newAct')} style={{margin:'10px 0'}} value={nd} onChange={e=>setNd(e.target.value)}/></form>
        <div className="lbl" style={{margin:'8px 0'}}>{t('library')}</div>
        <div className="row wrap">{lib.length?lib.map(x=><button key={x.id} className="ch lc hd-activities" onClick={()=>upd(x.id,y=>({...y,day:dayKey(dsh)}))}>{x.name}</button>):<span className="mut sm">{t('emptyLib')}</span>}</div></div>}</Sheet>
  </div>;
};

// Every supply in the plan, grouped by status. Same-named supplies are combined.
const SupplyList=({onOpen})=>{
  const {t,V,updateV}=useApp();
  const [undo,setUndo]=useState(null);
  const when=a=>a.day===null?999:dayIdx(a.day);
  const map=new Map();
  [...V.activities].sort((a,b)=>when(a)-when(b)).forEach(a=>a.supplies.forEach(s=>(s.statuses.length?s.statuses:['none']).forEach(st=>{
    const k=st+'|'+s.name.trim().toLowerCase();
    if(!map.has(k))map.set(k,{k,st,name:s.name.trim(),uses:[],ids:[],all:new Set()});
    const g=map.get(k);g.uses.push(a);g.ids.push(s.id);s.statuses.forEach(x=>g.all.add(x));
  })));
  const rows=[...map.values()];
  const apply=change=>updateV(v=>({...v,activities:v.activities.map(a=>({...a,supplies:a.supplies.map(s=>change(s))}))}));
  // Tick one step off; a supply with no steps left becomes Ready.
  const tick=g=>{
    const before={};V.activities.forEach(a=>a.supplies.forEach(s=>{if(g.ids.includes(s.id))before[s.id]=s.statuses}));
    setUndo({name:g.name,before});
    apply(s=>{if(!g.ids.includes(s.id))return s;const left=s.statuses.filter(x=>x!==g.st);return {...s,statuses:left.length?left:['ready']}});
  };
  const restore=()=>{apply(s=>undo.before[s.id]?{...s,statuses:undo.before[s.id]}:s);setUndo(null)};
  return <div>
    {undo&&<button className="btn" style={{marginBottom:8}} onClick={restore}>{t('undo')}: {undo.name}</button>}
    {rows.length===0&&<p className="mut">{t('noSup')}</p>}
    {['buy','find','prepare','print','none','ready'].map(st=>{
      const list=rows.filter(g=>g.st===st);if(!list.length)return null;
      const col=st==='none'?'var(--muted)':statusCol(st),can=st!=='ready'&&st!=='none';
      return <div key={st} className="card" style={{padding:'10px 14px',marginBottom:10}}>
        <div style={{display:'flex',alignItems:'center',gap:6,color:col,fontWeight:600}}>{st!=='none'&&<Icon n={'st.'+st} size={15}/>}{t(st==='none'?'noStatus':'st.'+st)} ({list.length})</div>
        {list.map(g=><div key={g.k} style={{display:'flex',alignItems:'flex-start',gap:10,padding:'8px 0',borderTop:'1px solid var(--line)'}}>
          {can&&<button aria-label={t('st.ready')+': '+g.name} onClick={()=>tick(g)} style={{width:24,height:24,flex:'none',borderRadius:7,border:'1.5px solid '+col}}/>}
          <div style={{flex:1,minWidth:0}}><div>{g.name}</div>
            <div className="mut sm">{g.uses.map((a,i)=><button key={i} style={{marginRight:10,padding:0,color:'inherit',font:'inherit',textAlign:'left'}} onClick={()=>onOpen(a.id)}>{a.day===null?t('library'):dayLabel(t,dayIdx(a.day))} · {a.name}</button>)}</div></div>
          <span style={{display:'flex',gap:4}}>{[...g.all].filter(x=>x!==st).map(x=><span key={x} style={{color:statusCol(x)}} title={t('st.'+x)}><Icon n={'st.'+x} size={14}/></span>)}</span>
        </div>)}
      </div>})}
  </div>;
};
