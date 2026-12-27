// toques.mjs — toca de verdad cada lugar del Panel en un Chrome y dice si se abrió el globo. Red inventada: ningún pedido sale.
//   node toques.mjs [raíz] ['{"tamanos":[[390,664]],"idiomas":["es"],"temas":["claro"],"cpu":4,"hojas":1,"fotos":"carpeta","sale":"archivo.json"}']
// El toque es del navegador (un dedo en el celular, el mouse en la computadora), con el movimiento de siempre, y el número arriba, al medio y al pie.
// Cada toque termina por el estado: el globo o el cuadro abierto, o tocar.js sin nada pendiente (mudo). El Chrome: CHROME, o google-chrome.
import fs from'node:fs';import os from'node:os';import path from'node:path';import{spawn}from'node:child_process';import{fileURLToPath,pathToFileURL}from'node:url';
const RAIZ=path.resolve(process.argv[2]||fileURLToPath(new URL('../../',import.meta.url))),P={tamanos:[[320,640],[390,664],[1280,800]],idiomas:['es'],temas:['claro'],alturas:['arriba','medio','pie'],cpu:1,hojas:2,...JSON.parse(process.argv[3]||'{}')};
const lee=f=>fs.readFileSync(path.join(RAIZ,f),'utf8'),PAR=/PAR='([^']+)'/.exec(lee('_panel/lecturas.js'))[1],PIEZA=lee('_estandar/estandar/piezas/tocar.js');

// ——— Chrome por su tubería: sin puerto y sin dependencias
const perfil=fs.mkdtempSync(path.join(os.tmpdir(),'toques-')),chrome=spawn(process.env.CHROME||'google-chrome',['--headless','--remote-debugging-pipe','--no-first-run','--no-sandbox','--hide-scrollbars','--allow-file-access-from-files','--user-data-dir='+perfil,'about:blank'],{stdio:['ignore','ignore','ignore','pipe','pipe'],env:{...process.env,DBUS_SESSION_BUS_ADDRESS:'disabled:'}});
const cerrado=new Promise(r=>chrome.once('close',r)),espera=new Map,oyen=new Set;let id=0,resto='';
chrome.once('error',e=>{console.error('No se pudo abrir Chrome: '+e.message);process.exit(1)});cerrado.then(()=>{for(const q of espera.values())q.mal(Error('Chrome se cerró'))});
chrome.stdio[4].setEncoding('utf8').on('data',d=>{const l=(resto+d).split('\0');resto=l.pop();for(const x of l){const m=JSON.parse(x),q=espera.get(m.id);if(q){espera.delete(m.id);m.error?q.mal(Error(m.error.message)):q.bien(m.result)}else for(const f of oyen)f(m)}});
const manda=(method,params={},sessionId)=>new Promise((bien,mal)=>{espera.set(++id,{bien,mal});chrome.stdio[3].write(JSON.stringify({id,method,params,sessionId})+'\0')});

// ——— Antes que la página: la red de mentira, los errores y qué cuadros tiene pedidos tocar.js
const ANTES=`(${(PAR,PIEZA)=>{
 localStorage.setItem('kataribe.mascara.pista','si');const T=window.__t={llego:0,t0:0,ms:0,mal:[],suyos:new Set};
 addEventListener('error',e=>T.mal.push(e.message));document.addEventListener('securitypolicyviolation',e=>T.mal.push('CSP '+e.violatedDirective));
 const pide=requestAnimationFrame.bind(window),suelta=cancelAnimationFrame.bind(window);window.requestAnimationFrame=f=>{const mio=PIEZA.includes(f.toString())&&/paso/.test(f.name),i=pide(t=>{T.suyos.delete(i);f(t)});if(mio)T.suyos.add(i);return i};window.cancelAnimationFrame=i=>{T.suyos.delete(i);suelta(i)};
 addEventListener('pointerup',()=>{T.t0=performance.now();T.ms=0},true);/* la curva atiende el dedo que se levanta; lo demás, el click */for(const t of['click','pointerup'])addEventListener(t,e=>{if(e.composedPath().some(q=>q.id==='graf')===(t==='pointerup'))T.llego++});document.addEventListener('mascara',e=>{if(e.detail&&!T.ms)T.ms=performance.now()-T.t0});
 const s0=Math.floor(Date.now()/1e3),A=9e6,V=135.9,hex=n=>'0x'+Math.round(n).toString(16),pal=x=>(BigInt(Math.round(x*1e3))*10n**15n).toString(16).padStart(64,'0'),J=o=>new Response(JSON.stringify(o),{headers:{'content-type':'application/json'}}),de=d=>A-Math.round(d*10800),dir=c=>'0x00'+String(c).repeat(38);
 const rpc=({id,method:m,params:p})=>({jsonrpc:'2.0',id,result:m==='quai_blockNumber'?hex(A+Math.floor((Date.now()/1e3-s0)/7)):m==='quai_getBlockByNumber'?{woHeader:{number:p[0],timestamp:hex(s0-3+(Number(p[0])-A)*7)}}:m==='quai_qiToQuai'?'0x'+pal(V*1.042):m==='quai_getLogs'?[]:/Balance/.test(m)?'0x'+pal(312.25):m==='quai_call'?'0x'+pal(3e4)+pal(3e4*V)+(s0-900).toString(16).padStart(64,'0'):null});
 window.fetch=async(u,o)=>{u=decodeURIComponent(String(u.url||u));if(/rpc\.quai/.test(u)){const b=JSON.parse(o.body);return J(Array.isArray(b)?b.map(rpc):rpc(b))}
  if(/semana/.test(u))return J({v:1,par:PAR,n:A,t:s0,anclas:[[de(7.2),s0-622080],[A,s0]],ev:Array.from({length:29},(_,i)=>[de(7.15-i*.25),i===28?V:V-3+2*Math.sin(i),1,20])});
  if(/usd/.test(u))return J({v:1,usd:.0049,t:s0-60,de:['a','b','c']});
  if(/stats/.test(u))return J({workersConnected:7,workersTotal:9,hashrate:4.21e9,sharesValid:9120,sharesStale:80,sharesInvalid:4,blocksFound:23,blockHeight:A,uptime:259200});
  if(/workers/.test(u))return J({workers:Array.from({length:9},(_,i)=>({address:dir(1+i%3),name:'equipo-'+i,isConnected:i<7,hashrate:i<7?6e8:0,sharesValid:1300-i*41,sharesStale:11,sharesInvalid:1,lastShareAt:new Date(Date.now()-9e3).toISOString()}))});
  if(/blocks/.test(u))return J({blocks:[1,2,3].map(i=>({height:A-i*700,timestamp:s0-i*5400,worker:dir(1)+'.equipo-'+i}))});throw new TypeError('sin red')};
}})(${JSON.stringify(PAR)},${JSON.stringify(PIEZA)})`;

// ——— Adentro de la página: dejar el número a una altura, y medir en qué terminó el toque
const MIDE=`(${()=>{
 const T=window.__t,$$=(s,e=document)=>[...e.querySelectorAll(s)],ve=e=>e.checkVisibility()&&e.getBoundingClientRect().width>0,caja=r=>({x0:r.left,y0:r.top,x1:r.right,y1:r.bottom}),pisa=(a,b)=>a.x0<b.x1-1&&a.x1>b.x0+1&&a.y0<b.y1-1&&a.y1>b.y0+1,cuadro=()=>new Promise(r=>requestAnimationFrame(r));
 const lugares=()=>$$('[data-x],#graf').filter(ve),nombre=e=>e.id==='graf'?'curva':e.dataset.x+(e.id?'#'+e.id:''),numero=e=>e.matches('h2 *,#graf,.g')?e:e.querySelector('b')||e;
 const letras=e=>{const w=document.createTreeWalker(e,NodeFilter.SHOW_TEXT),r=document.createRange(),o=[];for(let t;t=w.nextNode();)if(t.data.trim()&&!t.parentElement.closest('.sr,svg')){r.selectNodeContents(t);o.push(...[...r.getClientRects()].filter(q=>q.width>1).map(caja))}return o};
 const piso=()=>{const b=document.querySelector('#temas'),r=b.getBoundingClientRect();return getComputedStyle(b).position==='fixed'&&r.width>innerWidth/2?r.top:innerHeight},limpia=async()=>{CONTAME.cierra();if(document.querySelector('.habla'))dispatchEvent(new KeyboardEvent('keydown',{key:'Escape'}));while(T.suyos.size||document.querySelector('.habla'))await cuadro();document.querySelectorAll('.globo,.masc').forEach(e=>{e.hidden=true})};
 let mio=null;window.__m={nombres:()=>lugares().map(nombre),
  async pone(i,altura){await limpia();mio=lugares()[i];const r=mio.getBoundingClientRect(),alto=Math.min(r.height,60);scrollBy({top:r.top-{arriba:90,medio:innerHeight/2-alto/2,pie:piso()-alto-12}[altura],behavior:'instant'});await cuadro();await cuadro();
   const q=mio.getBoundingClientRect();for(const fy of[.5,.3,.7])for(const fx of[.5,.3,.7]){const x=q.left+q.width*fx,y=q.top+q.height*fy,e=y>0&&y<piso()&&document.elementFromPoint(x,y);if(e&&(e===mio||mio.contains(e)))return{x,y,llego:T.llego,hoja:scrollY}}return null},
  async termina(antes){while(T.llego===antes)await cuadro();while(!CONTAME.abierto&&!document.querySelector('.habla')&&T.suyos.size)await cuadro();
   if(!CONTAME.abierto)return{que:document.querySelector('.habla')?'cuadro':'mudo',hoja:scrollY};
   const g=document.querySelector('.globo'),m=document.querySelector('.masc');for(const a of[...g.getAnimations({subtree:true}),...m.getAnimations({subtree:true})])if(a.effect.getTiming().iterations!==Infinity)a.finish();for(let y=-1;y!==scrollY;){y=scrollY;await cuadro()}
   if(!CONTAME.abierto)return{que:'se cerró solo',ms:T.ms};const G=caja(g.getBoundingClientRect()),papel=g.querySelector('.papel'),P=caja(papel.getBoundingClientRect()),M=caja(m.getBoundingClientRect()),de=CONTAME.de;
   const dibujo=q=>{for(let y=q.y0+1;y<q.y1;y+=3)for(let x=q.x0+1;x<q.x1;x+=3)if(papel.isPointInFill(new DOMPoint(x-G.x0,y-G.y0)))return true;return false};
   return{que:'globo',ms:T.ms,suyo:de===mio||nombre(de)===nombre(mio),hoja:scrollY,dice:g.querySelector('p').textContent,ancho:Math.round(G.x1-G.x0),
    roza:$$('main :is(.pill,.boton,button,.seg,#dia),nav a').filter(e=>ve(e)&&e!==de&&!e.closest('.globo')).filter(e=>{const q=caja(e.getBoundingClientRect());return pisa(G,q)||dibujo(q)}).map(e=>(e.getAttribute('aria-label')||e.textContent).trim().slice(0,30)),
    tapaNumero:de.id!=='graf'&&letras(numero(de)).some(l=>pisa(G,{...l,y0:l.y0+(l.y1-l.y0)*.2,y1:l.y1-(l.y1-l.y0)*.2})),
    entra:G.x0>=0&&G.x1<=document.documentElement.clientWidth&&G.y0>=0&&G.y1<=piso()&&P.x0>=-6&&M.y0>=-6&&M.y1<=innerHeight+6,desborda:document.documentElement.scrollWidth>innerWidth}}}
}})()`;

const casos=[];for(const[w,h]of P.tamanos)for(const l of P.idiomas)for(const t of P.temas)casos.push({w,h,l,t});const todos=[],malos=[];
async function caso({w,h,l,t}){const movil=w<1000,{targetId}=await manda('Target.createTarget',{url:'about:blank'}),{sessionId:s}=await manda('Target.attachToTarget',{targetId,flatten:true}),c=(m,p)=>manda(m,p,s),dice=async e=>{let reloj;const r=await Promise.race([c('Runtime.evaluate',{expression:e,awaitPromise:true,returnByValue:true}),new Promise((_,mal)=>{reloj=setTimeout(()=>mal(Error(`${w} ${l}: la página no terminó en 30 s: ${e.slice(0,90)} · tras ${JSON.stringify(todos.at(-1))}`)),3e4)})]).finally(()=>clearTimeout(reloj));if(r.exceptionDetails)throw Error(r.exceptionDetails.exception?.description||r.exceptionDetails.text);return r.result.value};
 await c('Page.enable');await c('Emulation.setDeviceMetricsOverride',{width:w,height:h,deviceScaleFactor:1,mobile:movil});await c('Emulation.setTouchEmulationEnabled',{enabled:movil});await c('Emulation.setFocusEmulationEnabled',{enabled:true});await c('Page.addScriptToEvaluateOnNewDocument',{source:ANTES});
 const carga=new Promise(r=>{const f=m=>{if(m.sessionId===s&&m.method==='Page.loadEventFired'){oyen.delete(f);r()}};oyen.add(f)});await c('Page.navigate',{url:pathToFileURL(path.join(RAIZ,'index.html'))+`?idioma=${l}&tema=${t}`});await carga;
 // lista: letra cargada, apertura terminada, los datos escritos y un minero elegido (sus números también se tocan)
 await dice(`(async()=>{const c=()=>new Promise(r=>requestAnimationFrame(r)),hasta=async f=>{while(!f())await c()};await document.fonts.ready;await hasta(()=>!document.documentElement.hasAttribute('data-ka-entrada')&&!document.querySelector('.ka-entrada'));document.querySelectorAll('aside.ka-aviso').forEach(e=>e.remove());
  await hasta(()=>document.querySelectorAll('[data-x="precio"],[data-x="usd"],[data-x="red"],[data-x="hash"]').length>=4);const i=document.querySelector('#mdir');i.value='0x00'+'1'.repeat(38);i.form.requestSubmit();await hasta(()=>document.querySelector('#mres').textContent.trim());i.blur();await c();await c()})()`);await dice(MIDE);
 if(P.cpu>1)await c('Emulation.setCPUThrottlingRate',{rate:P.cpu});const nombres=await dice('__m.nombres()'),vistos=new Set;
 for(let i=0;i<nombres.length;i++)for(const altura of P.alturas){const d=await dice(`__m.pone(${i},'${altura}')`);if(!d)continue;vistos.add(i);const{x,y}=d;
  if(movil){await c('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y}]});await c('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})}else for(const type of['mousePressed','mouseReleased'])await c('Input.dispatchMouseEvent',{type,x,y,button:'left',clickCount:1});
  const r=await dice(`__m.termina(${d.llego})`);todos.push({w,h,l,t,lugar:nombres[i],altura,...r,corrio:Math.round((r.hoja??d.hoja)-d.hoja)});
  if(P.fotos)fs.writeFileSync(path.join(P.fotos,`${w}-${l}-${t}-${i}-${nombres[i].replace(/\W/g,'_')}-${altura}.png`),Buffer.from((await c('Page.captureScreenshot',{format:'png'})).data,'base64'))}
 for(let i=0;i<nombres.length;i++)if(!vistos.has(i))malos.push(`${w} ${l} ${nombres[i]}: no se lo pudo tocar`);malos.push(...(await dice('__t.mal')).map(e=>`${w} ${l}: ${e}`));console.log(`${w}x${h} ${l} ${t}: ${nombres.length} lugares`);await manda('Target.closeTarget',{targetId})}
try{await Promise.all(Array.from({length:P.hojas},async()=>{for(let q;q=casos.shift();)await caso(q)}))}catch(e){malos.push(String(e.stack||e))}
await manda('Browser.close').catch(()=>{});await cerrado;fs.rmSync(perfil,{recursive:true,force:true,maxRetries:5,retryDelay:200});

if(P.sale)fs.writeFileSync(P.sale,JSON.stringify({todos,malos}));const di=(n,f)=>{const m=todos.filter(f);console.log(`${n}: ${m.length}`);return m},linea=q=>`   ${q.w} ${q.l} ${q.t} ${q.lugar} (${q.altura})${q.roza?.length?' → '+q.roza.join(', '):''}`,muestra=l=>l.forEach(q=>console.log(linea(q)));
console.log(`toques: ${todos.length}`);const falla=[di('sin globo',q=>q.que!=='globo'),di('globo de otro lugar',q=>q.que==='globo'&&!q.suyo),di('fuera de la pantalla',q=>q.que==='globo'&&!q.entra),di('tapa el número',q=>q.tapaNumero),di('la página se ensancha',q=>q.desborda)].flat();for(const q of falla)console.log(`${linea(q)}: ${q.que}`);
muestra(di('roza un botón (se informa)',q=>q.roza?.length));const ms=todos.filter(q=>q.ms).sort((a,b)=>b.ms-a.ms);if(ms.length)console.log(`tarda en abrir: el peor ${Math.round(ms[0].ms)} ms (${linea(ms[0]).trim()}), la mitad menos de ${Math.round(ms[ms.length>>1].ms)} ms`);malos.forEach(m=>console.log('MAL '+m));
if(falla.length||malos.length||!todos.length)process.exitCode=1;else console.log('Bien: ningún toque quedó sin su globo');
