'use strict';
const $=s=>document.querySelector(s),main=$('#main');
/* one store per course; the English key is old, never rename it */
const L={en:{key:'english28',tag:'en-US',name:'Английский',of:'английского',by:'по-английски',adj:'английские',hint:'как в немецком: ',hl:'de',yes:/en[-_]US/i,tts:'английский (США)',long:['hsUkTQ1YTOQ',14000]},
 de:{key:'german28',tag:'de-DE',name:'Немецкий',of:'немецкого',by:'по-немецки',adj:'немецкие',hint:'',hl:'ru',yes:/de[-_]DE/i,tts:'немецкий',long:['Lg5P2w_Ro1c',6000]}};
let lang=null,C=null,DAYS=[],KEY='';
const GAP=[1,4,12,35,100];
const blank=()=>({done:0,last:'',days:{},c:{},vid:0,own:{}});let S=blank();
const read=k=>{try{return Object.assign(blank(),JSON.parse(localStorage.getItem(L[k].key)||'{}'))}catch(e){return blank()}};
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}};
const iso=(add=0)=>{const d=new Date();d.setDate(d.getDate()+add);return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
const plural=(n,a,b,c)=>n%10==1&&n%100!=11?a:n%10>1&&n%10<5&&(n%100<10||n%100>20)?b:c;
let P={};
function setLang(k){lang=k;C=L[k];KEY=C.key;DAYS=COURSES[k];S=read(k);P={};DAYS.forEach(d=>d.p.forEach((p,i)=>P[d.n+'.'+i]=p));Object.keys(S.own).forEach(k=>P[k]=[...S.own[k],'','✏️']);run=null;try{localStorage.setItem('lang28',k)}catch(e){}pick();film();$('#tabs').hidden=false;$('#film').hidden=false}
const shuffle=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
function el(t,p,...k){const e=document.createElement(t);for(const a in p||{}){if(a=='on')e.onclick=p.on;else if(a=='cls')e.className=p.cls;else e.setAttribute(a,p[a])}k.flat().forEach(x=>x!=null&&e.append(x));return e}
const btn=(t,on,cls='')=>el('button',{cls:'btn '+cls,on,type:'button'},t);

/* speech */
let voice=null,late=false;const synth=window.speechSynthesis;
function pick(){if(!synth||!C)return;const v=synth.getVoices().filter(v=>v.lang.toLowerCase().startsWith(lang));voice=v.find(v=>C.yes.test(v.lang)&&/google|natural/i.test(v.name))||v.find(v=>C.yes.test(v.lang))||v[0]||null}
pick();if(synth)synth.onvoiceschanged=pick;
let token=0;
function say(t,rate=.9){return new Promise(r=>{if(!synth)return r();const my=++token;synth.cancel();const u=new SpeechSynthesisUtterance(t);u.lang=C.tag;if(voice)u.voice=voice;u.rate=rate;u.onend=u.onerror=()=>r(my==token);synth.speak(u)})}
const hush=()=>{token++;synth&&synth.cancel()};
const Rec=window.SpeechRecognition||window.webkitSpeechRecognition;
const NUMDE={'1':'ein','2':'zwei','3':'drei','5':'fünf','7':'sieben','8':'acht','10':'zehn','38':'achtunddreißig','7:00':'sieben','10:00':'zehn','7:30':'halb acht','19:30':'halb acht','8.':'acht','3.':'dritte'};
const NUM={'1':'one','2':'two','3':'three','5':'five','6':'six','7':'seven','10':'ten','500':'five hundred','1000':'one thousand','6:00':'six','7:00':'seven','7:30':'half past seven'};
const EXP={"don't":'do not',"can't":'can not',"cannot":'can not',"didn't":'did not',"i'm":'i am',"it's":'it is',"what's":'what is',"where's":'where is',"he's":'he is',"she's":'she is',"we're":'we are',"you're":'you are',"i'd":'i would',"i'll":'i will',"that's":'that is',"wifi":'wi fi',"okay":'ok'};
const norm=t=>lang=='de'?t.toLowerCase().split(/\s+/).map(w=>NUMDE[w.replace(/[?!,]+$/,'')]||w).join(' ').replace(/ß/g,'ss').replace(/[^a-zäöü ]/g,' ').split(/\s+/).filter(Boolean):t.toLowerCase().replace(/’/g,"'").split(/\s+/).map(w=>{w=w.replace(/^[^\w']+|[^\w']+$/g,'');return NUM[w]||EXP[w]||w}).join(' ').replace(/won't/g,'will not').replace(/shan't/g,'shall not').replace(/n't\b/g,' not').replace(/'ve\b/g,' have').replace(/'ll\b/g,' will').replace(/'re\b/g,' are').replace(/\bi'm\b/g,'i am').replace(/\b(it|he|she|that|what|who|where|there)'s\b/g,'$1 is').replace(/\bgonna\b/g,'going to').replace(/\bwanna\b/g,'want to').replace(/[^a-z' ]/g,' ').split(/\s+/).filter(Boolean);
function match(a,b){a=norm(a);const h=norm(b);let n=0;a.forEach(w=>{const i=h.indexOf(w);if(i>=0){n++;h.splice(i,1)}});return n/a.length}
function mic(text,out){if(!Rec)return null;const b=btn('Проверить меня',()=>{hush();const r=new Rec();r.lang=C.tag;r.maxAlternatives=5;let got=false;out.className='heard';out.textContent='Говори...';
 r.onresult=e=>{got=true;const alts=[...e.results[0]].map(x=>x.transcript);const best=alts.map(t=>[match(text,t),t]).sort((x,y)=>y[0]-x[0])[0];const ok=best[0]>=.75;out.className='heard '+(ok?'good':'bad');out.textContent=ok?'Понятно! Слышу: '+best[1]:'Слышу: '+best[1]+'. Послушай и попробуй ещё.'};
 r.onerror=e=>{got=true;out.className='heard';out.textContent=e.error=='not-allowed'?'Нет доступа к микрофону. Можно просто говорить вслух.':'Не расслышал. Попробуй ещё или иди дальше.'};
 r.onend=()=>{if(!got)out.textContent='Не расслышал. Попробуй ещё или иди дальше.'};try{r.start()}catch(e){out.textContent='Микрофон занят. Попробуй ещё раз.'}},'alt');return b}

/* film */
function film(fresh){const f=$('#film');f.replaceChildren(...DAYS.map(d=>{const done=d.n<=S.done,cur=d.n==S.done+1;const b=el('button',{cls:'fr'+(done?' done':'')+(cur?' cur':'')+(fresh==d.n?' new':''),type:'button','aria-label':`День ${d.n}: ${d.r}${done?', пройден':''}`,on:()=>{view='today';start(d.n)}},el('b',{},d.n),el('span',{},d.t));b.disabled=!done&&!cur;return b}));
 filmTo()}
function filmTo(){const f=$('#film'),c=f.querySelector('.cur')||f.lastChild;if(c)f.scrollLeft=Math.max(0,c.offsetLeft-f.clientWidth/2+46)}

let view='today';
const VIEWS={today:home,words,why,plan,dev};
function go(v){hush();view=v;document.querySelectorAll('#tabs button').forEach(b=>b.dataset.v==v?b.setAttribute('aria-current','page'):b.removeAttribute('aria-current'));VIEWS[v]();filmTo();scrollTo(0,0)}
$('#tabs').onclick=e=>e.target.dataset.v&&go(e.target.dataset.v);
const due=()=>Object.keys(S.c).filter(k=>P[k]&&S.c[k].d<=iso()).sort((a,b)=>S.c[a].d<S.c[b].d?-1:1);

function home(){
 const n=S.done+1,d=DAYS[n-1],today=S.last==iso(),act=Object.keys(S.days).length,r=due().length;
 const items=d?plan4(d):null;
 const out=[el('h1',{},today?'Кадр снят. На сегодня всё.':d?`День ${n}. ${d.r}`:'Полный курс пройден')];
 out.push(el('p',{cls:'lead'},today?'Можно закрыть планшет. Хочется ещё? Следующий день открыт, но спешить не нужно: сон закрепляет новое.':d?'Около 25 минут. Можно делать частями: утром фразы, вечером видео.':(lang=='en'?'Теперь каждый день повтор, видео на тему недели и разговор.':'Теперь каждый день повтор, 10 минут видео и рассказ вслух.')));
 if(!voice&&late)out.push(el('p',{cls:'warn',id:'nov'},'Не вижу '+C.of+' голоса. В настройках Android найди «Синтез речи», выбери Google и загрузи '+C.tts+'.'));
 const row=el('div',{cls:'row'});
 if(d)row.append(btn(today?'Открыть следующий день':act?'Начать день '+n:'Начать первый день',()=>start(n),today?'alt':'red'));
 else row.append(btn('Начать занятие',()=>free(),'red'));
 if(r||S.done)row.append(btn('Нет сил: 5 минут',()=>small(),'alt'));if(today||!d)row.append(btn('Ещё 10 минут видео',()=>more(),'alt'));if(!d&&lang=='en')out.push(el('p',{cls:'lead'},'Тема недели: '+YEAR[yearDay().w][0]+'. Сегодня: '+TASKS[yearDay().d][0].toLowerCase()+'.'));
 out.push(row);
 if(items)out.push(el('ol',{cls:'steps'},items.map(s=>el('li',{},el('b',{},s.t),el('i',{},s.m+' мин'),el('small',{},s.w)))));
 if(act)out.push(el('p',{cls:'lead'},`Ты занимался ${act} ${plural(act,'день','дня','дней')}. Фраз в работе: ${Object.keys(S.c).length}. На повтор сегодня: ${r}.`));
 main.replaceChildren(...out)}

const W={rev:'Достать фразу из памяти самому сильнее, чем перечитать. Забыл? Это нормально, она просто вернётся раньше.',
 neu:'Учим готовую фразу, а не отдельное слово: её сразу можно сказать. Повторяй вслух ритм и мелодию голоса.',
 sto:'Сначала только слушай: ухо должно привыкнуть до того, как глаза помогут. Потом открой текст.',
 bui:'Собираешь фразу сам, и порядок слов запоминается без таблиц.',
 vid:'Живая речь с картинкой. Лови общий смысл, слова не выписывай. Понимать половину уже хорошо.',
 tal:'Говорить надо с первого дня, пусть с ошибками. Никто не слушает и не ставит оценок.'};
function plan4(d){const a=[];if(due().length)a.push({k:'rev',t:'Вспомнить',m:4,w:W.rev});if(d.p.length)a.push({k:'neu',t:'Шесть новых фраз',m:5,w:W.neu});a.push({k:'sto',t:'Короткая история',m:3,w:W.sto});a.push({k:'bui',t:'Собрать фразы',m:2,w:W.bui});a.push({k:'vid',t:'Видео',m:10,w:W.vid});a.push({k:'tal',t:'Сказать своё',m:3,w:W.tal});return a}

let run=null;
function start(n){const d=DAYS[n-1];go0();run={d,steps:plan4(d),i:0,end:()=>finish(n)};step()}
function small(){const d=DAYS[Math.max(0,S.done-1)];go0();const a=[];if(due().length)a.push({k:'rev',t:'Вспомнить',w:W.rev});a.push({k:'sto',t:'История',w:'Знакомая история без напряжения. Пять минут сегодня важнее часа когда-нибудь: так держится привычка.'});run={d,steps:a,i:0,end:()=>finish(0)};step()}
const TASKS=[['Свои фразы','own','Возьми три фразы из вчерашнего видео, книги или разговора. Своё запоминается лучше чужого.'],['Почитать','read','Одна страница простой книги или статьи вслух. Незнакомое слово пропусти, если смысл ясен.'],['Поговорить с ИИ','ai','Десять минут голосом. Ошибаться тут не страшно, а отвечать приходится сразу.'],['Свои фразы','own','Возьми три фразы, которых тебе не хватило в разговоре.'],['Поговорить с человеком','human','Живой человек перебивает, шутит и торопится. Этого не заменит ни один сайт.'],['Рассказ на диктофон','rec','Минута без остановки. Через месяц сравнишь.'],['Свободный день','rest','Фильм, музыка или прогулка с подкастом. Без заданий.']];
const yearDay=()=>{const n=S.vid;return{w:Math.floor(n/7)%YEAR.length,d:n%7}};
function free(){if(lang!='en'){const d=DAYS[Math.random()*DAYS.length|0];go0();const a=[];if(due().length)a.push({k:'rev',t:'Вспомнить',w:W.rev});a.push({k:'vid',t:'Видео',w:W.vid,v:[C.long[0],S.vid*600%C.long[1]]},{k:'bui',t:'Собрать фразы',w:W.bui},{k:'tal',t:'Сказать своё',w:W.tal});run={d,steps:a,i:0,end:()=>{S.vid++;finish(0)}};return step()}
 const{w,d}=yearDay(),Y=YEAR[w],T=TASKS[d];go0();const a=[];if(due().length)a.push({k:'rev',t:'Вспомнить',w:W.rev});a.push({k:'yvid',t:'Видео на тему: '+Y[0],w:'Теперь видео для обычных людей, не для учеников. Выбирай то, что правда интересно.'},{k:'task',t:T[0],w:T[2],x:T[1]},{k:'tal',t:'Ответить вслух',w:W.tal});
 run={d:{k:['Ответь на вопрос, хотя бы пять предложений.',Y[2+d%3]],p:[],s:[]},steps:a,i:0,end:()=>{S.vid++;finish(0)}};step()}
function yvid(b){const T=timer('Нашёл видео? Запусти таймер на 10 минут.'),Y=YEAR[yearDay().w];b.append(el('div',{cls:'card'},el('p',{cls:'ru'},'Найди видео на 10–20 минут, можно с английскими субтитрами.'),el('p',{cls:'tmpl',lang:'en'},Y[1])),T.box,el('div',{cls:'row'},el('a',{cls:'btn alt',style:'text-decoration:none;text-align:center',target:'_blank',rel:'noopener',href:'https://www.youtube.com/results?search_query='+encodeURIComponent(Y[1])},'Искать в YouTube'),btn('Посмотрел',next,'red')))}
function task(b,d,s){const Y=YEAR[yearDay().w];if(s.x=='own')b.append(ownForm());if(s.x=='ai')b.append(el('div',{cls:'card'},el('p',{cls:'ru'},'Скажи своему ИИ-помощнику голосом:'),el('p',{cls:'tmpl',lang:'en'},'Let’s talk about this: '+Y[2]+' Ask me one question at a time. Correct my biggest mistake after each answer.')));
 if(s.x=='human')b.append(el('div',{cls:'card'},el('p',{cls:'ru'},'Три вопроса для разговора'),Y.slice(2).map(q=>el('p',{cls:'tmpl',lang:'en'},q))));if(s.x=='rec')b.append(el('div',{cls:'card'},el('p',{cls:'tmpl',lang:'en'},Y[3])));b.append(el('div',{cls:'row'},btn('Готово',next,'red')))}
function more(){go0();run={d:DAYS[0],steps:[{k:'vid',t:'Ещё видео',w:W.vid,v:[C.long[0],Object.keys(S.days).length*600%C.long[1]]}],i:0,end:()=>go('today')};step()}
function ownForm(redraw){const a=el('input',{type:'text',id:'own1',lang,autocomplete:'off',maxlength:'120'}),b=el('input',{type:'text',id:'own2',autocomplete:'off',maxlength:'120'}),o=el('p',{cls:'heard','aria-live':'polite'});
 return el('div',{cls:'own'},el('label',{for:'own1',cls:'lbl'},'Фраза '+C.by),a,el('label',{for:'own2',cls:'lbl'},'По-русски'),b,el('div',{cls:'row'},btn('Добавить фразу',()=>{const x=a.value.trim().replace(/\s+/g,' '),y=b.value.trim().replace(/\s+/g,' ');if(!x||!y){o.textContent='Заполни обе строки.';return}let k='o'+Date.now().toString(36);S.own[k]=[x,y];P[k]=[x,y,'','✏️'];S.c[k]={b:0,d:iso(1),t:iso()};save();a.value=b.value='';if(redraw)redraw();else{o.textContent='Добавлено. Вернётся завтра на повтор.';a.focus()}},'alt')),o)}
function go0(){hush();view='today';document.querySelectorAll('#tabs button').forEach(b=>b.dataset.v=='today'?b.setAttribute('aria-current','page'):b.removeAttribute('aria-current'))}
function step(){hush();scrollTo(0,0);const s=run.steps[run.i];if(!s)return run.end();
 const body=el('div');main.replaceChildren(el('div',{cls:'bar',role:'img','aria-label':`Шаг ${run.i+1} из ${run.steps.length}`},run.steps.map((_,i)=>el('i',{cls:i<=run.i?'on':''}))),el('h2',{},s.t),el('p',{cls:'why'},el('b',{},'Зачем: '),s.w),body);
 ({rev,neu,sto,bui,vid,tal,yvid,task})[s.k](body,run.d,s)}
const next=()=>{run.i++;step()};
function finish(n){S.days[iso()]=1;const fresh=n>S.done;if(fresh){S.done=n;S.last=iso()}save();film(fresh?n:0);hush();
 const c=Object.keys(S.c).length;main.replaceChildren(el('h1',{},fresh?`Кадр ${n} снят`:'Занятие засчитано'),el('p',{cls:'lead'},fresh?`${n} из ${DAYS.length}. В работе ${c} ${plural(c,'фраза','фразы','фраз')}. Завтра начнём с того, что вспомним сегодняшние.`:'Привычка держится. Завтра можно вернуться к обычному дню.'),el('div',{cls:'row'},btn('На главную',()=>go('today'))));scrollTo(0,0)}

function phrase(p,hide){const c=el('div',{cls:'card'},el('div',{cls:'pic','aria-hidden':'true'},p[3]));const en=el('p',{cls:'en',lang},p[0]),ru=el('p',{cls:'ru'},p[1]),de=p[2]?el('p',{cls:'de',lang:C.hl},C.hint+p[2]):null;c.append(en,ru);if(de)c.append(de);if(hide){en.hidden=true;if(de)de.hidden=true}return{c,en,de}}
function neu(b,d){let i=0;const g=el('p',{cls:'why'},el('b',{},'Заметь: '),d.g);const box=el('div');b.append(g,box);
 const show=()=>{const p=d.p[i],{c}=phrase(p),h=el('p',{cls:'heard','aria-live':'polite'});const m=mic(p[0],h);c.append(el('div',{cls:'row'},btn('Послушать',()=>say(p[0]),'alt'),btn('Медленно',()=>say(p[0],.55),'alt'),m),h);
  g.hidden=i>0;box.replaceChildren(c,el('div',{cls:'row'},btn(i<d.p.length-1?`Дальше (${i+1} из ${d.p.length})`:'К следующему шагу',()=>{const k=d.n+'.'+i;if(!S.c[k])S.c[k]={b:0,d:iso(1),t:iso()};save();i++;i<d.p.length?show():next()},'red')));say(p[0])};show()}
function rev(b){let q=due().slice(0,25);const total=q.length;let ok=0;const seen={};const box=el('div');b.append(box);
 const show=()=>{if(!q.length)return next();const k=q[0],p=P[k],{c,en,de}=phrase(p,true),h=el('p',{cls:'heard','aria-live':'polite'}),row=el('div',{cls:'row'});
  const open=()=>{en.hidden=false;if(de)de.hidden=false;say(p[0]);row.replaceChildren(btn('Не вспомнил',()=>grade(false),'alt'),btn('Вспомнил',()=>grade(true),'red'))};
  const grade=y=>{q.shift();const c=S.c[k];c.t=iso();if(y){if(!seen[k])c.b=Math.min(c.b+1,GAP.length-1);c.d=iso(seen[k]?1:GAP[c.b]);ok++}else{seen[k]=1;c.b=0;c.d=iso(1);q.push(k)}save();show()};
  row.append(btn('Показать ответ',open,'red'));const m=mic(p[0],h);if(m)row.append(m);c.append(h);
  box.replaceChildren(el('p',{cls:'lead'},`Скажи ${C.by} вслух. Осталось: ${q.length}`),c,row)};if(!total)return next();show()}
function sto(b,d){let shown=false;const list=el('ul',{cls:'story'}),q=el('div'),bs=[];
 d.s.forEach(s=>{const t=el('small',{hidden:''},s[1]);const x=el('button',{type:'button',lang,on:async()=>{t.hidden=!t.hidden;mark(x);await say(s[0],.85);x.classList.remove('play')}},s[0],t);bs.push(x);list.append(el('li',{},x))});list.hidden=true;
 const mark=x=>{bs.forEach(y=>y.classList.remove('play'));x.classList.add('play')};
 const all=async()=>{for(let i=0;i<d.s.length;i++){mark(bs[i]);const cont=await say(d.s[i][0],.85);if(!cont)return;await new Promise(r=>setTimeout(r,350))}bs.forEach(y=>y.classList.remove('play'))};
 const t=btn('Показать текст',()=>{list.hidden=false;t.remove();hint.textContent='Нажми на строку: услышишь её и увидишь перевод.'},'alt');const hint=el('p',{cls:'lead'},'Послушай два раза и попробуй угадать, о чём речь.');
 b.append(hint,el('div',{cls:'row'},btn('Слушать историю',all,'red'),t),list,q);
 const o=el('div',{cls:'opts'});shuffle(d.q[1].map((x,i)=>[x,i])).forEach(([x,i])=>{const z=el('button',{type:'button',on:()=>{const y=i==d.q[2];z.className=y?'y':'n';if(y)more.hidden=false}},x);o.append(z)});
 const more=el('div',{cls:'row'},btn('К следующему шагу',next,'red'));more.hidden=true;q.append(el('section',{},el('h3',{},d.q[0]),o,more))}
function bui(b,d){const pool=(d.p.length?d.p:Object.keys(S.c).map(k=>P[k])).filter(p=>p[0].split(' ').length>2);const use=shuffle(pool.length?pool:DAYS[0].p.filter(p=>p[0].split(' ').length>2)).slice(0,3);let i=0;const box=el('div');b.append(box);
 const show=()=>{const p=use[i],ws=p[0].split(' '),h=el('p',{cls:'heard','aria-live':'polite'}),out=el('div',{cls:'chips out'}),inn=el('div',{cls:'chips'}),nx=el('div',{cls:'row'});let mix=shuffle(ws);if(mix.join()==ws.join())mix.reverse();
  mix.forEach(w=>{const c=el('button',{type:'button',lang,on:()=>{(c.parentNode==inn?out:inn).append(c);h.textContent='';if(!inn.children.length){const y=[...out.children].map(x=>x.textContent).join(' ')==p[0];h.className='heard '+(y?'good':'bad');h.textContent=y?'Верно! Скажи вслух.':'Почти. Нажми на слово, чтобы вернуть его.';if(y){say(p[0]);[...out.children].forEach(x=>x.disabled=true);nx.replaceChildren(btn(i<use.length-1?'Следующая':'К следующему шагу',()=>{i++;i<use.length?show():next()},'red'))}}}},w);inn.append(c)});
  nx.append(btn('Пропустить',()=>{i++;i<use.length?show():next()},'alt'));box.replaceChildren(el('div',{cls:'card'},el('p',{cls:'ru'},p[1]),out,inn,h),nx)};show()}
/* 10-minute timer: counts by the clock, so it stays right while YouTube is in front */
let bell=null;
function chime(){try{navigator.vibrate&&navigator.vibrate([200,120,200]);if(!bell)return;bell.resume();[660,880,1100].forEach((h,i)=>{const o=bell.createOscillator(),g=bell.createGain(),t=bell.currentTime+i*.35;o.frequency.value=h;g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.35,t+.03);g.gain.exponentialRampToValueAtTime(.0001,t+1.1);o.connect(g).connect(bell.destination);o.start(t);o.stop(t+1.2)})}catch(e){}}
function timer(hint){const ALL=600;let left=ALL*1000,end=0,over=false,iv=0;const num=el('b',{role:'timer'}),fill=el('i'),msg=el('p',{'aria-live':'polite'}),
  b=btn('Запустить таймер',()=>end?stop():start(),'alt'),box=el('div',{cls:'timer'},num,el('div',{cls:'tl'},msg,el('div',{cls:'tb','aria-hidden':'true'},fill)),b);
 const rest=()=>end?Math.max(0,end-Date.now()):left;
 const draw=()=>{const s=Math.ceil(rest()/1000);num.textContent=Math.floor(s/60)+':'+String(s%60).padStart(2,'0');fill.style.width=100-s/ALL*100+'%'};
 const say=x=>{if(msg.textContent!=x)msg.textContent=x};
 const tick=()=>{if(!box.isConnected){clearInterval(iv);return}draw();if(end&&!rest()){clearInterval(iv);end=0;left=0;over=true;box.classList.add('over');say('10 минут прошло. Можно идти дальше или досмотреть.');b.hidden=true;chime()}};
 const start=()=>{if(over||end)return;try{bell=bell||new(window.AudioContext||window.webkitAudioContext)();bell.resume()}catch(e){}end=Date.now()+left;clearInterval(iv);iv=setInterval(tick,250);b.textContent='Пауза';say('Таймер идёт. В конце будет сигнал.');draw()};
 const stop=()=>{if(!end)return;left=rest();end=0;clearInterval(iv);b.textContent='Продолжить';say('Пауза');draw()};
 say(hint||'Таймер на 10 минут включится вместе с видео.');draw();return{box,start,stop}}
/* the player reports play and pause, the timer follows */
function follow(f,T){const h=e=>{if(!f.isConnected){removeEventListener('message',h);return}if(e.source!==f.contentWindow||e.origin!='https://www.youtube-nocookie.com')return;let s;try{s=JSON.parse(e.data)}catch(x){return}const st=s.event=='onStateChange'?s.info:s.info&&s.info.playerState;if(st===1)T.start();else if(st===2)T.stop()};
 addEventListener('message',h);f.onload=()=>f.contentWindow.postMessage(JSON.stringify({event:'listening',id:1,channel:'widget'}),'https://www.youtube-nocookie.com')}
function vid(b,d,s){const T=timer();const[id,t]=s.v||d.v;const m=Math.floor(t/60),from=t?`с ${m}:${String(t%60).padStart(2,'0')}`:'с начала';
 const f=el('div',{cls:'vid'},btn('Включить видео',()=>{T.start();const v=el('iframe',{cls:'vid',title:'Видео: '+C.name,src:`https://www.youtube-nocookie.com/embed/${id}?start=${t}&rel=0&playsinline=1&autoplay=1&enablejsapi=1&origin=${encodeURIComponent(location.origin)}`,allow:'autoplay; encrypted-media; picture-in-picture; fullscreen',allowfullscreen:'',referrerpolicy:'strict-origin-when-cross-origin'});follow(v,T);f.replaceWith(v)},'red'));
 b.append(T.box,f,el('p',{cls:'lead'},`Смотри около 10 минут, ${from}. Без русских субтитров; ${C.adj} можно включить.`),el('div',{cls:'row'},btn('Посмотрел',next,'red'),el('a',{cls:'btn alt',style:'text-decoration:none;text-align:center',target:'_blank',rel:'noopener',href:`https://www.youtube.com/watch?v=${id}&t=${t}s`,on:T.start},'Открыть в YouTube')))}
function tal(b,d){const c=el('div',{cls:'card'},el('p',{cls:'ru'},d.k[0]),el('p',{cls:'tmpl',lang},d.k[1]));
 b.append(c,el('p',{cls:'lead'},'Скажи вслух два раза. Второй раз быстрее. Не хватает слова? Скажи проще или вставь '+(lang=='en'?'немецкое.':'русское.')),el('div',{cls:'row'},btn('Сказал',next,'red')))}

function words(){const ks=Object.keys(S.c).filter(k=>P[k]);const out=[el('h1',{},'Мои фразы')];
 if(!ks.length)out.push(el('p',{cls:'lead'},'Здесь появятся фразы после первого дня.'));
 else{out.push(el('p',{cls:'lead'},'Нажми, чтобы услышать. Справа видно, когда фраза вернётся на повтор. Сначала ближайшие.'),el('div',{cls:'list'},ks.sort((a,b)=>S.c[a].d<S.c[b].d?-1:1).slice(0,150).map(k=>{const p=P[k],n=Math.round((new Date(S.c[k].d)-new Date(iso()))/864e5);return el('button',{type:'button',on:()=>say(p[0])},el('span',{'aria-hidden':'true'},p[3]),el('div',{lang},el('b',{},p[0]),el('small',{lang:'ru'},p[1])),el('em',{},n<=0?'сегодня':'через '+n+' '+plural(n,'день','дня','дней')))})))}
 const o=Object.keys(S.own);out.push(el('section',{},el('h2',{},'Добавить свою фразу'),el('p',{},'Услышал в фильме, прочитал, не хватило в разговоре? Запиши, и сайт напомнит её вовремя.'),ownForm(words),o.length?el('ul',{cls:'mine'},o.map(k=>el('li',{},S.own[k][0],' ',el('button',{type:'button','aria-label':'Удалить фразу '+S.own[k][0],on:()=>{if(confirm('Удалить фразу «'+S.own[k][0]+'»?')){delete S.own[k];delete S.c[k];delete P[k];save();words()}}},'Удалить')))):null));
 main.replaceChildren(...out)}
function why(){main.innerHTML=WHY}
function plan(){main.innerHTML=lang=='en'?PLAN:PLANDE;const r=btn('Стереть прогресс этого языка',()=>{if(confirm('Стереть все пройденные дни и фразы? Вернуть их будет нельзя.')){S=blank();save();film();go('today')}},'alt');main.append(el('div',{cls:'row'},r))}

const A=(u,t)=>`<a href="${u}" target="_blank" rel="noopener">${t}</a>`;
const WHY=`<h1>Почему это работает</h1><p class="lead">Язык учится не тогда, когда ты читаешь правило, а когда слышишь, вспоминаешь и говоришь. На этом построено каждое занятие.</p>
<section><h2>Ты вспоминаешь сам</h2><p>Когда ты достаёшь фразу из головы, память о ней крепнет сильнее, чем когда ты её перечитываешь. Поэтому сначала вопрос, потом ответ. Небольшое усилие и есть учёба.</p></section>
<section><h2>Фраза возвращается вовремя</h2><p>Новое быстро забывается. Сайт показывает фразу снова через день, потом через 4, 12, 35 и 100 дней, каждый раз реже. Так на повтор уходит несколько минут, а фраза остаётся надолго.</p></section>
<section><h2>Ты учишь фразы, а не слова</h2><p>Отдельное слово ещё надо поставить в предложение. Готовую фразу можно сказать сразу, и грамматика в ней уже правильная.</p></section>
<section><h2>Сначала слух, потом текст</h2><p>В жизни люди говорят, а не показывают субтитры. Ты слушаешь историю, угадываешь смысл и только потом открываешь текст. Видео приучает к живой скорости.</p></section>
<section><h2>Ты говоришь с первого дня</h2><p>Понимать и говорить это разные навыки. Говорить учатся, только когда говорят, пусть коротко и с ошибками.</p></section>
<section><h2>Это не скучно и недолго</h2><p>${A('https://www.cambridge.org/core/journals/studies-in-second-language-acquisition/article/relationship-between-boredom-and-second-language-achievement-a-multilevel-metaanalysis/8DBF552BDE74CC6BF1DF9ED4BB68895D','Скука связана со слабым результатом')}, а ${A('https://bibliotekanauki.pl/articles/2143606.pdf','удовольствие с хорошим')}. Поэтому здесь нет оценок и таблиц, истории смешные, а в тяжёлый день хватит пяти минут. Каждый день понемногу лучше, чем три часа раз в неделю.</p></section>
<section><h2>Откуда это известно</h2><p>Вот какие методики сравнивались и что о них говорят исследования.</p>
<div class="tw"><table><tr><th>Практика</th><th>Как работает</th><th>Что известно</th><th>В программе</th></tr>
<tr><td>Повторы с промежутками (Anki)</td><td>Вспоминаешь через 1, 4, 12, 35 дней</td><td>${A('https://link.springer.com/10.1007/s10648-020-09572-8','Сильный эффект')} против повторов подряд</td><td>Да, каждый день</td></tr>
<tr><td>Понятная речь (Dreaming Spanish, Крашен)</td><td>Много слушаешь то, что почти понятно</td><td>Основа, но одного слушания мало: за раз запоминается ${A('https://www.cambridge.org/core/product/E38E3468FD2090B1FA3051051DE8E70C','9–18 % новых слов')}</td><td>Да, 10 минут и история</td></tr>
<tr><td>Разговор</td><td>Говоришь и сразу получаешь ответ</td><td>${A('https://www.cambridge.org/core/product/78A156EE200F744F5978F99BFB073DBE','Средний или большой эффект')} по разным обзорам</td><td>Да, с первого дня; живой человек со 2-го месяца</td></tr>
<tr><td>Видео с субтитрами на том же языке</td><td>Слышишь и видишь слово вместе</td><td>${A('https://doi.org/10.1016/j.system.2013.07.013','Помогают')} пониманию и словам</td><td>Да, по желанию</td></tr>
<tr><td>Готовые фразы</td><td>Учишь кусок речи целиком</td><td>${A('https://revistas.uvigo.es/index.php/vial/article/download/3759/3227','Речь звучит увереннее')}, но исследований меньше</td><td>Да, вместо списков слов</td></tr>
<tr><td>Повтор за диктором</td><td>Говоришь сразу вслед за голосом</td><td>${A('https://ora.ox.ac.uk/objects/uuid:3104cae1-3a6b-400a-b173-de44384238d2','Помогает ритму и беглости')}, про отдельные звуки неясно</td><td>Да, на новых фразах</td></tr>
<tr><td>Грамматика</td><td>Кто-то объясняет правило</td><td>Объяснять ${A('https://www.degruyterbrill.com/document/doi/10.1075/sibil.48.18goo/html','полезнее, чем молчать')}. По Нейшну, вся работа над формой не больше ${A('https://doi.org/10.2167/illt039.0','четверти времени')}</td><td>Одна подсказка в день</td></tr>
<tr><td>Лёгкие книги</td><td>Читаешь много и просто</td><td>Эффект ${A('https://www.frontiersin.org/articles/10.3389/fpsyg.2020.00617/pdf','есть, но скромнее')}, чем обещают</td><td>С 3-го месяца</td></tr>
<tr><td>Разговор с ИИ</td><td>Собеседник, которого не стыдно</td><td>${A('https://www.cambridge.org/core/product/31847710516602398819C5E594038E7B','Средний эффект')} у диалоговых программ</td><td>Со 2-го месяца</td></tr>
<tr><td>Duolingo</td><td>Короткие игровые задания</td><td>${A('https://scholarspace.manoa.hawaii.edu/items/140c6a0c-0035-4c87-b678-a0d74dd53de3','Прогресс есть')}, но исследования в основном связаны с самой компанией</td><td>Только как добавка</td></tr>
<tr><td>Pimsleur, Michel Thomas, Петров</td><td>Аудио- или видеокурс, сразу говоришь</td><td>Независимых сравнений не нашлось, идея разумная</td><td>Идея взята, курс не нужен</td></tr>
<tr><td>Ассоциации к словам</td><td>Смешная картинка к слову</td><td>${A('https://link.springer.com/10.3758/s13421-019-00936-2','Результаты смешанные')}, уходит время</td><td>Только для упрямых слов</td></tr>
<tr><td>Стили обучения, язык во сне</td><td>«Ты визуал», «слушай ночью»</td><td>Подгонка под стиль ${A('https://pubmed.ncbi.nlm.nih.gov/26162104/','не подтверждена')}. Сон закрепляет выученное, но не учит новому</td><td>Нет</td></tr></table></div></section>`;
const RULES=`<section><h2>Три правила</h2><ol><li>Занимайся в одно и то же время. Привычке обычно нужно ${A('https://pubmed.ncbi.nlm.nih.gov/39685110/','около двух месяцев')}, а не 21 день.</li><li>В плохой день нажми «Нет сил: 5 минут». Пропустил? Просто продолжай, ничего не сгорает.</li><li>Скучное видео выключай и бери другое.</li></ol></section>
<section><h2>О сайте</h2><p>Прогресс хранится только на твоём устройстве. Уроки открываются и без интернета, видео и проверка голоса работают только с ним. При проверке голос обрабатывает сервис распознавания речи браузера. Уроки составил Claude, видео принадлежат их авторам на YouTube.</p></section>`;
const PLAN=`<h1>План на год</h1><p class="lead">Полгода готовых уроков, потом полгода живых тем. Чем дальше, тем меньше сайта и больше настоящего языка.</p>
<div class="tw"><table><tr><th>Месяц</th><th>О чём</th><th>Что добавить вне сайта</th></tr>
<tr><td>1</td><td>Знакомство, кафе, дорога, мой день, планы</td><td>Ничего, только привычка</td></tr>
<tr><td>2</td><td>Дом, здоровье, покупки, поездки</td><td>10 минут голосом с ИИ три раза в неделю</td></tr>
<tr><td>3</td><td>Погода, чувства, работа, фото и клиенты</td><td>Разговор с человеком раз в неделю</td></tr>
<tr><td>4</td><td>Истории, звонки и письма, цели, «если бы»</td><td>Простая книга уровня A2</td></tr>
<tr><td>5</td><td>Мнения, полёты и радиосвязь, заявки, живая речь</td><td>Сериал с английскими субтитрами</td></tr>
<tr><td>6</td><td>Сложные рассказы, трудные разговоры, твои темы</td><td>Два разговора в неделю</td></tr>
<tr><td>7–12</td><td>26 тем, по неделе на каждую, и твои собственные фразы</td><td>Почти всё: видео, книги, люди</td></tr></table></div>
<section><h2>Чего ждать честно</h2><p>Кембридж называет примерно ${A('https://support.cambridgeenglish.org/hc/en-gb/articles/202838506-Guided-learning-hours','90–100 часов до A1, 180–200 до A2 и 350–400 до B1')}. По 25 минут в день за год набирается около 150 часов: уверенный A1 и часть A2. По часу в день за год можно дойти до B1. Уроки говорят на темы и выше этого уровня, но знать фразу и свободно говорить это разные вещи.</p><p>Есть час? Сделай урок, потом ещё видео или разговор.</p></section>
${RULES}`;
const PLANDE=`<h1>План</h1><p class="lead">Готовые уроки немецкого пока рассчитаны на четыре недели. Дальше тот же ритм, но больше живого языка.</p>
<section><h2>Недели 1–4: завести мотор</h2><p>По 25 минут в день на этом сайте. Итог: 144 фразы для магазина, врача, ведомства, квартиры, работы и школы. В видео ты по частям посмотришь весь фильм «Nicos Weg» от Deutsche Welle.</p></section>
<section><h2>Недели 5–8: разговор</h2><ul><li>Каждый день повтор и 10–15 минут видео.</li><li>Раз в день одно дело по-немецки: спросить в магазине, позвонить, поздороваться с соседом и сказать ещё одну фразу.</li><li>Три раза в неделю 10 минут голосом с ИИ. Попроси: «Говори со мной по-немецки на уровне A1, короткими фразами, поправляй одну ошибку за раз».</li></ul></section>
<section><h2>Недели 9–12: шире</h2><ul><li>Фильм «Nicos Weg», часть A2.</li><li>Простые книги с аудио, уровень A1–A2.</li><li>Раз в неделю рассказ на диктофон, одна минута.</li></ul></section>
<section><h2>Чего ждать честно</h2><p>Гёте-институт называет ${A('https://www.goethe.de/ins/sg/de/m/kur/prf/gzsd1/inf.html','80–200 уроков по 45 минут до A1')}, то есть 60–150 часов. При 25 минутах в день это от 5 месяцев до года. Но кто живёт в Германии, слышит язык каждый день, и это помогает, если отвечать, а не только слушать. Для экзамена или справки сайта мало: нужен курс.</p></section>
${RULES}`;

/* language choice, install, transfer */
function choose(){hush();run=null;const saved=k=>read(k).done;$('#tabs').hidden=!lang;$('#film').hidden=!lang;
 main.replaceChildren(el('h1',{},'Какой язык учим?'),el('p',{cls:'lead'},'25 минут в день, с нуля. Прогресс у каждого языка свой, переключить можно в любой момент.'),el('div',{cls:'langs'},Object.keys(L).map(k=>el('button',{type:'button',on:()=>{setLang(k);go('today')}},el('b',{},k=='en'?'English':'Deutsch'),el('span',{},L[k].name),el('small',{},saved(k)?`Пройдено дней: ${saved(k)} из ${COURSES[k].length}`:k=='en'?'Год занятий: 168 уроков, потом живые темы':'Месяц занятий: магазин, врач, ведомство, работа')))));scrollTo(0,0)}
$('#lang').onclick=choose;
let promptEv=null;addEventListener('beforeinstallprompt',e=>{e.preventDefault();promptEv=e;if(view=='dev')dev()});
addEventListener('appinstalled',()=>{promptEv=null;if(view=='dev')dev()});
const APP=location.origin+location.pathname.replace(/index\.html$/,'');
const E0=Date.UTC(2026,0,1),dn=s=>s?Math.round((Date.parse(s+'T00:00:00Z')-E0)/864e5):0,nd=n=>n?new Date(E0+n*864e5).toISOString().slice(0,10):'';
const b36=(n,w)=>Math.max(0,n).toString(36).padStart(w,'0').slice(-w);
/* code: 2~en~de, each = done2.last3.vid2.first3-dayhex.cards.own ; card = due*5+box in 3 base36 chars, 000 = none */
const b64=s=>btoa(String.fromCharCode(...new TextEncoder().encode(s))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,''),un64=s=>new TextDecoder().decode(Uint8Array.from(atob(s.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0)));
const packOne=k=>{const s=read(k),ds=Object.keys(s.days).map(dn).sort((a,b)=>a-b).slice(-1500),f=ds[0]||0;let hex='';if(ds.length){const bits=Array(ds[ds.length-1]-f+1).fill(0);ds.forEach(d=>bits[d-f]=1);for(let i=0;i<bits.length;i+=4)hex+=parseInt([0,1,2,3].map(j=>bits[i+j]||0).join(''),2).toString(16)}
 let cards='';for(let i=0;i<COURSES[k].length*6;i++){const c=s.c[((i/6|0)+1)+'.'+i%6];cards+=c?b36(dn(c.d)*5+c.b,3):'000'}cards=cards.replace(/(000)+$/,'');if(cards.length%3)cards+='0'.repeat(3-cards.length%3);
 const own=Object.keys(s.own).filter(o=>s.c[o]).map(o=>[o,...s.own[o],dn(s.c[o].d),s.c[o].b]);return[b36(s.done,2),b36(dn(s.last),3),b36(s.vid,2),b36(f,3)+'-'+hex,cards,own.length?b64(JSON.stringify(own)):''].join('.')};
const pack=()=>'2~'+Object.keys(L).map(packOne).join('~');
/* links made before 27 Dec 2026 */
function unpack1(code){const m=String(code).trim().match(/(?:^|[#?&]p=)(1~[0-9a-z.~]+)\s*$/);if(!m)return null;const a=m[1].split('~').slice(1),ks=Object.keys(L);if(a.length!=ks.length)return null;const out={},n=x=>parseInt(x,36);
 for(let i=0;i<ks.length;i++){const q=a[i].match(/^([0-9a-s])\.([0-9a-z]{3})\.([0-9a-z]{2})\.((?:[0-9a-z]{3})*)\.((?:[0-9a-z]{9})*)$/);if(!q)return null;const s=blank();s.done=n(q[1]);s.last=nd(n(q[2]));s.vid=n(q[3]);(q[4].match(/.{3}/g)||[]).forEach(d=>s.days[nd(n(d))]=1);
  for(const x of q[5].match(/.{9}/g)||[]){const id=n(x.slice(0,2)),b=n(x[2]);if(id>167||b>4)return null;const c={b,d:nd(n(x.slice(3,6)))||iso()},t=nd(n(x.slice(6)));if(t)c.t=t;s.c[((id/6|0)+1)+'.'+id%6]=c}out[ks[i]]=s}return out}
function unpack(code){const m=String(code).trim().match(/(?:^|[#?&]p=)2~([\w.~-]+)\s*$/);if(!m)return unpack1(code);const a=m[1].split('~'),ks=Object.keys(L);if(a.length!=ks.length)return null;const out={},n=x=>parseInt(x,36),seen=(d,b)=>nd(Math.max(1,d-GAP[b]));
 for(let i=0;i<ks.length;i++){const q=a[i].match(/^([0-9a-z]{2})\.([0-9a-z]{3})\.([0-9a-z]{2})\.([0-9a-z]{3})-([0-9a-f]*)\.((?:[0-9a-z]{3})*)\.([\w-]*)$/);if(!q)return null;const s=blank(),max=COURSES[ks[i]].length;s.done=Math.min(n(q[1]),max);s.last=nd(n(q[2]));s.vid=n(q[3]);
  [...q[5]].forEach((h,x)=>parseInt(h,16).toString(2).padStart(4,'0').split('').forEach((b,y)=>{if(b=='1')s.days[nd(n(q[4])+x*4+y)]=1}));
  const cs=q[6].match(/.{3}/g)||[];if(cs.length>max*6)return null;cs.forEach((x,id)=>{const v=n(x);if(v){const d=v/5|0,b=v%5;s.c[((id/6|0)+1)+'.'+id%6]={b,d:nd(d)||iso(),t:seen(d,b)}}});
  if(q[7])try{for(const o of JSON.parse(un64(q[7]))){if(!/^o[0-9a-z]{6,12}$/.test(o[0])||typeof o[1]!='string'||typeof o[2]!='string'||!(o[3]>=0&&o[3]<1e5)||!(o[4]>=0&&o[4]<GAP.length))return null;s.own[o[0]]=[o[1].slice(0,120),o[2].slice(0,120)];s.c[o[0]]={b:o[4]|0,d:nd(o[3]|0)||iso(),t:seen(o[3]|0,o[4]|0)}}}catch(e){return null}
  out[ks[i]]=s}return out}
function merge(a,b){const s={done:Math.max(a.done,b.done),last:a.last>b.last?a.last:b.last,vid:Math.max(a.vid,b.vid),days:{...a.days,...b.days},c:{...a.c},own:{...a.own,...b.own}};
 for(const k in b.c){const x=a.c[k],y=b.c[k];if(!x||(y.t||'')>(x.t||'')||((y.t||'')==(x.t||'')&&y.d<x.d))s.c[k]=y}return s}
function take(code){const got=unpack(code);if(!got)return'Код не подошёл. Скопируй ссылку целиком.';const ks=Object.keys(got).filter(k=>got[k].done||Object.keys(got[k].c).length);if(!ks.length)return'В этой ссылке ещё нет прогресса.';
 if(!confirm('Добавить прогресс с другого устройства? '+ks.map(k=>L[k].name+': '+got[k].done+' из '+COURSES[k].length).join(', ')+'. Если это не твой прогресс, нажми «Отмена».'))return'Ничего не изменено.';
 ks.forEach(k=>localStorage.setItem(L[k].key,JSON.stringify(merge(read(k),got[k]))));setLang(lang&&ks.includes(lang)?lang:ks[0]);return''}
async function giveProgress(out){const url=APP+'#p='+pack();if(url.length<3900)return give({title:'Мой прогресс, Кадр за кадром',url},out,'Ссылка скопирована. Вставь её на другом устройстве.');
 const f=new File([url],'progress.txt',{type:'text/plain'});if(navigator.canShare&&navigator.canShare({files:[f]})){try{await navigator.share({files:[f]});return}catch(e){if(e.name=='AbortError')return}}const a=el('a',{href:URL.createObjectURL(f),download:'progress.txt'});document.body.append(a);a.click();a.remove();out.textContent='Прогресса уже много, поэтому сохранён файл progress.txt. Отправь его себе и открой на другом устройстве кнопкой «Выбрать файл».'}
async function give(data,out,done){if(navigator.share){try{await navigator.share(data);return}catch(e){if(e.name=='AbortError')return}}try{await navigator.clipboard.writeText(data.url);out.textContent=done}catch(e){out.replaceChildren('Скопируй вручную: ',el('textarea',{readonly:'',rows:'3','aria-label':'Ссылка'},data.url))}}
function dev(){const o1=el('p',{cls:'heard','aria-live':'polite'}),o2=el('p',{cls:'heard','aria-live':'polite'}),o3=el('p',{cls:'heard bad','aria-live':'polite'}),inp=el('input',{type:'text',id:'code',autocomplete:'off',placeholder:'Вставь ссылку сюда'});
 const inst=matchMedia('(display-mode: standalone)').matches||navigator.standalone;
 main.replaceChildren(el('h1',{},'Телефон, планшет, родные'),
 el('section',{},el('h2',{},'Установить'),inst?el('p',{},'Уже установлено на этом устройстве.'):promptEv?el('div',{cls:'row'},btn('Установить на это устройство',async()=>{const e=promptEv;promptEv=null;e.prompt();await e.userChoice;dev()},'red')):el('ul',{},el('li',{},'Android: открой ссылку в Chrome, нажми ⋮ и «Добавить на главный экран».'),el('li',{},'iPhone: открой ссылку в Safari, нажми «Поделиться» и «На экран Домой».'))),
 el('section',{},el('h2',{},'Отправить родным'),el('p',{},'Твой прогресс в эту ссылку не попадает. Каждый учится на своём устройстве, сам выбирает язык и начинает с первого дня.'),el('div',{cls:'row'},btn('Поделиться сайтом',()=>give({title:'Кадр за кадром: английский и немецкий с нуля',url:APP},o1,'Ссылка скопирована.'))),o1),
 el('section',{},el('h2',{},'Перенести прогресс на другое устройство'),el('ol',{},el('li',{},'Здесь нажми кнопку и отправь ссылку себе, например в «Избранное» в Telegram.'),el('li',{},'На другом устройстве вставь её в поле ниже или просто открой.'),el('li',{},'Прогресс сложится: пройденные дни и фразы не пропадут ни там, ни там.')),el('div',{cls:'row'},btn('Отправить мой прогресс',()=>giveProgress(o2),'red')),o2,
 el('label',{for:'code',cls:'lbl'},'Принять прогресс'),inp,el('div',{cls:'row'},btn('Добавить',()=>{const e=take(inp.value);if(e)o3.textContent=e;else go('today')},'alt'),btn('Выбрать файл',()=>{const f=el('input',{type:'file',accept:'.txt,text/plain'});f.onchange=async()=>{if(!f.files[0])return;const e=take(await f.files[0].text());if(e)o3.textContent=e;else go('today')};f.click()},'alt')),o3,el('p',{cls:'warn'},'Это не автоматически: после занятий на одном устройстве отправь ссылку на другое. Не пересылай эту ссылку родным, у них должен быть свой прогресс.')))}

function boot(){let k=null;try{k=localStorage.getItem('lang28')}catch(e){}if(!L[k])k=read('en').done||Object.keys(read('en').c).length?'en':null;if(k)setLang(k);
 if(/^#p=/.test(location.hash)){const h=location.hash;history.replaceState(null,'',APP);const e=take(h);if(e)alert(e)}
 lang?go('today'):choose()}
addEventListener('hashchange',()=>/^#p=/.test(location.hash)&&boot());
boot();
if(synth)setTimeout(()=>{pick();late=true;if(lang&&!voice&&view=='today'&&$('.steps'))home()},2500);
if('serviceWorker'in navigator&&location.protocol=='https:')navigator.serviceWorker.register('sw.js');
