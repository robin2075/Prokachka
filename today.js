/* v9: экран «Сегодня» — свой порядок карточек, очистка записей, отмена последнего действия, свои блюда */
const CARD9=[['pills','Добавки'],['rdy','Готовность'],['sleep','Сон'],['water','Вода'],['food','Еда'],['qf','Быстро добавить еду'],['wt','Вес тела'],['drink','Что пить'],['wb','Самочувствие']];
const WBK9=['mood','en','sq','sore','str','pain'];
const CLR9={sleep:{bed:'',wake:''},water:{water:0,wl:[]},food:{kc:0,pr:0,ft:0,cb:0,meals:{},qa:[]},wt:{w:0},pills:{pl:{}}};
const key9=t=>{t=(t||'').trim();for(const[k,n]of CARD9)if(t.startsWith(n))return k;return null};
const LAY9=()=>{const s=S.set||{},o=(s.order||[]).filter(k=>CARD9.some(c=>c[0]==k));for(const c of CARD9)if(!o.includes(c[0]))o.push(c[0]);return{o,hide:s.hide||[]}};
const has9=(k,o)=>k=='sleep'?!!(o.bed||o.wake):k=='water'?num(o.water)>0:k=='food'?!!(num(o.kc)||num(o.pr)||Object.values(o.meals||{}).some(Boolean)||(o.qa||[]).length):k=='wt'?num(o.w)>0:k=='pills'?Object.keys(o.pl||{}).length>0:k=='wb'?WBK9.some(x=>o[x]):false;
const _home9=VW.home;VW.home=()=>{const h=_home9();try{const t=document.createElement('template');t.innerHTML=h;const R=t.content,gear=R.querySelector('[data-a="open"][data-k="set"]');
  if(gear&&!R.querySelector('[data-k="lay"]')){const b=document.createElement('button');b.className='icon';b.dataset.a='open';b.dataset.k='lay';b.setAttribute('aria-label','Экран «Сегодня»: порядок карточек, стакан, свои блюда');b.innerHTML=ico('lay');gear.before(b)}
  const v=R.querySelector('.view');if(!v)return h;const d=v.querySelector('[data-day]')?.dataset.day||S.today,o=day(d),{o:ord,hide}=LAY9(),cards={};let first=null;
  for(const c of[...v.children]){if(!c.classList.contains('card'))continue;const k=key9(c.querySelector('h2')?.textContent);if(!k||cards[k])continue;cards[k]=c;if(!first)first=c;
    if(has9(k,o)){let hd=c.querySelector(':scope>header');if(!hd){const h2=c.querySelector(':scope>h2');hd=document.createElement('header');c.prepend(hd);if(h2)hd.append(h2)}
      const b=document.createElement('button');b.className='lnk clr9';b.dataset.a='clr';b.dataset.k=k;b.dataset.day=d;b.textContent=ui.conf=='clr'+k?'Точно очистить?':'Очистить';hd.append(b)}}
  if(first){const mark=document.createElement('i');mark.hidden=true;first.before(mark);for(const k in cards)cards[k].remove();for(const k of ord)if(cards[k]&&!hide.includes(k))mark.before(cards[k]);mark.remove()}
  return t.innerHTML}catch(e){console.error(e);return h}};
A.clr=e=>{const k=e.k;if(ui.conf!='clr'+k){ui.conf='clr'+k;refresh();return}ui.conf=null;let o=CLR9[k];if(k=='wb'){o={};for(const x of WBK9)o[x]=0}if(!o)return;dSet(e.day,o);refresh();toast('Очищено. Можно записать заново')};
/* отмена: перед каждым нажатием запоминаем день, после — если день изменился, показываем «Отменить» */
const UNDO9=[];let undoT=0;
const undoBar=()=>{let b=document.getElementById('undo9');if(!UNDO9.length){b?.remove();return}if(!b){b=document.createElement('button');b.id='undo9';b.className='undo9';b.dataset.a='undo9';document.body.append(b)}b.textContent='↶ Отменить';clearTimeout(undoT);undoT=setTimeout(()=>{UNDO9.length=0;undoBar()},3000)};
const snap9=el=>{const a=el.dataset.a||'';if(!DBS.main?.p||a=='undo9'||a=='clr'&&ui.conf!='clr'+el.dataset.k)return;const d=el.dataset.day||S.today,before=JSON.stringify(mdoc(d).days[d]||{});setTimeout(()=>{if(JSON.stringify(mdoc(d).days[d]||{})!==before){UNDO9.push({d,before});if(UNDO9.length>20)UNDO9.shift();undoBar()}},60)};
addEventListener('click',ev=>{const b=ev.target.closest('[data-a]');if(b&&!b.disabled)snap9(b)},true);
addEventListener('focusin',ev=>{const t=ev.target;if(t.dataset?.c){const d=t.dataset.day||S.today;t._b9=JSON.stringify(mdoc(d).days[d]||{})}},true);
addEventListener('change',ev=>{const t=ev.target;if(!t.dataset?.c||!DBS.main?.p)return;const d=t.dataset.day||S.today,before=t._b9??JSON.stringify(mdoc(d).days[d]||{});setTimeout(()=>{if(JSON.stringify(mdoc(d).days[d]||{})!==before){UNDO9.push({d,before});undoBar()}t._b9=JSON.stringify(mdoc(d).days[d]||{})},60)},true);
A.undo9=()=>{const u=UNDO9.pop();if(!u)return;const m=mdoc(u.d);m.days[u.d]=JSON.parse(u.before);save();refresh();toast('Отменено');undoBar()};
/* настройки экрана «Сегодня» */
V.lay=()=>{const{o,hide}=LAY9(),D=S.set.dishes||[];return head('Экран «Сегодня»')+`<div class="card"><h2>Порядок карточек</h2><p class="note">Стрелки двигают карточку выше или ниже. Галочка показывает или прячет её.</p>${o.map((k,i)=>`<div class="lay9"><button class="ck9" data-a="lay9h" data-k="${k}" aria-pressed="${!hide.includes(k)}" aria-label="Показывать">✓</button><span>${CARD9.find(c=>c[0]==k)[1]}</span><button class="icon" data-a="lay9m" data-k="${k}" data-d="-1" aria-label="Выше"${i?'':' disabled'}>↑</button><button class="icon" data-a="lay9m" data-k="${k}" data-d="1" aria-label="Ниже"${i<o.length-1?'':' disabled'}>↓</button></div>`).join('')}<button class="gh" data-a="lay9r">Вернуть порядок по умолчанию</button></div>
<div class="card"><h2>Кнопки воды</h2><p class="note">Три кнопки в карточке «Вода». Впиши свои объёмы в миллилитрах.</p><div class="wb9">${WB().map((v,i)=>`<label>Кнопка ${i+1}<input id="wb9_${i}" inputmode="numeric" value="${v}"></label>`).join('')}</div><button class="gh" data-a="wb9s">Сохранить кнопки</button></div>
<div class="card">${sw('fab','Кнопка «+» справа внизу','Быстро записать воду, еду и вес')}</div>
<div class="card"><h2>Мои блюда</h2><p class="note">Появятся первыми в карточке «Быстро добавить еду».</p>${D.map((q,i)=>`<div class="lay9 d9"><span><b>${esc(q[1])}</b><small> ${q[2]} ккал · Б ${q[3]} · Ж ${+q[4]||0} · У ${+q[5]||0} г</small></span><button class="lnk" data-a="dish9d" data-i="${i}">Удалить</button></div>`).join('')||'<p class="note">Своих блюд пока нет.</p>'}<label>Название<input id="d9n" maxlength="40" placeholder="Например: плов 300 г"></label><div class="two"><label>Ккал<input id="d9k" inputmode="numeric"></label><label>Белки, г<input id="d9p" inputmode="decimal"></label><label>Жиры, г<input id="d9f" inputmode="decimal"></label><label>Углеводы, г<input id="d9c" inputmode="decimal"></label></div><button class="go sm" data-a="dish9a">Добавить блюдо</button></div>`};
const redraw9=()=>{refresh();const s=top_();if(s&&s.k=='lay')draw(s)};
A.lay9m=e=>{const{o}=LAY9(),i=o.indexOf(e.k),j=i+ +e.d;if(i<0||j<0||j>=o.length)return;[o[i],o[j]]=[o[j],o[i]];set({order:o});redraw9()};
A.lay9h=e=>{const{hide}=LAY9();set({hide:hide.includes(e.k)?hide.filter(x=>x!=e.k):[...hide,e.k]});redraw9()};
A.lay9r=()=>{set({order:CARD9.map(c=>c[0]),hide:[]});redraw9()};
A.dish9a=()=>{const n=($('#d9n')?.value||'').trim(),k=Math.round(num($('#d9k')?.value)),p=Math.round(num($('#d9p')?.value)*10)/10,fa=Math.round(num($('#d9f')?.value)*10)/10,cb=Math.round(num($('#d9c')?.value)*10)/10;if(!n)return toast('Напиши название блюда');if(!k)return toast('Напиши калории');set({dishes:[...(S.set.dishes||[]),['u'+Date.now().toString(36),n,k,p,fa,cb]]});toast('Блюдо добавлено');redraw9()};
A.wb9s=()=>{const w=[0,1,2].map(i=>Math.round(num($('#wb9_'+i)?.value)));if(w.some(x=>!x||x>3000))return toast('Впиши объёмы от 1 до 3000 мл');set({wb:w});toast('Кнопки воды сохранены');redraw9()};
A.dish9d=e=>{const D=[...(S.set.dishes||[])];D.splice(+e.i,1);set({dishes:D});redraw9()};
/* v10: кнопка «+» прячется, пока листаешь или вводишь число, и возвращается через секунду */
(()=>{let t;const fb=()=>document.querySelector('.fab'),hide=()=>{const b=fb();if(b)b.classList.add('hid9')},show=()=>{const b=fb();if(b&&!/^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement?.tagName||''))b.classList.remove('hid9')};
 const app=document.getElementById('app')||window;app.addEventListener('scroll',()=>{hide();clearTimeout(t);t=setTimeout(show,900)},{passive:true});
 document.addEventListener('focusin',e=>{if(/^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName))hide()});document.addEventListener('focusout',()=>{clearTimeout(t);t=setTimeout(show,400)})})();
/* кнопка «+» включается и выключается в настройках сразу */
{const tg0=A.tg;A.tg=(e,b)=>{tg0.call(A,e,b);if(e.k=='fab'){if(S.set.fab)fab();else document.querySelector('.fab')?.remove()}}}
