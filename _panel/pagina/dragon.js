// dragon.js — el dragón de la marca, sólo donde no hay nada que mostrar: un error, una lista vacía o sin conexión. No habla, no se toca y no va en los gráficos.
// El lugar ya viene en la página, escondido; acá se dice cuál se ve y con qué pose. El dibujo de cada pose, de día y de noche, lo pone panel-nuevo.css.
const dragones=(()=>{const pone=(id,pose)=>{const caja=$(id);if(pose)caja.dataset.pose=pose;caja.hidden=!pose};
 // Qué falta, dicho por las lecturas. Sin conexión hay uno solo, en el cartel de arriba
 const enNodo=()=>{const q=nodoVe();if(!q||E.ve==='mio'&&(E.cambia||E.pide)||q.est==='lee')return'';if(q.est==='no')return'error';const v=vacia(q);return v==='nadie'?'lista-vacia':v==='nolei'&&q.est==='ok'?'error':''};
 return()=>{const si=D.conex;pone('#dbanda',si?'':'sin-conexion');pone('#dmercado',si&&D.dex.est==='no'&&'error');pone('#dred',si&&D.red.est==='no'&&'error');pone('#dnodo',si&&enNodo())}})();
