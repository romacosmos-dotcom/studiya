/* Проба связи: телефон кладёт зашифрованное видео в ящик, Мак забирает и возвращает. Пропуск и ключ приходят с экрана Мака кодом и лежат в защищённом хранилище телефона. */
import*as Y from'./yashchik.js';
const $=s=>document.querySelector(s),est=globalThis.TelegramWebviewProxy||globalThis.external?.notify,hesh=new URLSearchParams(location.hash.slice(1));
/* ---------- разговор с Telegram ---------- */
const zhdut=new Map,skazat=(chto,d={})=>{try{globalThis.TelegramWebviewProxy?globalThis.TelegramWebviewProxy.postEvent(chto,JSON.stringify(d)):globalThis.external?.notify?.(JSON.stringify({eventType:chto,eventData:d}))}catch{}};
function prishlo(chto,d){if(typeof d==='string')try{d=JSON.parse(d)}catch{}const f=zhdut.get(d?.req_id)||zhdut.get(chto);f?.(chto,d||{})}
globalThis.Telegram={WebView:{receiveEvent:prishlo}};globalThis.TelegramGameProxy={receiveEvent:prishlo};globalThis.TelegramGameProxy_receiveEvent=prishlo;
const sprosit=(chto,d)=>new Promise(da=>{const req_id=crypto.randomUUID(),t=setTimeout(()=>f('net'),2500),f=(c,o={})=>{clearTimeout(t);zhdut.delete(req_id);da({ok:/_(saved|received)$/.test(c),value:o.value})};zhdut.set(req_id,f);if(!est)return f('net');skazat(chto,{...d,req_id})});
skazat('web_app_ready');skazat('web_app_expand');skazat('web_app_setup_swipe_behavior',{allow_vertical_swipe:false});
const uberech=da=>skazat('web_app_setup_closing_behavior',{need_confirmation:da});
/* ---------- память ---------- */
const mestno={vzyat:k=>{try{return localStorage.getItem(k)}catch{return null}},polozhit:(k,v)=>{try{v==null?localStorage.removeItem(k):localStorage.setItem(k,v);return true}catch{return false}}};
const vzyatKod=async()=>(await sprosit('web_app_secure_storage_get_key',{key:'yashchik'})).value||mestno.vzyat('yashchik');
async function sohranitKod(v){if((await sprosit('web_app_secure_storage_save_key',{key:'yashchik',value:v})).ok){mestno.polozhit('yashchik',null);return'в защищённом хранилище'}return mestno.polozhit('yashchik',v)?'в памяти страницы':'нигде'}
/* ---------- экран ---------- */
const pokaz=(...k)=>{for(const s of['kod','proba','hod','itog'])$('#'+s).hidden=!k.includes(s)},beda=t=>{$('#beda').hidden=!t;$('#beda').textContent=t||''};
const mb=b=>(b/1e6).toLocaleString('ru',{maximumFractionDigits:b<1e7?1:0})+' МБ',sek=s=>s<90?`${Math.round(s)} с`:`${Math.floor(s/60)} мин ${Math.round(s%60)} с`;
let ochered=0; /* ушли от ожидания, значит, старый ответ на экран не лезет */
function hod(t,a=0,b=0,nachalo=0){$('#inoe').hidden=true;$('#chto').textContent=t;$('#polosa').hidden=!b;$('#polosa').value=b?a/b:0;$('#skolko').textContent=b?`${mb(a)} из ${mb(b)}${nachalo&&a?`, ${mb(a/Math.max(1,(Date.now()-nachalo)/1000))} в секунду`:''}`:''}
const net=n=>{if(n>1)$('#skolko').textContent='Связь прервалась, пробую ещё раз'};
const slovami=e=>e instanceof TypeError||e.name==='AbortError'?'GitHub не отвечает. Проверь интернет на телефоне и попробуй ещё раз.':e.kod===401?'Пропуск больше не действует. Открой на Маке страницу «Телефон» и наведи на новый код.':e.kod===404||e.kod===403?'Пропуск не открывает ящик. Открой на Маке страницу «Телефон» и проверь пропуск.':e.message+'.';
let zapros,k,hranit='';
async function podklyuchit(v){const d=Y.razobrat(v);if(!d)return false;zapros=Y.setka(d);k=await Y.klyuch(d.klyuch);return true}
/* ---------- код с Мака ---------- */
$('#navesti').onclick=()=>{beda();if(!est)return beda('Камера откроется, если зайти сюда из Telegram на телефоне.');let zanyat=false;
  zhdut.set('qr_text_received',async(_,d)=>{if(zanyat)return;if(!Y.razobrat(d.data))return beda('Это не тот код. Нужен код со страницы «Телефон» на Маке.');zanyat=true;skazat('web_app_close_scan_qr_popup');zhdut.delete('qr_text_received');beda();
    try{await podklyuchit(d.data);pokaz('hod');hod('Проверяю связь…');await Y.lezhit(zapros,'m');hranit=await sohranitKod(d.data);nachalo()}catch(e){pokaz('kod');beda(slovami(e))}});
  skazat('web_app_open_scan_qr_popup',{text:'Наведи на код на экране Мака'})};
/* ---------- туда и обратно ---------- */
async function zhdat(id){const s=Date.now(),moy=++ochered;for(;;){const vse=await Y.lezhit(zapros,'m');if(moy!==ochered)return null;
    for(const x of vse){const o=await Y.otkrytOpis({zapros,k,kuda:'m',...x}).catch(e=>{if(e.kod||e instanceof TypeError)throw e;return null});if(o&&o.na===id)return o}
    if(Date.now()-s>75000){hod('Мак пока молчит. Он выключен или спит. Видео ждёт в ящике, страницу можно закрыть и открыть позже.');$('#inoe').hidden=false}await Y.spat(4000)}}
async function vernut(o,z){const s=Date.now(),b=[];pokaz('hod');hod('Возвращается с Мака…',0,o.razmer,s);
  await Y.zabrat({zapros,k,kuda:'m',o,net,polozhit:x=>{b.push(x)},hod:(a,v)=>hod('Возвращается с Мака…',a,v,s)});z.obratno=(Date.now()-s)/1000;
  const v=$('#video');v.src=URL.createObjectURL(new Blob(b,{type:o.tip||'video/mp4'}));const igraet=await new Promise(r=>{v.onloadeddata=()=>r(true);v.onerror=()=>r(false);v.load();setTimeout(()=>r(v.readyState>=1),8000)});
  const g=o.vid||{},r=[['Файл',o.razmer===z.razmer||!z.razmer?'целый':'другого размера'],['Размер',mb(o.razmer)],...(g.shirina?[['Качество',`${g.shirina}×${g.vysota}, ${g.kadrov} к/с, ${g.mbit} Мбит/с`]]:[]),...(z.tuda?[['Туда',sek(z.tuda)]]:[]),['Обратно',sek(z.obratno)]];
  $('#cifry').replaceChildren(...r.flatMap(([a,c])=>{const t=document.createElement('dt'),d=document.createElement('dd');t.textContent=a;d.textContent=c;return[t,d]}));
  pokaz('itog');v.hidden=!igraet;beda(igraet?'':'Видео вернулось целым, но этот телефон его не показывает.');mestno.polozhit('zhdu',null);uberech(false);
  Y.otpravit({zapros,k,kuda:'t',opis:{chto:'itog',na:o.id,itog:{...z,igraet,hranit,platforma:hesh.get('tgWebAppPlatform'),versiya:hesh.get('tgWebAppVersion'),telefon:navigator.userAgent.slice(0,200),vid:g,mak:o.mak}}}).catch(()=>{})}
$('#fayl').onchange=async e=>{const f=e.target.files[0];e.target.value='';if(!f)return;beda();const s=Date.now(),z={imya:f.name,razmer:f.size,tip:f.type};pokaz('hod');uberech(true);
  try{hod('Уходит на Мак…',0,f.size);const id=await Y.otpravit({zapros,k,kuda:'t',razmer:f.size,kusok:async(a,b)=>new Uint8Array(await f.slice(a,b).arrayBuffer()),opis:{chto:'video',imya:f.name,tip:f.type},net,hod:(a,b)=>hod('Уходит на Мак…',a,b,s)});
    z.tuda=(Date.now()-s)/1000;mestno.polozhit('zhdu',JSON.stringify({id,z}));uberech(false);hod('Дошло до ящика. Мак забирает…');const w=Date.now(),o=await zhdat(id);if(!o)return;z.zhdal=(Date.now()-w)/1000;await vernut(o,z)}
  catch(x){uberech(false);pokaz('proba');beda(slovami(x))}};
$('#inoe').onclick=()=>{ochered++;mestno.polozhit('zhdu',null);pokaz('proba')};
$('#eshchyo').onclick=()=>{const v=$('#video');URL.revokeObjectURL(v.src);v.removeAttribute('src');beda();pokaz('proba')};
/* Страницу закрыли, пока Мак работал: при новом открытии ответ находится сам. */
async function nachalo(){let p=null;try{p=JSON.parse(mestno.vzyat('zhdu'))}catch{}if(!p)return pokaz('proba');pokaz('hod');hod('Проверяю, что вернул Мак…');
  try{const o=await zhdat(p.id);if(o)await vernut(o,p.z||{})}catch(e){mestno.polozhit('zhdu',null);pokaz('proba');beda(slovami(e))}}
(async()=>{const v=await vzyatKod();if(!v||!await podklyuchit(v))return pokaz('kod');hranit='уже было';nachalo()})();
