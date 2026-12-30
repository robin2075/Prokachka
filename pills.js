/* Прокачка v5: контроль добавок по расписанию, заметки, кнопка «+», подробный анализ,
   подсказки к 3D-технике. Грузится после game.js, запуск программы в конце файла. */

/* ---------- добавки: расписание ---------- */
const ALLD=[0,1,2,3,4,5,6];
const PILL0=[
 {id:'bcomp',n:'B-Complex',dose:'1 капсула',f:'08:00',t:'09:00',when:'После завтрака',days:ALLD,tip:'Энергия и обмен веществ. Запить стаканом воды.'},
 {id:'d3k2',n:'D3 + K2',dose:'1 капсула',f:'08:00',t:'09:00',when:'После завтрака',days:ALLD,tip:'Пить с едой, где есть жир: яйца, орехи, авокадо. Так витамин усваивается.'},
 {id:'omega',n:'Omega-3',dose:'1 порция',f:'13:00',t:'14:00',when:'После обеда',days:ALLD,tip:'После еды, запить водой.'},
 {id:'creat',n:'Креатин',dose:'3–5 г',f:'17:00',t:'19:00',when:'После тренировки, в отдых в любое время',days:ALLD,tip:'Около 1 чайной ложки без горки, размешать в 200–300 мл воды. Каждый день, и в дни отдыха тоже.'},
 {id:'zinc',n:'Цинк',dose:'50 мг',f:'19:00',t:'20:00',when:'После ужина, через день',days:[0,2,4,6],tip:'Только после еды. 50 мг больше дневного предела для взрослых (40 мг), поэтому через день. Если пьёшь его долго, спроси врача: много цинка снижает медь.'}];
const pills=()=>DBS.main?.pills||PILL0;
const toM=s=>{const[h,m]=String(s||'0:0').split(':');return(+h||0)*60+(+m||0)};
const nowM=()=>{const t=new Date();return t.getHours()*60+t.getMinutes()};
const hm=()=>{const t=new Date();return pad(t.getHours())+':'+pad(t.getMinutes())};
const pillsOn=d=>pills().filter(p=>!p.off&&(p.days||ALLD).includes(dow(d))).sort((a,b)=>toM(a.f)-toM(b.f));
function pillSt(p,d){const tk=day(d).pl?.[p.id];if(tk)return['ok','принял'+(typeof tk=='string'&&tk.includes(':')?' в '+tk:'')];if(d<S.today)return['miss','пропущено'];if(d>S.today)return['later',p.f+'–'+p.t];const n=nowM();if(n>=toM(p.f)&&n<=toM(p.t))return['due','пора, до '+p.t];if(n>toM(p.t))return['late','опоздал, выпей сейчас'];return['later','в '+p.f+'–'+p.t]}
const pillDay=d=>{const L=pillsOn(d);return{n:L.length,ok:L.filter(p=>day(d).pl?.[p.id]).length}};
function pillStreak(){let n=0;for(let i=0;i<400;i++){const d=addD(S.today,-i),q=pillDay(d);if(!q.n)continue;if(q.ok>=q.n)n++;else if(i==0)continue;else break}return n}
const pillDue=()=>pillsOn(S.today).filter(p=>['due','late'].includes(pillSt(p,S.today)[0]));
A.pill=e=>{const o=day(e.day),m={...o.pl};m[e.id]=m[e.id]?0:(e.day==S.today?hm():'✓');dSet(e.day,{pl:m});if(m[e.id]){buzz([15,30,15]);const q=pillDay(e.day);if(q.ok>=q.n)toast('Все добавки на сегодня приняты');}};
A.pillall=e=>{const o=day(e.day),m={...o.pl};for(const p of pillsOn(e.day))if(['due','late'].includes(pillSt(p,e.day)[0]))m[p.id]=hm();dSet(e.day,{pl:m});buzz([15,30,15])};
function pillCard(d){const L=pillsOn(d),q=pillDay(d),today=d==S.today,D=`data-day="${d}"`,due=today?pillDue():[];
 if(!pills().length)return`<div class="card"><header><h2>Добавки</h2></header><button class="gh" data-a="open" data-k="pills">Настроить добавки</button></div>`;
 return`<div class="card pills"><header><h2>Добавки</h2><span class="fig">${q.ok}<small> из ${q.n}</small></span></header>${L.length?'':'<p class="note">Сегодня по расписанию добавок нет.</p>'}${L.map(p=>{const[st,t]=pillSt(p,d);return`<button class="pl ${st}" data-a="pill" data-id="${esc(p.id)}" ${D} aria-pressed="${st=='ok'}"><span class="ck">✓</span><span><b>${esc(p.n)} <small>${esc(p.dose||'')}</small></b><small>${esc(p.when||'')}</small></span><em>${t}</em></button>`}).join('')}
 ${due.length>1?`<button class="go sm" data-a="pillall" ${D}>Принял все, что пора (${due.length})</button>`:''}<div class="two"><button class="gh" data-a="open" data-k="pills">Расписание</button><button class="gh" data-a="tg2" data-k="suptip">${ui.suptip?'Скрыть советы':'Как принимать'}</button></div>
 ${ui.suptip?`<ul class="tips">${pills().filter(p=>p.tip).map(p=>`<li><b>${esc(p.n)}.</b> ${esc(p.tip)}</li>`).join('')}<li>Всё пей после еды и запивай 200–300 мл воды.</li><li>Новые добавки вводи по одной и смотри, как себя чувствуешь. Если живот реагирует, уменьши дозу или сделай перерыв.</li></ul><p class="note">Если есть болезни или пьёшь лекарства, сначала спроси врача.</p>`:''}</div>`}
/* старую карточку добавок в журнале заменяем на расписание */
const _log5=log;log=function(d){let h=_log5(d);const k='<div class="card"><header><h2>Добавки</h2>',i=h.indexOf(k);if(i>=0)h=h.slice(0,i)+pillCard(d);
 if(d==S.today){const due=pillDue();if(due.length)h=`<button class="iss warn pdue" data-a="pillall" data-day="${d}"><h3>Пора принять: ${due.map(p=>esc(p.n)).join(', ')}</h3><p>Нажми, когда выпьешь. ${due[0].when?esc(due[0].when)+'.':''}</p></button>`+h}return h};

/* лист расписания */
V.pills=()=>{const L=pills(),ps=pillStreak(),D14=Array.from({length:14},(_,i)=>addD(S.today,i-13));
 return head('Расписание добавок')+`<div class="card"><header><h2>Последние 2 недели</h2><span class="note">серия ${ps} ${pl(ps,'день','дня','дней')}</span></header><div class="pgrid">${D14.map(d=>{const q=pillDay(d),r=q.n?q.ok/q.n:null;return`<span class="${r==null?'nn':r>=1?'ok':r>0?'half':'no'}" title="${ru(d)}"><i></i><small>${WD[dow(d)]}</small></span>`}).join('')}</div>
 <p class="note">Зелёный: всё принято, жёлтый: часть, красный: пропуск.</p></div>
 <div class="card"><h2>Напоминания</h2><p class="note">Программа показывает напоминание, когда ты её открываешь. Чтобы айфон сам напоминал по времени, добавь расписание в Календарь: нажми кнопку, потом «Добавить всё».</p><button class="go sm" data-a="pillics">Добавить в Календарь iPhone</button></div>
 ${L.map((p,i)=>`<div class="card pe ${p.off?'off':''}"><header><h3>${esc(p.n)}</h3><button class="lnk" data-a="pilloff" data-i="${i}">${p.off?'Включить':'Выключить'}</button></header>
  <div class="two"><label>Название<input id="pn${i}" data-c="pled" data-i="${i}" data-k="n" value="${esc(p.n)}"></label><label>Доза<input id="pd${i}" data-c="pled" data-i="${i}" data-k="dose" value="${esc(p.dose||'')}"></label></div>
  <div class="two"><label>С<input type="time" id="pf${i}" data-c="pled" data-i="${i}" data-k="f" value="${esc(p.f)}"></label><label>До<input type="time" id="pt${i}" data-c="pled" data-i="${i}" data-k="t" value="${esc(p.t)}"></label></div>
  <label>Как принимать<input id="pw${i}" data-c="pled" data-i="${i}" data-k="when" value="${esc(p.when||'')}"></label>
  <div class="chips">${WD.map((w,j)=>`<button data-a="pdays" data-i="${i}" data-v="${j}" aria-pressed="${(p.days||ALLD).includes(j)}">${w}</button>`).join('')}</div>
  <button class="lnk" data-a="pdel" data-i="${i}" style="justify-self:start">${ui.conf=='pdel'+i?'Нажми ещё раз, чтобы удалить':'Удалить'}</button></div>`).join('')}
 <button class="gh" data-a="padd">Добавить добавку</button><button class="lnk" data-a="preset" style="justify-self:start">${ui.conf=='preset'?'Нажми ещё раз: вернуть план с фото':'Вернуть мой план с фото'}</button>`};
const pSave=L=>{M().pills=L;Store.save();calc();draw(top_());refresh()};
C.pled=(e,v)=>{const L=pills().map(p=>({...p}));if(!L[+e.i])return;L[+e.i][e.k]=e.k=='n'&&!v.trim()?L[+e.i].n:v;M().pills=L;Store.save();refresh()};
A.pdays=e=>{const L=pills().map(p=>({...p})),p=L[+e.i],v=+e.v,d=p.days||ALLD;p.days=d.includes(v)?d.filter(x=>x!=v):[...d,v].sort();if(!p.days.length)return toast('Нужен хотя бы один день');pSave(L)};
A.pilloff=e=>{const L=pills().map(p=>({...p}));L[+e.i].off=L[+e.i].off?0:1;pSave(L)};
A.pdel=e=>{if(ui.conf!='pdel'+e.i){ui.conf='pdel'+e.i;return draw(top_())}ui.conf=null;pSave(pills().filter((_,i)=>i!=+e.i))};
A.padd=()=>{pSave([...pills(),{id:'p'+Date.now().toString(36),n:'Новая добавка',dose:'',f:'12:00',t:'13:00',when:'После еды',days:ALLD}]);setTimeout(()=>{const s=top_();if(s)s.el.scrollTop=s.el.scrollHeight},50)};
A.preset=()=>{if(ui.conf!='preset'){ui.conf='preset';return draw(top_())}ui.conf=null;pSave(PILL0.map(p=>({...p})))};
const BYD=['MO','TU','WE','TH','FR','SA','SU'];
A.pillics=async()=>{const st=S.today.replace(/-/g,''),L=pills().filter(p=>!p.off),ev=L.map(p=>{const[h,m]=p.f.split(':'),dur=Math.max(15,toM(p.t)-toM(p.f));let d0=S.today;for(let i=0;i<7&&!(p.days||ALLD).includes(dow(d0));i++)d0=addD(d0,1);const s0=d0.replace(/-/g,'');return['BEGIN:VEVENT','UID:pk-'+p.id+'@prokachka','DTSTAMP:'+st+'T000000Z','SUMMARY:💊 '+p.n+(p.dose?' '+p.dose:''),'DESCRIPTION:'+(p.when||'')+'. Отметь в Прокачке.','DTSTART:'+s0+'T'+pad(+h)+pad(+m)+'00','DURATION:PT'+dur+'M','RRULE:FREQ=WEEKLY;BYDAY='+(p.days||ALLD).map(j=>BYD[j]).join(','),'BEGIN:VALARM','ACTION:DISPLAY','DESCRIPTION:'+p.n,'TRIGGER:PT0M','END:VALARM','END:VEVENT'].join('\r\n')});
 const txt=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Prokachka//RU','CALSCALE:GREGORIAN',...ev,'END:VCALENDAR'].join('\r\n'),f=new File([txt],'Dobavki.ics',{type:'text/calendar'});
 try{if(navigator.canShare?.({files:[f]})){await navigator.share({files:[f]});return}}catch(x){if(x.name=='AbortError')return}const a=document.createElement('a');a.href=URL.createObjectURL(f);a.download='Dobavki.ics';a.click()};

/* добавки в игре: задание дня и достижения */
const _q5=quests;quests=function(d=S.today){const Q=_q5(d),q=pillDay(d);if(q.n)Q.splice(1,0,{k:'pills',t:'Принять добавки по плану',ok:q.ok>=q.n,xp:20,x:`Принято ${q.ok} из ${q.n}`});return Q};
ACH.push(['pl7','Добавки неделю','7 дней подряд все добавки вовремя',()=>[pillStreak(),7]],['pl30','Добавки месяц','30 дней подряд все добавки',()=>[pillStreak(),30]]);
AIC.pl='M8 3h8v6a4 4 0 0 1-8 0zM6 21h12M12 13v8';

/* ---------- заметки ---------- */
const NTAG=[['work','Тренировка'],['food','Питание'],['feel','Самочувствие'],['pill','Добавки'],['other','Другое']];
V.notes=()=>{const L=(M().notes||[]).slice().reverse(),f=ui.ntf||'';return head('Заметки')+`<div class="card"><label>Новая заметка<textarea id="ntx" rows="3" placeholder="Например: жим 50 кг пошёл легко, болит левое плечо"></textarea></label><div class="chips">${NTAG.map(t=>`<button data-a="ntag" data-v="${t[0]}" aria-pressed="${(ui.ntag||'work')==t[0]}">${t[1]}</button>`).join('')}</div><button class="go sm" data-a="nadd">Сохранить заметку</button></div>
 ${L.length?`<div class="chips s"><button data-a="ntf" data-v="" aria-pressed="${!f}">Все</button>${NTAG.map(t=>`<button data-a="ntf" data-v="${t[0]}" aria-pressed="${f==t[0]}">${t[1]}</button>`).join('')}</div>`:''}
 ${L.filter(n=>!f||n.tag==f).map(n=>`<div class="card nt"><header><span class="tg">${NTAG.find(t=>t[0]==n.tag)?.[1]||''}</span><span class="note">${ru(n.d)}${n.tm?', '+n.tm:''}</span></header><p>${esc(n.t).replace(/\n/g,'<br>')}</p><button class="lnk" data-a="ndel" data-ts="${n.ts}" style="justify-self:start">${ui.conf=='nd'+n.ts?'Нажми ещё раз, чтобы удалить':'Удалить'}</button></div>`).join('')||'<p class="note">Заметок пока нет. Пиши, как прошла тренировка, что болит, что съел, какие добавки начал.</p>'}`};
A.ntag=e=>{ui.ntag=e.v;const t=$('#ntx')?.value;draw(top_());if(t&&$('#ntx'))$('#ntx').value=t};
A.ntf=e=>{ui.ntf=e.v;draw(top_())};
A.nadd=()=>{const t=($('#ntx')?.value||'').trim();if(!t)return toast('Напиши текст заметки');M().notes=[...(M().notes||[]),{ts:Date.now(),d:S.today,tm:hm(),tag:ui.ntag||'work',t:t.slice(0,2000)}];Store.save();draw(top_());toast('Заметка сохранена')};
A.ndel=e=>{if(ui.conf!='nd'+e.ts){ui.conf='nd'+e.ts;return draw(top_())}ui.conf=null;M().notes=(M().notes||[]).filter(n=>String(n.ts)!=e.ts);Store.save();draw(top_())};

/* ---------- кнопка «+»: быстрые записи ---------- */
V.quick=()=>{const d=S.today,o=day(d),D=`data-day="${d}"`,kg=num(o.w),due=pillDue();return head('Быстро записать')+`
 ${due.length?`<button class="iss warn pdue" data-a="pillall" ${D}><h3>Пора принять: ${due.map(p=>esc(p.n)).join(', ')}</h3><p>Нажми, когда выпьешь.</p></button>`:''}
 <div class="card"><header><h2>Вода</h2><span class="fig">${fmt(num(o.water)/1000,2)}<small> л</small></span></header><div class="wb9">${WB().map(v=>`<button class="gh" data-a="water" data-v="${v}" ${D}>+${v} мл</button>`).join('')}</div><button class="gh" data-a="wlast" ${D}${(o.wl||[]).length?'':' disabled'}>Убрать последнее: ${(o.wl||[]).slice(-1)[0]||0} мл</button></div>
 <div class="card"><header><h2>Еда</h2><span class="fig">${eat(o).k}<small> ккал</small></span></header><div class="chips">${QFA().map(f=>`<button data-a="qf" data-f="${f[0]}" ${D}>${f[1]}</button>`).join('')}</div></div>
 ${pillCard(d)}
 <div class="card"><header><h2>Вес тела</h2><span class="note">${kg?'записан':'не записан'}</span></header>${step(kg||S.kg||0,'wt',D)}</div>
 <div class="two"><button class="gh" data-a="open" data-k="notes">Заметки</button><button class="gh" data-a="open" data-k="meas">Замеры тела</button></div>`};
function fab(){if(DBS.main?.set?.fab===0){$('.fab')?.remove();return}if($('.fab'))return;const b=document.createElement('button');b.className='fab';b.dataset.a='open';b.dataset.k='quick';b.setAttribute('aria-label','Быстро записать');b.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>';document.body.append(b)}

/* ---------- подробный анализ ---------- */
function wChart(){const W=S.wt||[];if(W.length<2)return'<p class="note">Нужно хотя бы 2 записи веса. Взвешивайся утром 2–3 раза в неделю.</p>';const L=W.slice(-40),g=S.P?.goal||0,vs=[...L.map(q=>q[1]),g].filter(Boolean),mn=Math.min(...vs)-.5,mx=Math.max(...vs)+.5,n=L.length,X=i=>8+i/(n-1)*284,Y=v=>112-(v-mn)/(mx-mn)*100;
 return`<svg class="wch" viewBox="0 0 300 124" role="img" aria-label="График веса">${g?`<line x1="8" x2="292" y1="${Y(g).toFixed(1)}" y2="${Y(g).toFixed(1)}" class="gl"/><text x="292" y="${(Y(g)-4).toFixed(1)}" text-anchor="end" class="gt">цель ${fmt(g)}</text>`:''}<polyline points="${L.map((q,i)=>X(i).toFixed(1)+','+Y(q[1]).toFixed(1)).join(' ')}" class="ln"/>${L.map((q,i)=>`<circle cx="${X(i).toFixed(1)}" cy="${Y(q[1]).toFixed(1)}" r="2.6" class="pt"/>`).join('')}<text x="8" y="122" class="gt">${ru(L[0][0])}</text><text x="292" y="122" text-anchor="end" class="gt">${ru(L[n-1][0])}</text></svg>`}
function anaPlus(){const t=wTrend(),g=S.P?.goal,left=g?g-S.kg:0,eta=t&&t>.05&&left>0?Math.ceil(left/t):null,D14=Array.from({length:14},(_,i)=>addD(S.today,i-13)),P=pills();
 const per=P.filter(p=>!p.off).map(p=>{let n=0,ok=0;for(const d of D14)if((p.days||ALLD).includes(dow(d))){n++;if(day(d).pl?.[p.id])ok++}return[p.n,n?ok/n:0,ok,n]});
 const avgF=k=>{const v=D14.map(d=>day(d)[k]).filter(Boolean);return v.length?v.reduce((a,b)=>a+b,0)/v.length:null};const en=avgF('en'),sq=avgF('sq'),md=avgF('mood');
 const rd=D14.map(d=>rdy(day(d))?.s||0),qd=D14.map(d=>{const Q=quests(d);return Q.filter(q=>q.ok).length/Q.length});
 return`<div class="card"><header><h2>Вес и прогноз</h2><span class="note">${fmt(S.kg)} кг</span></header>${wChart()}<p>${t==null?'Темп появится, когда будет 3 записи веса за 10 дней и больше.':`Темп ${t>=0?'+':'−'}${fmt(Math.abs(t),2)} кг в неделю. `+(left<=0?'Цель по весу уже достигнута.':eta?`При таком темпе до ${fmt(g)} кг примерно ${eta} ${pl(eta,'неделя','недели','недель')}.`:'Вес пока не растёт: добавь 200–300 ккал в день.')}</p><p class="note">Хороший темп набора: 0,25–0,5 кг в неделю. Быстрее обычно растёт жир.</p></div>
 ${per.length?`<div class="card"><header><h2>Добавки за 2 недели</h2><span class="note">серия ${pillStreak()}</span></header>${per.map(([n,r,ok,k])=>`<div class="stt"><span>${esc(n)}</span><b>${Math.round(r*100)}%</b><div class="bar ${r>=.85?'g':''}"><i style="width:${r*100}%"></i></div><small>${ok} из ${k} приёмов</small></div>`).join('')}</div>`:''}
 <div class="card"><header><h2>Самочувствие за 2 недели</h2></header><div class="trio"><span><b>${en?fmt(en,1):'—'}</b><small>энергия из 5</small></span><span><b>${sq?fmt(sq,1):'—'}</b><small>сон из 5</small></span><span><b>${md?fmt(md,1):'—'}</b><small>настроение из 5</small></span></div><div class="mini">${rd.map((v,i)=>`<i style="height:${Math.max(4,v)}%" class="${v>=75?'g':v>=55?'y':v?'r':''}" title="${ru(D14[i])}"></i>`).join('')}</div><p class="note">Столбики: готовность к тренировке по дням. Пустые дни без отметок.</p></div>
 <div class="card"><header><h2>Задания дня</h2><span class="note">${Math.round(qd.reduce((a,b)=>a+b,0)/14*100)}% за 2 недели</span></header><div class="mini">${qd.map((v,i)=>`<i style="height:${Math.max(4,v*100)}%" class="${v>=1?'g':v>=.5?'y':'r'}" title="${ru(D14[i])}"></i>`).join('')}</div></div>`}
const _ana5=VW.ana;VW.ana=()=>{const h=_ana5(),k='<div class="card"><header><h2>Замеры тела</h2>',i=h.indexOf(k);return i<0?h:h.slice(0,i)+anaPlus()+h.slice(i)};

/* ---------- 3D: ракурсы и подсказки по технике во время показа ---------- */
const VIEWS=[[0,'Спереди'],[90,'Сбоку'],[180,'Сзади'],[-35,'Под углом']];
A.view3=(e,b)=>{ui.v3=((ui.v3||0)+1)%VIEWS.length;const[a,t]=VIEWS[ui.v3];if(rigOK)Rig.turn(a);if(b)b.textContent=t;toast(t)};
const cueBox=h=>h.replace(/<span class="phx"><\/span>/g,'<span class="phx"></span><span class="phc"></span>').replace(/<button class="icon" data-a="pause"/g,`<button class="icon vw" data-a="view3" aria-label="Ракурс">${VIEWS[ui.v3||0][1]}</button><button class="icon" data-a="pause"`);
for(const k of['work','ex']){const f=V[k];if(f)V[k]=(o,s)=>cueBox(f(o,s))}
setInterval(()=>{for(const b of document.querySelectorAll('.box3')){const st=b.querySelector('.stg'),px=b.querySelector('.phx'),pc=b.querySelector('.phc');if(!st||!px||!pc)continue;const id=st.dataset.ex;if(!id)continue;const t=px.textContent;if(t===b.dataset.lt)continue;b.dataset.lt=t;const n=(+b.dataset.n||0)+1;b.dataset.n=n;if(n%4!=1&&pc.textContent)continue;let c=[];try{c=coach(EX(id)).c||[]}catch(x){}if(!c.length)continue;const i=Math.floor(n/4)%c.length;pc.textContent=c[i]}},350);

/* ---------- цвета статус-бара под новый дизайн ---------- */
applySet=(f=>function(){f();const m=document.querySelector('meta[name=theme-color]');if(m)m.content=isDark()?'#0b0d1a':'#1b1f3b'})(applySet);

/* ---------- запуск ---------- */
Store.init();
boot3d();
fab();
setInterval(()=>{if(document.hidden||!DBS.main?.p)return;if(ui.tab=='home'&&!ui.sheets.length){const h=$('#home');if(h)h.dataset.sig='';refresh(true)}},60000);
if('serviceWorker'in navigator&&window.PWA){let rl=0;const had=!!navigator.serviceWorker.controller;navigator.serviceWorker.addEventListener('controllerchange',()=>{if(had&&!rl){rl=1;location.reload()}});document.addEventListener('visibilitychange',()=>{if(!document.hidden)navigator.serviceWorker.getRegistration().then(r=>r?.update()).catch(()=>{})})}
if('serviceWorker'in navigator&&window.PWA)addEventListener('load',()=>navigator.serviceWorker.register('sw.js').then(r=>r.addEventListener('updatefound',()=>{const w=r.installing;w?.addEventListener('statechange',()=>{if(w.state=='installed'&&navigator.serviceWorker.controller)toast('Есть обновление: закрой и открой программу')})})).catch(()=>{}));
