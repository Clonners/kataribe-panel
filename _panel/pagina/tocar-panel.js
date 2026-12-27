// tocar-panel.js — tocás un número, su renglón o la curva, y la máscara te dice la frase corta al lado. El resto y de dónde sale el dato, en el cuadro de siempre, con «¿Qué más?».
// La máscara y su globo son la pieza del estándar (tocar.js); acá va sólo qué dice y dónde. Las frases son las de explica(): no hay otra tabla. No pide nada a la red ni habla en voz alta.
// Hay una sola cosa abierta: el globo cierra el cuadro y el cuadro cierra el globo.
const CORTA=()=>/ja|zh/.test(X.l)?48:92,frases=t=>(t.match(/.+?(?:[.!?](?=\s|$)|[。！？]|$)/gs)||[]).map(s=>s.trim()).filter(Boolean),uneF=l=>l.join(/ja|zh/.test(X.l)?'':' ');
// Sin el dato no hay nada que explicar: ese lugar no se toca
const conDato=k=>hay(FALTA[k])&&(k==='directo'?hay('red')&&D.red.qiQuai>0:k==='dia'||k==='semana'?mercado().d!=null:k!=='usd'||mercado().usd!=null);
function toques(){for(const[s,k]of[['#precio','precio'],['#usd','usd'],['#dia','dia']]){const e=$(s),si=conDato(k);if(si===(e.dataset.x===k&&e.hasAttribute('tabindex')))continue;if(si){e.dataset.x=k;e.setAttribute('tabindex','0');e.setAttribute('role','button')}else{delete e.dataset.x;e.removeAttribute('tabindex');e.removeAttribute('role')}}}
// De qué lecturas sale cada explicación: con una vieja, o sin conexión, se dice eso y ningún número
const SALE={usd:['dex','usd'],directo:['dex','red'],gan:['red','nodo']},capa=k=>k==='nodo'?nodoVe():D[k];
function cuentaDe(k,sinReloj){if(!D.conex)return{t:T('h.sinred')};const q=(SALE[k]||[FALTA[k]]).find(c=>capa(c)?.est==='viejo');
 return q==='nodo'?{t:k==='pool'?explica(k,sinReloj).t:T('x.nodo.cayo')}:q?{t:T('h.viejo',{x:durL(AHORA()-capa(q).leido)}),est:q}:explica(k,sinReloj)}
// La frase corta es la que nombra lo que tocaste; las demás van a «¿Qué más?». Si el lugar tocado ya la dice entera, se pasa a la que sigue
const cifras=t=>(t.match(/\d[\d.,\s\u00a0\u202f]*\d|\d/g)||[]).map(s=>s.replace(/\D/g,'')),liso=t=>t.replace(/\s/g,'');
function reparte(el,num){const k=el.dataset.x,r=cuentaDe(k),l=frases(r.t),q=r.q?[r.q]:[];if(!r.det)return{t:r.t};
 if(k==='costo')return{t:T('f.hondo',{n:num.textContent.trim()}),resto:uneF([r.t,...q]),det:r.det};
 if(r.q&&el!==G&&l.length===1&&liso(num.textContent).includes(liso(r.t))){const s=frases(r.q);return{t:s[0],resto:uneF(s.slice(1)),det:r.det}}
 if(l.length===1||r.t.length<=CORTA())return{t:r.t,resto:r.q,det:r.det};
 const mias=cifras(num.textContent).filter(c=>c.length>1),i=el===G||el.matches('h2 *')?0:Math.max(0,l.findIndex(s=>cifras(s).some(c=>mias.includes(c))));return{t:l[i],resto:uneF([...l.filter((_,j)=>j!==i),...q]),det:r.det}}
// El número dentro de lo tocado; en la curva, el lugar que tocó el dedo o su punta
const numDe=el=>el.matches('h2 *')||el===G||el.matches('.g')?el:$('b',el)||el;let dedo=null;
const cerca=(x,y,r)=>({x0:x-r,x1:x+r,y0:y-r,y1:y+r}),punta=()=>{const q=($('.pt.fin',G)||G).getBoundingClientRect();return cerca(q.left+q.width/2,q.top+q.height/2,9)},enCurva=d=>{const g=G.getBoundingClientRect(),dx=d?d[0]-g.left:g.width/2,dy=d?d[1]-g.top:g.height*.6;return()=>{const q=G.getBoundingClientRect();return cerca(q.left+dx,q.top+dy,7)}};
const callaMascara=()=>window.CONTAME&&CONTAME.abierto&&CONTAME.cierra(),abreCuadro=o=>{callaMascara();return di(o)};
let foto='',deQue=null;
function explicaEl(el){const M=window.CONTAME,h=B.hueco();if(h){B.cierra();if(h.de===el)return}if(M&&M.de===el)return M.cierra();callaMascara();const k=el.dataset.x;if(!conDato(k))return;
 const num=numDe(el),p=reparte(el,num),o={k,tras:ancla(el),de:el},todo=()=>abreCuadro({...o,t:uneF([p.t,...(p.resto?[p.resto]:[])]),det:p.det&&conFuente(k,p.det)});if(!M)return todo();
 const abre=()=>{if(!el.isConnected)return;const d=el===G&&dedo&&performance.now()-dedo[2]<(h?350:150)?dedo:null;foto=huella(k);deQue=k;
  M.abre(num,p.t,{boton:el,salta:el.matches('h2 *')?'h2 span':'',caja:el===G?d?cerca(d[0],d[1],7):punta():null,cajaYa:el===G?enCurva(d):null,siNo:todo,mas:p.resto?{t:T('b.mas'),hace:()=>abreCuadro({...o,t:p.resto,det:conFuente(k,p.det)})}:null})};
 h&&!QUIETO?setTimeout(abre,200)/* lo que tarda en cerrarse el cuadro: antes, el número todavía se corre */:abre()}
G.addEventListener('pointerup',e=>{dedo=[e.clientX,e.clientY,performance.now()]},true);
G.addEventListener('pointermove',e=>{if(Curva.en&&(e.pointerType!=='mouse'||e.buttons))callaMascara()});
G.addEventListener('keydown',e=>{if(/^(Arrow|Home$|End$)/.test(e.key))callaMascara()});
// Si cambia lo que se está explicando (otro período, otro nodo, otro minero, otra cifra, se cortó la conexión), lo dicho ya no vale y se cierra. Que corra el reloj no lo cambia: esas cifras, por su nombre, están en DEL_RELOJ
const huella=k=>{const c=cuentaDe(k,true);return[X.l,...(FALTA[k]==='dex'?[E.R,E.x,E.dir,hay('dex')?P():'',k==='costo'?mercado().hondo:'']:[E.ve,E.min?.q]),conDato(k),c.est||c.t+(c.q||'')].join()};
// La pista: una sola vez en la vida de este aparato, con el precio de ahora a la vista y nada más abierto
const PISTA='kataribe.mascara.pista';let sinPista=false;try{sinPista=localStorage.getItem(PISTA)==='si'}catch{sinPista=true}
function pista(){const M=window.CONTAME;if(sinPista||!M||M.abierto||B.hueco()||document.hidden||!vivo('dex')||!conDato('precio')||scrollY>=40||RAIZ.hasAttribute('data-ka-entrada')||$('.ka-entrada')||$('dialog[open]')||document.fonts?.status==='loading'||/^(INPUT|TEXTAREA)$/.test(document.activeElement?.tagName))return;
 sinPista=true;if(M.cuenta($('#precio'),T('h.hola'),{corto:true})){foto='';deQue=null;try{localStorage.setItem(PISTA,'si')}catch{}}}
// Cada vez que se pinta: qué se puede tocar, si lo abierto sigue valiendo, y la pista
function repasaMascara(){toques();const M=window.CONTAME;if(M&&M.abierto&&(deQue?foto!==huella(deQue):!vivo('dex')))M.cierra();pista()}
window.CONTAME_SITIO={datos:{toca:[]},barra:'#temas',techo:'.cab',graficos:'#graf,#tira,#montos .cols',evita:'#precio,#cant,#sale .g',
 mio:e=>!e.target.closest('a,button,input,select,textarea,label,summary,.habla')&&!!(e.target.closest('#graf')||dato(e.target)),
 vuelve:b=>$$('[data-x]').find(e=>e.dataset.x===b.dataset.x&&e.id===b.id&&e.className===b.className)||b};
