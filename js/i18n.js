// One locale object per language code; add a language = add a key here and an entry in LANGS.
const wd=(s,l)=>Object.fromEntries([...s.map((x,i)=>['wds'+i,x]),...l.map((x,i)=>['wdl'+i,x])]);
const LOCALES={
en:{
appTitle:'Ramadan 1448','nav.today':'Today','nav.meals':'Meals','nav.activities':'Activities','nav.preplan':'Preplan','nav.notes':'Notes','nav.settings':'Settings',
day:'Day {n}',eid:'Eid',firstFast:'first fast',dtr:'{n} days to Ramadan',dtr1:'1 day to Ramadan',
toPre:'Switch to pre-Ramadan',toRamadan:'Switch to Ramadan',soon:'Arrives in phase {p}',close:'Close',ok:'OK',install:'Install',
theme:'Theme','theme.sage':'Serene sage',language:'Language',modules:'Modules',modulesHint:'At least one module stays visible.',
startWeekday:'Weekday of Day 1 (first fast)',activeVersion:'Active version',versions:'Versions',
copy12:'Copy v1 → v2',copy21:'Copy v2 → v1',clearVersion:'Clear this version',
handdrawn:'Handdrawn font','hd.meals':'Meals text','hd.activities':'Activity names, descriptions, supplies','hd.preplan':'Preplan tasks','hd.notes':'Notes titles & body',
backup:'Backup',download:'Download JSON',upload:'Upload JSON',cloud:'Cloud sync',binId:'Bin ID',masterKey:'X-Master-Key',setup:'Setup help',
step1:'Create a free account at JSONBin.io.',step2:'Create a new bin with any initial JSON, for example {"start": true}.',step3:'Copy the Bin ID into the field above. Your Master Key is not on the bin page: open the JSONBin menu, go to API Keys, copy the X-Master-Key and paste it above.',
push:'Push',pull:'Pull',stub:'Not available yet',stubBody:'This feature arrives in phase {p}.',
...wd(['Sun','Mon','Tue','Wed','Thu','Fri','Sat'],['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'])},
cz:{
appTitle:'Ramadán 1448','nav.today':'Dnes','nav.meals':'Jídelníček','nav.activities':'Aktivity','nav.preplan':'Příprava','nav.notes':'Zápisník','nav.settings':'Nastavení',
day:'Den {n}',eid:'Íd',firstFast:'první půst',dtr:'{n} dní do Ramadánu',dtr1:'1 den do Ramadánu',dtr2:'{n} dny do Ramadánu',
toPre:'Přepnout na dobu před Ramadánem',toRamadan:'Přepnout na Ramadán',soon:'Přijde ve fázi {p}',close:'Zavřít',ok:'OK',install:'Instalovat',
theme:'Motiv','theme.sage':'Klidná šalvěj',language:'Jazyk',modules:'Moduly',modulesHint:'Alespoň jeden modul zůstane viditelný.',
startWeekday:'Den v týdnu 1. dne (první půst)',activeVersion:'Aktivní verze',versions:'Verze',
copy12:'Kopírovat v1 → v2',copy21:'Kopírovat v2 → v1',clearVersion:'Vymazat tuto verzi',
handdrawn:'Rukopisné písmo','hd.meals':'Text jídel','hd.activities':'Názvy, popisy a potřeby aktivit','hd.preplan':'Úkoly přípravy','hd.notes':'Názvy a text poznámek',
backup:'Záloha',download:'Stáhnout JSON',upload:'Nahrát JSON',cloud:'Cloudová synchronizace',binId:'ID binu',masterKey:'X-Master-Key',setup:'Nápověda k nastavení',
step1:'Vytvořte si bezplatný účet na JSONBin.io.',step2:'Vytvořte nový bin s libovolným JSON, například {"start": true}.',step3:'Zkopírujte ID binu do pole výše. Hlavní klíč na stránce binu není: v nabídce JSONBin otevřete API Keys, zkopírujte X-Master-Key a vložte ho výše.',
push:'Odeslat',pull:'Stáhnout',stub:'Zatím nedostupné',stubBody:'Tato funkce přijde ve fázi {p}.',
...wd(['Ne','Po','Út','St','Čt','Pá','So'],['Neděle','Pondělí','Úterý','Středa','Čtvrtek','Pátek','Sobota'])}
};
const LANGS=[{id:'en',label:'EN'},{id:'cz',label:'CZ'}];
const makeT=lang=>(k,v)=>{const s=(LOCALES[lang]&&LOCALES[lang][k])??LOCALES.en[k]??k;return v?s.replace(/\{(\w+)\}/g,(_,n)=>v[n]??''):s};
const pk=(lang,n,b)=>b+(n===1?'1':(lang==='cz'&&n>1&&n<5)?'2':''); // plural key: base, base1, base2 (Czech 2-4)
Object.assign(LOCALES.en,{dayWord:'Day',confirm:'Confirm?',adults:'Adults',kids:'Kids',suhoor:'Suhoor',iftar:'Iftar',breakfast:'Breakfast',lunch:'Lunch',dinner:'Dinner',startDay:'Start day',library:'Library',libAdd:'Add to library…',shopping:'Shopping list',
quote:'So eat from the lawful and good things Allah provided for you, and be thankful for Allah’s favor - if it is Him that you worship.',quoteRef:'Quran 16:114',
newAct:'New activity…',topic:'Topic',description:'Description',supplies:'Supplies',addSupply:'Add a supply…',noAct:'No activity this day',editAct:'Edit activity',toLibrary:'Move to library',remove:'Remove',
'st.ready':'Ready','st.buy':'Buy','st.find':'Find','st.prepare':'Prepare','st.print':'Print',addGroup:'Add group…',task:'Task…',noGroup:'No group',lock:'Lock order',unlock:'Unlock order',
newNote:'New note',untitled:'Untitled',noteTitle:'Title',noteBody:'Write here…',delete:'Delete',links:'Links'});
Object.assign(LOCALES.cz,{dayWord:'Den',confirm:'Potvrdit?',adults:'Dospělí',kids:'Děti',suhoor:'Suhúr',iftar:'Iftár',breakfast:'Snídaně',lunch:'Oběd',dinner:'Večeře',startDay:'Od dne',library:'Knihovna',libAdd:'Přidat do knihovny…',shopping:'Nákupní seznam',
quote:'Pojídejte ze všeho, co Alláh vám uštědřil jako dovolené a výtečné, a buďte vděční za dobrodiní Alláhovo, jestliže je to vskutku On, jehož uctíváte.',quoteRef:'Korán 16:114',
newAct:'Nová aktivita…',topic:'Téma',description:'Popis',supplies:'Potřeby',addSupply:'Přidat potřebu…',noAct:'V tento den není aktivita',editAct:'Upravit aktivitu',toLibrary:'Vrátit do knihovny',remove:'Smazat',
'st.ready':'Hotovo','st.buy':'Koupit','st.find':'Najít','st.prepare':'Připravit','st.print':'Vytisknout',addGroup:'Přidat skupinu…',task:'Úkol…',noGroup:'Bez skupiny',lock:'Zamknout pořadí',unlock:'Odemknout pořadí',
newNote:'Nová poznámka',untitled:'Bez názvu',noteTitle:'Název',noteBody:'Začněte psát…',delete:'Smazat',links:'Odkazy'});
Object.assign(LOCALES.en,{copy:'Copy',cancel:'Cancel',tapCell:'Tap a cell to paste',tapDay:'Tap a day to paste',nSel:'{n} selected'});
Object.assign(LOCALES.cz,{copy:'Kopírovat',cancel:'Zrušit',tapCell:'Klepněte na buňku pro vložení',tapDay:'Klepněte na den pro vložení',nSel:'Vybráno: {n}'});
Object.assign(LOCALES.en,{link:'Link',delink:'Delink',saveGroup:'Save group',trayN:'{n} in group',moveBlocked:'This move would push a linked item out of range, or into a slot it doesn’t have. Nothing was moved.',
clearBody:'This deletes all data in {v}. Settings stay.',restore:'Restore backup',restoreBody:'This replaces all data in v1 and v2 and your settings (cloud keys stay as they are).',badFile:'This isn’t a valid Ramadan 1448 backup.',
cloudMissing:'Enter a Bin ID and Master Key first.',pushed:'Pushed to JSONBin.',cloudFail:'Cloud request failed. Check the Bin ID, Master Key and connection.',linkWarn:'These links would be broken:',copyAnyway:'Copy anyway',
'c.mealLib':'Meals library','c.cal':'Meals calendar','c.actCal':'Activity calendar (scheduled)','c.actLib':'Activity library (unscheduled)','c.actFull':'Full activity library (all unscheduled)','c.notes':'Notes','c.preplan':'Preplan','c.shop':'Shopping list','c.links':'Link groups'});
Object.assign(LOCALES.cz,{link:'Propojit',delink:'Odpojit',saveGroup:'Uložit skupinu',trayN:'{n} ve skupině',moveBlocked:'Tento přesun by posunul propojenou položku mimo rozsah nebo do neexistujícího slotu. Nic se nepřesunulo.',
clearBody:'Smaže všechna data ve verzi {v}. Nastavení zůstane.',restore:'Obnovit zálohu',restoreBody:'Nahradí všechna data ve v1 a v2 i nastavení (cloudové klíče zůstanou).',badFile:'Toto není platná záloha Ramadánu 1448.',
cloudMissing:'Nejdřív zadejte ID binu a Master Key.',pushed:'Odesláno do JSONBin.',cloudFail:'Požadavek na cloud selhal. Zkontrolujte ID binu, Master Key a připojení.',linkWarn:'Tyto vazby by se přerušily:',copyAnyway:'Přesto kopírovat',
'c.mealLib':'Knihovna jídel','c.cal':'Kalendář jídel','c.actCal':'Kalendář aktivit (naplánované)','c.actLib':'Knihovna aktivit (nenaplánované)','c.actFull':'Celá knihovna aktivit (vše nenaplánované)','c.notes':'Poznámky','c.preplan':'Příprava','c.shop':'Nákupní seznam','c.links':'Skupiny propojení'});
Object.assign(LOCALES.en,{'theme.midnight':'Midnight blue','theme.mystic':'Mystic night','theme.emerald':'Emerald','theme.desert':'Desert sands','theme.fajr':'Fajr twilight','theme.sunset':'Sunset iftar',emptyLib:'Nothing here yet. Add one above.',emptyNotes:'No notes yet. Tap New note to start.',noTask:'No task for this day.'});
Object.assign(LOCALES.cz,{'theme.midnight':'Půlnoční modř','theme.mystic':'Mystická noc','theme.emerald':'Smaragd','theme.desert':'Pouštní písky','theme.fajr':'Svítání (fajr)','theme.sunset':'Západ slunce (iftár)',emptyLib:'Zatím nic. Přidejte položku výše.',emptyNotes:'Zatím žádné poznámky. Klepněte na Nová poznámka.',noTask:'Na tento den není úkol.'});
Object.assign(LOCALES.en,{'theme.emerald':'Woodland mist',activityLabel:'Activity',noActToday:'No activity scheduled for today'});
Object.assign(LOCALES.cz,{'theme.emerald':'Lesní mlha',activityLabel:'Aktivita',noActToday:'Na dnešek není naplánována žádná aktivita'});
Object.assign(LOCALES.en,{everyone:'Everyone',paste:'Paste',pasteDay:'Paste day',copyDay:'Copy day',addMeal:'Add meal',copiedHint:'Copied {x} · tap Paste where you want it',searchMeal:'Search or type a new meal…',addAsNew:'Add “{q}” as new',done:'Done',editMeal:'Edit meal',libMeal:'Library meal',
weeksToGo:'{n} weeks to go',finalWeek:'Final week',allDays:'All days',withTasks:'With tasks',noTasksYet:'No tasks yet',dragHint:'Hold ⠿ and drag. Moving a task shifts the days after it.',viewPills:'Pills',viewCards:'Cards'});
Object.assign(LOCALES.cz,{everyone:'Všichni',paste:'Vložit',pasteDay:'Vložit den',copyDay:'Kopírovat den',addMeal:'Přidat jídlo',copiedHint:'Zkopírováno: {x} · klepněte na Vložit, kam chcete',searchMeal:'Hledat nebo napsat nové jídlo…',addAsNew:'Přidat „{q}“ jako nové',done:'Hotovo',editMeal:'Upravit jídlo',libMeal:'Jídlo z knihovny',
weeksToGo:'{n} týdnů do Ramadánu',finalWeek:'Poslední týden',allDays:'Všechny dny',withTasks:'S úkoly',noTasksYet:'Zatím žádné úkoly',dragHint:'Podržte ⠿ a táhněte. Přesun úkolu posune dny za ním.',viewPills:'Pilulky',viewCards:'Karty'});
Object.assign(LOCALES.en,{moreN:'+{n} more',viewCal:'Calendar',viewList:'List'});
Object.assign(LOCALES.cz,{moreN:'+{n} dalších',viewCal:'Kalendář',viewList:'Seznam'});
Object.assign(LOCALES.en,{appearance:'Appearance',startOfRamadan:'Start of Ramadan',planN:'Plan {n}',planInUse:'Plan in use',firstFallsOn:'First fast falls on',plansLabel:'Plans',backupFile:'Backup file',saveDevice:'Save to device',restoreFile:'Restore from file',onlineBackup:'Online backup (JSONBin)',saveCloud:'Save to cloud',loadCloud:'Load from cloud',howSetup:'How to set this up',handwritingFor:'Use a handwriting font for',
introModules:'Choose which modules appear in the bottom bar. Hidden modules keep their data.',introStart:'The start depends on moon sighting, and this could affect your plans as the weekdays shift, so there are two plans. Each plan keeps its own meals, activities, notes and preplan.',introBackup:'Keep a copy of everything, or move your plans to another device.',cloudHint:'Saving replaces the online copy. Loading replaces what is on this device.',nShown:'{n} of 5 shown',firstFastOn:'first fast on {d}',cloudSet:'Online backup set up',cloudNotSet:'Online backup not set up',
copy12:'Copy Plan 1 → Plan 2',copy21:'Copy Plan 2 → Plan 1',clearVersion:'Erase this plan’s data',clearBody:'This deletes every meal, activity, note and preplan task in {v}. Your settings stay.','hd.meals':'Meal names','hd.activities':'Activity names, descriptions and supplies','hd.preplan':'Preplan tasks','hd.notes':'Notes titles and text',binId:'Bin ID (from JSONBin)',masterKey:'Master key (from JSONBin)',step2:'Create a new bin with any starting content, for example {"start": true}.'});
Object.assign(LOCALES.cz,{appearance:'Vzhled',startOfRamadan:'Začátek Ramadánu',planN:'Plán {n}',planInUse:'Používaný plán',firstFallsOn:'První půst připadá na',plansLabel:'Plány',backupFile:'Záložní soubor',saveDevice:'Uložit do zařízení',restoreFile:'Obnovit ze souboru',onlineBackup:'Online záloha (JSONBin)',saveCloud:'Uložit do cloudu',loadCloud:'Načíst z cloudu',howSetup:'Jak to nastavit',handwritingFor:'Použít rukopisné písmo pro',
introModules:'Vyberte, které moduly se zobrazí ve spodní liště. Skryté moduly si zachovají data.',introStart:'Začátek závisí na pozorování měsíce a posun dnů v týdnu může ovlivnit vaše plány, proto jsou dva plány. Každý plán má vlastní jídla, aktivity, poznámky a přípravu.',introBackup:'Uchovejte kopii všeho nebo přeneste své plány do jiného zařízení.',cloudHint:'Uložení nahradí online kopii. Načtení nahradí data v tomto zařízení.',nShown:'Zobrazeno {n} z 5',firstFastOn:'první půst v den: {d}',cloudSet:'Online záloha nastavena',cloudNotSet:'Online záloha nenastavena',
copy12:'Kopírovat Plán 1 → Plán 2',copy21:'Kopírovat Plán 2 → Plán 1',clearVersion:'Smazat data tohoto plánu',clearBody:'Smaže všechna jídla, aktivity, poznámky a úkoly přípravy v plánu {v}. Nastavení zůstane.','hd.meals':'Názvy jídel','hd.activities':'Názvy, popisy a potřeby aktivit','hd.preplan':'Úkoly přípravy','hd.notes':'Názvy a text poznámek',binId:'ID binu (z JSONBin)',masterKey:'Hlavní klíč (z JSONBin)',step2:'Vytvořte nový bin s libovolným počátečním obsahem, například {"start": true}.'});

Object.assign(LOCALES.en,{'theme.promuslimky':'ProMuslimky',themeCode:'Theme code',unlock:'Unlock',badCode:'That code didn’t work. Check the spelling and try again.'});
Object.assign(LOCALES.cz,{'theme.promuslimky':'ProMuslimky',themeCode:'Kód motivu',unlock:'Odemknout',badCode:'Tento kód nefunguje. Zkontrolujte pravopis a zkuste to znovu.'});

Object.assign(LOCALES.en,{orientation:'Orientation','or.system':'System','or.portrait':'Portrait','or.landscape':'Landscape',orFail:'This device or browser doesn’t let the app lock rotation, so it follows the system.'});
Object.assign(LOCALES.cz,{orientation:'Orientace','or.system':'Systém','or.portrait':'Na výšku','or.landscape':'Na šířku',orFail:'Toto zařízení nebo prohlížeč nedovolí aplikaci zamknout otáčení, takže se řídí systémem.'});
Object.assign(LOCALES.en,{'pr.title':'Print','pr.bw':'Black & white','pr.theme':'Theme colors','pr.act':'Activities','pr.meal':'Meal planner','pr.day':'Day','pr.name':'Activity','pr.supplies':'Supplies'});
Object.assign(LOCALES.cz,{'pr.title':'Tisk','pr.bw':'Černobíle','pr.theme':'Barvy motivu','pr.act':'Aktivity','pr.meal':'Jídelníček','pr.day':'Den','pr.name':'Aktivita','pr.supplies':'Potřeby'});
Object.assign(LOCALES.en,{'pr.cal':'Calendar','pr.table':'Table'});
Object.assign(LOCALES.cz,{'pr.cal':'Kalendář','pr.table':'Tabulka'});
Object.assign(LOCALES.en,{viewSup:'Supplies',noStatus:'No status',undo:'Undo',noSup:'No supplies yet. Add them inside an activity.'});
Object.assign(LOCALES.cz,{viewSup:'Potřeby',noStatus:'Bez stavu',undo:'Zpět',noSup:'Zatím žádné potřeby. Přidejte je v aktivitě.'});
Object.assign(LOCALES.en,{shiftUp:'Move all tasks up one day',shiftDown:'Move all tasks down one day'});
Object.assign(LOCALES.cz,{shiftUp:'Posunout všechny úkoly o den nahoru',shiftDown:'Posunout všechny úkoly o den dolů'});
Object.assign(LOCALES.en,{movedUp:'↑ Tasks moved up one day',movedDown:'↓ Tasks moved down one day'});
Object.assign(LOCALES.cz,{movedUp:'↑ Úkoly posunuty o den nahoru',movedDown:'↓ Úkoly posunuty o den dolů'});
