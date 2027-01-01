// Preplan + Notes (approved design)
const Preplan=({st})=>{
  const {t,lang,V,updateV}=useApp();
  const [lock,setLock]=useState(()=>{try{return localStorage.getItem('r1448_pre_lock')==='1'}catch(e){return false}}); // unlocked on first open, then remembered
  const [filter,setFilter]=useKept('pre_filter','all');
  const T=V.preplan,all=filter==='all';
  // The filter bar sticks just under the app title, whose height varies by theme.
  React.useLayoutEffect(()=>{
    const h=document.querySelector('.hdr');if(!h)return;
    const f=()=>document.documentElement.style.setProperty('--hh',h.offsetHeight+'px');
    f();addEventListener('resize',f);return()=>removeEventListener('resize',f);
  });
  const setT=(id,p)=>updateV(v=>({...v,preplan:v.preplan.map(x=>x.id===id?{...x,...p}:x)}));
  const toggleLock=()=>{const n=!lock;setLock(n);try{localStorage.setItem('r1448_pre_lock',n?'1':'0')}catch(e){}};
  // Hide whatever has scrolled up under the sticky bar, so the normal background shows there.
  React.useLayoutEffect(()=>{
    const f=()=>{const l=document.getElementById('pl'),b=document.querySelector('.pre-bar');if(!l||!b)return;
      const y=Math.max(0,b.getBoundingClientRect().bottom-l.getBoundingClientRect().top);
      l.style.clipPath=y?`inset(${y}px -24px -40px -24px)`:''};
    f();addEventListener('scroll',f,{passive:true});addEventListener('resize',f);
    return()=>{removeEventListener('scroll',f);removeEventListener('resize',f)};
  });
  // Move every task one day (dir -1 = up, 1 = down). Only when the end it moves toward is empty.
  const canShift=dir=>!lock&&T.length>0&&!T[dir<0?0:T.length-1].task.trim()&&T.some(x=>x.task.trim());
  const [moved,setMoved]=useState(null);
  useEffect(()=>{if(!moved)return;
    const id=setTimeout(()=>setMoved(null),1600);return()=>clearTimeout(id)},[moved]);
  const shift=dir=>canShift(dir)&&(setMoved({d:dir,n:Date.now()}),true)&&updateV(v=>{const p=[...v.preplan];if(dir<0)p.push(p.shift());else p.unshift(p.pop());return{...v,preplan:p}});
  // Drag by the grip (hold ~0.25 s on touch, just drag with a mouse): the task floats and the ones between it and the target slide one place.
  const grip=e=>{
    const pill=e.currentTarget.closest('.pr2'),rows=[...document.querySelectorAll('#pl .pr2')],a=rows.indexOf(pill),pi=rows.map(r=>r.querySelector('.pi')),x0=e.clientX,y0=e.clientY,mouse=e.pointerType==='mouse';
    const cy=rows.map(r=>{const b=r.getBoundingClientRect();return b.top+b.height/2+scrollY});
    let on=false,tg=a,timer;
    const tm=ev=>{if(on)ev.preventDefault()};
    const begin=()=>{on=true;if(navigator.vibrate)navigator.vibrate(12);pi[a].classList.add('lift')};
    const place=ev=>{const py=ev.clientY+scrollY;pi[a].style.transform=`translateY(${py-cy[a]}px) scale(1.02)`;let best=1e9;cy.forEach((c,i)=>{if(Math.abs(c-py)<best){best=Math.abs(c-py);tg=i}});
      pi.forEach((el,i)=>{if(i!==a)el.style.transform=(a<tg&&i>a&&i<=tg)?`translateY(${cy[i-1]-cy[i]}px)`:(a>tg&&i<a&&i>=tg)?`translateY(${cy[i+1]-cy[i]}px)`:''})};
    const end=()=>{clearTimeout(timer);removeEventListener('pointermove',mv);removeEventListener('pointerup',up);removeEventListener('pointercancel',up);removeEventListener('touchmove',tm)};
    const mv=ev=>{if(!on){if(Math.hypot(ev.clientX-x0,ev.clientY-y0)<=8)return;if(mouse)begin();else{end();return}}
      if(ev.clientY<190)scrollBy(0,-14);else if(innerHeight-ev.clientY<110)scrollBy(0,14);place(ev)};
    const up=ev=>{const was=on,to=tg;end();if(was){pi.forEach(el=>{el.style.transform='';el.classList.remove('lift')});if(ev.type==='pointerup'&&to!==a)updateV(v=>{const p=[...v.preplan],[m]=p.splice(a,1);p.splice(to,0,m);return{...v,preplan:p}})}};
    addEventListener('pointermove',mv);addEventListener('pointerup',up);addEventListener('pointercancel',up);addEventListener('touchmove',tm,{passive:false});
    if(!mouse)timer=setTimeout(begin,260);
  };
  const row=(x,k)=>{const n=60-k;return <div key={x.id} className={'pr2'+(n===st.n?' cur':'')+(x.completed?' dn':'')}>
    <span className="pn">{n}</span>
    <div className="pi"><button className={'cb2'+(x.completed?' on':'')} aria-label={t('ok')} onClick={()=>setT(x.id,{completed:!x.completed})}>{x.completed&&<Icon n="st.ready" size={14}/>}</button>
      <input className="hd-preplan" placeholder={t('task')} value={x.task} onChange={e=>setT(x.id,{task:e.target.value})}/>
      {!lock&&all&&<span className="dh" aria-label="⠿" onPointerDown={grip}>⠿</span>}</div></div>};
  const body=[];
  for(let k=0;k<60;k+=7){const b=T.slice(k,k+7).map((x,j)=>[x,k+j]).filter(([x])=>all||x.task.trim());if(!b.length)continue;const w=Math.ceil((60-k)/7);
    body.push(<div className="wk2" key={'w'+k}><span>{w>1?t('weeksToGo',{n:w}):t('finalWeek')}</span><i></i></div>);b.forEach(([x,i])=>body.push(row(x,i)))}
  return <div>
    <div className="pre-bar row sp"><div className="seg"><button className={all?'on':''} onClick={()=>setFilter('all')}>{t('allDays')}</button><button className={all?'':'on'} onClick={()=>setFilter('planned')}>{t('withTasks')}</button></div><div style={{display:'flex',gap:6}}>{[-1,1].map(d=><button key={d} className="tile shift" aria-label={t(d<0?'shiftUp':'shiftDown')} title={t(d<0?'shiftUp':'shiftDown')} disabled={!canShift(d)} onClick={()=>shift(d)}>{d<0?'↑':'↓'}</button>)}<button className="tile" style={{width:42}} aria-label={t(lock?'unlock':'lock')} onClick={toggleLock}><Icon n={lock?'lock':'unlock'}/></button></div>
      <div className="shift-note" role="status">{moved&&<span key={moved.n}>{t(moved.d<0?'movedUp':'movedDown')}</span>}</div></div>
    <div id="pl">{body.length?body:<p className="mut" style={{textAlign:'center',padding:'20px 0'}}>{t('noTasksYet')}</p>}</div>
    {!lock&&all&&<p className="mut sm" style={{textAlign:'center',margin:'14px 0 0'}}>{t('dragHint')}</p>}
  </div>;
};
const Notes=()=>{
  const {t,V,updateV,focus}=useApp();
  const [view,setView]=useKept('notes','pills'),[open,setOpen]=useState(focus&&focus.noteId||null);
  const sorted=V.notes.map((n,k)=>({n,k})).sort((a,b)=>{const x=a.n.assignedDay==null?1e9:dayIdx(a.n.assignedDay),y=b.n.assignedDay==null?1e9:dayIdx(b.n.assignedDay);return x-y||a.k-b.k}).map(o=>o.n);
  const n=V.notes.find(x=>x.id===open);
  const upd=p=>updateV(v=>({...v,notes:v.notes.map(x=>x.id===open?{...x,...p}:x)}));
  const create=()=>{const id=uid();updateV(v=>({...v,notes:[...v.notes,{id,title:'',content:'',assignedDay:null}]}));setOpen(id)};
  const badge=x=>x.assignedDay===null?null:<span className="nd">{x.assignedDay==='eid'?t('eid'):x.assignedDay}</span>;
  const links=n?(n.content.match(URL_RE)||[]):[];
  return <div>
    <div className="row sp" style={{marginBottom:12}}><div className="seg"><button className={view==='pills'?'on':''} onClick={()=>setView('pills')}>{t('viewPills')}</button><button className={view==='cards'?'on':''} onClick={()=>setView('cards')}>{t('viewCards')}</button></div><button className="btn pri" onClick={create}>+ {t('newNote')}</button></div>
    {!sorted.length?<p className="noact">{t('emptyNotes')}</p>:sorted.map(x=>view==='pills'
      ?<button className="np" key={x.id} onClick={()=>setOpen(x.id)}><span className="t hd-notes">{x.title||t('untitled')}</span>{badge(x)}</button>
      :<button className="pc nc" key={x.id} onClick={()=>setOpen(x.id)}><div className="row sp"><h4 className="an hd-notes" style={{margin:0}}>{x.title||t('untitled')}</h4>{badge(x)}</div>{x.content&&<p className="ex hd-notes">{x.content}</p>}</button>)}
    <Sheet open={!!n} title={t('nav.notes')} onClose={()=>setOpen(null)} actions={n&&<><TwoStep className="btn" onConfirm={()=>{updateV(v=>({...v,notes:v.notes.filter(x=>x.id!==open)}));setOpen(null)}}>{t('delete')}</TwoStep><button className="btn pri" onClick={()=>setOpen(null)}>{t('done')}</button></>}>
      {n&&<div style={{display:'grid',gap:10}}>
        <input className="inp hd-notes" placeholder={t('noteTitle')} value={n.title} onChange={e=>upd({title:e.target.value})}/>
        <DayField wd value={n.assignedDay} start={V.startWeekday} onChange={d=>upd({assignedDay:d})}/>
        <textarea className="inp hd-notes" rows="6" placeholder={t('noteBody')} value={n.content} onChange={e=>upd({content:e.target.value})}/>
        {links.length>0&&<div className="sm" style={{wordBreak:'break-all'}}>{links.map(u=><a key={u} href={u} target="_blank" rel="noopener noreferrer" style={{color:'var(--primary)',display:'block'}}>{u}</a>)}</div>}
      </div>}</Sheet>
  </div>;
};
