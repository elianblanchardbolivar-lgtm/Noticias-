const T={
es:['Español','En vivo','Buscar noticias…','▶ Escuchar todo','Apoyar','Instalar app','Leer completa','Escuchar','Compartir','Ver más','Todas','Actualizado','Aún no hay noticias. Vuelve en unos minutos.','Titulares y resúmenes de sus medios originales. Toca "Leer completa" para ir a la fuente.','Apóyanos con Binance','Copiar','Copiado','Pronto activaremos los apoyos.','En iPhone: botón Compartir → "Agregar a inicio". En Android: menú ⋮ → "Instalar app".'],
en:['English','Live','Search news…','▶ Listen to all','Support','Get the app','Read full story','Listen','Share','Show more','All','Updated','No news yet. Check back in a few minutes.','Headlines and summaries from their original outlets. Tap "Read full story" for the source.','Support us with Binance','Copy','Copied','Support options coming soon.','On iPhone: Share → "Add to Home Screen". On Android: ⋮ menu → "Install app".'],
pt:['Português','Ao vivo','Buscar notícias…','▶ Ouvir tudo','Apoiar','Instalar app','Ler completa','Ouvir','Compartilhar','Ver mais','Todas','Atualizado','Ainda não há notícias. Volte em alguns minutos.','Títulos e resumos dos veículos originais. Toque em "Ler completa" para ir à fonte.','Apoie com Binance','Copiar','Copiado','Em breve ativaremos os apoios.','No iPhone: Compartilhar → "Adicionar à Tela de Início". No Android: menu ⋮ → "Instalar app".'],
fr:['Français','En direct','Rechercher…','▶ Tout écouter','Soutenir',"Installer l'appli",'Lire la suite','Écouter','Partager','Voir plus','Toutes','Mis à jour','Pas encore de nouvelles. Revenez dans quelques minutes.','Titres et résumés des médias d’origine. « Lire la suite » mène à la source.','Soutenez-nous avec Binance','Copier','Copié','Les dons arrivent bientôt.','iPhone : Partager → « Sur l’écran d’accueil ». Android : menu ⋮ → « Installer ».'],
de:['Deutsch','Live','Nachrichten suchen…','▶ Alle anhören','Unterstützen','App holen','Ganz lesen','Anhören','Teilen','Mehr','Alle','Aktualisiert','Noch keine Nachrichten. Schau gleich wieder vorbei.','Schlagzeilen und Kurztexte der Originalmedien. „Ganz lesen“ führt zur Quelle.','Mit Binance unterstützen','Kopieren','Kopiert','Unterstützung folgt bald.','iPhone: Teilen → „Zum Home-Bildschirm“. Android: ⋮ → „App installieren“.'],
ar:['العربية','مباشر','ابحث في الأخبار…','▶ استمع للكل','ادعمنا','ثبّت التطبيق','اقرأ الخبر كاملاً','استمع','مشاركة','المزيد','الكل','آخر تحديث','لا توجد أخبار بعد. عد بعد دقائق.','عناوين وملخصات من مصادرها الأصلية.','ادعمنا عبر Binance','نسخ','تم النسخ','الدعم قريباً.','آيفون: مشاركة ← إضافة إلى الشاشة الرئيسية. أندرويد: القائمة ⋮ ← تثبيت التطبيق.']};
const [NAME,LIVE,SEARCH,ALL,SUP,INST,READ,HEAR,SHARE,MORE,EVERY,UPD,EMPTY,LEGAL,PAY,COPY,COPIED,SOON,HOW]=[...Array(19).keys()];
const VOICE={es:'es-US',en:'en-US',pt:'pt-BR',fr:'fr-FR',de:'de-DE',ar:'ar-SA'};
const $=id=>document.getElementById(id);
const el=(tag,props={},...kids)=>{const e=Object.assign(document.createElement(tag),props);e.append(...kids);return e};
const store={get:k=>{try{return localStorage.getItem(k)}catch{return null}},set:(k,v)=>{try{localStorage.setItem(k,v)}catch{}}};
let lang=store.get('lang')||(navigator.language||'es').slice(0,2);if(!T[lang])lang='es';
let data={items:[],updated:''},source='',shown=18,cfg={},notes=[],queue=[],pos=0,paused=false,deferred;
const t=i=>T[lang][i];
const ago=d=>{if(!d)return'';const m=Math.round((new Date(d)-Date.now())/6e4),f=new Intl.RelativeTimeFormat(lang,{numeric:'auto'});return Math.abs(m)<60?f.format(m,'minute'):Math.abs(m)<1440?f.format(Math.round(m/60),'hour'):f.format(Math.round(m/1440),'day')};
const img=src=>{const i=el('img',{src,alt:'',loading:'lazy',referrerPolicy:'no-referrer'});i.onerror=()=>i.remove();return i};
const link=(href,props,...k)=>el('a',{href,target:'_blank',rel:'noopener',...props},...k);
const filtered=()=>{const q=$('search').value.toLowerCase();return data.items.filter(n=>(!source||n.source===source)&&(n.title+' '+n.summary).toLowerCase().includes(q))};

function card(n){
  const hear=el('button',{textContent:'🔊 '+t(HEAR),onclick:()=>play([n])});
  const share=el('button',{textContent:t(SHARE),onclick:async()=>{try{navigator.share?await navigator.share({title:n.title,url:n.link}):await navigator.clipboard.writeText(n.link)}catch{}}});
  return el('article',{className:'card'},...(n.image?[img(n.image)]:[]),el('div',{},
    el('span',{className:'meta',textContent:n.source+' · '+ago(n.date)}),el('h3',{textContent:n.title}),
    el('p',{textContent:n.summary}),el('div',{className:'acts'},link(n.link,{textContent:t(READ)+' ↗'}),hear,share)));
}
function ad(){
  const p=cfg.publicidad||{},box=el('div',{className:'ad'});
  if(p.adsense_cliente&&p.adsense_slot){
    const ins=el('ins',{className:'adsbygoogle'});ins.style.display='block';
    Object.assign(ins.dataset,{adClient:p.adsense_cliente,adSlot:p.adsense_slot,adFormat:'auto',fullWidthResponsive:'true'});
    box.append(ins);setTimeout(()=>{(window.adsbygoogle=window.adsbygoogle||[]).push({})});
  }else if(p.aads_unidad){
    box.append(el('iframe',{src:'https://acceptable.a-ads.com/'+encodeURIComponent(p.aads_unidad),title:'Publicidad'}));
  }else return null;
  return box;
}
function render(){
  const list=filtered();
  const grid=$('grid');grid.replaceChildren();
  list.slice(0,shown).forEach((n,i)=>{grid.append(card(n));if(i%9===5){const a=ad();if(a)grid.append(a)}});
  $('more').hidden=list.length<=shown;
  $('status').textContent=data.items.length?t(UPD)+' '+ago(data.updated):t(EMPTY);
}
function paint(){
  document.documentElement.lang=lang;document.documentElement.dir=lang==='ar'?'rtl':'ltr';
  $('live').textContent=t(LIVE);$('search').placeholder=t(SEARCH);$('listen').textContent=t(ALL);
  $('support').textContent='💛 '+t(SUP);$('install').textContent='📲 '+t(INST);$('more').textContent=t(MORE);$('legal').textContent=t(LEGAL);
  // Destacadas: la más reciente de cada medio, por turnos
  const per={};data.items.filter(n=>n.image).forEach(n=>(per[n.source]??=[]).push(n));
  const top=[];for(let i=0;i<4;i++)Object.values(per).forEach(a=>a[i]&&top.push(a[i]));
  $('stories').replaceChildren(...top.slice(0,8).map(n=>link(n.link,{className:'story'},img(n.image),el('div',{textContent:n.title}))));
  $('tick').textContent=data.items.slice(0,10).map(n=>n.title).join('   ●   ');
  const names=[...new Set(data.items.map(n=>n.source))];
  $('chips').replaceChildren(...['',...names].map(s=>el('button',{textContent:s||t(EVERY),className:s===source?'on':'',onclick:()=>{source=s;paint()}})));
  $('editorial').replaceChildren(...notes.filter(e=>e.idioma===lang).map(e=>el('article',{},el('h3',{textContent:e.titulo}),el('p',{textContent:e.texto}))));
  render();
}
async function load(){
  try{const r=await fetch(`data/${lang}.json`,{cache:'no-store'});const d=await r.json();
    const changed=d.updated!==data.updated||!d.items.length;data=d;if(changed)paint()}catch{paint()}
}
// Audio: voz del propio teléfono o navegador
function speak(){
  speechSynthesis.cancel();const n=queue[pos];if(!n)return stop();
  const u=new SpeechSynthesisUtterance(n.title+'. '+n.summary);u.lang=VOICE[lang];
  u.onend=()=>{if(queue[pos]===n){pos++;speak()}};
  u.onerror=e=>{if(!['canceled','interrupted'].includes(e.error))stop()};
  $('now').textContent=n.title;$('player').hidden=false;$('pp').textContent='⏸';paused=false;speechSynthesis.speak(u);
}
function play(list){if(!('speechSynthesis'in window)||!list.length)return;queue=[];speechSynthesis.cancel();queue=list;pos=0;speak()}
function stop(){queue=[];speechSynthesis.cancel();$('player').hidden=true}
$('pp').onclick=()=>{paused=!paused;paused?speechSynthesis.pause():speechSynthesis.resume();$('pp').textContent=paused?'▶':'⏸'};
$('next').onclick=()=>{pos++;speak()};$('stop').onclick=stop;
$('listen').onclick=()=>play(filtered().slice(0,15));

function dialog(...kids){$('dlgbody').replaceChildren(...kids);$('dlg').showModal()}
function copyRow(label,value){
  const b=el('button',{textContent:t(COPY),onclick:async()=>{try{await navigator.clipboard.writeText(value);b.textContent=t(COPIED)}catch{}}});
  return el('div',{},el('p',{textContent:label}),el('code',{textContent:value}),el('br'),b);
}
$('support').onclick=()=>{
  const b=cfg.binance||{},k=[el('h3',{textContent:t(PAY)})];
  if(b.qr)k.push(img(b.qr));
  if(b.pay_id)k.push(copyRow('Binance Pay ID',b.pay_id));
  if(b.usdt_direccion)k.push(copyRow('USDT · '+b.usdt_red,b.usdt_direccion));
  if(k.length===1)k.push(el('p',{textContent:t(SOON)}));
  dialog(...k);
};
const standalone=matchMedia('(display-mode: standalone)').matches||navigator.standalone;
$('install').hidden=!!standalone;
addEventListener('beforeinstallprompt',e=>{e.preventDefault();deferred=e});
$('install').onclick=async()=>{if(deferred){deferred.prompt();deferred=null}else dialog(el('h3',{textContent:t(INST)}),el('p',{textContent:t(HOW)}))};

$('lang').append(...Object.keys(T).map(k=>el('option',{value:k,textContent:T[k][NAME]})));
$('lang').value=lang;
$('lang').onchange=e=>{lang=e.target.value;store.set('lang',lang);source='';shown=18;data={items:[],updated:''};stop();load()};
$('search').oninput=()=>{shown=18;render()};
$('more').onclick=()=>{shown+=18;render()};
(async()=>{
  try{cfg=await(await fetch('config.json',{cache:'no-store'})).json()}catch{}
  try{notes=await(await fetch('editorial.json',{cache:'no-store'})).json()}catch{}
  if(cfg.nombre){$('brand').textContent=cfg.nombre;document.title=cfg.nombre}
  if(cfg.publicidad?.adsense_cliente)document.head.append(el('script',{async:true,crossOrigin:'anonymous',src:'https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client='+encodeURIComponent(cfg.publicidad.adsense_cliente)}));
  await load();setInterval(load,5*60e3);
})();
if('serviceWorker'in navigator)navigator.serviceWorker.register('sw.js');
