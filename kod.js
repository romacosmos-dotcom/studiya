/* Читает код студии (QR) со снимка из галереи. Снимок никуда не уходит: всё считается на этом телефоне.
   naSnimke(файл) → текст кода или ''. prochitat(серое, ширина, высота) → то же для голых точек, им пользуется okno/proverka_koda.py. */

/* ---------- исправление ошибок, Рид и Соломон ---------- */
const E=new Uint8Array(512),L=new Uint8Array(256);for(let i=0,x=1;i<255;i++){E[i]=E[i+255]=x;L[x]=i;x=x<<1^(x&128?0x11d:0)}
const um=(a,b)=>a&&b?E[L[a]+L[b]]:0,naob=a=>E[255-L[a]],znach=(p,x)=>p.reduceRight((s,c)=>um(s,x)^c,0);
function ispravit(b,n){          /* b: слова блока, последние n проверочные. Не исправить: null */
  const S=Array.from({length:n},(_,i)=>b.reduce((s,c)=>um(s,E[i])^c,0));if(!S.some(Boolean))return b;
  let C=[1],B=[1],dl=0,m=1,bb=1;
  for(let i=0;i<n;i++){let d=S[i];for(let j=1;j<=dl;j++)d^=um(C[j]||0,S[i-j]);
    if(!d){m++;continue}const T=C.slice(),k=um(d,naob(bb));for(let j=0;j<B.length;j++)C[j+m]=(C[j+m]||0)^um(k,B[j]);for(let j=0;j<C.length;j++)C[j]||=0;
    if(2*dl<=i){dl=i+1-dl;B=T;bb=d;m=1}else m++}
  if(dl>n/2)return null;const O=Array(n).fill(0);for(let i=0;i<n;i++)for(let j=0;j<=i&&j<C.length;j++)O[i]^=um(C[j],S[i-j]);
  const r=b.slice();let nashli=0;
  for(let p=0;p<b.length;p++){const x=E[p%255],o=naob(x);if(znach(C,o))continue;nashli++;let pr=0;for(let j=1;j<C.length;j+=2)pr^=um(C[j],znachStep(o,j-1));if(!pr)return null;r[b.length-1-p]^=um(x,um(znach(O,o),naob(pr)))}
  return nashli===dl&&!Array.from({length:n},(_,i)=>r.reduce((s,c)=>um(s,E[i])^c,0)).some(Boolean)?r:null}
const znachStep=(x,n)=>n?E[L[x]*n%255]:1;

/* ---------- устройство кода: где данные, сколько блоков ---------- */
const PROV={1:[7,10,15,20,26,18,20,24,30,18,20,24,26,30,22,24,28,30,28,28,28,28,30,30,26,28,30,30,30,30,30,30,30,30,30,30,30,30,30,30],0:[10,16,26,18,24,16,18,22,22,26,30,22,22,24,24,28,28,26,26,26,26,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28],3:[13,22,18,26,18,24,18,22,20,24,28,26,24,20,30,24,28,28,26,30,28,30,30,30,30,28,30,30,30,30,30,30,30,30,30,30,30,30,30,30],2:[17,28,22,16,22,28,26,26,24,28,24,28,22,24,24,30,28,28,26,28,30,24,30,30,30,30,30,30,30,30,30,30,30,30,30,30,30,30,30,30]};
const BLOK={1:[1,1,1,1,1,2,2,2,2,4,4,4,4,4,6,6,6,6,7,8,8,9,9,10,12,12,12,13,14,15,16,17,18,19,19,20,21,22,24,25],0:[1,1,1,2,2,4,4,4,5,5,5,8,9,9,10,10,11,13,14,16,17,17,18,20,21,23,25,26,28,29,31,33,35,37,38,40,43,45,47,49],3:[1,1,2,2,4,4,6,6,8,8,8,10,12,16,12,17,16,18,21,20,23,23,25,27,29,34,34,35,38,40,43,45,48,51,53,56,59,62,65,68],2:[1,1,2,4,4,4,5,6,8,8,11,11,16,16,18,16,19,21,25,25,25,34,30,32,35,37,40,42,45,48,51,54,57,60,63,66,70,74,77,81]};
const mesta=v=>{if(v<2)return[];const n=(v/7|0)+2,sh=((v*8+n*3+5)/(n*4-4)|0)*2,r=[];for(let p=v*4+10;r.length<n-1;p-=sh)r.unshift(p);return[6,...r]};
const FORMATY=Array.from({length:32},(_,d)=>{let r=d;for(let i=0;i<10;i++)r=r<<1^(r>>9)*0x537;return(d<<10|r)^0x5412});
const MASKI=[(x,y)=>(x+y)%2,(x,y)=>y%2,(x)=>x%3,(x,y)=>(x+y)%3,(x,y)=>((x/3|0)+(y/2|0))%2,(x,y)=>x*y%2+x*y%3,(x,y)=>(x*y%2+x*y%3)%2,(x,y)=>((x+y)%2+x*y%3)%2];
function rasshifrovat(M,N){const v=(N-17)/4,t=(x,y)=>M[y*N+x];
  let a=0,b=0;const F1=[[8,0],[8,1],[8,2],[8,3],[8,4],[8,5],[8,7],[8,8],[7,8],[5,8],[4,8],[3,8],[2,8],[1,8],[0,8]];
  F1.forEach(([x,y],i)=>a|=t(x,y)<<i);for(let i=0;i<8;i++)b|=t(N-1-i,8)<<i;for(let i=8;i<15;i++)b|=t(8,N-15+i)<<i;
  const raz=q=>{let n=0;for(;q;q&=q-1)n++;return n};let f=0,luch=99;for(const q of[a,b])FORMATY.forEach((k,i)=>{const d=raz(k^q);if(d<luch){luch=d;f=i}});if(luch>3)return'';
  const ur=f>>3,maska=MASKI[f&7],Z=new Uint8Array(N*N),zan=(x,y,w,h)=>{for(let j=Math.max(0,y);j<Math.min(N,y+h);j++)for(let i=Math.max(0,x);i<Math.min(N,x+w);i++)Z[j*N+i]=1};
  zan(0,0,9,9);zan(N-8,0,8,9);zan(0,N-8,9,8);zan(6,0,1,N);zan(0,6,N,1);if(v>6){zan(N-11,0,3,6);zan(0,N-11,6,3)}
  const P=mesta(v),kon=P.length-1;P.forEach((x,i)=>P.forEach((y,j)=>{if(!(i===0&&j===0||i===0&&j===kon||i===kon&&j===0))zan(x-2,y-2,5,5)}));
  const slov=[];let bit=0,s=0;for(let pr=N-1;pr>0;pr-=2){if(pr===6)pr=5;for(let q=0;q<N;q++)for(let j=0;j<2;j++){const x=pr-j,y=(pr+1&2)?q:N-1-q;if(Z[y*N+x])continue;s=s<<1|(t(x,y)^(maska(x,y)===0?1:0));if(++bit===8){slov.push(s);bit=s=0}}}
  const nb=BLOK[ur][v-1],np=PROV[ur][v-1],vsego=slov.length,kor=vsego/nb|0,korotkih=nb-vsego%nb,B=Array.from({length:nb},()=>[]);let i=0;
  for(let q=0;q<kor-np+1;q++)for(let j=0;j<nb;j++)if(q<kor-np||j>=korotkih)B[j].push(slov[i++]);for(let q=0;q<np;q++)for(let j=0;j<nb;j++)B[j].push(slov[i++]);
  const D=[];for(const bl of B){const r=ispravit(bl,np);if(!r)return'';D.push(...r.slice(0,-np))}
  /* текст */
  let p=0;const vz=n=>{let r=0;while(n--){r=r<<1|(D[p>>3]>>7-(p&7)&1);p++}return r},ost=()=>D.length*8-p,bayty=[],pisat=s=>bayty.push(...new TextEncoder().encode(s)),vid=v<10?0:v<27?1:2,BUK='0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ $%*+-./:';
  while(ost()>=4){const r=vz(4);if(!r)break;
    if(r===4){let n=vz(vid?16:8);if(n*8>ost())return'';while(n--)bayty.push(vz(8))}
    else if(r===2){let n=vz([9,11,13][vid]);for(;n>1;n-=2){const q=vz(11);pisat(BUK[q/45|0]+BUK[q%45])}if(n)pisat(BUK[vz(6)])}
    else if(r===1){let n=vz([10,12,14][vid]);for(;n>2;n-=3)pisat(String(vz(10)).padStart(3,'0'));if(n)pisat(String(vz(n===2?7:4)).padStart(n,'0'))}
    else if(r===7){if(vz(1))vz(vz(1)?14:14)}else return''}
  return new TextDecoder().decode(new Uint8Array(bayty))}

/* ---------- поиск кода на снимке ---------- */
/* Тёмное и светлое: каждую точку сравниваем со средним вокруг неё (okno точек) или, если okno нет, с одним порогом на весь снимок. */
function chernoe(G,w,h,okno){const T=new Uint8Array(w*h);
  if(!okno){const H=Array(256).fill(0);for(const q of G)H[q]++;let vs=0,sv=0,sb=0,luch=-1,por=128;H.forEach((c,i)=>vs+=c*i);for(let i=0;i<256;i++){sv+=H[i];sb+=H[i]*i;const o=G.length-sv;if(!sv||!o)continue;const d=sb/sv-(vs-sb)/o,q=sv*o*d*d;if(q>luch){luch=q;por=i}}for(let i=0;i<G.length;i++)T[i]=G[i]<=por?1:0;return T}
  const I=new Float64Array((w+1)*(h+1));for(let y=0;y<h;y++){let r=0;for(let x=0;x<w;x++){r+=G[y*w+x];I[(y+1)*(w+1)+x+1]=I[y*(w+1)+x+1]+r}}
  for(let y=0;y<h;y++){const a=Math.max(0,y-okno),b=Math.min(h,y+okno+1);for(let x=0;x<w;x++){const c=Math.max(0,x-okno),d=Math.min(w,x+okno+1),s=I[b*(w+1)+d]-I[a*(w+1)+d]-I[b*(w+1)+c]+I[a*(w+1)+c];T[y*w+x]=G[y*w+x]*(b-a)*(d-c)<s*.97?1:0}}return T}
/* Три больших квадрата по углам: вдоль любой линии через середину полосы идут как 1:1:3:1:1. */
function ugly(T,w,h){const N=[];
  const pohozhe=c=>{const m=(c[0]+c[1]+c[2]+c[3]+c[4])/7;return m>=1&&Math.abs(c[0]-m)<m*.6&&Math.abs(c[1]-m)<m*.6&&Math.abs(c[2]-3*m)<m*1.4&&Math.abs(c[3]-m)<m*.6&&Math.abs(c[4]-m)<m*.6?m:0};
  const vdol=(x,y,dx,dy,pred)=>{const c=[0,0,0,0,0],v=(k)=>{const X=x+dx*k|0,Y=y+dy*k|0;return X>=0&&Y>=0&&X<w&&Y<h?T[Y*w+X]:-1};if(v(0)!==1)return null;let a=0,b=1;while(v(a)===1&&c[2]<pred){c[2]++;a--}const nach=a;while(v(a)===0&&c[1]<pred){c[1]++;a--}while(v(a)===1&&c[0]<pred){c[0]++;a--}while(v(b)===1&&c[2]<pred*2){c[2]++;b++}const kon=b;while(v(b)===0&&c[3]<pred){c[3]++;b++}while(v(b)===1&&c[4]<pred){c[4]++;b++}const m=pohozhe(c);return m?{m,sdvig:(nach+kon)/2}:null};
  for(let y=0;y<h;y++){let c=[0,0,0,0,0],cv=0,x=0;for(;x<=w;x++){const q=x<w?T[y*w+x]:2;if(q===cv){c[4]++;continue}
      if(cv===1){const m=pohozhe(c);if(m){const X=x-c[4]-c[3]-c[2]/2,p=m*5+4,V=vdol(X,y,0,1,p);if(V){const Y=y+V.sdvig,Q=vdol(X,Y,1,0,p);if(Q&&vdol(X+Q.sdvig,Y,.707,.707,p*1.5)){const X2=X+Q.sdvig+.5,Y2=Y+.5,mm=(Q.m+V.m)/2,s=N.find(n=>Math.hypot(n.x-X2,n.y-Y2)<n.m*3);if(s){s.x=(s.x*s.n+X2)/(s.n+1);s.y=(s.y*s.n+Y2)/(s.n+1);s.m=(s.m*s.n+mm)/(s.n+1);s.n++}else N.push({x:X2,y:Y2,m:mm,n:1})}}}}
      c=[c[1],c[2],c[3],c[4],1];cv=q}}
  return N.sort((a,b)=>b.n*b.m-a.n*a.m).slice(0,12)}
function troyki(N){const r=[];for(let i=0;i<N.length;i++)for(let j=0;j<N.length;j++)for(let k=j+1;k<N.length;k++){if(j===i||k===i)continue;const A=N[i],B=N[j],C=N[k],ab=Math.hypot(B.x-A.x,B.y-A.y),ac=Math.hypot(C.x-A.x,C.y-A.y),cs=Math.abs(((B.x-A.x)*(C.x-A.x)+(B.y-A.y)*(C.y-A.y))/(ab*ac)),mm=[A.m,B.m,C.m],raz=Math.max(...mm)/Math.min(...mm);
    if(cs>.45||ab/ac>1.7||ac/ab>1.7||raz>1.9||Math.min(ab,ac)<Math.max(...mm)*11)continue;const pr=(B.x-A.x)*(C.y-A.y)-(B.y-A.y)*(C.x-A.x)>0;r.push({o:cs+Math.abs(Math.log(ab/ac))+Math.log(raz),A,B:pr?B:C,C:pr?C:B})}return r.sort((a,b)=>a.o-b.o).slice(0,12)}
/* Перенос клеток кода на снимок по четырём точкам. */
function perenos(iz,v){const M=[];iz.forEach(([x,y],i)=>{const[X,Y]=v[i];M.push([x,y,1,0,0,0,-X*x,-X*y,X],[0,0,0,x,y,1,-Y*x,-Y*y,Y])});for(let i=0;i<8;i++){let p=i;for(let j=i;j<8;j++)if(Math.abs(M[j][i])>Math.abs(M[p][i]))p=j;[M[i],M[p]]=[M[p],M[i]];if(Math.abs(M[i][i])<1e-9)return null;for(let j=0;j<8;j++)if(j!==i){const k=M[j][i]/M[i][i];for(let q=i;q<9;q++)M[j][q]-=k*M[i][q]}}const a=M.map((r,i)=>r[8]/r[i]);return(x,y)=>{const d=a[6]*x+a[7]*y+1;return[(a[0]*x+a[1]*y+a[2])/d,(a[3]*x+a[4]*y+a[5])/d]}}
function snyat(T,w,h,f,N){const M=new Uint8Array(N*N);for(let y=0;y<N;y++)for(let x=0;x<N;x++){let s=0;for(const[a,b]of[[.5,.5],[.3,.5],[.7,.5],[.5,.3],[.5,.7]]){const[X,Y]=f(x+a,y+b),i=X|0,j=Y|0;if(i<0||j<0||i>=w||j>=h)return null;s+=T[j*w+i]*(a===b?1.5:1)}M[y*N+x]=s>2.75?1:0}return M}
function poTroyke(T,w,h,{A,B,C}){const bok=(p,q)=>Math.hypot(p.x-q.x,p.y-q.y)*2/(p.m+q.m),n0=(bok(A,B)+bok(A,C))/2+7,v0=Math.round((n0-17)/4);
  for(const dv of[0,1,-1,2,-2,3,-3]){const v=v0+dv;if(v<1||v>40)continue;const N=17+4*v,n=N-7,ex=[(B.x-A.x)/n,(B.y-A.y)/n],ey=[(C.x-A.x)/n,(C.y-A.y)/n],k=N-10,tochki=[];
    if(v>1){const R=Math.max(4,N*.16),cx=A.x+(ex[0]+ey[0])*k,cy=A.y+(ex[1]+ey[1])*k;          /* четвёртая точка: маленький квадрат у нижнего правого угла, ищем его рядом с ожидаемым местом */
      for(let j=-R;j<=R;j+=.34)for(let i=-R;i<=R;i+=.34){const X=cx+ex[0]*i+ey[0]*j,Y=cy+ex[1]*i+ey[1]*j;let s=0;for(let b=-2;b<=2;b++)for(let a=-2;a<=2;a++){const x=X+ex[0]*a+ey[0]*b|0,y=Y+ex[1]*a+ey[1]*b|0,c=x>=0&&y>=0&&x<w&&y<h?T[y*w+x]:0,nado=Math.max(Math.abs(a),Math.abs(b))!==1;s+=!!c===nado?1:0}if(s>21)tochki.push({s:s-Math.hypot(i,j)/R,X,Y})}
      tochki.sort((a,b)=>b.s-a.s)}
    const chetv=[];for(const q of tochki){const s=chetv.find(c=>Math.hypot(c.X-q.X,c.Y-q.Y)<Math.hypot(...ex)*1.2);if(s){if(q.s>s.s-.6){s.sx+=q.X;s.sy+=q.Y;s.c++}}else if(chetv.length<6)chetv.push({...q,sx:q.X,sy:q.Y,c:1})}
    const iz=[[3.5,3.5],[N-3.5,3.5],[3.5,N-3.5]],vv=[[A.x,A.y],[B.x,B.y],[C.x,C.y]];
    for(const c of[...chetv.map(c=>[[N-6.5,N-6.5],[c.sx/c.c,c.sy/c.c]]),[[N-3.5,N-3.5],[B.x+C.x-A.x,B.y+C.y-A.y]]]){const f=perenos([...iz,c[0]],[...vv,c[1]]),M=f&&snyat(T,w,h,f,N),t=M&&rasshifrovat(M,N);if(t)return t}}
  return''}
export function prochitat(G,w,h){for(const o of[Math.max(w,h)/16|0,0,Math.max(w,h)/40|0]){const T=chernoe(G,w,h,o);for(const t of troyki(ugly(T,w,h))){const r=poTroyke(T,w,h,t);if(r)return r}}return''}
export async function naSnimke(fayl){const b=await createImageBitmap(fayl),bol=Math.max(b.width,b.height);
  try{const r=await new BarcodeDetector({formats:['qr_code']}).detect(b);if(r[0]?.rawValue)return r[0].rawValue}catch{}          /* где телефон умеет сам, он читает лучше нас */
  try{for(const s of new Set([1600,1000,2400,700].map(q=>Math.min(q,bol)))){const w=Math.round(b.width*s/bol),h=Math.round(b.height*s/bol),c=Object.assign(document.createElement('canvas'),{width:w,height:h}).getContext('2d',{willReadFrequently:true});c.fillStyle='#fff';c.fillRect(0,0,w,h);c.imageSmoothingQuality='high';c.drawImage(b,0,0,w,h);
      const d=c.getImageData(0,0,w,h).data,G=new Uint8Array(w*h);for(let i=0;i<G.length;i++)G[i]=(d[i*4]*77+d[i*4+1]*150+d[i*4+2]*29)>>8;const r=prochitat(G,w,h);if(r)return r;await new Promise(q=>setTimeout(q))}}finally{b.close()}
  return''}
