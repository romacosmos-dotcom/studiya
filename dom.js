/* Главный экран: новый ролик, полка, а для ролика в работе его ход и план на утверждение. */
const $=s=>document.querySelector(s),Q=new URLSearchParams(location.search),KOD=/\/hod(\.html)?$/.test(location.pathname)?Q.get('p'):null,vzyat=Svyaz.prosba;
const el=(t,k,x)=>{const e=document.createElement(t);if(k)e.className=k;if(x!=null)e.textContent=x;return e};
const beda=x=>{const b=$('#beda');b.textContent=x;b.hidden=!x;clearTimeout(beda.t);if(x)beda.t=setTimeout(()=>b.hidden=true,9000)};
const net=e=>e instanceof TypeError||e instanceof SyntaxError?'Мак не отвечает. Проверь, что он включён и не спит.':e.message;
const mmss=t=>`${Math.floor(t/60)}:${String(Math.floor(t%60)).padStart(2,'0')}`;
const minut=s=>s<60?'меньше минуты':s<3600?`${Math.round(s/60)} мин`:`${Math.floor(s/3600)} ч ${Math.round(s%3600/60)} мин`;

/* ---------- загрузка файлов ---------- */
function mesto(id,mnogo,gotovo){const m=$(id),vvod=m.querySelector('input'),b=m.querySelector('b'),i=m.querySelector('i'),p=m.querySelector('.polosa'),bylo=[b.textContent,i.textContent];
  async function vzyali(fs){fs=[...fs].slice(0,mnogo?4:1);if(!fs.length)return;p.hidden=false;gruzim++;gotovo(null);const r=[];
    try{for(const[n,f]of fs.entries()){b.textContent=f.name;i.textContent='Загружаю';r.push(await Svyaz.fayl(f,id.slice(1),d=>p.firstChild.style.width=(n+d)/fs.length*100+'%'))}
      m.classList.add('est');b.textContent=r.map(q=>q.imya).join(', ');i.textContent=mnogo?'Нажми, чтобы заменить':`${r[0].dlina<60?Math.round(r[0].dlina)+' с':mmss(r[0].dlina)+' мин'}. Нажми, чтобы заменить`;gruzim--;gotovo(r,fs)}
    catch(e){gruzim--;gotovo(null);m.classList.remove('est');[b.textContent,i.textContent]=bylo;beda('Не загрузилось: '+net(e))}finally{p.hidden=true;p.firstChild.style.width=0;vvod.value=''}}
  vvod.onchange=()=>vzyali(vvod.files);m.ondragover=e=>{e.preventDefault();m.classList.add('nad')};m.ondragleave=()=>m.classList.remove('nad');m.ondrop=e=>{e.preventDefault();m.classList.remove('nad');vzyali(e.dataTransfer.files)};}

/* ---------- темп: голос прежний, меняется монтаж ---------- */
const TEMPY=[['medlennyy','Медленный','Сцена держится четыре-шесть секунд: одно большое событие на целую фразу, есть время рассмотреть.'],['sredniy','Средний','Сцена около трёх секунд, одна на мысль. Успеваешь понять и улыбнуться.'],['bystryy','Быстрый','Сцена одну-две секунды, новый взгляд почти на каждое слово. Плотно и дерзко.']];
const KAK=['','Как в образце','Возьму темп того ролика, который ты дашь. Картинка или слова: решу по их характеру.'];
let temp='sredniy',tempSam=false;
function tempy(m,L,est,rol,f){m.replaceChildren(...L.map(([k,x])=>{const b=el('button','',x),da=k===est;b.type='button';b.setAttribute(rol==='radio'?'aria-checked':'aria-pressed',da);if(rol)b.setAttribute('role',rol);if(rol)b.tabIndex=da?0:-1;b.onclick=()=>f(k);return b}));
  if(rol)m.onkeydown=e=>{const d={ArrowRight:1,ArrowDown:1,ArrowLeft:-1,ArrowUp:-1}[e.key];if(!d)return;e.preventDefault();const i=L.findIndex(q=>q[0]===est);f(L[(i+d+L.length)%L.length][0]);m.querySelector('[tabindex="0"]').focus()}}
function risTemp(){const L=stil?TEMPY:[KAK,...TEMPY];if(!tempSam)temp=stil?'sredniy':'';if(!L.some(q=>q[0]===temp)){temp='sredniy';tempSam=false}
  tempy($('#tempy'),L,temp,'radio',k=>{temp=k;tempSam=true;risTemp()});$('#oTempe').textContent=L.find(q=>q[0]===temp)[2]}

/* ---------- главный экран ---------- */
const GOLOS=/\.(m4a|mp3|wav|aac|og[ga]|opus|flac|caf|aiff?|amr|3gp|wma|qta)$/i;          /* одна запись голоса вместо съёмки */
let syomka=null,obrazcy=[],stil=null,gruzim=0;
const gotovo=()=>{$('#delay').disabled=!syomka||gruzim>0||!(stil||obrazcy.length||$('#ssylka').value.trim()||$('#slova').value.trim())};
function vybrat(k){stil=k||null;document.querySelectorAll('.stil').forEach(e=>{const da=(e.dataset.kod||'')===(k||'');e.setAttribute('aria-checked',da);e.tabIndex=da?0:-1});$('#svoy').hidden=!!k;risTemp();gotovo()}
function risStili(S){const m=$('#stili');m.replaceChildren(...S.map(s=>{const b=el('button','stil');b.type='button';b.dataset.kod=s.kod;b.title=s.sut;if(s.kartinka){const i=el('img');Svyaz.vid(i,'/stil?kod='+s.kod,{malo:true});i.alt='';b.append(i)}b.append(el('span','',s.imya));return b}),
    (()=>{const b=el('button','stil plus');b.type='button';b.dataset.kod='';b.append(el('span','','Свой образец'));return b})());
  m.querySelectorAll('.stil').forEach(b=>{b.setAttribute('role','radio');b.onclick=()=>vybrat(b.dataset.kod)});
  m.onkeydown=e=>{const d={ArrowRight:1,ArrowDown:1,ArrowLeft:-1,ArrowUp:-1}[e.key];if(!d)return;e.preventDefault();const L=[...m.children],n=L[(L.indexOf(document.activeElement)+d+L.length)%L.length];vybrat(n.dataset.kod);n.focus()};
  vybrat(S[0]?.kod)}
const SOST={v_puti:x=>x.v_puti,rabotaet:x=>x.delo?'Claude '+x.delo:'Делается',ochered:()=>'Ждёт очереди',zhdet:()=>'План готов, посмотри',stoit:()=>'Остановлен',oshibka:()=>'Не получилось, посмотри'};
const DEN=864e5,polnoch=(d=new Date())=>new Date(d.getFullYear(),d.getMonth(),d.getDate()).getTime(),PERIODY=[['','Все',1e9],['den','Сегодня',0],['nedelya','Неделя',6],['mesyats','Месяц',30]];
let polka=[],period='',starye=false,polkaVid='';
/* к какому отрезку времени относится ролик: чем дальше, тем крупнее отрезок */
function otrezok(x){if(x.sostoyanie!=='gotov')return'Сейчас';const t=x.data*1000,s=polnoch(),d=new Date(t);if(t>=s)return'Сегодня';if(t>=s-DEN)return'Вчера';if(t>=s-6*DEN)return'На этой неделе';
  const m=d.toLocaleDateString('ru',{month:'long'}),g=d.getFullYear();return m[0].toUpperCase()+m.slice(1)+(g===new Date().getFullYear()?'':' '+g)}
const kogda=t=>{const d=new Date(t*1000);return d.getTime()>=polnoch()-DEN?d.toLocaleTimeString('ru',{hour:'2-digit',minute:'2-digit'}):d.toLocaleDateString('ru',{day:'numeric',month:'short'}).replace('.','')};
const bez=s=>s.toLowerCase().replaceAll('ё','е');
function ryad(x){const got=x.sostoyanie==='gotov',a=el('a','rolik '+x.sostoyanie),o=el('span','oblozhka'),n=el('span','o');if(x.kod)a.href=Svyaz.adres((got?'/?p=':'/hod?p=')+x.kod);
  if(x.kadr||got){const i=el('img');i.loading='lazy';i.alt='';i.onerror=()=>i.remove();Svyaz.vid(i,x.kadr?`/plan_kadr?p=${x.kod}&t=${x.kadr}&v=${x.kadr_v}`:`/kadr/1?p=${x.kod}`,{malo:true});o.append(i)}
  n.append(el('b','',x.imya),el('small','',[Lyudi.vdvoem()&&x.kto&&Lyudi.chey(x.kto),x.metka,x.dlina&&mmss(x.dlina)].filter(Boolean).join(' · ')));if(!got){const zd=zhdutKody.has(x.kod),chuzhoy=x.sostoyanie==='zhdet'&&x.kto&&x.kto!==Lyudi.ya();n.append(el('small','sost'+(chuzhoy&&!zd?' tihiy':''),zd?'Просьба ждёт запуска':chuzhoy?'План готов, решает '+Lyudi.imya(x.kto):SOST[x.sostoyanie](x)))};a.append(o,n,el('time','',kogda(x.data)));return a}
function risPolku(R){if(R)polka=R;const isk=bez($('#iskat').value).split(/\s+/).filter(Boolean),dn=PERIODY.find(p=>p[0]===period)[2],
    L=polka.filter(x=>(x.sostoyanie!=='gotov'||x.data*1000>=polnoch()-dn*DEN)&&(s=>isk.every(w=>s.includes(w)))(bez([x.imya,x.metka,x.slova,Lyudi.imya(x.kto)].join(' ')))),v=JSON.stringify([L,isk,period,starye,polnoch()]);
  if(v===polkaVid)return;polkaVid=v;const G=new Map();for(const x of starye?[...L].reverse():L){const k=otrezok(x);G.has(k)?G.get(k).push(x):G.set(k,[x])}
  tempy($('#period'),PERIODY,period,'',k=>{period=k;risPolku()});$('#poryadok').textContent=starye?'Сначала старые':'Сначала новые';
  $('#roliki').replaceChildren(...[...G].sort((a,b)=>(b[0]==='Сейчас')-(a[0]==='Сейчас')).map(([k,X])=>{const s=el('section','kuchka');s.append(el('h3','',k),...X.map(ryad));return s}),...(L.length?[]:[el('p','tiho',polka.length?'Ничего не нашлось. Попробуй другое слово или период.':'Здесь появятся твои ролики.')]))}
/* просьбы, которым нужно нажатие владельца: у него с кнопкой «Запустить», у второго телефона видно, что она ждёт */
let zhdutVid='',zhdutKody=new Set;
async function posle(_,e){if(e)beda('Не вышло: '+net(e));zhdutVid='';vid='';await(KOD?obnovit():svezho())}
function risZhdut(m,Z){const v=JSON.stringify(Z);if(v===zhdutVid)return;zhdutVid=v;m.hidden=!Z.length;m.replaceChildren(...Z.map(z=>Lyudi.kartochka(z,posle)))}
function risDom(o){Lyudi.vzyat(o.lyudi);$('#chi').textContent=Lyudi.vdvoem()?'Ролики':'Мои ролики';if(!Lyudi.hozyain())$('#obeshchanie').textContent=`Начнём, когда ${Lyudi.imya(o.lyudi?.hozyain)} запустит. План и четыре кадра будут минут через сорок после этого, собирать ролик начнём только с твоего «да».`;risZhdut($('#zhdut'),o.zhdut||[]);const K=(o.zhdut||[]).filter(z=>!z.pravka).map(z=>z.kod);if(String(K)!==String([...zhdutKody])){zhdutKody=new Set(K);polkaVid=''}risPolku(o.roliki)}
const svezho=async()=>{try{risDom(await vzyat('/api/dom'))}catch{}};
async function dom(){$('#dom').hidden=false;
  const o=await vzyat('/api/dom');risStili(o.stili);risDom(o);
  mesto('#syomka',false,(r,f)=>{syomka=r&&r[0].nomer;const v=$('#syomka video'),golos=()=>{v.hidden=true;$('#syomka i').textContent=`Запись голоса, ${$('#syomka i').textContent}`};v.hidden=!r;$('#oGolose').hidden=!!r;v.onloadedmetadata=null;if(r&&GOLOS.test(f[0].name))golos();else if(r){v.src=URL.createObjectURL(f[0])+'#t=0.5';v.onloadedmetadata=()=>v.videoWidth?melko(v):golos()}gotovo()});
  if(Svyaz.telefon)$('#oGolose').append(' Запись из «Диктофона» сначала сохрани в «Файлы».');
  mesto('#obrazec',true,r=>{obrazcy=r?r.map(q=>q.nomer):[];gotovo()});
  $('#dom').classList.toggle('est',!!o.roliki.length);const forma=da=>{$('#dom').classList.toggle('novyy',da);scrollTo(0,0)};$('#otkryt').onclick=()=>forma(true);$('#svernut').onclick=()=>forma(false);
  $('#iskat').oninput=()=>risPolku();$('#poryadok').onclick=()=>{starye=!starye;risPolku()};
  $('#ssylka').oninput=$('#slova').oninput=gotovo;$('#szvukom').onchange=()=>{$('#potolok').disabled=!$('#szvukom').checked};
  $('#novyy').onsubmit=async e=>{e.preventDefault();const b=$('#delay');if(b.disabled)return;const tok=$('#szvukom').checked?+$('#potolok').value:0;if($('#szvukom').checked&&!(tok>=500&&tok<=10000)){beda('На музыку и звуки нужно от 500 до 10000 токенов. Не нужны, сними галочку.');$('#potolok').focus();return}b.disabled=true;b.textContent=!stil&&$('#ssylka').value.trim()?'Скачиваю образец':'Начинаю';
    try{const nomer=[...crypto.getRandomValues(new Uint8Array(12))].map(q=>q.toString(16).padStart(2,'0')).join(''),telo={nomer,syomka,stil:stil||'',pravka:$('#pravka').value,temp,obrazcy:stil?[]:obrazcy,ssylka:stil?'':$('#ssylka').value,slova:stil?'':$('#slova').value,potolok:tok};
      for(let r={},sboy=0;;){try{r=await vzyat('/api/novyy',telo);sboy=0}catch(x){if(!(x instanceof TypeError||x instanceof SyntaxError)||++sboy>20)throw x;await new Promise(d=>setTimeout(d,3000))}if(r.kod||r.zhdet||r.zhdet_zapuska){Svyaz.pereyti(r.kod?'/hod?p='+r.kod:'/');return}}}
    catch(x){beda('Не началось: '+net(x));b.textContent='Сделать план';gotovo()}};
  Svyaz.naNovoe(svezho);setInterval(()=>{if(!document.hidden)svezho()},15000)}
/* съёмка меньше 1080 точек в ширину: чаще всего её сжал телефон, пока отдавал из «Фото» */
function melko(v){const s=Math.min(v.videoWidth,v.videoHeight);if(s&&s<1000)$('#syomka i').textContent=`${v.videoWidth}×${v.videoHeight}, это мелко. `+(Svyaz.telefon?'Не снимай прямо отсюда, так телефон пишет мелко: сними обычной камерой и выбери готовое видео. Если и оно мелкое, сохрани его в «Файлы» и возьми оттуда.':'Лучше взять исходный файл с камеры.')}

/* ---------- ход работы ---------- */
let H=null,vid='';
const komanda=async(chto,tekst,kn,n,otpechatok)=>{if(kn)kn.disabled=true;try{await vzyat('/api/hod',{p:KOD,chto,tekst,n,otpechatok});vid='';await obnovit();kOtvetu()}catch(e){beda('Не вышло: '+net(e));if(kn)kn.disabled=false}};
/* план длинный, а ответ на нажатие стоит над ним: без этого кажется, что ничего не произошло */
const kOtvetu=()=>{const s=$('#seychas');if(s.getBoundingClientRect().top<0)s.scrollIntoView({block:'start'})};
const knopka=(x,k,f)=>{const b=el('button',k,x);b.type='button';b.onclick=()=>f(b);return b};
function lupa(src){const l=el('div');l.id='lupa';const i=el('img');Svyaz.vid(i,src);i.alt='';l.append(i);l.onclick=()=>l.remove();document.body.append(l);const esc=e=>{if(e.key==='Escape'){l.remove();removeEventListener('keydown',esc)}};addEventListener('keydown',esc)}
function risPlan(s){const p=H.plan,k=el('div','kadry');
  k.append(...H.kadry.map(t=>{const f=el('figure'),i=el('img'),c=el('figcaption'),src=`/plan_kadr?p=${KOD}&t=${t}&v=${H.otpechatok}`;Svyaz.vid(i,src);i.alt=`Кадр на ${t} секунде`;i.onclick=()=>lupa(src);const n=p.kadry.length?p.kadry.reduce((a,b)=>Math.abs(b.t-t)<Math.abs(a.t-t)?b:a):null;c.append(el('time','',(+t).toFixed(1).replace('.',',')+' с'),n&&Math.abs(n.t-t)<.3?n.podpis:'');f.append(i,c);return f}));
  const sc=el('ol','sceny');sc.append(...p.sceny.map(x=>{const l=el('li'),d=el('div');d.append(x.reshenie);if(x.ot_sebya.length)d.append(el('small','','Надпись не из речи: '+x.ot_sebya.join(', ')));l.append(el('time','',mmss(x.ot)),el('b','',x.slovo),d);return l}));
  s.append(k,el('p','mysl',p.mysl),sc)}
function risSeychas(){const s=$('#seychas'),sost=H.sostoyanie,shag=H.shagi.find(q=>q.kod===H.shag),v=[sost,H.shag,H.gotov,H.oshibka,H.zamechaniya.length,H.chernovik,H.v_puti,H.ne_ushla,H.otpechatok,JSON.stringify(H.zhdut),JSON.stringify(H.prava)].join('|'),mogu=x=>Lyudi.mogu(H,x),Z=H.zhdut||[];
  if(v===vid){const d=s.querySelector('.delo2');if(d)d.textContent=podDelom();const i=s.querySelector('.stol img');if(i&&H.zhivoy_list&&i.dataset.v!=H.zhivoy_list){i.dataset.v=H.zhivoy_list;Svyaz.vid(i,`/zhivoy_list?p=${KOD}&v=${H.zhivoy_list}`)}else if(!i&&H.zhivoy_list&&(sost==='rabotaet'))s.append(stol());return}
  vid=v;s.replaceChildren();
  if(H.v_puti){s.append(el('p','delo',H.ne_ushla?'Просьба ещё не ушла':'Просьба отправлена'),el('p','tiho',H.v_puti));if(H.plan)risPlan(s);return}
  for(const z of Z)s.append(Lyudi.kartochka(z,posle,true));
  if(sost==='gotov'){s.append(el('p','delo','Ролик готов'));const r=el('div','ryad'),a=el('a','glav','Открыть и посмотреть');a.href=Svyaz.adres('/?p='+KOD);r.append(a);s.append(r);const pl=H.zamery?.ploho||[];s.append(el('p','tiho',pl.length?'Приборы просят посмотреть: '+pl.join('; ')+'.':'Приборы замечаний не нашли: размер, громкость, титры и речь в порядке. Нравится ли он, решает '+(Lyudi.svoy(H)?'его автор: ты.':'его автор: '+Lyudi.imya(H.kto)+'.')));if(!Z.length)s.append(oTempe(true));return}
  /* план смотрят оба, а решает автор. Пока его просьба ждёт запуска, второй раз не спрашиваем */
  if(sost==='zhdet'&&(Z.length||!mogu('soglasen'))){s.append(el('p','delo',Z.length?'План готов':'План готов, решает '+Lyudi.imya(H.kto)));risPlan(s);return}
  if(sost==='zhdet'){s.append(el('p','delo','План готов, посмотри'));risPlan(s);s.append(oTempe(false));const vizhu=H.otpechatok,o=el('form','otvet'),t=el('textarea');t.rows=1;t.maxLength=4000;t.placeholder='Что поменять?';t.setAttribute('aria-label','Замечание к плану');
    const z=el('button','vtor','Переделать план');z.type='submit';z.disabled=true;t.oninput=()=>{z.disabled=!t.value.trim();t.style.height='auto';t.style.height=Math.min(180,t.scrollHeight+2)+'px'};o.onsubmit=e=>{e.preventDefault();if(novTemp){beda(neTot);return}if(t.value.trim())komanda('zamechanie',t.value,z)};
    const da=knopka('','glav',b=>novTemp?beda(neTot):t.value.trim()?beda('Ты написал замечание. Отправь его или сотри, тогда утверждай.'):komanda('soglasen','',b,undefined,vizhu));o.append(t,z,da);s.append(o);
    /* утверждать можно только то, что видно: ждём все кадры плана */
    const zhdu=new Set(s.querySelectorAll('.kadry img')),est=()=>{da.disabled=!!zhdu.size;da.textContent=zhdu.size?'Жду кадры плана':'Утверждаю, собирай'};for(const i of[...zhdu])if(i.complete&&i.naturalWidth)zhdu.delete(i);else i.addEventListener('load',()=>{zhdu.delete(i);est()},{once:true});est();return}
  if(sost==='oshibka'||sost==='stoit'){s.append(el('p','delo',sost==='oshibka'?'Работа остановилась':'Остановлено'));s.append(el('p','tiho',H.oshibka||'Всё сделанное сохранено, продолжу с этого же места.'));if(mogu('dalshe')&&!Z.length){const r=el('div','ryad');r.append(knopka('Продолжить','glav',b=>komanda('dalshe','',b)));s.append(r);if(H.shag==='zvuk'&&sost==='oshibka')s.append(oMuzyke())}if(H.plan)risPlan(s);return}
  s.append(el('p','delo',sost==='ochered'?'Жду, пока закончится другой ролик':shag?.imya||'Работаю'),el('p','tiho delo2',podDelom()));
  if(H.chernovik){const c=el('video','chern');c.controls=true;c.playsInline=true;Svyaz.vid(c,`/video/chernovik?p=${KOD}&v=${H.chernovik}`);s.append(el('p','tiho','Черновик, пока без музыки:'),c)}
  if(H.zhivoy_list)s.append(stol());
  if(mogu('ostanovit')){const r=el('div','ryad');r.append(knopka('Остановить','vtor',b=>komanda('ostanovit','',b)));s.append(r)}if(H.plan)risPlan(s)}
/* другой темп: ждущий план переделывается на месте, у готового ролика рядом появляется второй */
let novTemp='';const neTot='Ты выбрал другой темп, а план ещё в прежнем. Нажми «Переделать в этом темпе» или верни прежний темп.';
function oTempe(gotov){const d=el('div'),m=el('div','tempy'),p=el('p','tiho'),b=knopka('','vtor',async b=>{const t=$('.otvet textarea')?.value.trim();if(t&&H.temp.est[novTemp]){beda('Ты написал замечание. Отправь его или сотри, тогда открывай другой ролик.');return}if(H.temp.est[novTemp]){Svyaz.pereyti('/hod?p='+H.temp.est[novTemp]);return}b.disabled=true;try{const o=await vzyat('/api/hod',{p:KOD,chto:'temp',temp:novTemp,tekst:$('.otvet textarea')?.value||''});novTemp='';if(o.zhdet&&gotov){Svyaz.pereyti('/');return}if(o.kod&&o.kod!==KOD){Svyaz.pereyti('/hod?p='+o.kod);return}vid='';await obnovit();kOtvetu()}catch(e){beda('Не вышло: '+net(e));b.disabled=false}});
  d.id='smena';m.setAttribute('role','group');m.setAttribute('aria-label','Темп');const tek=H.temp.tek;
  const ris=()=>{const v=novTemp||tek,e=H.temp.est[v];tempy(m,TEMPY,v,'',k=>{novTemp=k===tek?'':k;ris()});b.hidden=v===tek;b.textContent=e?'Открыть':gotov?'Сделать план':'Переделать в этом темпе';
    p.textContent=v===tek?`Темп: ${(TEMPY.find(q=>q[0]===tek)||KAK)[1].toLowerCase()}. ${gotov?'Можно собрать этот же ролик в другом.':'Если хочется иначе, выбери другой.'}`:e?'Такой ролик уже есть.':gotov?'Рядом появится второй ролик с той же задумкой, этот останется. Сначала покажу план, минут через сорок.':'Этот план заменю новым, минут через сорок. Задумка останется, сцены станут '+(TEMPY.findIndex(q=>q[0]===v)<TEMPY.findIndex(q=>q[0]===tek)?'длиннее.':'короче.')};
  ris();d.append(m,p,b);return d}
const oMuzyke=()=>{const d=el('div','ryad'),n=el('input'),l=el('label','chislo');n.type='number';n.step=500;n.max=10000;n.min=H.potolok+100;n.value=Math.min(10000,H.potolok+1000);n.setAttribute('aria-label','Новый потолок токенов');l.append('Потолок сейчас '+H.potolok+', поднять до ',n);
  d.append(l,knopka('Поднять и продолжить','vtor',b=>komanda('potolok','',b,+n.value)),knopka('Собрать без музыки','vtor',b=>komanda('bez_zvuka','',b)));return d};
const stol=()=>{const d=el('div','stol'),i=el('img');i.alt='Что сейчас на столе у художника';i.dataset.v=H.zhivoy_list;Svyaz.vid(i,`/zhivoy_list?p=${KOD}&v=${H.zhivoy_list}`);d.append(i,el('p','','Что сейчас на столе. Это ещё не показ, рисунок меняется.'));return d};
const podDelom=()=>{if(H.sostoyanie==='ochered')return'Ролики делаются по одному. Этот начнётся сам, страницу можно закрыть.';const sh=H.shagi.find(q=>q.kod===H.shag),idet=H.nachat?H.seychas-H.nachat:0;return`${H.delo?'Claude '+H.delo+'. ':''}Прошло ${minut(idet)}${sh?.minut?`, обычно около ${sh.minut} мин`:''}. Страницу можно закрыть.`};
const shagSlovo=q=>q.kod==='soglasie'?(H.shag==='soglasie'&&H.zhdut?.length?'План готов, просьба ждёт запуска':Lyudi.svoy(H)?q.imya:'План смотрит '+Lyudi.imya(H.kto)):Lyudi.svoy(H)?q.imya:q.imya.replace(' тебя ',' человека ');
function risHod(){document.title=(H.imya||'Новый ролик')+' · Ролики';$('#imya').textContent=H.imya||'Новый ролик';$('#pro').textContent=[Lyudi.vdvoem()&&`Ролик ${Lyudi.svoy(H)?'твой':Lyudi.imya(H.kto,'rod')}.`,H.o_chem,`Стиль: ${H.stil}${H.pravka?`, правка «${H.pravka}»`:''}.`,H.temp.svoy&&`Темп: ${TEMPY.find(q=>q[0]===H.temp.svoy)[1].toLowerCase()}.`].filter(Boolean).join(' ');
  $('#shagi').replaceChildren(...H.shagi.map(q=>el('li',H.sostoyanie==='gotov'||H.sdelano[q.kod]&&q.kod!==H.shag?'bylo':q.kod===H.shag?'idet':'',shagSlovo(q))));
  const u=$('#ubrano'),v=H.rech?.vyrezano||[];u.hidden=!H.rech;u.querySelector('ul').replaceChildren(...(v.length?v.map(q=>{const l=el('li','',`«${q.slova}» `);l.append(el('i','',q.pochemu));return l}):[el('li','','Лишних слов не нашлось.')]),el('li','',['medlennyy','sredniy'].includes(H.temp.svoy)?'Паузы вырезаны, между фразами остался короткий вдох.':'Паузы между словами вырезаны.'));
  risSeychas()}
async function obnovit(){H=await vzyat('/api/hod?p='+encodeURIComponent(KOD));Lyudi.vzyat(H.lyudi);risHod()}

(async()=>{document.body.classList.toggle('vnutri',!!KOD);
  try{await Svyaz.gotova;if(KOD){$('#hod').hidden=false;await obnovit();Svyaz.naNovoe(()=>obnovit().catch(()=>{}));setInterval(()=>{if(!document.hidden)obnovit().catch(e=>beda('Нет связи: '+net(e)))},4000)}else await dom()}catch(e){beda('Не открылось: '+net(e))}
  try{const k=(await vzyat('/api/claude')).claude,s=$('#claude');s.className=k;s.textContent={da:'',...(Lyudi.hozyain()?{vhod:'Claude не подключён: открой на Маке Терминал и выполни claude auth login',net:'Claude не найден на этом Маке'}:{vhod:`Claude сейчас не подключён. Подключает его ${Lyudi.imya(Lyudi.kto())}, просьбы подождут.`,net:`Claude сейчас не подключён. Подключает его ${Lyudi.imya(Lyudi.kto())}, просьбы подождут.`})}[k]||''}catch{}})();
