// cuadro.js — la explicación escrita: «¿Qué más?» del globo lo abre justo abajo del renglón que tocaste. La página se corre; nada queda tapado.
// Sólo texto: no hay personaje ni sonido. Un cuadro a la vez, y no se abre ninguno sin que lo pidan.
const B=(()=>{const ahora=()=>performance.now()/1e3,lim=(v,a,b)=>Math.max(a,Math.min(b,v)),suave=k=>1-(1-k)**3;
 // Un solo reloj de cuadros para lo que se mueve: anda mientras haya algo moviéndose y después no gasta nada
 const tareas=new Set();let marcha=0;
 const cuadro=()=>{marcha=0;for(const f of[...tareas])f();if(tareas.size&&!marcha)marcha=requestAnimationFrame(cuadro)};
 const anima=(dur,f,fin)=>{if(QUIETO){f(1);fin&&fin();return}const t0=ahora(),o=()=>{const k=lim((ahora()-t0)/dur,0,1);if(k===1)tareas.delete(o);f(k);if(k===1&&fin)fin()};tareas.add(o);marcha||=requestAnimationFrame(cuadro)};
 const vivo=document.createElement('div');vivo.className='sr';vivo.setAttribute('aria-live','polite');LIENZO.prepend(vivo);
 let H=null;
 const suelta=h=>{if(h&&h.de){h.de.classList.remove('en');h.de.removeAttribute('aria-expanded')}};
 const baja=d=>{if(Math.abs(d)<1)return;if(QUIETO)return scrollBy(0,d);let q=0;anima(.3,k=>{const v=d*suave(k);scrollBy(0,v-q);q=v})};
 // Si quedó tapado por la barra de abajo se lo sube, sin pasar nunca su renglón. Mientras está la apertura, espera a que se vaya
 const aVista=e=>{if(!H||H.e!==e)return;if(RAIZ.hasAttribute('data-ka-entrada')||$('.ka-entrada'))return void setTimeout(aVista,200,e);const r=e.getBoundingClientRect(),m=Math.min(r.bottom-(innerHeight-(ESC()?24:92)),r.top-110);if(m>0)baja(m)};
 // o: {k, t, tras, de, det, sigue}: qué dato, el texto, abajo de qué renglón, quién lo pidió, la letra chica y qué hace «¿Qué más?»
 function dice(o){const vieja=H,mismo=!!vieja&&vieja.tras===o.tras;suelta(vieja);let e;
  if(mismo)e=vieja.e;else{e=document.createElement('div');e.className='habla';e.innerHTML='<div class="in"><p class="tx"></p><button type="button" class="mas"></button></div>';o.tras.after(e)}
  const antes=mismo?e.offsetHeight:0,otra=vieja&&!mismo?vieja.e:null,v0=otra?otra.offsetHeight:0,arriba=!!otra&&otra.getBoundingClientRect().top<e.getBoundingClientRect().top;
  H={...o,e};if(o.de){o.de.classList.add('en');o.de.setAttribute('aria-expanded','true')}
  const b=$('.mas',e);b.textContent=T('b.mas');b.onclick=o.sigue||null;if(!o.sigue&&document.activeElement===b&&o.de)o.de.focus({preventScroll:true});b.hidden=!o.sigue;
  $('.tx',e).textContent=vivo.textContent=o.t;const d0=$('.det',e);d0&&d0.remove();if(o.det)$('.tx',e).insertAdjacentHTML('afterend','<p class="det">'+o.det+'</p>');
  const alto=e.firstChild.offsetHeight;let q=v0;
  anima(.2,k=>{const s=suave(k);e.style.height=antes+(alto-antes)*s+'px';if(otra){const h=v0*(1-s);otra.style.height=h+'px';if(arriba)scrollBy(0,h-q);/* lo que se cierra arriba no corre de lugar lo que se tocó */q=h}},()=>{otra&&otra.remove();e.style.height='';aVista(e)});
  return H}
 const cierra=()=>{if(!H)return;const h=H,a0=h.e.offsetHeight;H=null;suelta(h);if(h.de&&h.e.contains(document.activeElement))h.de.focus({preventScroll:true});vivo.textContent='';anima(.16,k=>{h.e.style.height=a0*(1-suave(k))+'px'},()=>h.e.remove())};
 // De golpe: para cuando la página de abajo cambia entera
 const tira=()=>{if(!H)return;suelta(H);H.e.remove();H=null;vivo.textContent=''};
 addEventListener('keydown',e=>{if(e.key==='Escape')cierra()});
 return{dice,cierra,tira,anima,suave,baja,hueco:()=>H}})();
