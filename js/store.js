const LS={v1:'r1448_v1',v2:'r1448_v2',s:'r1448_settings'};
const DAYS=32,EID=31; // slot index: 0 = Day 0, 1-30 fasting days, 31 = Eid
const MODULE_IDS=['today','meals','activities','preplan','notes'];
const THEMES=[{id:'sage',icon:'leaf'},{id:'midnight',icon:'moon'},{id:'mystic',icon:'lantern'},{id:'emerald',icon:'tree'},{id:'desert',icon:'camel'},{id:'fajr',icon:'sunrise'},{id:'sunset',icon:'dates'}]; // a new theme = one entry here + one CSS block
const uid=()=>Math.random().toString(36).slice(2,9)+Date.now().toString(36).slice(-3);
const dayKey=i=>i===EID?'eid':i; // data-model day value used by activities and notes
const dayLabel=(t,i)=>i===EID?t('eid'):t('day',{n:i});
const weekdayOf=(i,start)=>(((start+i-1)%7)+7)%7; // start = weekday of Day 1, 0 = Sunday; i may be negative (pre-Ramadan)
const SLOT_LAYOUT=i=>i===0?{shared:['dinner']}:i===EID?{adult:['breakfast','lunch','dinner'],kids:['breakfast','lunch','dinner']}:{adult:['suhoor','iftar'],kids:['breakfast','lunch','dinner']};
// Claude decides: one slots map keyed "group.slot" so rendering never branches on day type.
const emptyDay=i=>{const s={};Object.entries(SLOT_LAYOUT(i)).forEach(([g,ks])=>ks.forEach(k=>{s[g+'.'+k]=[]}));return{slots:s}};
const emptyVersion=sw=>({mealsCalendar:Array.from({length:DAYS},(_,i)=>emptyDay(i)),mealLibrary:[],activities:[],preplan:Array.from({length:60},()=>({id:uid(),task:'',completed:false,groupId:null})),preplanGroups:[],notes:[],shoppingList:'',linkGroups:[],startWeekday:sw});
// ProMuslimky theme: hidden until opened via ?promuslimky or unlocked with the code. The flag stays on this device.
const PM_KEY='r1448_pm';
const unlockPm=()=>{try{localStorage.setItem(PM_KEY,'1')}catch(e){}};
const PM_LINK=new URLSearchParams(location.search).has('promuslimky');
const pmUnlocked=()=>{try{return localStorage.getItem(PM_KEY)==='1'}catch(e){return PM_LINK}};
const PM_FIRST=PM_LINK&&!pmUnlocked(); // switch to the theme and Czech only on the first visit through the link
if(PM_LINK)unlockPm();
const DEFAULT_SETTINGS={theme:'sage',lang:'en',moduleVisibility:{today:true,meals:true,activities:true,preplan:true,notes:true},activeVersion:'v1',handdrawnFonts:{meals:false,activities:false,preplan:false,notes:false},cloud:{binId:'',masterKey:''}};
const read=k=>{try{return JSON.parse(localStorage.getItem(k))}catch(e){return null}};
const save=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
const loadSettings=()=>{const r=read(LS.s)||{},D=DEFAULT_SETTINGS;return{...D,...r,...(PM_FIRST&&{theme:'promuslimky',lang:'cz'}),moduleVisibility:{...D.moduleVisibility,...r.moduleVisibility},handdrawnFonts:{...D.handdrawnFonts,...r.handdrawnFonts},cloud:{...D.cloud,...r.cloud}}};
// Placeholder start weekdays (v1 Thu, v2 Fri); the real ones are set in Settings.
const loadVersion=k=>({...emptyVersion(k==='v1'?4:5),...read(LS[k])});
const WEEK_ORDER=[1,2,3,4,5,6,0]; // week starts Monday: display order only, stored weekday index stays 0 = Sunday
const dayIdx=d=>d==='eid'?EID:d; // activity/note day value -> slot index
const STATUSES=[{id:'ready',c:'var(--st-ready)'},{id:'buy',c:'var(--st-buy)'},{id:'find',c:'var(--st-find)'},{id:'prepare',c:'var(--st-prepare)'},{id:'print',c:'var(--st-print)'}];
const isReady=a=>a.supplies.length>0&&a.supplies.every(s=>s.statuses.includes('ready'));
// ---- Phase 4: link groups, version copy helpers
const mergeSettings=r=>{const D=DEFAULT_SETTINGS;r=r||{};return{...D,...r,moduleVisibility:{...D.moduleVisibility,...r.moduleVisibility},handdrawnFonts:{...D.handdrawnFonts,...r.handdrawnFonts},cloud:{...D.cloud,...r.cloud}}};
const mergeVer=(k,r)=>({...emptyVersion(k==='v1'?4:5),...r});
const clone=x=>JSON.parse(JSON.stringify(x));
