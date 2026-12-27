// dragon.js — el dragón de la marca, sólo donde no hay nada que mostrar: un error, una lista vacía o sin conexión. No habla, no se toca y no va en los gráficos.
// El dibujo quieto ya viene en la página; acá se lo mueve con la pieza del estándar (dragon-vivo.js). Con «reducir movimiento», sin la pieza o si la pieza falla, queda quieto y la página sigue.
const dragones=(()=>{const calma=matchMedia('(prefers-reduced-motion: reduce)'),hay=new Map();let roto=false,calla=false;
 // Lo que falle al moverlo no llega a la página: queda el dibujo quieto y no se prueba de nuevo
 const prueba=f=>{try{f()}catch(e){roto=true;console.error(e);hay.forEach(d=>{try{d.vivo&&d.vivo.quita()}catch{}d.vivo=null;for(const x of[...d.caja.children])x!==d.dibujo&&x.remove();d.dibujo.style.display=''})}};
 // El gesto se hace cuando se lo ve, una vez por aparición
 const mira=new IntersectionObserver(vs=>{for(const v of vs){const d=hay.get(v.target);if(v.isIntersecting&&d&&!d.visto){d.visto=d.debe=true;mueve(d)}}}),mueve=d=>d.vivo&&prueba(()=>{if(d.vivo.m)d.vivo.m.solo=!calla;if(calla)d.vivo.gesto('quieto');else if(d.debe){d.debe=false;d.vivo.gesto(d.gesto)}});
 // Mientras la máscara cuenta algo, el dragón se queda quieto; lo que no llegó a hacer, lo hace cuando ella termina
 document.addEventListener('mascara',e=>{calla=e.detail===true;hay.forEach(d=>d.visto&&mueve(d))});
 const arma=d=>prueba(()=>{const quieto=roto||calma.matches||QUIETO||typeof Dragon==='undefined',o=esOscuro();if(d.vivo&&(quieto||d.oscuro!==o)){d.vivo.quita();d.vivo=null}
  if(!quieto&&!d.vivo){d.oscuro=o;d.vivo=new Dragon.Vivo(d.caja,{oscuro:o,toque:false})}d.dibujo.style.display=d.vivo?'none':''});
 const pone=(id,gesto)=>{const caja=$(id);let d=hay.get(caja);if(!gesto){if(d){mira.unobserve(caja);prueba(()=>d.vivo&&d.vivo.quita());hay.delete(caja);d.dibujo.style.display=''}caja.hidden=true;return}
  if(d){if(d.gesto!==gesto){d.gesto=gesto;d.debe=d.visto;d.visto&&mueve(d)}return}
  caja.hidden=false;d={caja,gesto,dibujo:$('svg',caja),vivo:null,oscuro:null,visto:false};hay.set(caja,d);arma(d);mira.observe(caja)};
 const todos=()=>hay.forEach(d=>{const v=d.vivo;arma(d);if(d.vivo&&d.vivo!==v&&d.visto){d.debe=true;mueve(d)}});new MutationObserver(todos).observe(RAIZ,{attributes:true,attributeFilter:['data-theme']});NOCHE.addEventListener('change',todos);calma.addEventListener('change',todos);
 // Qué falta, dicho por las lecturas. Sin conexión hay uno solo, en el cartel de arriba
 const enNodo=()=>{const q=nodoVe();if(!q||E.ve==='mio'&&(E.cambia||E.pide)||q.est==='lee')return'';if(q.est==='no')return'preocupado';const v=vacia(q);return v==='nadie'?'asoma':v==='nolei'&&q.est==='ok'?'preocupado':''};
 return()=>{const si=D.conex;pone('#dbanda',si?'':'preocupado');pone('#dmercado',si&&D.dex.est==='no'&&'preocupado');pone('#dred',si&&D.red.est==='no'&&'preocupado');pone('#dnodo',si&&enNodo())}})();
