/* Общая студия: чей ролик, кому что можно и карточка просьбы, которая ждёт нажатия владельца. Нужно и списку, и странице ролика. Имён здесь нет, они приходят с Мака. */
const Lyudi=(()=>{let L={hozyain:'',vdvoem:false,imena:{}};const el=(t,k,x)=>{const e=document.createElement(t);if(k)e.className=k;if(x!=null)e.textContent=x;return e};
  const ya=()=>Svyaz.ya||L.hozyain,hozyain=()=>ya()===L.hozyain,imya=(kto,f='imya')=>L.imena[kto]?.[f]||'';
  /* mogu: что из команд доступно этому телефону. Список прав считает Мак, он же и откажет, если страницу обмануть */
  const mogu=(o,chto)=>!o.prava||!!o.prava[ya()]?.includes(chto);
  function kartochka(z,posle,zdes){const moya=z.kto===ya(),d=el('div','zapusk'+(z.oshibka?' beda':'')),t=el('div'),r=el('div','ryad'),kn=(x,k,chto)=>{const b=el('button',k,x);b.type='button';b.onclick=async()=>{for(const q of r.children)q.disabled=true;try{await posle(await Svyaz.prosba('/api/razreshit',{id:z.id,chto}))}catch(e){await posle(null,e)}};return b};
    t.append(el('b','',(moya?'Твоя просьба: ':imya(z.kto)+' просит ')+z.chto),el('small','',[!zdes&&z.imya&&`Ролик «${z.imya}».`,z.rashod].filter(Boolean).join(' ')));
    t.append(el('small','sost',z.v_puti||(z.idet?'Запускается':z.oshibka?'Не запустилось: '+z.oshibka+'.':hozyain()?'Без твоего нажатия не начнётся.':`Ждёт, пока ${imya(L.hozyain)} запустит.`)));
    if(z.kadrov){const k=el('div','kadriki');for(let i=0;i<z.kadrov;i++){const m=el('img');m.alt=z.pravka?'Место правки':i?'Образец':'Съёмка';m.onclick=()=>m.classList.toggle('krupno');Svyaz.vid(m,`/zhdut_kadr?p=${z.id}&t=${i}`);k.append(m)}t.append(k)}
    d.append(t);if(!z.idet&&!z.v_puti){if(hozyain())r.append(kn('Запустить','glav','da'));if(hozyain()||moya)r.append(kn('Убрать','vtor','ubrat'));d.append(r)}return d}
  return{vzyat:l=>{if(l)L=l},ya,kto:()=>L.hozyain,hozyain,imya,mogu,kartochka,vdvoem:()=>L.vdvoem,chey:kto=>kto===ya()?'твой':imya(kto),svoy:o=>!o.kto||o.kto===ya()}})();
