/* Ящик: как видео и просьбы ходят между телефоном и Маком через закрытую папку на GitHub. Один и тот же код работает на странице и на Маке.
   Посылка режется на куски, каждый шифруется здесь же (AES-GCM), GitHub хранит только шифр. Ключ есть у телефона и у Мака.
   Каждая посылка лежит отдельной веткой: t/<номер> с телефона, m/<номер> с Мака. Забрали, ветку убрали. */
const slova=new TextEncoder,chitat=new TextDecoder,S=globalThis.crypto.subtle,PREDEL=5e8;
export const spat=ms=>new Promise(r=>setTimeout(r,ms));
const vB64=b=>{let s='';for(let i=0;i<b.length;i+=32768)s+=String.fromCharCode(...b.subarray(i,i+32768));return btoa(s)};
export const razobrat=kod=>{const m=/^Y1\|([\w.-]+\/[\w.-]+)\|(github_pat_\w{20,200})\|([\w-]{43})$/.exec(String(kod).trim());return m&&{repo:m[1],propusk:m[2],klyuch:m[3]}};
export const klyuch=k=>S.importKey('raw',Uint8Array.from(atob(k.replace(/-/g,'+').replace(/_/g,'/')+'='),c=>c.charCodeAt(0)),'AES-GCM',false,['encrypt','decrypt']);
/* К шифру привязано, что это за кусок и чей: подменить, переставить или потерять кусок незаметно нельзя. */
const metka=(kuda,id,chto)=>slova.encode(`yashchik1|${kuda}|${id}|${chto}`);
async function zakryt(k,b,m){const iv=crypto.getRandomValues(new Uint8Array(12)),c=new Uint8Array(await S.encrypt({name:'AES-GCM',iv,additionalData:m},k,b)),o=new Uint8Array(12+c.length);o.set(iv);o.set(c,12);return o}
const otkryt=async(k,b,m)=>new Uint8Array(await S.decrypt({name:'AES-GCM',iv:b.subarray(0,12),additionalData:m},k,b.subarray(12)));
/* Отпечаток считается по кускам подряд: так сверяются обе стороны, не держа всё видео в памяти. */
async function dalshe(h,b){const o=new Uint8Array(h.length+b.length);o.set(h);o.set(b,h.length);return new Uint8Array(await S.digest('SHA-256',o))}
const shestn=b=>[...b].map(x=>x.toString(16).padStart(2,'0')).join('');

/* Разговор с GitHub. Связь рвётся (телефон в дороге, VPN), поэтому каждая просьба повторяется. */
export class Oshibka extends Error{constructor(t,kod=0){super(t);this.kod=kod}}
export function setka({repo,propusk}){return async(metod,put,telo,syroe)=>{const st=new AbortController,t=setTimeout(()=>st.abort(),180000);
  try{const r=await fetch(`https://api.github.com/repos/${repo}/${put}`,{method:metod,cache:'no-store',credentials:'omit',referrerPolicy:'no-referrer',signal:st.signal,
      headers:{Authorization:`Bearer ${propusk}`,Accept:syroe?'application/vnd.github.raw+json':'application/vnd.github+json',...(telo?{'Content-Type':'application/json'}:{})},body:telo?JSON.stringify(telo):undefined});
    if(!r.ok){const e=new Oshibka(r.status===401?'Пропуск больше не действует':`GitHub ответил ${r.status}`,r.status);e.zhdat=+r.headers.get('retry-after')||0;e.kvota=r.headers.get('x-ratelimit-remaining')==='0';throw e}
    return syroe?new Uint8Array(await r.arrayBuffer()):r.status===204?null:await r.json()}
  finally{clearTimeout(t)}}}
export async function uporno(delo,{raz=7,net}={}){for(let i=0;;i++)try{return await delo()}catch(e){
  const povtor=!e.kod||e.kod>=500||e.kod===429||e.kod===403&&(e.zhdat||e.kvota);if(!povtor||i>=raz-1)throw e;net?.(i+1);await spat(e.zhdat?Math.min(e.zhdat,90)*1000:Math.min(1000*2**i,20000))}}

/* Отправить. kusok(a,b) отдаёт байты файла, opis это слова к посылке. Возвращает номер посылки. */
export async function otpravit({zapros,k,kuda,razmer=0,kusok,opis={},hod=()=>{},net}){
  if(razmer>PREDEL)throw new Oshibka('Файл больше 500 МБ, для пробы это много');
  const id=shestn(crypto.getRandomValues(new Uint8Array(8))),shag=razmer>12e7?6e6:2e6,n=Math.ceil(razmer/shag),derevo=[],vputi=new Set;let h=new Uint8Array(32),gotovo=0,sboy;
  const polozhit=async(imya,b,chto)=>{const content=vB64(await zakryt(k,b,metka(kuda,id,chto)));derevo.push({path:imya,mode:'100644',type:'blob',sha:(await uporno(()=>zapros('POST','git/blobs',{content,encoding:'base64'}),{net})).sha})};
  for(let i=0;i<n&&!sboy;i++){const b=await kusok(i*shag,Math.min(razmer,(i+1)*shag));h=await dalshe(h,b);
    const p=polozhit(String(i).padStart(4,'0'),b,`${i}/${n}`).then(()=>{gotovo+=b.length;hod(gotovo,razmer)},e=>{sboy??=e}).finally(()=>vputi.delete(p));vputi.add(p);if(vputi.size>=3)await Promise.race(vputi)}
  await Promise.all(vputi);if(sboy)throw sboy;
  await polozhit('opis',slova.encode(JSON.stringify({...opis,razmer,kuskov:n,otpechatok:n?shestn(h):'',kogda:Date.now()})),'opis');
  const tree=(await uporno(()=>zapros('POST','git/trees',{tree:derevo}),{net})).sha,kto={name:'studiya',email:'studiya@example.invalid',date:new Date().toISOString().slice(0,19)+'Z'};
  const sha=(await uporno(()=>zapros('POST','git/commits',{message:'.',tree,parents:[],author:kto,committer:kto}),{net})).sha;
  /* Ответ мог потеряться по дороге, а ветка уже есть: номер случайный, значит, она наша. */
  await uporno(()=>zapros('POST','git/refs',{ref:`refs/heads/${kuda}/${id}`,sha}).catch(e=>{if(e.kod!==422)throw e}),{net});return id}

/* Что лежит в ящике для меня: номера и ветки. */
export const lezhit=async(zapros,kuda)=>(await uporno(()=>zapros('GET',`git/matching-refs/heads/${kuda}/`))).map(r=>({id:r.ref.split('/').pop(),sha:r.object.sha})).filter(x=>/^[0-9a-f]{16}$/.test(x.id));
export async function otkrytOpis({zapros,k,kuda,id,sha}){
  const c=await uporno(()=>zapros('GET',`git/commits/${sha}`)),d=Object.fromEntries((await uporno(()=>zapros('GET',`git/trees/${c.tree.sha}`))).tree.map(x=>[x.path,x.sha]));
  if(!d.opis)throw new Oshibka('Посылка без описания');
  const o=JSON.parse(chitat.decode(await otkryt(k,await uporno(()=>zapros('GET',`git/blobs/${d.opis}`,null,true)),metka(kuda,id,'opis'))));
  if(!Number.isInteger(o.kuskov)||o.kuskov<0||o.kuskov>300||!(o.razmer>=0&&o.razmer<=PREDEL))throw new Oshibka('Посылка больше, чем можно');
  return{...o,id,kuski:Array.from({length:o.kuskov},(_,i)=>{const s=d[String(i).padStart(4,'0')];if(!s)throw new Oshibka('В посылке не хватает кусков');return s})}}
/* Забрать файл: куски приходят в polozhit по порядку, в конце сверяются размер и отпечаток. */
export async function zabrat({zapros,k,kuda,o,polozhit,hod=()=>{},net}){
  const n=o.kuskov,zhdut=[];let h=new Uint8Array(32),vsego=0;
  const vzyat=i=>{const p=uporno(()=>zapros('GET',`git/blobs/${o.kuski[i]}`,null,true),{net}).then(b=>otkryt(k,b,metka(kuda,o.id,`${i}/${n}`)));p.catch(()=>{});return p};
  for(let i=0;i<Math.min(3,n);i++)zhdut.push(vzyat(i));
  for(let i=0;i<n;i++){const b=await zhdut[i];zhdut[i]=null;if(i+3<n)zhdut.push(vzyat(i+3));h=await dalshe(h,b);vsego+=b.length;await polozhit(b);hod(vsego,o.razmer)}
  if(vsego!==o.razmer||n&&shestn(h)!==o.otpechatok)throw new Oshibka('Файл дошёл не целиком')}
export const ubrat=(zapros,kuda,id)=>uporno(()=>zapros('DELETE',`git/refs/heads/${kuda}/${id}`).catch(e=>{if(e.kod!==404&&e.kod!==422)throw e}));
