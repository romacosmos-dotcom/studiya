/* Окно монтажа: всё, что на экране, взято из описания ролика; готовый ролик ведёт время, остальное идёт за ним. */
const $=s=>document.querySelector(s),KOD=new URLSearchParams(location.search).get('p');
const el=(t,k,x)=>{const e=document.createElement(t);if(k)e.className=k;if(x!=null)e.textContent=x;return e};
const rolik=$('#rolik'),syr=$('#ishodnik'),lentaEl=$('#lenta'),pole=$('#pole'),tekst=$('#tekst');
let P=null,D=1,tekScena=-1,tekSlovo=-1,tyanem=false,shlem=false,zhdem=null,otr=null,mesto=null;

const mmss=t=>`${Math.floor(t/60)}:${String(Math.floor(t%60)).padStart(2,'0')}`;
const chasy=t=>[Math.floor(t/60),Math.floor(t%60),Math.floor(t%1*30+1e-3)].map(x=>String(x).padStart(2,'0')).join(':');
const beda=(x,prosto)=>{const b=$('#beda');b.classList.toggle('prosto',!!prosto);b.textContent=x;b.hidden=!x;clearTimeout(beda.t);if(x)beda.t=setTimeout(()=>b.hidden=true,8000)};
const scenaV=t=>{let n=0;P.sceny.forEach((s,i)=>{if(s.ot<=t+.005)n=i});return n};
const slovoV=t=>{let n=-1;P.slova.forEach((s,i)=>{if(s[0]<=t+.02)n=i});return n};

/* куда перематываем, помним сами: пока браузер ищет кадр, currentTime ещё старый */
const vremya=()=>zhdem??rolik.currentTime;
function kSekunde(t){t=Math.min(Math.max(t,0),D-.034);zhdem=t;rolik.currentTime=t;syncSyr(t,true);pokaz(t)}
rolik.addEventListener('seeked',()=>{zhdem=null});
function syncSyr(t,tochno){if(P.golos)return;const c=Math.min(t,P.konec_ishodnika);
  if(tochno||Math.abs(syr.currentTime-c)>.12)syr.currentTime=c;
  if(t>=P.konec_ishodnika)syr.pause();else if(!rolik.paused&&syr.paused)syr.play().catch(()=>{});}

function pokaz(t){
  $('#igla').style.left=t/D*100+'%';$('#chasy').textContent=chasy(t);
  pole.setAttribute('aria-valuenow',t.toFixed(1));pole.setAttribute('aria-valuetext',`${t.toFixed(1)} секунды`);
  const n=scenaV(t),w=slovoV(t);
  if(n!==tekScena){tekScena=n;
    for(const s of['#sceny>*','#kuski>*','.resh'])document.querySelectorAll(s).forEach((e,i)=>e.classList.toggle('tut',i===n));
    vVid($('#sceny'),$('#sceny').children[n]);
    if(document.activeElement!==tekst)vVid(lentaEl,document.querySelectorAll('.resh')[n]);}
  if(w!==tekSlovo){tekSlovo=w;document.querySelectorAll('#slova button').forEach((b,i)=>{b.classList.toggle('tut',i===w);b.classList.toggle('bylo',i<w)});}
  kuda(t);
}
/* ---------- выделение: отрезок на дорожке и место в кадре ---------- */
function kuda(t){const n=scenaV(otr?otr[0]:t);
  $('#kuda').textContent=(otr?`К отрезку ${otr[0].toFixed(1)}–${otr[1].toFixed(1)} с`:`К секунде ${t.toFixed(1)}`)+(mesto?', к месту в рамке':'')+`: «${P.sceny[n].slovo}»`;}
function vydelit(o,m){otr=o;mesto=m;const a=$('#otrezok'),b=$('#ramka');a.hidden=!o;b.hidden=!m;$('#snyat').hidden=!o&&!m;
  if(o){a.style.left=o[0]/D*100+'%';a.style.width=(o[1]-o[0])/D*100+'%'}
  if(m)['left','top','width','height'].forEach((k,i)=>b.style[k]=m[i]+'%');
  if(P)kuda(vremya());}
function rezhim(da){$('#holst').hidden=!da;$('#mesto').setAttribute('aria-pressed',da);$('#mesto').textContent=da?'Обведи в ролике':'Выделить место';if(da){rolik.pause();const g=$('#gotovo'),y=g.getBoundingClientRect(),v=innerWidth<=760?$('#razgovor header').offsetHeight:0;if(y.top<v||y.bottom>innerHeight)scrollBy({top:y.top-v-6,behavior:'smooth'})}}
$('#mesto').onclick=()=>rezhim($('#holst').hidden);
$('#snyat').onclick=()=>{rezhim(false);vydelit(null,null)};
{const h=$('#holst');let s=null;const tch=e=>{const r=h.getBoundingClientRect();return[(e.clientX-r.left)/r.width*100,(e.clientY-r.top)/r.height*100].map(v=>Math.min(100,Math.max(0,v)))};
  const ram=e=>{const p=tch(e);return[Math.min(s[0],p[0]),Math.min(s[1],p[1]),Math.abs(p[0]-s[0]),Math.abs(p[1]-s[1])]};
  h.onpointerdown=e=>{if(e.button)return;s=tch(e);h.setPointerCapture(e.pointerId)};
  h.onpointermove=e=>{if(s)vydelit(otr,ram(e))};
  h.onpointerup=e=>{if(!s)return;const m=ram(e);s=null;if(m[2]<2||m[3]<2)return vydelit(otr,null);vydelit(otr,m);rezhim(false);tekst.focus()};
  h.onpointercancel=()=>{s=null;vydelit(otr,null)};}
function vVid(yashik,e){if(!e)return;const a=yashik.getBoundingClientRect(),b=e.getBoundingClientRect();
  if(b.top<a.top+6)yashik.scrollTop-=a.top+6-b.top;else if(b.bottom>a.bottom-6)yashik.scrollTop+=b.bottom-a.bottom+6;
  if(b.left<a.left)yashik.scrollLeft-=a.left-b.left;else if(b.right>a.right)yashik.scrollLeft+=b.right-a.right;}

function kadr(){if(!rolik.paused){const t=vremya();syncSyr(t);pokaz(t)}requestAnimationFrame(kadr)}
const pusk=()=>rolik.paused?rolik.play().catch(e=>beda('Ролик не запускается: '+e.message)):rolik.pause();
function vid(){const idet=!rolik.paused;$('#gotovo').classList.toggle('idet',idet);$('#pusk').setAttribute('aria-label',idet?'Пауза':'Смотреть');
  $('#znak').setAttribute('d',idet?'M7 4.5h3.6v15H7zM13.4 4.5H17v15h-3.6z':'M7 4.5v15l12.5-7.5z');if(!idet){syr.pause();if(P)pokaz(vremya())}}
rolik.addEventListener('play',vid);rolik.addEventListener('pause',vid);
$('#pusk').onclick=pusk;

/* ---------- лента: решения по монтажу, под ними правки и ответы ---------- */
function reshenie(s,i){const b=el('button','resh');b.type='button';b.append(el('time','',mmss(s.ot)));
  const d=el('div');d.append(el('b','',`«${s.slovo}»`),el('p','',s.reshenie));
  if(s.ot_sebya.length)d.append(el('small','','Добавлено от себя: '+s.ot_sebya.join(', ')));
  for(const z of P.izmeneniya)if(z.scena===i)d.append(el('p','izm','Изменено: '+z.tekst));
  b.append(d);b.onclick=()=>kSekunde(s.ot+.04);return b}
function replika(z){const e=el('div','replika '+z.kto+(z.sboy?' sboy':'')),h=el('div','shapka'),k=el('button','',`${z.kto==='claude'?'Claude':Lyudi.svoy(z)||z.kto==='ya'?'Твоя правка':'Правка '+Lyudi.imya(z.kto,'rod')}, ${z.t.toFixed(1)}${z.do?'–'+z.do.toFixed(1):''} с${z.mesto?', место в кадре':''}`);
  k.type='button';k.title='Показать этот момент';k.onclick=()=>{kSekunde(z.t);vydelit(z.do?[z.t,z.do]:null,z.mesto||null)};h.append(k);
  if(z.id&&(Lyudi.mogu(P,'ubrat')||z.kto===Lyudi.ya())){const u=el('button','ubrat','Убрать');u.type='button';u.onclick=()=>ubrat(z.id);h.append(u)}
  e.append(h,el('div','',z.tekst));
  if(z.lishnee)e.append(el('small','',`${z.do||z.mesto?'Изменилось и не только выделенное':'Заметно и за пределами этой сцены'} (${z.lishnee}).`));
  if(z.proverka)e.append(el('small','',`Проверка файла: ${z.proverka}.`));
  if(z.versiya&&P.versii.includes(z.versiya)){const q=el('button','kversii',z.versiya===P.versiya?`Открыта версия ${z.versiya}`:`Открыть версию ${z.versiya}`);q.type='button';q.disabled=z.versiya===P.versiya||!Lyudi.mogu(P,'versiya');
    q.onclick=()=>kVersii(z.versiya,z.vidno??z.t);e.append(q)}
  return e}
const zametka=(x,kod)=>{const e=el('p','zametka',x);if(kod)e.append(el('br'),el('code','',kod));return e};
/* строка «что делается сейчас» с секундами: правка занимает около минуты */
let deloEl=null,deloS=0,deloCh=0;
function delo(x){if(!x){clearInterval(deloCh);deloEl?.remove();deloEl=null;return}
  if(!deloEl){deloEl=el('p','zametka delo');deloS=Date.now();clearInterval(deloCh);deloCh=setInterval(()=>{if(deloEl)deloEl.lastChild.textContent=` ${Math.round((Date.now()-deloS)/1000)} с`},1000);
    deloEl.append(el('span'),el('span'))}
  deloEl.firstChild.textContent=x+'.';lentaEl.append(deloEl)}
const vniz=()=>{lentaEl.scrollTop=lentaEl.scrollHeight};
function risLentu(){const y=lentaEl.scrollTop;lentaEl.replaceChildren(...P.sceny.map(reshenie),...P.lenta.map(replika),...(P.zhdut||[]).map(z=>Lyudi.kartochka(z,posle,true)));lentaEl.scrollTop=y;
  document.querySelectorAll('.resh').forEach((e,i)=>e.classList.toggle('tut',i===tekScena));
  $('#metki').replaceChildren(...P.lenta.filter(z=>z.kto!=='claude').map(z=>{const i=el('i');i.style.left=z.t/D*100+'%';i.title=z.tekst;return i}));}

const net=e=>e instanceof TypeError||e instanceof SyntaxError?'Мак не отвечает. Проверь, что он включён и не спит.':e.message;
const poslat=(put,telo)=>Svyaz.prosba(put,{p:P.kod,...telo});
const POKA='Просьба принята и ждёт. Выполнится, как только появится связь с Маком.';
async function ubrat(id){try{const o=await poslat('/api/ubrat',{id}),y=lentaEl.scrollTop;if(o.zhdet)beda(POKA,true);if(o.lenta)P.lenta=o.lenta;else await zagruzit(vremya());risLentu();lentaEl.scrollTop=y}
  catch(e){beda('Не убралось: '+net(e))}}

async function posle(_,e){if(e)beda('Не вышло: '+net(e));await zagruzit(vremya());vniz();zhdat()}
function vhod(k){const s=$('#claude');s.className=k;s.textContent={da:'Claude на связи',vhod:'Claude не подключён',net:'Claude не установлен'}[k]||''}
async function otpravit(){
  const x=tekst.value.trim();if(!x||shlem)return;
  shlem=true;$('#otpravit').disabled=true;rolik.pause();rezhim(false);const t=otr?otr[0]:vremya(),telo={tekst:x,t,do:otr?.[1],mesto},staroe=new Set(P.lenta.map(q=>q.id));
  try{
    const o=await poslat('/api/pravka',telo);
    tekst.value='';vydelit(null,null);if(Svyaz.telefon||o.zhdet_zapuska)await zagruzit(vremya());else{P.lenta.push(o.pravka);risLentu()}
    if(o.zhdet_zapuska);else if(o.zhdet)zhdat();else if(o.claude){vhod(o.claude);lentaEl.append(o.claude==='net'?zametka('Правка сохранена. Claude на этом Маке не найден, ответить некому.')
      :zametka('Правка сохранена. Чтобы Claude отвечал здесь, один раз войди в него: открой Терминал и выполни','claude auth login'))}
    else if(o.plan)lentaEl.append(zametka(P.vybor?'Замечание записано к этому дизайну. Claude учтёт его, когда будет собирать ролик целиком.':'Замечание записано к плану. Claude переделает план до сборки.'));
    else{P.idet=o.idet||P.idet||'Claude занят';zhdat()}
    vniz()}
  catch(e){const svyaz=e instanceof TypeError||e instanceof SyntaxError;  /* ответ мог потеряться, а правка дойти: смотрим в ленту */
    if(svyaz&&await zagruzit(vremya())&&P.lenta.some(q=>q.kto!=='claude'&&q.tekst===x&&!staroe.has(q.id))){tekst.value='';vydelit(null,null);zhdat();vniz()}
    else beda(svyaz?'Связь прервалась, правка не дошла. Отправь её ещё раз.':'Правка не сохранилась: '+e.message)}
  finally{shlem=false;$('#otpravit').disabled=false}
}
$('#forma').onsubmit=e=>{e.preventDefault();otpravit()};
tekst.onkeydown=e=>{if(e.key==='Enter'&&!e.shiftKey&&!e.isComposing){e.preventDefault();otpravit()}};

$('#utverdit').onclick=async()=>{const b=$('#utverdit');b.disabled=true;
  try{const o=await poslat('/api/utverdit',{otpechatok:P.otpechatok});if(o.zhdet)beda(POKA,true);await zagruzit(vremya())}catch(e){beda('Не утвердилось: '+net(e))}
  finally{b.disabled=false}};

/* ---------- дорожка времени ---------- */
function risDorozhku(){
  $('#rechD').hidden=D>30;  // в длинном ролике слова на дорожке не помещаются, они есть в «Речи»
  for(const s of['#lineyka','#kuski','#rechD'])$(s).replaceChildren();
  const L=$('#lineyka');for(let s=0;s<D;s++){const e=el('span','',s%2?'':mmss(s));e.style.left=s/D*100+'%';L.append(e)}
  P.sceny.forEach((s,i)=>{const do_=P.sceny[i+1]?.ot??D,e=el('div','',s.slovo);e.title=s.slovo;e.style.left=s.ot/D*100+'%';e.style.width=(do_-s.ot)/D*100+'%';$('#kuski').append(e)});
  P.slova.forEach((s,i)=>{const do_=P.slova[i+1]?.[0]??D,e=el('span','',s[1].replace(/[.,]/g,''));e.style.left=s[0]/D*100+'%';e.style.width=(do_-s[0])/D*100+'%';$('#rechD').append(e)});
}
function risVolnu(){const c=$('#volna'),k=devicePixelRatio||1,w=c.clientWidth,h=c.clientHeight,g=c.getContext('2d');c.width=w*k;c.height=h*k;g.scale(k,k);g.fillStyle='#b3304a';
  const n=P.volna.length,sh=w/n;P.volna.forEach((v,i)=>{const y=Math.max(1,v*(h-6));g.fillRect(i*sh,(h-y)/2,Math.max(1,sh*.62),y)})}
const izMyshi=e=>{const r=pole.getBoundingClientRect();return(e.clientX-r.left)/r.width*D};
let bylo=false,nach=null;
pole.onpointerdown=e=>{if(e.button)return;nach=e.target.closest('#kuski')?[izMyshi(e),e.clientX]:null;tyanem=true;bylo=!rolik.paused;rolik.pause();pole.setPointerCapture(e.pointerId);kSekunde(izMyshi(e))};
pole.onpointermove=e=>{if(!tyanem)return;if(!nach)return kSekunde(izMyshi(e));if(Math.abs(e.clientX-nach[1])<6)return;
  const o=[nach[0],izMyshi(e)].sort((a,b)=>a-b).map(v=>Math.round(Math.min(D,Math.max(0,v))*100)/100);if(o[1]-o[0]>=.1){vydelit(o,mesto);kSekunde(o[0])}};
pole.onpointerup=pole.onpointercancel=()=>{if(tyanem&&bylo)rolik.play();tyanem=false};
addEventListener('keydown',e=>{if(!P||e.metaKey||e.ctrlKey||e.altKey||/TEXTAREA|INPUT/.test(e.target.tagName))return;
  const shag={ArrowLeft:-1,ArrowRight:1}[e.key];
  if(shag){e.preventDefault();kSekunde(vremya()+shag*(e.shiftKey?1/30:1))}
  else if(e.code==='Space'&&(e.target.tagName!=='BUTTON'||e.target.id==='pusk')){e.preventDefault();pusk()}});
addEventListener('keyup',e=>{if(e.code==='Space'&&e.target.id==='pusk')e.preventDefault()});
addEventListener('resize',()=>P&&risVolnu());

/* ---------- загрузка ролика и смена версий ---------- */
async function zagruzit(t){
  let n;try{n=await Svyaz.prosba('/api/proekt'+(P||KOD?'?p='+encodeURIComponent(P?P.kod:KOD):''))}
  catch(e){beda(e instanceof TypeError?'Окно не отвечает. Открой его заново.':'Не открылось описание ролика: '+e.message);return false}
  const novyy=!P||P.metka!==n.metka,pervyy=!P;P=n;Lyudi.vzyat(P.lyudi);D=P.dlina;pole.setAttribute('aria-valuemax',D);
  $('#imya').textContent=P.imya;const chey=Lyudi.vdvoem()?`Ролик ${Lyudi.svoy(P)?'твой':Lyudi.imya(P.kto,'rod')}`:'';$('#chey').textContent=chey;$('#chey').hidden=!chey;$('#stil').textContent=`${chey&&chey+'. '}${P.podpis}. ${P.stil}`;document.title=P.imya+' · Окно монтажа';
  const m=P.versii.indexOf(P.versiya);$('#versii').hidden=P.versii.length<2;$('#nomer').textContent=`Версия ${P.versiya} из ${P.versii.length}`;
  const vyb=Lyudi.mogu(P,'versiya');$('#nazad').disabled=!vyb||m<1;$('#vpered').disabled=!vyb||m>=P.versii.length-1;
  $('#plan').hidden=!P.plan&&!P.vybor;$('#utverdit').hidden=!!P.soglasie||!Lyudi.mogu(P,'utverdit');$('#utverdit').textContent=P.vybor?'Беру этот дизайн':'Утверждаю план';
  $('#planT').textContent=P.vybor?(P.soglasie?`Ты выбрал этот дизайн ${P.soglasie}. Дальше план всего ролика в этой манере.`:'Это проба дизайна на куске 18 секунд. Остальные дизайны в списке сверху. Что поменять, пиши ниже.'):P.soglasie?`План утверждён ${P.soglasie}. Дальше сборка ролика.`:'Это план, ролик ещё не собран. Замечания пиши ниже, к любой сцене.';
  if(pervyy){
    const v=$('#vybor'),dvoe=x=>P.proekty.filter(q=>q.imya===x.imya).length>1;v.replaceChildren(...P.proekty.map(x=>{const o=el('option','',!x.metka?x.imya:dvoe(x)?`${x.metka} · ${x.imya}`:`${x.imya} · ${x.metka}`);o.value=x.kod;o.selected=x.kod===P.kod;return o}));
    v.hidden=P.proekty.length<2;$('#imya').classList.toggle('skryt',!v.hidden);v.onchange=()=>Svyaz.pereyti('/?p='+encodeURIComponent(v.value))}
  if(novyy){  /* у каждой версии может быть своя длина, слова и съёмка */
    const chto=$('#chto'),put=`/video/ishodnik?p=${P.kod}`,imya=P.podpis_ishodnika||'Исходник';chto.textContent=imya;chto.parentNode.hidden=!!P.golos;          /* ролик по одной записи голоса: съёмки нет, показывать нечего */
    if(P.golos);else if(!Svyaz.telefon)syr.src=put+'&'+P.metka;
    else if(!syr.src&&!P.net.includes('исходник')){chto.textContent='Показать съёмку';chto.parentNode.onclick=()=>{chto.parentNode.onclick=null;Svyaz.vid(syr,put,{hod:x=>{chto.textContent=x||imya}})}}
    $('#slova').replaceChildren();tekSlovo=-1;P.slova.forEach(s=>{const b=el('button','',s[1]);b.type='button';b.onclick=()=>kSekunde(s[0]);$('#slova').append(b,' ')});
    $('#vyrezano').textContent=(P.vyrezano.length?'Вырезано: '+P.vyrezano.join(', ')+'.':'Внутри этого куска ничего не вырезано.')+(P.o_syomke?' '+P.o_syomke:'');
    risDorozhku();tekScena=-1;
    $('#sceny').replaceChildren(...P.sceny.map((s,i)=>{const b=el('button','mini'),k=el('img');b.type='button';Svyaz.vid(k,`/kadr/${i}?p=${P.kod}&${P.metka}`);k.alt='';b.append(k,el('span','',s.slovo));b.onclick=()=>kSekunde(s.kadr);return b}));
    const e=$('#edet'),moya=P.metka;rolik.addEventListener('loadedmetadata',()=>{e.hidden=true;kSekunde(t)},{once:true});Svyaz.vid(rolik,`/video/rolik?p=${P.kod}&${P.metka}`,{hod:x=>{if(P.metka===moya){e.hidden=!x;e.textContent=x}}});risVolnu()}
  $('#skachat').hidden=!!(P.plan||P.vybor||P.net.length);risTemp();risLentu();if(deloEl)lentaEl.append(deloEl);pokaz(t);
  if(P.net.length)beda('Не нашёл файл: '+P.net.join(', '));
  return true}
async function kVersii(n,t=vremya()){rolik.pause();
  try{if((await poslat('/api/versiya',{n})).zhdet)beda(POKA,true);const y=lentaEl.scrollTop;await zagruzit(t);lentaEl.scrollTop=y}catch(e){beda('Версия не открылась: '+net(e))}}
$('#nazad').onclick=()=>kVersii(P.versii[P.versii.indexOf(P.versiya)-1]);
$('#vpered').onclick=()=>kVersii(P.versii[P.versii.indexOf(P.versiya)+1]);

/* темп: голос прежний, меняется монтаж. Другой темп это второй ролик рядом, этот остаётся */
const TEMPY=[['medlennyy','Медленный'],['sredniy','Средний'],['bystryy','Быстрый']];let novTemp='';
function risTemp(){const T=P.temp,v=novTemp||T?.tek;$('#temp').hidden=false;$('#tempy').hidden=!T?.tek;$('#tempI').textContent=T?.tek?'Темп':'Темп здесь не меняется: ролик собран раньше, чем появился выбор';if(!T?.tek){$('#smena').hidden=true;return}const e=T.est[v];
  $('#tempy').replaceChildren(...TEMPY.map(([k,x])=>{const b=el('button','',x);b.type='button';b.setAttribute('aria-pressed',k===v);b.onclick=()=>{novTemp=k===T.tek?'':k;risTemp()};return b}));
  $('#smena').hidden=v===T.tek;$('#sdelat').textContent=e?'Открыть':'Сделать план';
  $('#smenaT').textContent=e?'Такой ролик уже есть.':`Рядом появится второй ролик: задумка и голос те же${T.muzyka?', музыка тоже':''}, темп другой. Этот останется. План покажу минут через сорок.`}
$('#sdelat').onclick=async()=>{const b=$('#sdelat');if(tekst.value.trim()){beda('Ты написал правку. Отправь её или сотри, тогда меняй темп.');return}const uzhe=P.temp.est[novTemp];if(uzhe){Svyaz.pereyti('/hod?p='+uzhe);return}b.disabled=true;
  try{const o=await poslat('/api/hod',{chto:'temp',temp:novTemp});Svyaz.pereyti(o.kod?'/hod?p='+o.kod:'/')}catch(e){beda('Не вышло: '+net(e))}finally{b.disabled=false}};

/* Claude работает на Маке сам по себе, страница только спрашивает, как дела: её можно закрыть и открыть снова */
let zhdyom=false;
async function zhdat(){
  if(zhdyom||!P.idet)return;zhdyom=true;delo(P.idet);vniz();let o={},sboy=0,byl;
  while(P.idet){await new Promise(r=>setTimeout(r,2000));
    try{o=await Svyaz.prosba('/api/idet?p='+encodeURIComponent(P.kod));if(sboy>4)beda('');sboy=0;P.idet=o.idet;if(o.idet)delo(o.idet);
      if(byl!==undefined&&byl!==o.otvet?.na&&o.idet)await zagruzit(vremya());byl=o.otvet?.na??null}  /* одна правка готова, следующая ещё в очереди */
    catch(e){if(++sboy===5)beda('Нет связи с Маком. Правка сохранена, жду.')}}
  zhdyom=false;delo('');const moya=P.lenta.findLast(q=>q.kto!=='claude')?.id,svezhiy=o.otvet?.versiya&&o.otvet.na===moya;await zagruzit(svezhiy?o.otvet.vidno??o.otvet.t:vremya());vniz()}

$('#skachat').onclick=async()=>{const b=$('#skachat');b.disabled=true;try{const x=await Svyaz.skachat(P);if(x)beda(x,true)}catch(e){beda('Не вышло: '+net(e))}finally{b.disabled=false}};

(async()=>{
  try{await Svyaz.gotova}catch(e){return beda('Не открылось: '+net(e))}
  $('#domoy').href=Svyaz.adres('/');document.body.classList.toggle('telefon',Svyaz.telefon);if(Svyaz.telefon)$('#skachat').textContent='Прислать в чат';
  if(!await zagruzit(0))return;
  Svyaz.naNovoe(async()=>{const o=await Svyaz.prosba('/api/proekt?p='+encodeURIComponent(P.kod)).catch(()=>null);if(o&&!shlem&&(o.metka!==P.metka||JSON.stringify([o.lenta,o.zhdut])!==JSON.stringify([P.lenta,P.zhdut])||o.idet&&!P.idet)){const y=lentaEl.scrollTop;await zagruzit(vremya());lentaEl.scrollTop=y;zhdat()}});
  tekst.placeholder=P.vybor?'Что поменять в этом дизайне?':P.plan?'Что поменять в плане этой сцены?':'Что поправить в этой сцене?';requestAnimationFrame(kadr);
  try{vhod((await Svyaz.prosba('/api/claude')).claude)}catch{}
  /* страницу обновили, пока Claude работал: ждём его здесь же */
  zhdat();
})();
