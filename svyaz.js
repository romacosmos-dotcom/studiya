/* Связь страниц со студией на Маке, когда они открыты на телефоне. Имена те же, что в okno/svyaz.js, поэтому страницы одни и те же.
   Мак кладёт в закрытый ящик картину студии: списки, планы, картинки, лёгкие видео. Телефон читает её сам, даже когда Мак выключен. Просьбы уходят в тот же ящик и ждут там Мака.
   Всё зашифровано. Код с экрана Мака (пропуск и ключи) лежит на телефоне: в памяти студии внутри Telegram и в его защищённом хранилище. Картина закрыта общим ключом, просьбы этого телефона его личным.
   Мак отключил этот телефон: пропуск перестаёт действовать, и страница стирает код и всё скачанное. */
import*as Y from'./yashchik.js?v=6adf2ee1';import{naSnimke}from'./kod.js?v=6adf2ee1';
const $=s=>document.querySelector(s),el=(t,o={},...d)=>{const e=Object.assign(document.createElement(t),o);e.append(...d);return e},est=globalThis.TelegramWebviewProxy;
/* ---------- разговор с Telegram ---------- */
const slushayut=new Map,skazat=(chto,d={})=>{try{est?.postEvent(chto,JSON.stringify(d))}catch{}};
function prishlo(chto,d){if(typeof d==='string')try{d=JSON.parse(d)}catch{}const f=slushayut.get(d?.req_id)||slushayut.get(chto);f?.(chto,d||{})}
globalThis.Telegram={WebView:{receiveEvent:prishlo}};globalThis.TelegramGameProxy={receiveEvent:prishlo};globalThis.TelegramGameProxy_receiveEvent=prishlo;
const sprosit=(chto,d)=>new Promise(da=>{const req_id=crypto.randomUUID(),t=setTimeout(()=>f('net'),2500),f=(c,o={})=>{clearTimeout(t);slushayut.delete(req_id);da({ok:/_(saved|received)$/.test(c),value:o.value})};slushayut.set(req_id,f);if(!est)return f('net');skazat(chto,{...d,req_id})});
const glavnaya=!/\/(hod|rolik)\.html$/.test(location.pathname);
skazat('web_app_ready');skazat('web_app_expand');skazat('web_app_setup_swipe_behavior',{allow_vertical_swipe:false});for(const x of['header','background'])skazat(`web_app_set_${x}_color`,{color:'#0b0a0b'});
skazat('web_app_setup_back_button',{is_visible:!glavnaya});slushayut.set('back_button_pressed',()=>{location.href='./'});
const uberech=da=>skazat('web_app_setup_closing_behavior',{need_confirmation:da});
/* ---------- память ---------- */
const mestno={vzyat:k=>{try{return JSON.parse(localStorage.getItem(k))}catch{return null}},polozhit:(k,v)=>{try{v==null?localStorage.removeItem(k):localStorage.setItem(k,JSON.stringify(v))}catch{}}};
/* Код лежит в двух местах: в памяти самой студии и в хранилище Telegram. Раньше, если Telegram сказал «сохранил», вторую копию стирали, и стоило ему промолчать или потерять код, студия просила навести телефон заново. */
async function vzyatKod(){const m=mestno.vzyat('yashchik');if(m)return m;for(let i=0;i<3;i++){const o=await sprosit('web_app_secure_storage_get_key',{key:'yashchik'});if(o.value){mestno.polozhit('yashchik',o.value);return o.value}if(o.ok||!est)break}return''}
async function sohranitKod(v){mestno.polozhit('yashchik',v);await sprosit('web_app_secure_storage_save_key',{key:'yashchik',value:v})}
/* Всё, что уже скачано, лежит на телефоне в том же закрытом виде: второй раз не качаем, а без интернета есть что показать. */
const baza=new Promise(da=>{try{const r=indexedDB.open('studiya',1);r.onupgradeneeded=()=>r.result.createObjectStore('shifr');r.onsuccess=()=>da(r.result);r.onerror=()=>da(null)}catch{da(null)}});
/* Телефон отключили или код сменили: на нём не должно остаться ничего. */
async function steret(){for(const x of['yashchik','prosby','fayl','uzhe','oklik'])mestno.polozhit(x,null);await sprosit('web_app_secure_storage_save_key',{key:'yashchik',value:''});await kesh.pribrat(new Set)}
const sBazoy=async(vid,f)=>{const b=await baza;if(!b)return;return new Promise(da=>{try{const r=f(b.transaction('shifr',vid).objectStore('shifr'));r.onsuccess=()=>da(r.result);r.onerror=()=>da()}catch{da()}})};
const kesh={vzyat:k=>sBazoy('readonly',s=>s.get(k)),polozhit:(k,v)=>sBazoy('readwrite',s=>s.put(v,k)),async pribrat(nado){for(const k of await sBazoy('readonly',s=>s.getAllKeys())||[])if(!nado.has(k))await sBazoy('readwrite',s=>s.delete(k))}};

/* ---------- картина студии ---------- */
let zapros,k,lich,ya='',otkaz=0,vidnoSet,g=null,vetkaS='',zhiv=null,set=true,oklik='',oklikKogda=0,gruzim=false;
const uvidel=new Promise(da=>{vidnoSet=da}),zhdut=new Set,slushateli=new Set,novoe=ms=>new Promise(da=>{const f=()=>{clearTimeout(t);zhdut.delete(f);da()},t=ms&&setTimeout(f,ms);zhdut.add(f)}),razdat=()=>{for(const f of[...zhdut])f();for(const f of slushateli)f()};
async function prinyat(b,vetka){const n=JSON.parse(new TextDecoder().decode(await Y.razzhat(await Y.otkrytPachku(k,'kartina',b))));
  if(g&&n.kogda<g.kogda)return;g=n;vetkaS=vetka;if(Date.now()-n.kogda<60000)zhiv=true;otvetili();razdat()}
async function krug(){const nachalo=Date.now(),v=await Y.vetki(zapros,{raz:2});set=true;otkaz=0;vidnoSet();
  if(v.get('s')&&v.get('s')!==vetkaS){const b=await Y.uporno(()=>zapros('GET','contents/kartina?ref='+v.get('s'),null,true));
    /* не открылась нашим ключом. Раньше открывалась: на Маке сменили код. Ни разу не открывалась: код только что навели, а Мак ещё не положил новую */
    const nasha=await Y.otkrytPachku(k,'kartina',b).then(()=>true,()=>false);if(!nasha&&g)throw Object.assign(Error('код сменили'),{kod:401,klyuch:true});if(!nasha)vetkaS=v.get('s');else{await prinyat(b,v.get('s'));await kesh.polozhit('kartina',b)}
    if(nasha&&!krug.pribrano){krug.pribrano=true;kesh.pribrat(new Set(['kartina',...Object.values(g.pachki),...Object.values(g.fayly).flatMap(f=>f.kuski||[])]))}}
  /* Оклик: пустая ветка p/…, Мак убирает её сразу, как увидит. Не убрал за 15 секунд, значит, он выключен или спит. */
  const p=[...v.keys()].find(x=>x.startsWith('p/'));
  if(oklik&&!v.has(oklik)&&nachalo>oklikKogda+2000){oklik='';zhiv=true}
  else if(!oklik&&p){oklik=p;oklikKogda=Date.now()}
  else if(!oklik&&v.get('main')&&!(Date.now()-mestno.vzyat('oklik')<(ochered().some(x=>x.ushla&&nachalo-x.ushla>15000)?30000:150000))){oklik='p/'+Y.novyyNomer();oklikKogda=Date.now();mestno.polozhit('oklik',oklikKogda);await Y.vetka(zapros,oklik,v.get('main'))}
  if(oklik&&Date.now()-oklikKogda>15000)zhiv=false;
  for(const x of ochered())if(!x.ushla)await ushla(x);else if(g&&nachalo>x.ushla+10000&&!v.has('t/'+x.id)&&!g.otvety[x.id]){ubratIzOcheredi(x.id);soobshchit('Одна просьба не выполнилась. Посмотри на ролик и отправь её ещё раз.')}
  uberech(gruzim||ochered().some(x=>!x.ushla));stroka()}
async function slushat(){for(;;){if(document.hidden)await new Promise(da=>document.addEventListener('visibilitychange',da,{once:true}));
    /* отказ проверяем три раза: у GitHub бывают сбои, а стёртое придётся наводить заново */
    try{await krug()}catch(e){if([401,404].includes(e.kod)){if(e.klyuch||++otkaz>2)return netPropuska(e);await Y.spat(1500);continue}if(!e.kod){set=false;vidnoSet();stroka()}else console.error(e)}
    await Promise.race([Y.spat(ochered().length||oklik?3000:5000),new Promise(da=>{slushat.tolknut=da})])}}

/* ---------- просьбы: лежат на телефоне, пока не уйдут, и в ящике, пока Мак не ответит ---------- */
const ochered=()=>mestno.vzyat('prosby')||[],ubratIzOcheredi=id=>mestno.polozhit('prosby',ochered().filter(x=>x.id!==id)),vputi=new Map,otvety=new Map;
function ushla(x){if(!vputi.has(x.id))vputi.set(x.id,Y.otpravit({zapros,k:lich,kuda:'t',id:x.id,opis:{chto:'prosba',put:x.put,telo:x.telo}}).then(()=>{mestno.polozhit('prosby',ochered().map(y=>y.id===x.id?{...y,ushla:Date.now()}:y));slushat.tolknut?.()}).finally(()=>vputi.delete(x.id)));return vputi.get(x.id)}
function otvetili(){for(const x of ochered()){const o=g.otvety[x.id];if(!o)continue;ubratIzOcheredi(x.id);if(otvety.has(x.id))otvety.set(x.id,o);else if(o.kod>=400)soobshchit('Просьба не выполнилась: '+o.otvet.oshibka)}}
async function poslat(put,telo){const id=Y.novyyNomer(),s=Date.now();mestno.polozhit('prosby',[...ochered(),{id,put,telo,kogda:s}]);otvety.set(id,null);pilyulya('Отправляю на Мак');
  try{const u=ushla({id,put,telo});try{if(await Promise.race([u,Y.spat(8000).then(()=>'dolgo')])==='dolgo'){u.catch(()=>{});return{zhdet:true}}}catch(e){if(e.kod){ubratIzOcheredi(id);throw Error(slovami(e))}return{zhdet:true}}
    pilyulya('Отправлено, жду ответа Мака');while(!otvety.get(id)&&!(Date.now()-s>(zhiv===false?1500:16000)))await novoe(1000);
    const o=otvety.get(id);if(!o)return{zhdet:true};if(o.kod>=400)throw Error(o.otvet.oshibka);return o.otvet}
  finally{otvety.delete(id);pilyulya('');razdat()}}
/* Пока ответа нет, просьба видна там же, где будет её дело. */
const CHTO={soglasen:'Согласие на план',zamechanie:'Замечание к плану',dalshe:'Просьба продолжить',ostanovit:'Просьба остановить',temp:'Другой темп',potolok:'Новый потолок',bez_zvuka:'Просьба собрать без музыки'};
const gde=x=>!x.ushla?'Нет интернета, просьба ещё в телефоне. Не закрывай студию или открой её снова, когда интернет появится.':(zhiv===false?'Мак выключен или спит. Возьмётся, как только будет на связи.':Date.now()-x.ushla<20000?'Мак сейчас заберёт.':'Лежит в ящике и ждёт Мака.')+' Студию можно закрыть.';
const kratko=x=>!x.ushla?'Ещё в телефоне, нет интернета':zhiv===false?'Ждёт, пока включится Мак':'Отправлено, ждёт Мака';
const vRabote=()=>ochered().filter(x=>!otvety.has(x.id)||zhiv===false);
function nalozhit(put,o){const p=new URLSearchParams(put.split('?')[1]).get('p'),L=vRabote();
  for(const x of L)if(x.put==='/api/razreshit'){const z=o.zhdut?.find(z=>z.id===x.telo.id);if(z)z.v_puti=kratko(x)}
  if(put==='/api/dom'){const r=o.roliki,pusto={kod:'',metka:'',dlina:0,kadr:'',slova:'',shag:'',delo:'',sostoyanie:'v_puti'};
    for(const x of L){const q=r.find(y=>y.kod===x.telo.p);if(x.put==='/api/novyy')r.unshift({...pusto,imya:'Новый ролик',data:x.kogda/1000,v_puti:kratko(x)});
      else if(x.telo.chto==='temp'&&q?.sostoyanie==='gotov')r.unshift({...pusto,imya:q.imya,metka:'в другом темпе',data:x.kogda/1000,v_puti:kratko(x)});
      else if(x.put==='/api/hod'&&q){q.sostoyanie='v_puti';q.v_puti=kratko(x)}}}
  if(put.startsWith('/api/hod')){o.seychas=Date.now()/1000;const x=L.findLast(y=>y.put==='/api/hod'&&y.telo.p===p);if(x&&o.sostoyanie!=='gotov'){o.v_puti=`${CHTO[x.telo.chto]}. ${gde(x)}`;o.ne_ushla=!x.ushla}}
  if(put.startsWith('/api/proekt'))o.proekty=o.proekty.filter(x=>g.get['/api/proekt?p='+encodeURIComponent(x.kod)]);          /* в списке только то, что здесь откроется */
  if(put.startsWith('/api/proekt'))for(const x of L.filter(y=>y.put==='/api/pravka'&&y.telo.p===p)){const{tekst,t,do:d,mesto}=x.telo;o.lenta.push({kto:'ya',t:+t.toFixed(2),...(d?{do:d}:{}),...(mesto?{mesto}:{}),tekst,vputi:x.id});o.idet||='Правка в пути. '+gde(x)}
  return o}
const kak=put=>{const[a,b='']=put.split('?'),s=new URLSearchParams,v=[];for(const[x,y]of new URLSearchParams(b))['p','t','kod'].includes(x)?s.set(x,y):v.push(x==='v'?y:x);return{put:a+(String(s)?'?'+s:''),v:v.join()}};
async function prosba(put,telo){await gotova;if(put==='/api/novyy')mestno.polozhit('uzhe',uzhe().filter(x=>![telo.syomka,...telo.obrazcy].includes(x.nomer)));if(telo)return poslat(put,telo);
  if(put.startsWith('/api/idet')){const o=await prosba(put.replace('idet','proekt')),z=o.lenta.findLast(x=>x.kto==='claude');return{idet:o.idet,otvet:z?{na:z.na,versiya:z.versiya,vidno:z.vidno,t:z.t}:{}}}
  const o=g.get[kak(put).put];if(!o)throw Error('этого на телефоне ещё нет. Мак пришлёт, когда будет на связи');return nalozhit(put,structuredClone(o))}

/* ---------- картинки и видео ---------- */
const pachki=new Map,adresa=new Map,shifr=async sha=>{let b=await kesh.vzyat(sha);if(!b){b=await Y.izYashchika(zapros)(sha);kesh.polozhit(sha,b)}return b};
const mb=b=>(b/1e6).toLocaleString('ru',{maximumFractionDigits:0});
async function url(f,hod){const kl=f.kuski?f.id:`${g.pachki[f.a]}|${f.s}`;if(!adresa.has(kl))adresa.set(kl,(async()=>{
    if(!f.kuski){const sha=g.pachki[f.a];if(!pachki.has(sha))pachki.set(sha,shifr(sha).then(b=>Y.otkrytPachku(k,f.a,b)));return URL.createObjectURL(new Blob([(await pachki.get(sha)).subarray(f.s,f.s+f.d)],{type:f.tip}))}
    const b=[];await Y.zabrat({zapros,k,kuda:'m',o:f,shifr,polozhit:x=>{b.push(x)},hod:(a,v)=>hod?.(`Загружаю видео: ${mb(a)} из ${mb(v)} МБ`)});return URL.createObjectURL(new Blob(b,{type:f.tip}))})().catch(e=>{adresa.delete(kl);pachki.clear();throw e}));return adresa.get(kl)}
async function vid(e,put,{malo,hod}={}){if(e.alt&&!e.src){e.dataset.alt=e.alt;e.alt=''}await gotova;const q=kak(put),moy=e.nomerVida=(e.nomerVida||0)+1;let f;
  for(let raz=0;;){while(!((f=g.fayly[(malo?'m:':'')+q.put])&&f.d!==0&&(!q.v||f.v===q.v))){hod?.(zhiv===false?'Видео приедет, когда Мак будет на связи':'Видео едет с Мака');await novoe();if(e.nomerVida!==moy||!e.isConnected)return}
    try{const a=await url(f,hod);if(e.nomerVida===moy){hod?.('');e.src=a;if(e.dataset.alt)e.alt=e.dataset.alt}return}catch(x){if(++raz>3){hod?.('Видео не загрузилось. Открой страницу ещё раз.');return}await Y.spat(2000*raz)}}}

/* ---------- съёмка и образец ---------- */
const VIDEO=/\.(mp4|mov|m4v|webm|mkv)$/i,KART=/\.(jpe?g|png|webp|hei[cf])$/i,GOLOS=/\.(m4a|mp3|wav|aac|og[ga]|opus|flac|caf|aiff?|amr|3gp|wma|qta)$/i;
const dlina=f=>new Promise(da=>{const v=document.createElement('video'),u=URL.createObjectURL(f),t=setTimeout(()=>da(0),6000);v.preload='metadata';v.muted=true;v.playsInline=true;v.onloadedmetadata=()=>{clearTimeout(t);da(Number.isFinite(v.duration)?v.duration:0);URL.revokeObjectURL(u)};v.onerror=()=>{clearTimeout(t);da(0)};v.src=u});
const heks=async b=>[...new Uint8Array(await crypto.subtle.digest('SHA-256',b))].map(x=>x.toString(16).padStart(2,'0')).join('');
/* Что уже дошло до ящика, но в ролик ещё не взято. Мак хранит такое сутки: закрыли студию до «Сделать план», второй раз то же видео не отправляем. */
const uzhe=()=>(mestno.vzyat('uzhe')||[]).filter(x=>Date.now()-x.kogda<72e6);
async function fayl(f,vid,hod){await gotova;const golos=vid==='syomka'&&GOLOS.test(f.name);if(!(VIDEO.test(f.name)||golos||vid==='obrazec'&&KART.test(f.name)))throw Error(vid==='syomka'?'нужно видео или запись голоса: mp4, mov, m4a, mp3, wav':'подойдёт видео или картинка');
  const dl=VIDEO.test(f.name)||golos?await dlina(f):0;if(vid==='syomka'&&dl&&!(dl>=3&&dl<=600))throw Error((golos?'запись':'съёмка')+' должна быть от 3 секунд до 10 минут');
  /* имя у одного и того же видео айфон каждый раз даёт новое, поэтому узнаём его по размеру и началу */
  const znak=await heks(await f.slice(0,65536).arrayBuffer()),kl='fayl',bylo=mestno.vzyat(kl),pamyat={x:bylo?.znak===vid+f.size+znak?bylo:null,vzyat(){return this.x},polozhit(x){this.x=x;mestno.polozhit(kl,{...x,znak:vid+f.size+znak})}};
  const est=uzhe().find(x=>x.znak===vid+f.size+znak);if(est){hod(1);return{gotov:true,nomer:est.nomer,imya:f.name,dlina:dl}}gruzim=true;uberech(true);
  try{const shlyu=()=>Y.otpravit({zapros,k:lich,kuda:'t',razmer:f.size,kusok:async(a,b)=>new Uint8Array(await f.slice(a,b).arrayBuffer()),opis:{chto:'fayl',vid,imya:f.name},pamyat,hod:(a,b)=>hod(a/b)}),id=await shlyu().catch(e=>{if(e.kod!==422||!pamyat.x)throw e;pamyat.x=null;mestno.polozhit(kl,null);return shlyu()});          /* 422: куски прежней попытки GitHub уже убрал, отправляем заново */
    mestno.polozhit(kl,null);slushat.tolknut?.();
    const nomer=(await heks(new TextEncoder().encode(`${vid}|${f.name}|${f.size}|${id}`))).slice(0,12);mestno.polozhit('uzhe',[...uzhe(),{znak:vid+f.size+znak,nomer,kogda:Date.now()}].slice(-6));return{gotov:true,nomer,imya:f.name,dlina:dl}}
  catch(e){throw e.kod?Error(slovami(e)):e}finally{gruzim=false;uberech(ochered().some(x=>!x.ushla))}}

/* ---------- строка о связи и экран с кодом ---------- */
function pilyulya(t){let p=$('#otpravka');if(!t)return p?.remove();if(!p){p=el('p',{id:'otpravka'});p.setAttribute('role','status');document.body.append(p)}p.textContent=t}
const polosa=el('p',{id:'svyaz',hidden:true});polosa.setAttribute('role','status');document.body.prepend(polosa);let skazano='';
const vremya=t=>new Date(t).toLocaleString('ru',{...(new Date(t).toDateString()===new Date().toDateString()?{}:{day:'numeric',month:'long'}),hour:'2-digit',minute:'2-digit'});
function stroka(){const srok=g?.sroki?.[ya],dn=srok?(Date.parse(srok.replace(' UTC','Z').replace(' ','T'))-Date.now())/864e5:99,t=skazano||(!set?'Нет интернета. Показываю, что было':zhiv===false?`Мак выключен или спит. Показываю, что было ${g?vremya(g.kogda):'раньше'}, просьбы его подождут. Без зарядки он засыпает через минуту.`:dn<5?`Пропуск кончится ${vremya(Date.now()+dn*864e5)}. Смени его на Маке: в окне студии нажми вверху «Телефон».`:'');if(polosa.textContent!==t){polosa.textContent=t;polosa.hidden=!t}}
function soobshchit(t){skazano=t;stroka()}polosa.onclick=()=>{skazano='';stroka()};
const slovami=e=>e.klyuch?'На Маке сменили код студии. Открой там окно студии, нажми вверху «Телефон» и наведи камеру на новый код.':e instanceof TypeError||e.name==='AbortError'?'GitHub не отвечает. Проверь интернет на телефоне и попробуй ещё раз.':e.kod===401?'Этот телефон отключён, или его пропуск кончился. Чтобы подключить, открой на Маке окно студии, нажми вверху «Телефон» и наведи камеру на новый код.':e.kod===404||e.kod===403?'Пропуск не открывает ящик. Проверь его: на Маке в окне студии нажми вверху «Телефон».':e.message;
/* Код берём камерой Telegram или со снимка из галереи. Снимок разбирает сама страница, он никуда не уходит. */
function ekran(slovo){return new Promise(da=>{const b=el('button',{type:'button',className:'glav',textContent:'Навести на код'}),v=el('button',{type:'button',className:'vtor',textContent:'Выбрать снимок кода'}),f=el('input',{type:'file',accept:'image/*',hidden:true}),o=el('p',{className:'beda',textContent:slovo||''}),s=el('section',{id:'kod'},el('h1',{textContent:'Студия'}),el('p',{textContent:'Открой на Маке окно студии, нажми вверху «Телефон» и наведи камеру на код. Это нужно один раз, пока не кончится пропуск.'}),b,v,f,el('p',{className:'melko',textContent:'Снимок с кодом потом удали: по нему студию откроет любой.'}),o);o.setAttribute('role','alert');document.body.append(s);
    let zanyat=false;const rabota=t=>{zanyat=!!t;b.disabled=v.disabled=!!t;b.textContent=t||'Навести на код'},neTot='Это не тот код. Нужен тот, что на Маке: в окне студии нажми вверху «Телефон», потом «Показать код».';
    const prinyat=async kod=>{const m=Y.razobrat(kod);if(!m){rabota();return o.textContent=neTot}o.textContent='';rabota('Проверяю связь');try{await Y.vetki(Y.setka(m));await steret();await sohranitKod(kod);mestno.polozhit('pochemu',null);s.remove();da(kod)}catch(e){o.textContent=slovami(e);rabota()}};
    b.onclick=()=>{o.textContent='';if(!est)return o.textContent='Камера откроется, если зайти сюда из Telegram на телефоне.';
      slushayut.set('qr_text_received',(_,d)=>{if(zanyat)return;if(!Y.razobrat(d.data))return o.textContent=neTot;skazat('web_app_close_scan_qr_popup');slushayut.delete('qr_text_received');prinyat(d.data)});
      skazat('web_app_open_scan_qr_popup',{text:'Наведи на код на экране Мака'})};
    v.onclick=()=>{o.textContent='';f.click()};
    f.onchange=async()=>{const x=f.files[0];f.value='';if(!x||zanyat)return;o.textContent='';rabota('Ищу код на снимке');let kod='';try{kod=await naSnimke(x)}catch{rabota();return o.textContent='Этот файл не открывается как картинка. Выбери снимок экрана или фото.'}
      if(!kod){rabota();return o.textContent='Не вижу кода на этом снимке. Нужен снимок, где код виден целиком, ровно и без бликов.'}prinyat(kod)}})}
async function netPropuska(e){document.body.replaceChildren();mestno.polozhit('pochemu',slovami(e));await steret();location.replace('./')}

async function otkryt(){let v=await vzyatKod();if(!Y.razobrat(v||''))v=await ekran(mestno.vzyat('pochemu')||'');const m=Y.razobrat(v);zapros=Y.setka(m);k=await Y.klyuch(m.klyuch);lich=await Y.klyuch(m.lichnyy);ya=m.kto;
  /* скачанное раньше показываем, когда GitHub принял пропуск или когда связи нет: отключённый телефон не должен мелькнуть списком */
  const b=await kesh.vzyat('kartina');slushat();if(b){await Promise.race([uvidel,Y.spat(4000)]);if(!g&&!otkaz)await prinyat(b,'').catch(()=>{})}
  if(!g){const t=setTimeout(()=>soobshchit('Мак ещё не прислал студию. Проверь, что он включён и окно на нём открыто.'),12000);while(!g)await novoe();clearTimeout(t);soobshchit('')}}
const gotova=otkryt();
globalThis.Svyaz={telefon:true,get ya(){return ya},gotova,prosba,fayl,vid,naNovoe:f=>slushateli.add(f),
  adres:put=>{const[a,b]=put.split('?');return b?(a==='/hod'?'hod.html?':'rolik.html?')+b:'./'},pereyti:put=>{location.href=Svyaz.adres(put)},
  skachat:async P=>(await prosba('/api/poslat',{p:P.kod})).zhdet?'Просьба принята. Файл придёт в чат с ботом, как только появится связь с Маком.':'Файл придёт в чат с ботом через минуту-две. Он идёт через Telegram, без шифра студии.'};
