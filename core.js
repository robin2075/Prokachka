/* Данные, расчёты и анализ. Без экрана: всё, что можно проверить отдельно. */
const pad=n=>String(n).padStart(2,'0'),ymd=(d=new Date)=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());
const pd=s=>{const[a,b,c]=String(s).split('-').map(Number);return new Date(a,b-1,c)},addD=(s,n)=>{const d=pd(s);d.setDate(d.getDate()+n);return ymd(d)},diff=(a,b)=>Math.round((pd(b)-pd(a))/864e5);
const MON='января февраля марта апреля мая июня июля августа сентября октября ноября декабря'.split(' '),MONN='Январь Февраль Март Апрель Май Июнь Июль Август Сентябрь Октябрь Ноябрь Декабрь'.split(' '),WD=['пн','вт','ср','чт','пт','сб','вс'],WDF=['понедельник','вторник','среда','четверг','пятница','суббота','воскресенье'],WDA=['понедельник','вторник','среду','четверг','пятницу','субботу','воскресенье'];
const wd=s=>(pd(s).getDay()+6)%7,ru=s=>{const d=pd(s);return d.getDate()+' '+MON[d.getMonth()]};
const num=v=>{const n=parseFloat(String(v??'').replace(',','.'));return isFinite(n)&&n>0?n:0},fmt=(n,k=1)=>String(Math.round(n*10**k)/10**k).replace('.',','),pl=(n,a,b,c)=>{n=Math.abs(Math.round(n));const x=n%100,y=n%10;return x>10&&x<20?c:y==1?a:y>1&&y<5?b:c};
const avg=a=>a.length?a.reduce((x,y)=>x+y,0)/a.length:0,cl=(x,a,b)=>Math.max(a,Math.min(b,x)),esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const SET0={days:[0,1,3,4],kcal:3000,prot:120,water:2500,sleep:8,glass:250,wb:[100,250,500],fab:1,fat:0,carb:0,auto:1,sound:1,vib:1,wake:1,light:1,gym:['bb','db','mach','cable','smith','body'],skin:'#c98f6b',hair:'#15110f',cut:'short',body:'anat',head:'man',soft:0,shorts:'#20262e',trim:'#d9472b',speed:1,q:2,theme:'auto',big:0,accent:'#d93a1c'};
const mkPlan=()=>{const o={};for(const d in PLAN0)o[d]={n:PLAN0[d].n,ex:PLAN0[d].ex.map(slot)};return o};
function slot(id){const e=EX(id);return{id,s:e.s,lo:e.lo,hi:e.hi,rest:e.rest,inc:e.inc}}
const EX=id=>BY[id]||(DBS.main?.custom||[]).map(c=>({...BY[c.base],...c,cust:1})).find(c=>c.id===id)||{...BY.bench,id,n:'Упражнение удалено',gone:1};
const DBS={}; // документы: main и m_ГГГГ-ММ
const mk=d=>'m_'+d.slice(0,7),mdoc=d=>DBS[mk(d)]??={days:{},ws:[]};
const day=d=>DBS[mk(d)]?.days[d]||{},setDay=(d,o)=>{const m=mdoc(d);m.days[d]={...m.days[d],...o}};
const allWs=()=>Object.keys(DBS).filter(k=>k[0]=='m'&&k[1]=='_').sort().flatMap(k=>DBS[k].ws||[]).sort((a,b)=>a.ts-b.ts);
const e1=(e,w,r)=>!r?0:e.sec?r+num(w)*2:e.bw?r+num(w)/2.5:w?w*(1+r/30):0;
const lab=(e,w,r)=>e.sec?`${w?fmt(w)+' кг, ':''}${r} с`:e.bw?(w?`+${fmt(w)} кг × ${r}`:`${r} ${pl(r,'раз','раза','раз')}`):`${fmt(w)} кг × ${r}`;
const best=(e,x)=>{let b=null;for(const s of x.sets){if(!s.ok)continue;const v=e1(e,s.w,s.r);if(v&&(!b||v>b.v))b={v,w:s.w,r:s.r}}return b};
const PH=w=>w==1?['Вход',3,'на подход меньше, находишь рабочие веса']:w<6?['Накопление',2,'каждую неделю +1 повтор или +вес']:w==6||w==12?['Лёгкая неделя',4,'половина подходов, веса те же']:w<11?['Интенсив',1,'тяжело, но с чистой техникой']:['Пик','0–1','бьёшь рекорды'];
const lv=x=>Math.floor(Math.sqrt(x/18)),lvp=x=>{const l=lv(x);return(x-18*l*l)/(18*(2*l+1))};
let S={};
const isLight=w=>w==6||w==12,setsOf=(s,w)=>!DBS.main?.set.light?s.s:w==1?Math.max(1,s.s-1):isLight(w)?Math.ceil(s.s/2):s.s;
function calc(){
  const M=DBS.main,today=ymd(),P=M?.p,set={...SET0,...M?.set},ws=allWs();S={P,set,today,ws,plan:M?.plan||mkPlan()};
  S.wk=P?Math.floor(diff(P.start,today)/7)+1:0;S.w=cl(S.wk||1,1,12);
  const xp={},hist={},lastD={};for(const m in MU)xp[m]=0;let tot=0;
  for(const w of ws){let done=0,plan=0,pr=[];w.rec=[];w.up=[];w.dn=[];const wk=P?Math.floor(diff(P.start,w.d)/7)+1:1,lt=isLight(wk)&&set.light;
    for(const x of w.ex){const e=EX(x.id),ok=x.sets.filter(s=>s.ok).length;done+=ok;plan+=x.s||x.sets.length;if(!ok){pr.push(.1);continue}
      e.main.forEach(m=>{xp[m]+=ok*10;lastD[m]=w.ts});e.sub.forEach(m=>xp[m]+=ok*5);
      const b=best(e,x),h=hist[x.id]??=[];if(b){const L=h[h.length-1],mx=Math.max(0,...h.map(q=>q.v));if(!L)pr.push(.7);else{const g=b.v/L.v-1;pr.push(g>.004?1:g>-.004?.45:.12);if(g>.004)w.up.push(x.id);if(g<-.03)w.dn.push(x.id)}if(mx&&b.v>mx*1.004){w.rec.push(x.id);e.main.forEach(m=>xp[m]+=30);tot+=30}h.push({...b,d:w.d,ts:w.ts})}else pr.push(.45)}
    w.done=done;w.plan=plan;let p=avg(pr);if(lt)p=Math.max(p,.72);w.score=Math.round(100*(.45*Math.min(1,plan?done/plan:0)+.55*p));w.g=w.score>=76?'good':w.score>=55?'ok':'weak';w.xp=done*10+w.rec.length*30;tot+=done*10}
  S.xp=xp;S.hist=hist;S.lastD=lastD;S.tot=tot;S.hl=Math.floor(Math.sqrt(tot/70));S.hp=(tot-70*S.hl**2)/(70*(2*S.hl+1));S.rank=S.hl<3?'Новичок':S.hl<6?'Боец':S.hl<9?'Атлет':S.hl<13?'Зверь':'Легенда';
  S.byD={};for(const w of ws)(S.byD[w.d]??=[]).push(w);S.wdts=Object.keys(S.byD).sort();
  const L=Object.keys(S.plan),lw=ws[ws.length-1];S.next=lw&&L.includes(lw.day)?L[(L.indexOf(lw.day)+1)%L.length]:L[0];
  S.wt=[];for(const k in DBS)if(k[1]=='_')for(const d in DBS[k].days){const v=num(DBS[k].days[d].w);if(v)S.wt.push([d,v])}S.wt.sort((a,b)=>a[0]<b[0]?-1:1);S.kg=S.wt.length?S.wt[S.wt.length-1][1]:P?.w0||53;
  S.cps=(M?.cps||[]).filter(c=>c.cycle==(P?.cycle||1));
  /* телосложение персонажа по твоему росту и весу (ИМТ): 18,8 — худощавый, 25 — плотный и мускулистый */
  S.bmi=P?S.kg/((P.h||168)/100)**2:0;S.mus=P?cl(bmiT(S.kg,P.h)*.85+.15*Math.min(1,S.hl/15),-.35,1):0;S.musG=P?cl(bmiT(P.goal,P.h)*.85+.15,-.35,1):1;return S}
const bmiT=(kg,h)=>cl((kg/((h||168)/100)**2-20.5)/5,-.35,1);
const sleepH=o=>{if(!o.bed||!o.wake)return 0;const t=s=>{const[a,b]=s.split(':').map(Number);return a*60+b};let m=t(o.wake)-t(o.bed);if(m<=0)m+=1440;return m/60};
const eat=o=>{let k=num(o.kc),p=num(o.pr),f=num(o.ft),c=num(o.cb),n=0;for(const m of MEALS)if(o.meals?.[m[0]]){k+=m[3];p+=m[4];f+=(MF[m[0]]||[0,0])[0];c+=(MF[m[0]]||[0,0])[1];n++}return{k,p,f:Math.round(f),c:Math.round(c),n}};
/* цели БЖУ: белок из настроек, жиры 0,9 г на кг (не меньше 50 г), углеводы добирают калории */
const MAC=()=>{const P=S.set.prot,F=S.set.fat||Math.max(50,Math.round((S.kg||60)*.9)),C=S.set.carb||Math.max(0,Math.round((S.set.kcal-4*P-9*F)/4));return{P,F,C}};
const WB=()=>{const w=(S.set.wb||[]).map(Number).filter(x=>x>0&&x<=3000);return w.length==3?w:[100,250,500]};
const logged=o=>!!(o.meals&&Object.values(o.meals).some(Boolean)||num(o.kc));
/* план тренировок: по дням недели или «через день» (считаем от последней тренировки) */
function lastWk(d,eq){const T=S.wdts||[];let r=null;for(const t of T){if(eq?t<=d:t<d)r=t;else break}return r}
function altNext(){const lw=lastWk(S.today,1),a=S.set.altD;let n=a&&(!lw||a>lw)?a:lw?addD(lw,2):S.today;if(n<S.today)n=S.today;return n}
function isPlan(d){if(!S.set.alt)return S.set.days.includes(wd(d));
  if(d>=S.today){const n=altNext(),k=diff(n,d);return k>=0&&k%2==0}
  const lp=lastWk(d),a=S.set.altD;if(a&&a<=d&&(!lp||a>lp)){return diff(a,d)%2==0}if(lp){const k=diff(lp,d);return k>=2&&k%2==0}return diff(S.P?.start||d,d)%2==0}
const perWk=()=>S.set.alt?3.5:S.set.days.length;
function dstat(d){const o=day(d),w=S.byD[d];if(w)return w.reduce((a,b)=>a.score>b.score?a:b).g;if(!S.P||d<S.P.start)return'';if(o.mark)return o.mark;const pln=isPlan(d);if(d>S.today)return pln?'plan':'';if(d==S.today)return pln?'today':'rest';return pln?'miss':'rest'}
const ST={good:['Хороший прогресс','#7c6cff'],ok:['Обычная тренировка','#5b8def'],weak:['Слабая тренировка','#e0a21b'],miss:['Пропуск','#d93a1c'],rest:['Отдых','#8fa8aa'],sick:['Болел','#8a63c4'],plan:['Запланировано',''],today:['Сегодня тренировка','']};
/* примерный стартовый вес: доля от максимума в жиме (b) или приседе (q), с запасом */
const EST={incline:['b',.25],inclinebb:['b',.72],dbbench:['b',.3],neubench:['b',.28],decline:['b',.85],smithinc:['b',.6],machpress:['b',.65],fly:['b',.45],dbfly:['b',.13],incfly:['b',.12],xover:['b',.2],arnold:['b',.15],ohpdb:['b',.19],ohpneu:['b',.19],ohpbb:['b',.5],ohpstand:['b',.45],ohpmach:['b',.45],ohpsm:['b',.45],lateral:['b',.08],latmach:['b',.25],frontdb:['b',.09],revfly:['b',.28],reardb:['b',.08],facepull:['b',.3],ohext:['b',.12],ohext2:['b',.25],ohrope:['b',.3],pushrope:['b',.35],pushbar:['b',.42],skull:['b',.38],closebench:['b',.7],row:['b',.65],rowwide:['b',.6],mrow:['b',.6],chestrow:['b',.22],onerow:['b',.32],bbrow:['b',.65],dbrow2:['b',.24],tbar:['b',.5],pulldown:['b',.68],pdwide:['b',.65],pdsup:['b',.68],pullover:['b',.35],curl:['b',.13],curldb:['b',.16],curlez:['b',.38],preacher:['b',.33],hammer:['b',.17],curlcable:['b',.35],conc:['b',.14],front:['q',.65],goblet:['q',.25],smithsq:['q',.7],hack:['q',.7],press:['q',1.1],bulg:['q',.12],splitsq:['q',.13],lunge:['q',.12],stepup:['q',.11],legext:['q',.4],legcurl:['q',.36],lyingcurl:['q',.33],rdl:['q',.6],rdldb:['q',.22],thrust:['q',.8],calf:['q',.6],calfdb:['q',.2],calfsit:['q',.35],shrugdb:['b',.35],dead:['q',.9]};
const guess=s=>{const R=S.P?.ref||{},x=EST[s.id],r=x&&(x[0]=='b'?R.bench:R.squat);if(!r?.w)return 0;const st=EX(s.id).eq=='db'?1:2.5;return Math.max(st,Math.floor(r.w*(1+r.r/30)*x[1]/st)*st)};
/* подсказка веса на сегодня */
function goalFor(s){const e=EX(s.id),h=S.hist[s.id],L=h?.[h.length-1]||(num(S.P?.ref?.[s.id]?.r)?S.P.ref[s.id]:null);if(!L)return{w:e.bw?0:guess(s),r:s.lo,first:1};if(isLight(S.w)&&S.set.light)return{w:L.w,r:L.r,light:1,L};return L.r>=s.hi?{w:e.sec?L.w:L.w+s.inc,r:e.sec?L.r+5:s.lo,L,up:1}:{w:L.w,r:L.r+(e.sec?5:1),L}}
/* наклон прямой: кг в неделю */
function slope(p){if(p.length<2)return null;const x=p.map(q=>diff(p[0][0],q[0])/7),y=p.map(q=>q[1]),mx=avg(x),my=avg(y),a=x.reduce((s,v,i)=>s+(v-mx)*(y[i]-my),0),b=x.reduce((s,v)=>s+(v-mx)**2,0);return x[x.length-1]<.7||!b?null:a/b}
function autoKcal(){const P=S.P||{h:168,age:22};const b=10*S.kg+6.25*P.h-5*P.age+5;return Math.round((b*1.55+550)/50)*50}
function range(n){const a=[],from=S.P&&addD(S.today,-n+1)<S.P.start?S.P.start:addD(S.today,-n+1);for(let d=from;d<=S.today;d=addD(d,1))a.push(d);return a}
/* ---- разбор ошибок ---- */
function analyse(n=14){
  const R=[],A=(k,w,t,x,fix,act)=>R.push({k,w,t,x,fix,act}),ds=range(n),O=ds.map(day),past=ds.filter(d=>d<S.today||S.byD[d]);if(!S.P)return{R,m:{}};
  const ws=S.ws.filter(w=>w.d>=ds[0]),plan=ds.filter(d=>isPlan(d)&&(d<S.today||S.byD[d])&&!['sick','rest'].includes(day(d).mark)).length,done=ws.length,m={ds,plan,done};
  // посещаемость
  if(plan>=2){const q=done/plan,mi=ds.filter(d=>dstat(d)=='miss');if(q<.7)A('bad',95,`Пропуски: ${done} из ${plan} тренировок`,'Это главная причина, почему масса не растёт: мышцы не получают нагрузку вовремя.','Не хочется идти — сделай только 2 первых упражнения, это 25 минут.');else if(q<.95)A('warn',60,`${done} из ${plan} тренировок`,'Почти по плану, но один пропуск уже сдвигает всю неделю.','Пропустил день — сделай ту же тренировку завтра, не жди понедельника.');else A('good',40,`Все тренировки на месте: ${done} из ${plan}`,'Регулярность даёт больше, чем любая программа.','');
    const c={};range(56).filter(d=>dstat(d)=='miss').forEach(d=>c[wd(d)]=(c[wd(d)]||0)+1);const top=Object.entries(c).sort((a,b)=>b[1]-a[1])[0];if(top&&top[1]>=2)A('warn',50,`Чаще всего ты пропускаешь ${WDA[top[0]]}`,`За последние недели — ${top[1]} ${pl(top[1],'раз','раза','раз')}.`,'Перенеси этот день в расписании на удобный.',['Открыть расписание','settings'])}
  // вес
  const W=S.wt.filter(q=>q[0]>=addD(S.today,-28)),sl=slope(W);m.sl=sl;m.W=W;
  if(sl!==null){if(sl<.1)A('bad',92,sl<-.1?`Вес падает: ${fmt(sl,2)} кг в неделю`:'Вес тела стоит','Без лишних калорий мышцам не из чего расти, даже если тренировки идеальные.',`Подними цель с ${S.set.kcal} до ${S.set.kcal+300} ккал: ещё полшейка, банан и ложка масла.`,['Поднять цель на 300 ккал','kcal',300]);else if(sl<.25)A('warn',66,`Вес растёт медленно: +${fmt(sl,2)} кг в неделю`,'Для тебя хороший темп 0,3–0,5 кг в неделю.','Добавь 150 ккал в день.',['Поднять цель на 150 ккал','kcal',150]);else if(sl<=.65)A('good',55,`Вес растёт правильно: +${fmt(sl,2)} кг в неделю`,'В таком темпе прибавляется в основном мышца.','Ничего не меняй.');else A('warn',58,`Вес растёт слишком быстро: +${fmt(sl,2)} кг в неделю`,'Лишнее уходит в жир.','Убери 200 ккал в день.',['Снизить цель на 200 ккал','kcal',-200])}
  else if(diff(S.P.start,S.today)>=7&&(!S.wt.length||diff(S.wt[S.wt.length-1][0],S.today)>7))A('info',45,'Ты больше недели не взвешивался','Без веса не видно, хватает ли еды.','Взвесься утром, натощак.');
  // сон
  const sl_=O.map(sleepH).filter(Boolean);m.sleep=avg(sl_);m.sleepN=sl_.length;
  if(sl_.length>=3){if(m.sleep<6.5)A('bad',85,`Мало сна: ${fmt(m.sleep)} ч в среднем`,'Мышцы восстанавливаются во сне. При таком сне сила растёт хуже и хочется пропускать зал.',`Ложись на ${fmt(Math.min(2,S.set.sleep-m.sleep))} ч раньше хотя бы перед тренировками.`);else if(m.sleep<S.set.sleep-.6)A('warn',62,`Сон ${fmt(m.sleep)} ч при цели ${fmt(S.set.sleep)} ч`,'Немного не хватает.','Сдвигай отбой на 15 минут раньше каждые 3 дня.');else A('good',38,`Сон в норме: ${fmt(m.sleep)} ч`,'','');
    const b=O.filter(o=>o.bed).map(o=>{const[a,c]=o.bed.split(':').map(Number);return(a<12?a+24:a)*60+c}),sd=Math.sqrt(avg(b.map(x=>(x-avg(b))**2)));if(b.length>=5&&sd>75)A('warn',44,'Ложишься в разное время',`Разброс отбоя около ${fmt(sd/60)} ч.`,'Выбери одно время и держи его и в выходные.')}
  else A('info',30,'Мало данных о сне','Нужно хотя бы 3 записи за период.','Утром отмечай, когда лёг и когда встал.');
  // еда
  const E=O.filter(logged).map(eat);m.kcal=avg(E.map(e=>e.k));m.prot=avg(E.map(e=>e.p));m.eatN=E.length;
  if(E.length>=3){const q=m.kcal/S.set.kcal,p=m.prot/S.set.prot;if(q<.85)A('bad',88,`Недоедаешь: ${Math.round(m.kcal)} из ${S.set.kcal} ккал`,`Не хватает около ${Math.round((S.set.kcal-m.kcal)/50)*50} ккал в день.`,(()=>{const c=MEALS.map(x=>[x,O.filter(o=>logged(o)&&!o.meals?.[x[0]]).length]).sort((a,b)=>b[1]-a[1])[0];return c[1]?`Чаще всего ты пропускаешь «${c[0][1].toLowerCase()}». Поставь на него будильник.`:'Добавь шейк между едой.'})());else if(q<.95)A('warn',54,`${Math.round(m.kcal)} из ${S.set.kcal} ккал`,'Почти хватает.','Добавь горсть орехов и ложку масла в гарнир.');else A('good',42,`Калорий хватает: ${Math.round(m.kcal)} в день`,'','');
    if(p<.85)A('bad',80,`Мало белка: ${Math.round(m.prot)} из ${S.set.prot} г`,'Белок — материал для мышц.','Добавь порцию протеина без лактозы или 150 г мяса.');else if(p>=.95)A('good',36,`Белок в норме: ${Math.round(m.prot)} г`,'','')}
  else A('info',34,'Мало данных о еде','Отмечай приёмы пищи хотя бы 3 дня.','Это одно касание на экране «Сегодня».');
  // вода
  const V=O.map(o=>num(o.water)).filter(Boolean);m.water=avg(V);if(V.length>=3){if(m.water<S.set.water*.75)A('warn',48,`Мало воды: ${fmt(m.water/1000)} л из ${fmt(S.set.water/1000)}`,'Без воды падает выносливость в подходах, а с креатином её нужно больше.','Стакан сразу после подъёма и бутылка 0,7 л на тренировку.');else if(m.water>=S.set.water*.95)A('good',26,`Вода в норме: ${fmt(m.water/1000)} л`,'','')}
  // упражнения
  const used=new Set(Object.values(S.plan).flatMap(p=>p.ex.map(s=>s.id))),low=m.sleep&&m.sleep<6.8||m.kcal&&m.kcal<S.set.kcal*.88;let st=0;
  for(const id of used){const h=S.hist[id],e=EX(id);if(!h||h.length<3||st>2)continue;const L=h.slice(-3),mx=Math.max(...h.slice(0,-2).map(q=>q.v)),l=h[h.length-1];
    if(l.v<mx*.95&&L[1].v<mx*.98)A('bad',72-st,`${e.n}: сила падает`,`Было ${lab(e,...(b=>[b.w,b.r])(h.reduce((a,b)=>b.v>a.v?b:a)))}, стало ${lab(e,l.w,l.r)}.`,low?'Сначала почини сон и еду, потом добавляй вес.':'Сделай на этой неделе половину подходов, потом вернись к весу.',['Подобрать замену','swap',id]),st++;
    else if(Math.max(L[1].v,L[2].v)<=mx*1.004){A('warn',64-st,`${e.n}: нет роста 3 тренировки`,`Держится на ${lab(e,l.w,l.r)}.`,low?'Скорее всего, не хватает сна или калорий: начни с них.':e.bw||e.sec?'Добавь один повтор хотя бы в одном подходе.':`Сними 10%: возьми ${fmt(Math.round(l.w*.9*2)/2)} кг и набирай повторы заново.`,['Подобрать замену','swap',id]);st++}}
  const upN=ws.reduce((a,w)=>a+w.rec.length,0);if(upN)A('good',52,`${upN} ${pl(upN,'рекорд','рекорда','рекордов')} за период`,(()=>{const c={};ws.forEach(w=>w.rec.forEach(i=>c[i]=(c[i]||0)+1));return'Лучше всего растёт: '+EX(Object.entries(c).sort((a,b)=>b[1]-a[1])[0][0]).n.toLowerCase()+'.'})(),'');
  // недоделанные упражнения
  const sk={};S.ws.slice(-9).forEach(w=>w.ex.forEach(x=>{const q=sk[x.id]??=[0,0];q[0]+=x.sets.filter(s=>s.ok).length;q[1]+=x.s||x.sets.length}));const wst=Object.entries(sk).filter(([,q])=>q[1]>=4&&q[0]/q[1]<.65).sort((a,b)=>a[1][0]/a[1][1]-b[1][0]/b[1][1])[0];if(wst)A('warn',56,`Не доделываешь: ${EX(wst[0]).n.toLowerCase()}`,`Сделано ${wst[1][0]} из ${wst[1][1]} подходов.`,'Поставь его раньше в тренировке или замени на то, что нравится.',['Подобрать замену','swap',wst[0]]);
  // объём по мышцам
  const wks=Math.max(1,ds.length/7),vol={};ws.forEach(w=>w.ex.forEach(x=>{const e=EX(x.id),k=x.sets.filter(s=>s.ok).length;e.main.forEach(q=>vol[q]=(vol[q]||0)+k);e.sub.forEach(q=>vol[q]=(vol[q]||0)+k/2)}));for(const k in vol)vol[k]/=wks;m.vol=vol;m.gv=GR.map(([n,l])=>[n,l.reduce((a,k)=>Math.max(a,vol[k]||0),0)]);
  if(ds.length>=12&&ws.length>=4){const pu=['chest','delt_f','triceps'].reduce((a,k)=>a+(vol[k]||0),0),pb=['lats','midback','biceps'].reduce((a,k)=>a+(vol[k]||0),0);const z=m.gv.filter(q=>q[1]<5&&q[0]!='Пресс').sort((a,b)=>a[1]-b[1])[0];if(z)A('warn',53,`Отстаёт: ${z[0].toLowerCase()}`,`Всего ${fmt(z[1])} ${pl(Math.floor(z[1]),'подход','подхода','подходов')} в неделю, а для роста нужно около 8–14.`,'Не пропускай этот день или добавь одно упражнение на эту группу.',['Открыть план','plan']);else if(pu>pb*1.5)A('warn',47,'Жимов намного больше, чем тяг','Плечи уходят вперёд, осанка портится.','Следующей сделай тренировку спины.')}
  // связь сна и результата
  const g=[[],[]];S.ws.forEach(w=>{const h=sleepH(day(w.d));if(h)g[h<7?0:1].push(w.score)});if(g[0].length>=3&&g[1].length>=3){const a=avg(g[0]),b=avg(g[1]);m.cor=[a,b];if(b-a>=8)A('warn',70,'Плохой сон портит твои тренировки',`После сна меньше 7 ч оценка ${Math.round(a)}, после нормального сна ${Math.round(b)}.`,'В ночь перед тренировкой ложись раньше.')}
  const cr=O.filter(o=>o.sup?.creatine).length;if(ds.length>=7&&O.some(o=>o.sup)&&cr/ds.length<.7)A('info',28,`Креатин: ${cr} из ${ds.length} дней`,'Он работает только при ежедневном приёме.','Пей с завтраком, 5 г.');
  const o={bad:3,warn:2,info:1,good:0};R.sort((a,b)=>(o[b.k]-o[a.k])||b.w-a.w);
  // общая оценка
  const P=[];if(plan)P.push([Math.min(1,done/plan),.34]);if(ws.length)P.push([avg(ws.map(w=>w.score))/100,.22]);if(sl_.length>=3)P.push([cl(m.sleep/S.set.sleep,0,1),.16]);if(E.length>=3)P.push([cl(.6*m.kcal/S.set.kcal+.4*m.prot/S.set.prot,0,1),.20]);if(V.length>=3)P.push([cl(m.water/S.set.water,0,1),.08]);if(sl!==null)P.push([sl<.1?.25:sl<.25?.65:sl<=.65?1:.7,.24]);const sw=P.reduce((a,b)=>a+b[1],0);m.total=sw>=.3?Math.max(5,Math.round(100*P.reduce((a,b)=>a+b[0]*b[1],0)/sw)-4*R.filter(r=>r.k=='bad').length):null;
  return{R,m}}
/* короткий комментарий к одному дню */
function dayNote(d){const o=day(d),w=S.byD[d]?.[0],s=dstat(d),h=sleepH(o),e=eat(o),y=eat(day(addD(d,-1))),out=[];
  if(w){if(w.rec.length)out.push(`Рекорд: ${w.rec.map(i=>EX(i).n.toLowerCase()).slice(0,2).join(', ')}.`);else if(w.up.length)out.push(`Прибавил: ${w.up.map(i=>EX(i).n.toLowerCase()).slice(0,2).join(', ')}.`);
    if(w.done<w.plan*.85)out.push(`Сделал ${w.done} из ${w.plan} подходов.`);if(w.dn.length){out.push(`Просело: ${w.dn.map(i=>EX(i).n.toLowerCase()).slice(0,2).join(', ')}.`);if(h&&h<6.8)out.push(`Причина, скорее всего, сон: ${fmt(h)} ч.`);else if(y.n&&y.k<S.set.kcal*.8)out.push(`Накануне было мало еды: ${y.k} ккал.`)}if(s=='good'&&!out.length)out.push('Сильная тренировка, так держать.');if(s=='ok'&&!out.length)out.push('Всё по плану. В следующий раз добавь один повтор.')}
  else if(s=='miss')out.push(h&&h<6?`Пропуск. Спал всего ${fmt(h)} ч: в такие дни делай короткую версию.`:'Пропуск. Лучше 25 минут, чем ничего.');else if(s=='sick')out.push('Болел: после болезни начни с весов на 10% ниже.');else if(s=='rest')out.push('День отдыха: мышцы растут сейчас.');
  if(s!='plan'&&d<=S.today){if(logged(o)&&d<S.today&&e.k<S.set.kcal*.85)out.push(`Еды мало: ${e.k} из ${S.set.kcal} ккал.`);if(h&&h<6.8&&!out.some(x=>x.includes('сон')||x.includes('Спал')))out.push(`Мало сна: ${fmt(h)} ч.`);if(num(o.water)&&d<S.today&&num(o.water)<S.set.water*.7)out.push(`Воды ${fmt(o.water/1000)} л, это мало.`)}return out.slice(0,4)}
/* ---- босс ---- */
const BOSS=[['Лень',16,'#f0b52e'],['Пропуск',20,'#8a63c4'],['Недоед',24,'#46a35c'],['Плато',28,'#ef7d2b'],['Отмазка',32,'#d8402f'],['Старый я',40,'#dfe5e2']].map((b,i)=>({n:i+1,name:b[0],kg:b[1],c:b[2],hp:50+i*5}));
const SG=[['push','Удар жимами',['chest','chest_up','delt_f'],'bench'],['pull','Удар тягами',['lats','midback'],'pull'],['legs','Удар ногами',['quads','hams','glutes'],'squat']];
function attacks(kg){const lc=S.cps[S.cps.length-1],P=S.P,ts=lc?lc.ts:P.ts,d0=lc?lc.d:P.start,rw=lc?lc.w:P.w0,win=S.ws.filter(w=>w.ts>ts),need=Math.round(2*perWk()),out=[];
  out.push({id:'days',n:'Удар дисциплиной',d:Math.round(25*Math.min(1,win.length/need)),max:25,t:`${win.length} из ${need} тренировок`,tip:'Не пропускай: короткая тренировка тоже считается.'});
  const g=kg?kg-rw:0;out.push({id:'weight',n:'Удар массой',d:!kg?0:g>=1.7?12:g>=.5?20:g>=.2?10:0,max:20,t:kg?`${fmt(rw)} → ${fmt(kg)} кг`:'Впиши сегодняшний вес.',tip:'Добавь 300 ккал в день.'});
  for(const[id,n,ms,b0]of SG){let bst=null;for(const k in S.hist){const e=EX(k);if(!e.main.some(m=>ms.includes(m)))continue;const h=S.hist[k],a=h.filter(q=>q.ts>ts),p=h.filter(q=>q.ts<=ts);if(!a.length)continue;const A=a.reduce((x,y)=>y.v>x.v?y:x);let B=p.length?p.reduce((x,y)=>y.v>x.v?y:x):null;if(!B&&k==b0&&P.ref?.[b0])B={...P.ref[b0],v:e1(e,P.ref[b0].w,P.ref[b0].r)};const r=B&&B.v?A.v/B.v-1:null;if(!bst||(r??-1)>(bst.r??-1))bst={r,e,A,B}}
    const step=bst?.e.bw?.09:.02;out.push({id,n,max:15,d:!bst?0:bst.r===null?8:bst.r>=step?15:bst.r>-.005?8:3,t:!bst?'Пока нет записей.':bst.B?`${bst.e.n}: ${lab(bst.e,bst.B.w,bst.B.r)} → ${lab(bst.e,bst.A.w,bst.A.r)}`:`${bst.e.n}: первый замер, ${lab(bst.e,bst.A.w,bst.A.r)}`,tip:'Добавляй по одному повтору в каждом упражнении.'})}
  const ds=[];for(let d=d0;d<=S.today&&ds.length<40;d=addD(d,1))ds.push(d);const ok=ds.filter(d=>{const o=day(d);return(sleepH(o)>=S.set.sleep-1)+(eat(o).k>=S.set.kcal*.9)+(num(o.water)>=S.set.water*.8)>=2}).length;out.push({id:'life',n:'Удар режимом',d:Math.round(10*Math.min(1,ok/10)),max:10,t:`${ok} ${pl(ok,'день','дня','дней')} из 10 с хорошим сном, едой или водой`,tip:'Отмечай сон, еду и воду каждый день.'});return out}
/* отчёт для разбора с Claude */
function report(){const a=analyse(28),L=[];L.push('Разбери мои тренировки на массу как тренер. Скажи, где я теряю прогресс и что исправить на этой неделе.','',`Рост ${S.P.h} см, вес ${fmt(S.kg)} кг (старт ${fmt(S.P.w0)}, цель ${fmt(S.P.goal)}), возраст ${S.P.age}. Неделя ${S.wk} из 12.`,`Оценка за 28 дней: ${a.m.total??'мало данных'}. Тренировок ${a.m.done} из ${a.m.plan}. Сон ${fmt(a.m.sleep)} ч, еда ${Math.round(a.m.kcal)} ккал, белок ${Math.round(a.m.prot)} г, вода ${fmt(a.m.water/1000)} л.`,'','Упражнения (первый результат → последний):');for(const id in S.hist){const h=S.hist[id],e=EX(id);L.push(`- ${e.n}: ${lab(e,h[0].w,h[0].r)} → ${lab(e,h[h.length-1].w,h[h.length-1].r)} (${h.length} ${pl(h.length,'раз','раза','раз')})`)}L.push('','Последние тренировки:');S.ws.slice(-8).forEach(w=>L.push(`- ${w.d}, ${w.day}: ${w.done} из ${w.plan} подходов, оценка ${w.score}`));L.push('','Что заметила программа:');a.R.filter(r=>r.k!='good').slice(0,8).forEach(r=>L.push(`- ${r.t}. ${r.x}`));return L.join('\n')}
if(typeof module!=='undefined')module.exports={};
