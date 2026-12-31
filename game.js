/* Прокачка v4: игра подробнее. Характеристики героя, задания дня, серии, достижения.
   Грузится после plus.js. */

/* ---------- характеристики героя ---------- */
const STL=x=>Math.floor(Math.sqrt(x/25)),STP=x=>{const l=STL(x);return(x-25*l*l)/(25*(2*l+1))};
function bestOf(id){const h=S.hist[id];return h?.length?h.reduce((a,q)=>q.v>a.v?q:a):null}
function maxW(ids){let m=0;for(const id of ids)for(const q of S.hist[id]||[])m=Math.max(m,num(q.w));return m}
function maxR(ids){let m=0;for(const id of ids)for(const q of S.hist[id]||[])if(!num(q.w))m=Math.max(m,num(q.r));return m}
function allDays(){const o=[];for(const k in DBS)if(k[0]=='m'&&k[1]=='_')for(const d in DBS[k].days)o.push([d,DBS[k].days[d]]);return o.sort((a,b)=>a[0]<b[0]?-1:1)}
function stats(){const ws=S.ws,rec=ws.reduce((a,w)=>a+(w.rec?.length||0),0),sets=ws.reduce((a,w)=>a+(w.done||0),0),D=allDays();
 let reg=0;for(const[d,o]of D){const h=sleepH(o),e=eat(o);if(h&&h>=S.set.sleep-.5)reg+=5;if(num(o.water)>=S.set.water)reg+=5;if(e.k>=S.set.kcal*.9)reg+=5;if(e.p>=S.set.prot*.9)reg+=5}
 const gain=S.P?Math.max(0,(S.kg||0)-S.P.w0):0,wk=weeksOk();
 const L=[['str','Сила',rec*14+Object.keys(S.hist).length*3,'Рекорды в весах и повторах'],['end','Выносливость',sets*2,'Все сделанные подходы'],['dis','Дисциплина',ws.length*12+wk.best*25,'Тренировки по плану без пропусков'],['reg','Режим',reg,'Сон, вода, еда и белок по норме'],['mas','Масса',Math.round(gain*60)+((DBS.main?.meas||[]).length*10),'Прибавка веса и замеры тела']];
 return L.map(([k,n,p,t])=>({k,n,p,t,l:STL(p),f:STP(p)}))}
/* недели подряд, когда все тренировки по плану сделаны */
function weeksOk(){const P=S.P;if(!P)return{cur:0,best:0};const need=Math.floor(perWk()),n=Math.max(0,Math.floor(diff(P.start,S.today)/7));let cur=0,best=0,run=0;
 for(let i=0;i<n;i++){const a=addD(P.start,7*i),b=addD(a,7),c=S.ws.filter(w=>w.d>=a&&w.d<b).length;if(c>=need){run++;best=Math.max(best,run)}else run=0}cur=run;
 const a=addD(P.start,7*n),c=S.ws.filter(w=>w.d>=a).length;if(c>=need){cur++;best=Math.max(best,cur)}return{cur,best,now:c,need}}
/* дни подряд, когда записаны вода и еда */
function logStreak(){let n=0;for(let i=0;i<400;i++){const d=addD(S.today,-i),o=day(d),ok=num(o.water)>0&&(eat(o).k>0);if(ok)n++;else if(i>0)break}return n}

/* ---------- задания дня ---------- */
function quests(d=S.today){const o=day(d),tr=trainDay(d),done=!!S.byD[d]?.length,h=sleepH(o),e=eat(o),need=S.set.water+(tr?500:0);
 const Q=[tr?['work','Сделать тренировку',done,50,'Вкладка «Сегодня», кнопка «Начать»']:['rest','День отдыха: без тренировки',!done,20,'Мышцы растут, пока ты отдыхаешь'],
  ['water',`Выпить ${fmt(need/1000)} л воды`,num(o.water)>=need,20,`Сейчас ${fmt(num(o.water)/1000,2)} л`],
  ['kcal',`Съесть ${S.set.kcal} ккал`,e.k>=S.set.kcal*.9,20,`Сейчас ${e.k} ккал`],
  ['prot',`Добрать ${S.set.prot} г белка`,e.p>=S.set.prot*.9,20,`Сейчас ${e.p} г`],
  ['sleep',`Поспать ${fmt(S.set.sleep)} ч`,!!h&&h>=S.set.sleep-.5,20,h?`Записано ${fmt(h)} ч`:'Запиши, когда лёг и встал'],
  ['feel','Отметить самочувствие',!!(o.en||o.mood||o.sq),10,'Карточка «Самочувствие»']];
 return Q.map(([k,t,ok,xp,x])=>({k,t,ok:!!ok,xp,x}))}

/* ---------- достижения ---------- */
const ACH=[
 ['w1','Первая тренировка','Сделай 1 тренировку',()=>[S.ws.length,1]],
 ['w10','Десятка','10 тренировок',()=>[S.ws.length,10]],
 ['w25','Привычка','25 тренировок',()=>[S.ws.length,25]],
 ['w50','Полсотни','50 тренировок',()=>[S.ws.length,50]],
 ['w100','Сотня','100 тренировок',()=>[S.ws.length,100]],
 ['wk4','Месяц без пропусков','4 недели подряд всё по плану',()=>[weeksOk().best,4]],
 ['wk12','Полный цикл','12 недель подряд всё по плану',()=>[weeksOk().best,12]],
 ['r1','Первый рекорд','Побей свой результат',()=>[S.ws.reduce((a,w)=>a+(w.rec?.length||0),0),1]],
 ['r25','Ломатель рекордов','25 рекордов',()=>[S.ws.reduce((a,w)=>a+(w.rec?.length||0),0),25]],
 ['b60','Жим 60','Жим лёжа 60 кг хотя бы на 1 раз',()=>[maxW(['bench','smithbench']),60]],
 ['b80','Жим 80','Жим лёжа 80 кг',()=>[maxW(['bench','smithbench']),80]],
 ['s80','Присед 80','Приседания со штангой 80 кг',()=>[maxW(['squat','smithsq']),80]],
 ['s100','Присед 100','Приседания со штангой 100 кг',()=>[maxW(['squat','smithsq']),100]],
 ['p10','Турник 10','10 подтягиваний за подход',()=>[maxR(['pull','pullneu','chinup','pullwide']),10]],
 ['m2','Плюс 2 кг','Набери 2 кг от старта',()=>[S.P?Math.max(0,S.kg-S.P.w0):0,2]],
 ['m5','Плюс 5 кг','Набери 5 кг от старта',()=>[S.P?Math.max(0,S.kg-S.P.w0):0,5]],
 ['goal','Цель достигнута','Дойди до целевого веса',()=>[S.P?S.kg:0,S.P?.goal||999]],
 ['h7','Вода неделю','7 дней подряд записываешь воду и еду',()=>[logStreak(),7]],
 ['h30','Режим месяц','30 дней подряд записываешь воду и еду',()=>[logStreak(),30]],
 ['q1','Идеальный день','Выполни все задания дня',()=>[allDays().some(([d])=>quests(d).every(q=>q.ok))?1:0,1]],
 ['boss1','Первый босс','Победи первого босса',()=>[S.cps.length,1]],
 ['boss6','Чемпион зала','Победи всех 6 боссов',()=>[S.cps.length,6]],
 ['me1','Сантиметр','Сделай первый замер тела',()=>[(DBS.main?.meas||[]).length,1]]];
/* сброшенная вручную ачивка засчитывается снова, только когда результат сначала опустится ниже цели или превысит тот, что был при сбросе */
function achList(){const R=DBS.main?.achRst||{};return ACH.map(([id,n,t,f])=>{let[v,m]=[0,1];try{[v,m]=f()}catch(e){}const r=R[id],live=v>=m;return{id,n,t,v,m,live,ok:live&&(!r||r.low||v>r.v)}})}
function achCheck(){const M=DBS.main;if(!M?.p)return;const AL=achList();let ch=0;
  if(M.achRst)for(const a of AL){const r=M.achRst[a.id];if(r&&!r.low&&!a.live){r.low=1;ch=1}}
  if(M.ach)for(const a of AL)if(M.ach[a.id]&&!a.ok){M.ach={...M.ach};delete M.ach[a.id];ch=1}
  const got=M.ach||{},L=AL.filter(a=>a.ok&&!got[a.id]);if(!L.length){if(ch)Store.save();return}const first=!Object.keys(got).length&&L.length>2;M.ach={...got};for(const a of L)M.ach[a.id]=S.today;Store.save();if(!first)setTimeout(()=>{toast('Достижение: '+L.map(a=>a.n).join(', '));buzz([30,40,30]);beep(880,.15,2)},300)}

/* ---------- значок достижения ---------- */
const AIC={w:'M5 12h2M17 12h2M7 8v8M17 8v8M9.5 10v4M14.5 10v4M9.5 12h5',r:'M12 3l2.6 5.6 6 .7-4.4 4.1 1.2 6L12 16.5 6.6 19.4l1.2-6L3.4 9.3l6-.7z',b:'M4 10h16M6 8v4M18 8v4M8 10v8h8v-8',s:'M8 20l2-7-3-3 2-5h6l2 5-3 3 2 7',p:'M5 4h14M12 4v6M8 10h8l-1 10H9z',m:'M4 17l5-5 4 4 7-8M15 8h5v5',h:'M12 3c3 4 6 7 6 11a6 6 0 0 1-12 0c0-4 3-7 6-11z',q:'M5 12l4 4 10-10',x:'M6 18L12 4l6 14M8.5 12h7',me:'M3 9h18v6H3zM7 9v3M11 9v3M15 9v3'};
const aic=id=>AIC[id.startsWith('boss')?'x':id.startsWith('me')?'me':id[0]]||AIC.r;

/* ---------- вкладка «Игра» ---------- */
const FLAME='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2c1 4 6 6 6 12a6 6 0 0 1-12 0c0-3 1.5-5 3-6.5.3 2 1.2 3 2.5 3.5C11 8 11 5 12 2z"/></svg>';
function vHero(){const st=stats(),wk=weeksOk(),ls=logStreak(),Q=quests(),qd=Q.filter(q=>q.ok).length,xpq=Q.filter(q=>q.ok).reduce((a,q)=>a+q.xp,0)+(qd==Q.length?30:0),A=achList(),ag=A.filter(a=>a.ok).length,top=st.reduce((a,b)=>b.p>a.p?b:a),low=st.reduce((a,b)=>b.p<a.p?b:a);
 return`<div class="hero2"><div class="hlv"><svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="44" class="hr0"/><circle cx="50" cy="50" r="44" class="hr1" style="stroke-dasharray:${(S.hp||0)*276.5} 276.5"/></svg><b>${S.hl}</b><small>уровень</small></div><div><h2>${S.rank}</h2><p class="note">До следующего уровня ${Math.round((1-(S.hp||0))*100)}%. Опыт дают подходы, рекорды и задания дня.</p><div class="strk"><span title="Недели подряд по плану">${FLAME}<b>${wk.cur}</b> ${pl(wk.cur,'неделя','недели','недель')} по плану</span><span>${FLAME}<b>${ls}</b> ${pl(ls,'день','дня','дней')} записей</span></div></div></div>
 <div class="card"><header><h2>Характеристики</h2><span class="note">сильнее всего: ${top.n.toLowerCase()}</span></header>${st.map(s=>`<div class="stt st-${s.k}"><span>${s.n}</span><b>${s.l}</b><div class="bar"><i style="width:${Math.round(s.f*100)}%"></i></div><small>${s.t}</small></div>`).join('')}${low.p<top.p?`<p class="note">Слабее всего ${low.n.toLowerCase()}. ${{str:'Добавляй по повтору или по 2,5 кг каждую неделю.',end:'Не бросай тренировку на середине, доделывай все подходы.',dis:'Ходи по своим дням, даже короткая тренировка считается.',reg:'Отмечай воду, еду и сон каждый день.',mas:'Ешь по норме и взвешивайся 2–3 раза в неделю.'}[low.k]}</p>`:''}</div>
 <div class="card"><header><h2>Задания на сегодня</h2><span class="fig">${qd}<small> из ${Q.length}</small></span></header><div class="bar g"><i style="width:${qd/Q.length*100}%"></i></div>${Q.map(q=>`<div class="qst ${q.ok?'on':''}"><span class="ck">✓</span><span><b>${q.t}</b><small>${q.x}</small></span><em>+${q.xp}</em></div>`).join('')}<p class="note">${qd==Q.length?'Все задания выполнены: +30 бонус. Идеальный день!':`Сегодня набрано ${xpq} очков. Выполни все и получи бонус +30.`}</p></div>`}
function vAch(){const A=achList(),n=A.filter(a=>a.ok).length;return`<div class="card"><header><h2>Достижения</h2><span class="note">${n} из ${A.length}</span></header><div class="achs">${A.map(a=>`<div class="ach ${a.ok?'on':''}"><i><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${aic(a.id)}"/></svg></i><b>${a.n}</b><small>${a.ok?'получено'+(DBS.main?.ach?.[a.id]?' '+ru(DBS.main.ach[a.id]):''):a.t}</small>${a.ok?`<button class="lnk ar9" data-a="achr" data-id="${a.id}">${ui.conf=='achr'+a.id?'Точно сбросить?':'Сбросить'}</button>`:''}${!a.ok&&a.m>1?`<div class="bar"><i style="width:${cl(a.v/a.m*100,0,100)}%"></i></div>`:''}</div>`).join('')}</div></div>`}
function vGame(){const h=vBoss2();if(!S.P||ui.fight?.won)return h.replace('<h1>Путь героя</h1>','<h1>Игра</h1>');const k='<div class="top"><h1>Путь героя</h1>',i=h.indexOf(k);if(i<0)return h;const j=h.indexOf('</div>',i)+6;
 return h.slice(0,i)+`<div class="top"><h1>Игра</h1><span class="note">босс ${Math.min(6,S.cps.length+1)} из 6</span></div>`+vHero()+'<h2 class="sec">Путь героя</h2>'+h.slice(j,h.length-6)+vAch()+'</div>'}
VW.boss=vGame;vBoss=vGame;
const _ref2=refresh;refresh=function(s){_ref2(s);try{achCheck()}catch(e){}};

/* сброс ачивки, если она засчиталась по ошибке (например, вес записан неверно) */
A.achr=e=>{const k='achr'+e.id;if(ui.conf!=k){ui.conf=k;refresh();return}ui.conf=null;const M=DBS.main,a=achList().find(x=>x.id==e.id);if(!M||!a)return;M.achRst={...(M.achRst||{}),[e.id]:{v:a.v,d:S.today}};if(M.ach){M.ach={...M.ach};delete M.ach[e.id]}Store.save();refresh();toast('Достижение сброшено')};
