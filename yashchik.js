/* Ящик: как видео и просьбы ходят между телефоном и Маком через закрытую папку на GitHub. Один и тот же код работает на странице и на Маке.
   Посылка режется на куски, каждый шифруется здесь же (AES-GCM), GitHub хранит только шифр. Ключи есть у телефона и у Мака.
   Ключей два. Общим закрыта картина студии, её читают все телефоны. Личным каждый телефон закрывает свои просьбы: каким открылась, от того и пришла.
   Ветки ящика: t/<номер> посылка с телефона (просьба или файл), Мак забрал и убрал. s картина студии, её кладёт Мак. p/<номер> оклик телефона: Мак убирает его, значит, он на связи. */
const slova=new TextEncoder,chitat=new TextDecoder,S=globalThis.crypto.subtle,PREDEL=5e8;
export const spat=ms=>new Promise(r=>setTimeout(r,ms));
const vB64=b=>{let s='';for(let i=0;i<b.length;i+=32768)s+=String.fromCharCode(...b.subarray(i,i+32768));return btoa(s)};
export const razobrat=kod=>{const m=/^Y3\|([\w.-]+\/[\w.-]+)\|(github_pat_\w{20,200})\|([\w-]{43})\|([\w-]{43})\|(\w{2,20})$/.exec(String(kod).trim());return m&&{repo:m[1],propusk:m[2],klyuch:m[3],lichnyy:m[4],kto:m[5]}};
export const klyuch=k=>S.importKey('raw',Uint8Array.from(atob(k.replace(/-/g,'+').replace(/_/g,'/')+'='),c=>c.charCodeAt(0)),'AES-GCM',false,['encrypt','decrypt']);
/* К шифру привязано, что это за кусок и чей: подменить, переставить или потерять кусок незаметно нельзя. */
const metka=(kuda,id,chto)=>slova.encode(`yashchik1|${kuda}|${id}|${chto}`);
async function zakryt(k,b,m){const iv=crypto.getRandomValues(new Uint8Array(12)),c=new Uint8Array(await S.encrypt({name:'AES-GCM',iv,additionalData:m},k,b)),o=new Uint8Array(12+c.length);o.set(iv);o.set(c,12);return o}
const otkryt=async(k,b,m)=>new Uint8Array(await S.decrypt({name:'AES-GCM',iv:b.subarray(0,12),additionalData:m},k,b.subarray(12)));
/* Отпечаток считается по кускам подряд: так сверяются обе стороны, не держа всё видео в памяти. */
async function dalshe(h,b){const o=new Uint8Array(h.length+b.length);o.set(h);o.set(b,h.length);return new Uint8Array(await S.digest('SHA-256',o))}
const shestn=b=>[...b].map(x=>x.toString(16).padStart(2,'0')).join('');

const shit=async(b,s)=>new Uint8Array(await new Response(new Blob([b]).stream().pipeThrough(s)).arrayBuffer());
export const szhat=b=>shit(b,new CompressionStream('gzip')),razzhat=b=>shit(b,new DecompressionStream('gzip'));

/* Разговор с GitHub. Связь рвётся (телефон в дороге, VPN), поэтому каждая просьба повторяется. */
export class Oshibka extends Error{constructor(t,kod=0){super(t);this.kod=kod}}
export function setka({repo,propusk},srok){return async(metod,put,telo,syroe)=>{const st=new AbortController,t=setTimeout(()=>st.abort(),180000);
  try{const r=await fetch(`https://api.github.com/repos/${repo}/${put}`,{method:metod,cache:'no-store',credentials:'omit',referrerPolicy:'no-referrer',signal:st.signal,
      headers:{Authorization:`Bearer ${propusk}`,Accept:syroe?'application/vnd.github.raw+json':'application/vnd.github+json',...(telo?{'Content-Type':'application/json'}:{})},body:telo?JSON.stringify(telo):undefined});
    const do_=srok&&r.headers.get('github-authentication-token-expiration');if(do_)srok(do_);
    if(!r.ok){const e=new Oshibka(r.status===401?'Пропуск больше не действует':`GitHub ответил ${r.status}`,r.status);e.zhdat=+r.headers.get('retry-after')||0;e.kvota=r.headers.get('x-ratelimit-remaining')==='0';throw e}
    return syroe?new Uint8Array(await r.arrayBuffer()):r.status===204?null:await r.json()}
  finally{clearTimeout(t)}}}
export async function uporno(delo,{raz=7,net}={}){for(let i=0;;i++)try{return await delo()}catch(e){
  const povtor=!e.kod||e.kod>=500||e.kod===429||e.kod===403&&(e.zhdat||e.kvota);if(!povtor||i>=raz-1)throw e;net?.(i+1);await spat(e.zhdat?Math.min(e.zhdat,90)*1000:Math.min(1000*2**i,20000))}}

/* Разложить файл по кускам. kusok(a,b) отдаёт байты файла. pamyat={vzyat,polozhit} помнит, что уже лежит в ящике: после обрыва не начинаем заново. */
export const SHAG=n=>n>12e7?6e6:n>4e7?4e6:2e6;
export async function razlozhit({zapros,k,kuda,id,razmer,kusok,hod=()=>{},net,pamyat,shag=SHAG(razmer)}){
  const n=Math.ceil(razmer/shag),kuski=[...(pamyat?.vzyat()?.kuski||[])],vputi=new Set;let h=new Uint8Array(32),gotovo=0,sboy;
  for(let i=0;i<n&&!sboy;i++){const b=await kusok(i*shag,Math.min(razmer,(i+1)*shag));h=await dalshe(h,b);const est=()=>{gotovo+=b.length;hod(gotovo,razmer)};
    if(kuski[i]){est();continue}
    const p=polozhit(zapros,k,metka(kuda,id,`${i}/${n}`),b,net).then(sha=>{kuski[i]=sha;pamyat?.polozhit({id,kuski});est()},e=>{sboy??=e}).finally(()=>vputi.delete(p));vputi.add(p);if(vputi.size>=3)await Promise.race(vputi)}
  await Promise.all(vputi);if(sboy)throw sboy;return{kuski,kuskov:n,razmer,otpechatok:n?shestn(h):''}}
const polozhit=async(zapros,k,m,b,net)=>{const content=vB64(await zakryt(k,b,m));return(await uporno(()=>zapros('POST','git/blobs',{content,encoding:'base64'}),{net})).sha};
export const novyyNomer=()=>shestn(crypto.getRandomValues(new Uint8Array(8)));
const imyaKuska=i=>String(i).padStart(4,'0'),fayl=(path,sha)=>({path,mode:'100644',type:'blob',sha});
/* Дерево и запись без прошлого: старое GitHub потом убирает сам. */
export async function zapisat(zapros,derevo,net){const tree=(await uporno(()=>zapros('POST','git/trees',{tree:derevo}),{net})).sha,kto={name:'studiya',email:'studiya@example.invalid',date:new Date().toISOString().slice(0,19)+'Z'};
  return(await uporno(()=>zapros('POST','git/commits',{message:'.',tree,parents:[],author:kto,committer:kto}),{net})).sha}
export async function vetka(zapros,imya,sha,net){/* ответ мог потеряться по дороге, а ветка уже есть: номер случайный, значит, она наша */
  await uporno(()=>zapros('POST','git/refs',{ref:`refs/heads/${imya}`,sha}).catch(e=>{if(e.kod!==422)throw e}),{net})}

/* Отправить посылку: просьбу или файл. opis это слова к ней. Возвращает номер. */
export async function otpravit({zapros,k,kuda,id=novyyNomer(),razmer=0,kusok,opis={},hod,net,pamyat}){
  if(razmer>PREDEL)throw new Oshibka('Файл больше 500 МБ. Сними короче или раздели на части');
  id=pamyat?.vzyat()?.id||id;const r=await razlozhit({zapros,k,kuda,id,razmer,kusok,hod,net,pamyat});
  const o=await polozhit(zapros,k,metka(kuda,id,'opis'),slova.encode(JSON.stringify({...opis,razmer,kuskov:r.kuskov,otpechatok:r.otpechatok,kogda:Date.now()})),net);
  await vetka(zapros,`${kuda}/${id}`,await zapisat(zapros,[...r.kuski.map((s,i)=>fayl(imyaKuska(i),s)),fayl('opis',o)],net),net);return id}

/* Одна пачка целиком: картина студии или картинки ролика. К шифру привязано её имя. */
export const zakrytPachku=async(k,imya,b)=>zakryt(k,b,metka('m','pachka',imya));
export const polozhitPachku=(zapros,k,imya,b,net)=>polozhit(zapros,k,metka('m','pachka',imya),b,net);
export const otkrytPachku=(k,imya,b)=>otkryt(k,b,metka('m','pachka',imya));
export{fayl,vB64};

/* Всё, что лежит в ящике, одним вопросом: имя ветки и что в ней. */
export const vetki=async(zapros,p)=>new Map((await uporno(()=>zapros('GET','git/matching-refs/heads/'),p)).map(r=>[r.ref.slice(11),r.object.sha]));
export const posylki=(v,kuda)=>[...v].filter(([i])=>new RegExp(`^${kuda}/[0-9a-f]{16}$`).test(i)).map(([i,sha])=>({id:i.slice(kuda.length+1),sha}));
export const lezhit=async(zapros,kuda)=>posylki(await vetki(zapros),kuda);
/* lyudi: [{kto,k}], чьим ключом откроется, того и посылка. Её куски закрыты тем же ключом, он возвращается вместе с описанием. */
export async function otkrytOpis({zapros,k,lyudi=[{k}],kuda,id,sha}){
  const c=await uporno(()=>zapros('GET',`git/commits/${sha}`)),d=Object.fromEntries((await uporno(()=>zapros('GET',`git/trees/${c.tree.sha}`))).tree.map(x=>[x.path,x.sha]));
  if(!d.opis)throw new Oshibka('Посылка без описания');
  const b=await uporno(()=>zapros('GET',`git/blobs/${d.opis}`,null,true));let t,chey;for(const x of lyudi)try{t=await otkryt(x.k,b,metka(kuda,id,'opis'));chey=x;break}catch{}
  if(!chey)throw new Oshibka('Посылка не открылась ни одним ключом');const o=JSON.parse(chitat.decode(t));
  if(!Number.isInteger(o.kuskov)||o.kuskov<0||o.kuskov>300||!(o.razmer>=0&&o.razmer<=PREDEL))throw new Oshibka('Посылка больше, чем можно');
  return{...o,id,kto:chey.kto,k:chey.k,kuski:Array.from({length:o.kuskov},(_,i)=>{const s=d[imyaKuska(i)];if(!s)throw new Oshibka('В посылке не хватает кусков');return s})}}
/* Забрать файл: куски приходят в polozhit по порядку, в конце сверяются размер и отпечаток. shifr(sha) достаёт закрытый кусок, если он уже есть на телефоне. */
export const izYashchika=(zapros,net)=>sha=>uporno(()=>zapros('GET',`git/blobs/${sha}`,null,true),{net});
export async function zabrat({zapros,k,kuda,o,polozhit,hod=()=>{},net,shifr=izYashchika(zapros,net)}){
  const n=o.kuskov,zhdut=[];let h=new Uint8Array(32),vsego=0;
  const vzyat=i=>{const p=shifr(o.kuski[i]).then(b=>otkryt(k,b,metka(kuda,o.id,`${i}/${n}`)));p.catch(()=>{});return p};
  for(let i=0;i<Math.min(3,n);i++)zhdut.push(vzyat(i));
  for(let i=0;i<n;i++){const b=await zhdut[i];zhdut[i]=null;if(i+3<n)zhdut.push(vzyat(i+3));h=await dalshe(h,b);vsego+=b.length;await polozhit(b);hod(vsego,o.razmer)}
  if(vsego!==o.razmer||n&&shestn(h)!==o.otpechatok)throw new Oshibka('Файл дошёл не целиком')}
export const ubrat=(zapros,kuda,id)=>ubratVetku(zapros,`${kuda}/${id}`);
export const ubratVetku=(zapros,imya)=>uporno(()=>zapros('DELETE',`git/refs/heads/${imya}`).catch(e=>{if(e.kod!==404&&e.kod!==422)throw e}));
