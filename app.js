{
const $=i=>document.getElementById(i),esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const copy=o=>JSON.parse(JSON.stringify(o)),ADMIN=document.body.classList.contains('admin'),REPO='altrove-cristinadale/altrove-cristinadale.github.io',LIVE='https://altrove-cristinadale.github.io/';
let S=null,ed=false,token='',fresh=new Map(),open=null,undo=[],timer=0,saving=false,dirty=false;
let shotsWait=()=>{},page='inizio',topic='';
const HOME=['shooting','itinerari','consulenza','lezioni'],read=()=>{let h=location.hash.slice(1);if(h==='domande')h='prenota';return h!=='inizio'&&SEC[h]&&!S.hide.includes(h)?h:'inizio'};
const vai=h=>{if(ADMIN){page=h;draw();scrollTo({top:0,behavior:'instant'})}else if(page===h){draw();scrollTo({top:0,behavior:'instant'})}else location.hash=h};
const NEW={guides:()=>({id:'g'+Date.now().toString(36),n:'Nuovo posto',d:'Una riga per descriverlo',when:'In preparazione',img:'madeira-06',shots:['madeira-06'],intro:'Racconta perché vale la pena andarci.',steps:[{t:'Prima tappa',d:'Cosa si vede'}]}),consult:()=>({t:'Nuova consulenza',d:'Descrivila in una frase',b:'Contattami'}),def:()=>({t:'Nuova voce',d:'Scrivi qui la descrizione'}),one:()=>({t:'Nuova voce'})};
const get=p=>p.split('.').reduce((o,k)=>o?.[k],S),set=(p,v)=>{const k=p.split('.'),l=k.pop();k.reduce((o,x)=>o[x],S)[l]=v};
const src=v=>fresh.has(v)?fresh.get(v).url:'img/'+String(v).replace(/[^\w-]/g,'')+'.jpg';
const e=(tag,p,cls='')=>`<${tag} data-p="${p}"${cls&&` class="${cls}"`}${ed?' contenteditable="plaintext-only"':''}>${esc(get(p))}</${tag}>`;
const b=(p,pick,w='',on='')=>ed?`<span class="btn ${w}">${e('span',p)}</span>`:`<button class="btn ${w}" type="button" data-pick="${esc(pick)}"${on}>${e('span',p)}</button>`;
const act=(a,p,l,c='')=>`<button type="button" class="${c}" data-act="${a}" data-path="${p}">${l}</button>`;
const ctl=(p)=>ed?`<div class="ctl">${act('up',p,'↑ Su')}${act('down',p,'↓ Giù')}${act('del',p,'Elimina','del')}</div>`:'';
const add=(p,l)=>ed?`<div class="ctl">${act('add',p,'+ '+l)}</div>`:'';
const pos=p=>{const x=S.pos[p]||[50,50];return `${x[0]}% ${x[1]}%`};
const photo=(p,alt,del)=>`<div class="photo"><img src="${src(get(p))}" alt="${esc(alt)}" style="object-position:${pos(p)}">${ed?`<div class="ctl">${act('img',p,'Cambia foto')}${['left:←','up2:↑','down2:↓','right:→'].map(x=>x.split(':')).map(x=>act('pos-'+x[0],p,x[1])).join('')}${del?act('del',p,'Elimina','del'):''}</div>`:''}</div>`;
const ul=(l,x)=>`<ul>${S[l].map((_,i)=>`<li>${e('span',l+'.'+i+'.t')}${ctl(l+'.'+i)}</li>`).join('')}</ul>${add(l,'Aggiungi voce')}`;
const SEC={
shooting:()=>`<section class="band" id="shooting"><div class="in"><div class="sh"><div>${e('h2','t.shT')}</div><div>${e('p','t.shP')}<div class="acts">${b('t.shB','shoot')}${ed?`<span class="btn w">${e('span','t.shL')}</span>`:`<a class="btn w" href="https://cristinadalessandro.com/work.html">${e('span','t.shL')}</a>`}</div></div></div>
<div class="gal" tabindex="0" aria-label="Alcuni ritratti di Cristina">${S.gal.map((_,i)=>photo('gal.'+i,'Ritratto di Cristina D’Alessandro, foto '+(i+1),1)).join('')}</div>${ed?`<div class="ctl">${act('addimg','gal','+ Aggiungi foto')}</div>`:''}</div></section>`,
itinerari:()=>`<section class="band soft" id="itinerari"><div class="in"><div class="top">${e('h2','t.itT')}${e('p','t.itP')}</div><div class="duo"><div class="card">${photo('img.mis','Una foto di viaggio di Cristina')}<div>${e('h3','t.miT')}${e('p','t.miP')}${ul('custom')}${b('t.miB','misura')}</div></div><div class="card">${photo('img.foto','Una foto di viaggio di Cristina')}<div>${e('h3','t.foT')}${e('p','t.foP')}<dl>${S.photo.map((_,i)=>`${e('dt','photo.'+i+'.t')}${e('dd','photo.'+i+'.d')}${ed?'<dd>'+ctl('photo.'+i)+'</dd>':''}`).join('')}</dl>${add('photo','Aggiungi voce')}${b('t.foB','fotoit')}</div></div></div><div class="lead">${e('h3','t.guT')}${e('p','t.guP')}</div>
<div class="trips">${S.guides.map((g,i)=>{const p='guides.'+i,T=ed?'div':'button';return `<${T} class="trip" ${ed?'':'type="button"'} data-i="${i}"><img src="${src(g.img)}" alt="" style="object-position:${pos(p+'.img')}">${ed?`<span><div class="ctl">${act('open',p,'Apri la scheda')}${act('img',p+'.img','Cambia foto')}${act('up',p,'←')}${act('down',p,'→')}${act('del',p,'Elimina','del')}</div></span>`:''}${e('span',p+'.n','n')}${e('span',p+'.d','d')}${e('span',p+'.when','d')}</${T}>`}).join('')}</div>${add('guides','Aggiungi un posto')}
${S.hide.includes('mini')&&!ed?'':`${ed?`<div class="sec"><b>Riquadro mini guida gratuita</b><div class="ctl">${act('hide','mini',S.hide.includes('mini')?'Mostra':'Nascondi')}</div></div>`:''}<div class="free${S.hide.includes('mini')?' off':''}"><p>${e('b','t.frT')} ${e('span','t.frP')}</p>${b('t.frB','mini','w')}</div>`}</div></section>`,
consulenza:()=>`<section class="split rev" id="consulenza"><div>${e('h2','t.coT')}${e('p','t.coP')}<dl>${S.consult.map((_,i)=>`${e('dt','consult.'+i+'.t')}${e('dd','consult.'+i+'.d')}<dd>${b('consult.'+i+'.b','c:'+i,i?'w':'')}${ctl('consult.'+i)}</dd>`).join('')}</dl>${add('consult','Aggiungi consulenza')}</div>${photo('img.cons','Uno dei ritratti di Cristina')}</section>`,
lezioni:()=>`<section class="band dark" id="lezioni"><div class="in les"><div>${e('h2','t.leT')}${e('p','t.leP')}${b('t.leB','lez')}</div><div>${e('h3','t.leN')}<ul>${S.lessons.map((_,i)=>`<li>${e('b','lessons.'+i+'.t')}${e('span','lessons.'+i+'.d')}${ctl('lessons.'+i)}</li>`).join('')}</ul>${add('lessons','Aggiungi videolezione')}</div></div></section>`,
chi:()=>`<section class="band" id="chi"><div class="in me"><div>${e('h2','t.chT')}${e('p','t.chP')}</div>${photo('img.chi','Una foto scelta da Cristina')}</div></section>`,
domande:()=>`<section class="band faq" id="domande"><div class="in">${e('h2','t.faT')}<div>${S.faq.map((_,i)=>{const p='faq.'+i;return ed?`<div class="fq">${e('b',p+'.t')}${e('p',p+'.d')}${ctl(p)}</div>`:`<details${i?'':' open'}><summary>${e('span',p+'.t')}</summary>${e('p',p+'.d')}</details>`}).join('')}${add('faq','Aggiungi domanda')}</div></div></section>`,
prenota:()=>`<section class="band" id="prenota"><div class="in ct"><h2 id="ct" tabindex="-1">${e('span','t.reT')}</h2>${e('p','t.reP')}<p id="topic"></p>${ed?e('span','t.email','mail'):`<a class="mail" data-mail href="mailto:${esc(S.t.email)}">${esc(S.t.email)}</a>`}<div class="acts">${ed?`<span class="btn">${e('span','t.reB')}</span>`:`<a class="btn" data-mail href="mailto:${esc(S.t.email)}">${e('span','t.reB')}</a><button class="btn w" type="button" id="copy">Copia l’indirizzo</button>`}</div></div></section>`};
const services=()=>[['mini','Mini guida gratuita'],...S.guides.map(g=>['g:'+g.id,'Guida: '+g.n]),['shoot','Shooting'],['misura',S.t.miT],['fotoit',S.t.foT],...S.consult.map((c,i)=>['c:'+i,'Consulenza: '+c.t]),['lez',S.t.leT]];
// Aspetto delle sezioni: S.stile[sezione]={bg,ink,su,giu,tit,txt}, scelto da /admin/
const zona=k=>k==='logo'?$('hero').firstElementChild&&$('hero'):k==='fondo'?document.querySelector('footer'):['ciao','posti','come'].includes(k)?document.querySelector('.'+k):SEC[k]?$(k):null;
const hex=c=>/^#[0-9a-f]{6}$/i.test(c||'')?c:'',rgb=c=>[1,3,5].map(i=>parseInt(c.slice(i,i+2),16)),lum=c=>rgb(c).map(v=>(v/=255)<=.04045?v/12.92:((v+.055)/1.055)**2.4).reduce((s,v,i)=>s+v*[.2126,.7152,.0722][i],0),contr=(x,y)=>{const[p,q]=[lum(x),lum(y)].sort((m,n)=>n-m);return(p+.05)/(q+.05)},scritta=c=>contr(c,'#111111')>=contr(c,'#ffffff')?'#111111':'#ffffff';
const num=(v,d,m,n)=>Number.isFinite(+v)&&v!==undefined&&v!==null?Math.min(n,Math.max(m,+v)):d;
const ZONE=['logo','ciao','posti','come','fondo'];
function aspetto(){for(const k of[...ZONE,...Object.keys(SEC)]){const el=zona(k);if(!el)continue;const s=S.stile?.[k]||{},foto=el.classList.contains('mare');
 const bg=foto?'':hex(s.bg),ink=foto?'':hex(s.ink)||(bg&&scritta(bg));
 el.style.backgroundColor=bg;el.style.color=ink;el.classList.toggle('tinta',!!ink);
 for(const[p,v]of[['--ink',ink],['--su',ink&&scritta(ink)],['--soft',ink],['--line',ink&&ink+'44']])v?el.style.setProperty(p,v):el.style.removeProperty(p);
 const d=el.classList.contains('split')&&el.firstElementChild,box=d&&getComputedStyle(d).display!=='contents'?d:el;
 el.style.minHeight=k==='logo'&&(s.su!==undefined||s.giu!==undefined)?'0':'';
 for(const[p,v]of[['paddingTop',s.su],['paddingBottom',s.giu]]){box.style[p]='';const f=num(v,1,0,4);if(f!==1)box.style[p]=Math.round(parseFloat(getComputedStyle(box)[p])*f)+'px'}
 const tit=num(s.tit,1,.5,2),txt=num(s.txt,1,.5,2);
 for(const t of el.querySelectorAll('[data-p],.posti span')){if(t.closest('.btn,.ctl,.sec,.photo'))continue;const f=t.closest('h1,h2,h3,dt,summary,.big,.sub,.porta b,.trip .n,.posti')||k==='posti'?tit:txt;t.style.zoom=f===1?'':f}
}}
const COL={bg:[['#ffffff','Bianco'],['#dcecf2','Azzurro chiaro'],['#b9dae7','Azzurro del logo'],['#f8f1e4','Sabbia'],['#f2f0ed','Grigio chiaro'],['#26343c','Blu scuro']],ink:[['#111111','Nero'],['#26343c','Blu scuro'],['#5b5b5b','Grigio'],['#ffffff','Bianco']]};
const aperti=new Set();
const inHex=c=>{const m=(c||'').match(/[\d.]+/g);return m&&m[3]!=='0'?'#'+m.slice(0,3).map(v=>(+v).toString(16).padStart(2,'0')).join(''):'#ffffff'};
const pannello=k=>{const s=S.stile?.[k]||{},st=(p,v)=>`data-act="st" data-path="${k}|${p}|${v}"`,
 colore=(p,l)=>`<fieldset><legend>${l}</legend>${COL[p].map(([c,n])=>`<button type="button" class="tono" ${st(p,c)} style="background:${c}" title="${n}" aria-label="${l}: ${n}" aria-pressed="${s[p]===c}"></button>`).join('')}<label class="altro">Altro <input type="color" data-st="${k}|${p}" aria-label="${l}: scegli un altro colore"></label></fieldset>`,
 passo=(p,l,x,m,n)=>{const v=num(s[p],1,m,n);return `<fieldset><legend>${l}</legend><button type="button" ${st(p,Math.max(m,+(v-x).toFixed(2)))} aria-label="${l}: meno">−</button><output>${Math.round(v*100)}%</output><button type="button" ${st(p,Math.min(n,+(v+x).toFixed(2)))} aria-label="${l}: più">+</button></fieldset>`};
 return `<details class="asp" data-k="${k}"${aperti.has(k)?' open':''}><summary>Colori, spazi e grandezza</summary><div>${k==='fondo'?'<p>Nella prima pagina qui c’è la foto: i colori valgono per le altre pagine.</p>':''}${colore('bg','Sfondo')}${colore('ink','Colore scritte')}${passo('su','Spazio sopra',.25,0,4)}${passo('giu','Spazio sotto',.25,0,4)}${k==='posti'?'':passo('tit','Grandezza titoli',.1,.5,2)}${k==='posti'?passo('tit','Grandezza scritte',.1,.5,2):passo('txt','Grandezza testi',.1,.5,2)}<button type="button" ${st('via','')}>Torna come prima</button></div></details>`};
const barra=(k,n)=>ed?`<div class="sec"><b>Sezione: ${n}</b>${pannello(k)}</div>`:'';
const colori=()=>{for(const i of document.querySelectorAll('[data-st]')){const[k,p]=i.dataset.st.split('|'),el=zona(k);if(el)i.value=hex(S.stile?.[k]?.[p])||inHex(getComputedStyle(el)[p==='bg'?'backgroundColor':'color'])}};
const stile=(k,p,v)=>{S.stile=S.stile||{};if(p==='via'){delete S.stile[k];return}const s=S.stile[k]=S.stile[k]||{};if(p==='bg'||p==='ink'){if(hex(v))s[p]=v}else if(+v===1)delete s[p];else s[p]=+v;if(!Object.keys(s).length)delete S.stile[k]};
const leggo=k=>{const el=zona(k),s=S.stile?.[k]||{};if(!el||!hex(s.ink))return;const c=contr(s.ink,hex(s.bg)||inHex(getComputedStyle(el).backgroundColor));if(c<4)say('Attenzione: con questi colori le scritte si leggono poco')};
// Prima pagina: nomi dei posti che scorrono, e "Come funziona" con l'aeroplanino
const striscia=()=>{const n=S.t.posti.split(',').map(x=>x.trim()).filter(Boolean),r=n.map(x=>`<span>${esc(x)}</span>`).join(''),d=`<div aria-hidden="true"><div>${r}</div><div>${r}</div></div>`;
 return ed?`${barra('posti','Nomi dei posti')}<div class="elenco"><p>Scrivi i posti separati da una virgola:</p>${e('p','t.posti')}</div><div class="posti">${d}</div>`:n.length?`<a class="posti" href="#itinerari" aria-label="Guarda gli itinerari: ${esc(n.join(', '))}">${d}</a>`:''};
const come=()=>`<section class="come"><div class="in">${e('h2','t.cfT')}<div class="via"><svg aria-hidden="true"><defs><mask id="fatto" maskUnits="userSpaceOnUse" x="-50" y="-50" width="4000" height="4000"><path fill="none" stroke="#fff" stroke-width="30"/></mask></defs><path class="pt"/><path class="pt ora" mask="url(#fatto)"/><image href="aereo.svg" width="58" height="52"/></svg><ol>${[1,2,3].map(i=>`<li>${e('h3','t.cf'+i)}${e('p','t.cf'+i+'d')}</li>`).join('')}</ol></div></div></section>`;
const vola=()=>{const v=document.querySelector('.via');if(!v)return;
 const w=v.clientWidth,h=v.clientHeight,tel=innerWidth<=760,s=v.querySelector('svg'),P=s.querySelectorAll('path');
 const d=tel?`M26 34C58 ${h*.16} -4 ${h*.28} 26 ${h*.42}S-2 ${h*.72} 26 ${h-46}`:`M6 78C${w*.12} 8 ${w*.2} 18 ${w*.34} 66S${w*.54} 116 ${w*.67} 62S${w*.86} 12 ${w-46} 50`;
 P.forEach(p=>p.getAttribute('d')===d||p.setAttribute('d',d));
 const L=P[0].getTotalLength(),t=v.getBoundingClientRect().top,H=innerHeight,fine=scrollY+H>=document.documentElement.scrollHeight-4;
 const q=ed||fine||matchMedia('(prefers-reduced-motion:reduce)').matches?1:Math.min(1,Math.max(.04,tel?(H*.7-t)/h:(H*.85-t)/(H*.5)));
 P[0].style.strokeDasharray=`${L*q} ${L*2}`;
 const a=P[0].getPointAtLength(Math.max(0,L*q-6)),z=P[0].getPointAtLength(L*q),g=Math.atan2(z.y-a.y,z.x-a.x)*180/Math.PI;
 s.querySelector('image').setAttribute('transform',`translate(${z.x} ${z.y}) rotate(${g+45}) translate(-20 -34)`)};
let volo=0;for(const x of['scroll','resize'])addEventListener(x,()=>{volo||=requestAnimationFrame(()=>{volo=0;vola()})},{passive:true});
addEventListener('resize',()=>{if(S&&S.stile)aspetto()});
function draw(){
 for(const k in S.t)S.t[k]=String(S.t[k]).replace(/altrove_CD/g,'Altrove');
 document.body.classList.toggle('ed',ed);
 $('note').innerHTML=e('p','t.note');
 $('logo').innerHTML='<img class="ico" src="icona.svg?v=d49ff1" alt=""><img class="scr" src="logo-menu.svg?v=8f2e7c" alt="Altrove">';
 const order=[...S.order.filter(k=>SEC[k]),...Object.keys(SEC).filter(k=>!S.order.includes(k))];S.order=order;
 $('nav').innerHTML=order.filter(k=>ed||!S.hide.includes(k)&&k!=='domande').map(k=>`<a href="#${k}">${e('span','t.n_'+k)}</a>`).join('');
 const casa=ed||page==='inizio',tiles=order.filter(k=>HOME.includes(k)&&(ed||!S.hide.includes(k)));
 $('hero').hidden=!casa;$('hero').className='casa';
 $('hero').innerHTML=casa?`${barra('logo','Logo e riquadri')}<h1 class="mark"><img src="logo.svg?v=4dc6e8" alt="Altrove" width="4265" height="1230"></h1>${e('p','t.heroS','sub')}<div class="porte">${tiles.map(k=>`<${ed?'div':`a href="#${k}"`} class="porta">${photo('img.h_'+k,'')}<div>${e('b','t.n_'+k)}${e('span','t.h_'+k)}</div></${ed?'div':'a'}>`).join('')}</div>`:'';
 for(const a of $('nav').querySelectorAll('a'))a.toggleAttribute('aria-current',!ed&&a.getAttribute('href')==='#'+page);
 $('secs').innerHTML=(casa?`${barra('ciao','Saluto')}<section class="ciao">${e('h2','t.ciT')}${e('p','t.ciP')}${ed?e('span','t.ciL'):`<a href="#chi">${esc(S.t.ciL)}</a>`}</section>${striscia()}${barra('come','Come funziona')}${come()}`:'')+(ed?order:page==='prenota'?['prenota','domande']:page==='inizio'?[]:[page]).map(k=>{const off=S.hide.includes(k);if(off&&!ed)return'';return ed?`<div class="${off?'off':''}"><div class="sec"><b>Sezione: ${esc(S.t['n_'+k])}</b><div class="ctl">${act('sup',k,'↑ Sposta su')}${act('sdown',k,'↓ Sposta giù')}${act('hide',k,off?'Mostra':'Nascondi')}</div>${pannello(k)}</div>${SEC[k]()}</div>`:SEC[k]()}).join('')+barra('fondo','Chiusura in fondo');
 document.querySelector('footer').classList.toggle('mare',casa);$('foot').innerHTML=`${casa?photo('img.fine',''):''}${!ed&&page==='prenota'?'':`<section>${e('p','t.ftT','big')}${ed?`<span class="btn">${e('span','t.ftB')}</span>`:`<a class="btn" href="#prenota">${esc(S.t.ftB)}</a>`}</section>`}<div><a href="https://cristinadalessandro.com/work.html">${e('span','t.ftL')}</a>${ed?e('span','t.email'):`<a href="mailto:${esc(S.t.email)}">${esc(S.t.email)}</a>`}${e('p','t.ftC')}</div>`;
 aspetto();if(ed)colori();vola();
 if(ADMIN){$('back').hidden=!ed;$('back').disabled=!undo.length}
 document.title=ADMIN?'Modifica il sito':'Altrove, di Cristina D’Alessandro';
 if(!ed)argomento();
 if(open!==null)S.guides[open]?guide():(dlg.close());
}
const dlg=$('dlg');

function guide(){const g=S.guides[open],p='guides.'+open,h=$('dbody').querySelector('.shots')?.scrollLeft||0;
 $('dbody').innerHTML=`<div class="shots" tabindex="0" aria-label="Foto di ${esc(g.n)}">${g.shots.map((s,i)=>`<div class="photo"><img src="${src(s)}" alt="${esc(g.n)}, foto ${i+1}">${ed?`<div class="ctl">${act('img',p+'.shots.'+i,'Cambia')}${act('up',p+'.shots.'+i,'←')}${act('down',p+'.shots.'+i,'→')}${act('del',p+'.shots.'+i,'Elimina','del')}</div>`:''}</div>`).join('')}</div>${ed?`<div class="ctl" style="padding:0 24px">${act('addimg',p+'.shots','+ Aggiungi foto')}</div>`:''}
 <div class="det"><div class="full">${e('h2',p+'.n')}${e('p',p+'.intro')}${e('b',p+'.when')}</div>
 <div>${e('h3','t.asT')}<ul>${g.steps.map((_,i)=>`<li>${e('b',p+'.steps.'+i+'.t')}<br>${e('span',p+'.steps.'+i+'.d')}${ctl(p+'.steps.'+i)}</li>`).join('')}</ul>${add(p+'.steps','Aggiungi tappa')}</div><div class="tutta">${e('h3','t.inT')}${ul('inside')}<div class="acts">${b('t.guB1','g:'+g.id)}</div></div></div>`;
 $('dbody').querySelector('.shots').scrollLeft=h;if(!dlg.open){dlg.showModal();dlg.scrollTop=0;shotsWait()}}
dlg.addEventListener('close',()=>{open=null;if(ed)draw()});
const say=t=>{$('state').textContent=t};
const mark=()=>{undo.push(JSON.stringify(S));if(undo.length>60)undo.shift();$('back').disabled=false};
const later=()=>{dirty=true;$('pub').disabled=saving;say('Modifiche non ancora pubblicate')};
async function api(path,body,method){const r=await fetch('https://api.github.com/repos/'+REPO+'/'+path,{method:method||(body?'POST':'GET'),cache:'no-store',headers:{Authorization:'Bearer '+token,Accept:'application/vnd.github+json'},body:body&&JSON.stringify(body)});if(!r.ok)throw Object.assign(new Error('GitHub '+r.status),{status:r.status});return r.json()}
const b64=bl=>new Promise((r,j)=>{const f=new FileReader();f.onload=()=>r(f.result.split(',')[1]);f.onerror=j;f.readAsDataURL(bl)});
let base='';
async function load(){base=(await api('git/ref/heads/main')).object.sha;const f=await api('contents/content/site.json?ref='+base);S=JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(f.content.replace(/\s/g,'')),c=>c.charCodeAt(0))))}
async function publish(){if(saving||!dirty)return;saving=true;$('pub').disabled=true;say('Pubblico…');const text=JSON.stringify(S,null,1),used=new Set([...Object.values(S.img),...S.gal,...S.guides.flatMap(g=>[g.img,...g.shots])]);dirty=false;
 try{const head=(await api('git/ref/heads/main')).object.sha;
  if(head!==base){const now=await api('contents/content/site.json?ref='+head),was=await api('contents/content/site.json?ref='+base);if(now.sha!==was.sha)throw Object.assign(new Error('conflict'),{status:409});base=head}
  const c=await api('git/commits/'+head),tree=[{path:'content/site.json',mode:'100644',type:'blob',content:text}],sent=[];
  for(const[k,v]of fresh)if(!v.done&&used.has(k)){tree.push({path:'img/'+k+'.jpg',mode:'100644',type:'blob',sha:(await api('git/blobs',{content:await b64(v.blob),encoding:'base64'})).sha});sent.push(v)}
  const t=await api('git/trees',{base_tree:c.tree.sha,tree}),n=await api('git/commits',{message:'Modifiche dal sito',tree:t.sha,parents:[head]});
  await api('git/refs/heads/main',{sha:n.sha},'PATCH');base=n.sha;for(const v of sent)v.done=true;
  say(dirty?'Pubblicato. Hai altre modifiche da pubblicare':'Pubblicato: online tra un paio di minuti')
 }catch(x){dirty=true;say(x.status===409||x.status===422?'Il sito è stato cambiato da un’altra finestra: ricarica la pagina':x.status===401||x.status===403||x.status===404?'La chiave non permette di pubblicare: esci e rientra con una chiave valida':'Non pubblicato: controlla internet e riprova')}
 saving=false;$('pub').disabled=!dirty}
let last='';
document.addEventListener('focusin',x=>{const t=x.target.closest?.('[data-p]');if(ed&&t){last=JSON.stringify(S)}});
document.addEventListener('input',x=>{const t=x.target.closest?.('[data-p]');if(!ed||!t)return;if(last){undo.push(last);last='';$('back').disabled=false}
 let v=t.innerText.replace(/\u00a0/g,' ').replace(/\n+$/,'');if(!v.trim()){v='';t.innerHTML=''}set(t.dataset.p,v);later();
 for(const o of document.querySelectorAll(`[data-p="${CSS.escape(t.dataset.p)}"]`))if(o!==t)o.textContent=v});
document.addEventListener('keydown',x=>{const t=x.target.closest?.('[data-p]');if(ed&&t&&x.key==='Enter'&&!/^(P|DD)$/.test(t.tagName)){x.preventDefault();t.blur()}});
document.addEventListener('paste',x=>{if(ed&&x.target.closest?.('[data-p]')){x.preventDefault();document.execCommand('insertText',false,x.clipboardData.getData('text/plain'))}});
let tinta='';
document.addEventListener('input',x=>{const i=x.target;if(!ed||!i.dataset?.st)return;const[k,p]=i.dataset.st.split('|');if(tinta!==i.dataset.st){tinta=i.dataset.st;mark()}stile(k,p,i.value);aspetto();later();leggo(k)});
document.addEventListener('change',x=>{if(ed&&x.target.dataset?.st)tinta=''});
document.addEventListener('toggle',x=>{const d=x.target;if(d.classList?.contains('asp')&&d.isConnected)d.open?aperti.add(d.dataset.k):aperti.delete(d.dataset.k)},true);
const pickFile=()=>new Promise(r=>{const i=document.createElement('input');i.type='file';i.accept='image/*';i.onchange=()=>r(i.files[0]);i.oncancel=()=>r(null);i.click()});
async function upload(){const f=await pickFile();if(!f)return null;say('Preparo la foto…');
 try{const m=await createImageBitmap(f,{imageOrientation:'from-image'}),k=Math.min(1,1800/Math.max(m.width,m.height)),c=document.createElement('canvas');c.width=Math.round(m.width*k);c.height=Math.round(m.height*k);c.getContext('2d').drawImage(m,0,0,c.width,c.height);
 const bl=await new Promise(r=>c.toBlob(r,'image/jpeg',.84));if(!bl)throw 0;const id='foto-'+Date.now().toString(36);fresh.set(id,{blob:bl,url:URL.createObjectURL(bl)});return id}catch(x){say('Foto non caricata: prova con un file JPG o PNG');return null}}
async function doAct(a,p){
 if(a==='st'){const[k,x,v]=p.split('|');mark();stile(k,x,v);later();draw();leggo(k);return}
 if(a==='open'){open=+p.split('.')[1];return guide()}
 if(a==='img'||a==='addimg'){const v=await upload();if(!v)return;mark();if(a==='img'){set(p,v);delete S.pos[p]}else get(p).push(v)}
 else if(a.startsWith('pos-')){mark();const x=[...(S.pos[p]||[50,50])],d={left:[0,-10],right:[0,10],up2:[1,-10],down2:[1,10]}[a.slice(4)];x[d[0]]=Math.max(0,Math.min(100,x[d[0]]+d[1]));S.pos[p]=x}
 else if(a==='add'){mark();const l=get(p);l.push((NEW[p]||(p==='inside'||p==='custom'?NEW.one:NEW.def))())}
 else if(a==='hide'){mark();S.hide=S.hide.includes(p)?S.hide.filter(k=>k!==p):[...S.hide,p]}
 else if(a==='sup'||a==='sdown'){const i=S.order.indexOf(p),j=i+(a==='sup'?-1:1);if(j<0||j>=S.order.length)return;mark();[S.order[i],S.order[j]]=[S.order[j],S.order[i]]}
 else{const k=p.split('.'),i=+k.pop(),l=get(k.join('.')),j=i+(a==='up'?-1:1);
  if(a==='del'){if(l.length<2&&/shots$|^gal$/.test(k.join('.')))return say('Serve almeno una foto');mark();l.splice(i,1)}else{if(j<0||j>=l.length)return;mark();[l[i],l[j]]=[l[j],l[i]]}
  if(k[0]==='guides'&&k.length===1){const q={};for(const[x,v]of Object.entries(S.pos)){const m=x.match(/^guides\.(\d+)\.img$/);if(!m){q[x]=v;continue}let n=+m[1];if(a==='del'){if(n===i)continue;if(n>i)n--}else if(n===i)n=j;else if(n===j)n=i;q[`guides.${n}.img`]=v}S.pos=q}}
 later();draw();}
const argomento=()=>{if(!$('topic'))return;$('topic').textContent=topic&&'Mi scrivi per: '+topic;for(const a of document.querySelectorAll('[data-mail]'))a.href='mailto:'+S.t.email+(topic?'?subject='+encodeURIComponent(topic):'')};
const go=v=>{open=null;if(dlg.open)dlg.close();topic=(services().find(o=>o[0]===v)||[])[1]||'';vai('prenota')};
document.addEventListener('click',x=>{const t=x.target;if(!ed&&t.closest('a[href="#prenota"]'))topic='';
 const a=t.closest('[data-act]');if(a){x.preventDefault();return doAct(a.dataset.act,a.dataset.path)}
 if(t.closest('.close')||t===dlg)return dlg.close();
 if(ed){if(t.closest('main a,header a,footer a'))x.preventDefault();return}
 const h=t.closest('a[href^="#"]');if(h&&(ADMIN||h.getAttribute('href')==='#'+page)){x.preventDefault();const k=h.getAttribute('href').slice(1);vai(SEC[k]?k:'inizio');return}
 if(t.id==='copy')return copyMail(t);
 const p=t.closest('[data-pick]');if(p)return go(p.dataset.pick);
 const c=t.closest('.trip');if(c){open=+c.dataset.i;guide()}});
if(ADMIN){
 $('edit').onclick=()=>{ed=!ed;$('edit').textContent=ed?'Guarda come viene':'Torna a modificare';draw()};
 $('back').onclick=()=>{const u=undo.pop();if(!u)return;S=JSON.parse(u);later();draw()};
 $('pub').onclick=publish;
 $('out').onclick=()=>{if(dirty&&!confirm('Hai modifiche non pubblicate. Vuoi uscire e perderle?'))return;dirty=false;try{localStorage.removeItem('altrove_key');sessionStorage.removeItem('altrove_key')}catch{}location.reload()};
 document.addEventListener('error',x=>{const i=x.target,m=i.tagName==='IMG'&&!i.dataset.r&&/\/img\/([\w-]+\.jpg)$/.exec(i.src);if(m){i.dataset.r=1;i.src='https://raw.githubusercontent.com/'+REPO+'/main/img/'+m[1]}},true);
}
addEventListener('beforeunload',x=>{if(dirty||saving)x.preventDefault()});
const copyMail=async t=>{try{await navigator.clipboard.writeText(S.t.email);t.textContent='Copiato'}catch{t.textContent='Seleziona e copia l’indirizzo'}setTimeout(()=>t.textContent='Copia l’indirizzo',2500)};
const show=()=>document.body.classList.remove('wait');
async function enter(k,keep){token=k;await load();await api('git/blobs',{content:'ok',encoding:'utf-8'});
 try{(keep?localStorage:sessionStorage).setItem('altrove_key',k)}catch{}
 $('login').hidden=true;$('bar').hidden=false;ed=true;draw();show();say('Tocca un testo per cambiarlo')}
if(ADMIN){let k='',kept=false;try{k=localStorage.getItem('altrove_key')||'';kept=!!k;k=k||sessionStorage.getItem('altrove_key')||''}catch{}
 const bad=x=>{token='';$('login').hidden=false;$('err').textContent=x.status===401?'Questa chiave non è valida o è scaduta.':x.status===403||x.status===404?'La chiave non può modificare questo sito. Controlla i punti 3, 5 e 6 qui sotto.':'Non riesco a collegarmi. Controlla internet e riprova.'};
 if(k)enter(k,kept).catch(bad);else $('login').hidden=false;
 $('form').onsubmit=async x=>{x.preventDefault();const v=$('key').value.trim();if(!v)return;$('err').textContent='';$('go').disabled=true;try{await enter(v,$('rem').checked);$('key').value=''}catch(z){bad(z)}$('go').disabled=false};
}else{
 const L=$('load'),calm=matchMedia('(prefers-reduced-motion:reduce)').matches,wait=n=>new Promise(r=>setTimeout(r,n)),loaded=l=>Promise.race([wait(8000),Promise.all(l.map(i=>i.decode().catch(()=>{})))]);let turn=0;
 const out=async()=>{const n=turn;L.classList.add('out');await wait(950);if(n===turn)L.hidden=true};
 const born=performance.now();let seen=false;try{seen=!!sessionStorage.getItem('altrove_visto');sessionStorage.setItem('altrove_visto','1')}catch{}
 const ready=async()=>{await Promise.race([wait(6000),Promise.all([...[...document.querySelectorAll('main img')].map(i=>i.decode().catch(()=>{})),wait(calm?0:Math.max(0,(seen?900:2600)-(performance.now()-born)))])]);out()};
 // una sola scritta alla volta: in alto compare quando quella grande non si vede piu'
 let oc=null;const eye=()=>{oc?.disconnect();const m=document.querySelector('.casa .mark');document.body.classList.toggle('su',!!m);if(m){oc=new IntersectionObserver(e=>document.body.classList.toggle('su',e[0].isIntersecting),{rootMargin:'-60px 0px 0px 0px'});oc.observe(m)}};
 // ogni sezione e' una pagina; l'animazione compare solo se le foto non sono pronte
 addEventListener('hashchange',async()=>{const p=read(),n=++turn;page=p;if(p!=='prenota')topic='';if(dlg.open)dlg.close();draw();eye();scrollTo({top:0,behavior:'instant'});L.hidden=true;
  const miss=[...document.querySelectorAll('main img')].filter(i=>!i.complete);if(!miss.length||calm)return;const all=loaded(miss);if(await Promise.race([all.then(()=>1),wait(250).then(()=>0)])||n!==turn)return;
  L.classList.remove('out');L.classList.add('go');L.hidden=false;await Promise.all([all,wait(900)]);if(n===turn)out()});
 const M=$('menu'),apri=v=>{document.body.classList.toggle('menu',v);M.setAttribute('aria-expanded',v);M.setAttribute('aria-label',v?'Chiudi il menu':'Apri il menu')};M.onclick=()=>apri(!document.body.classList.contains('menu'));
 addEventListener('click',x=>{if(!x.target.closest?.('#menu')&&(x.target.closest?.('nav a')||!x.target.closest?.('header nav')))apri(false)});addEventListener('keydown',x=>{if(x.key==='Escape'&&document.body.classList.contains('menu')){apri(false);M.focus()}});
 shotsWait=async()=>{const box=$('dbody').querySelector('.shots'),miss=[...box.querySelectorAll('img')].filter(i=>!i.complete);if(!miss.length||calm)return;const all=loaded(miss);if(await Promise.race([all.then(()=>1),wait(220).then(()=>0)])||!box.isConnected)return;
  const d=document.createElement('div');d.className='attesa';d.innerHTML='<img src="carica.svg" alt="">';d.style.height=box.offsetHeight+'px';box.before(d);await Promise.all([all,wait(700)]);d.classList.add('via');setTimeout(()=>d.remove(),400)};
 fetch('content/site.json',{cache:'no-cache'}).then(r=>{if(!r.ok)throw 0;return r.json()}).then(d=>{S=d;page=read();draw();eye();show();ready();scrollTo({top:0,behavior:'instant'})}).catch(()=>{$('hero').innerHTML='<div><p>Il sito non si è caricato. Ricarica la pagina, oppure scrivimi a cristinadalessandro.studio@gmail.com</p></div>';show();out()});
}

}
