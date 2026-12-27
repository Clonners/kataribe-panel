// arranque.js — prende la página, la mantiene al día.
// Los datos los pide lecturas.js, cada uno a su ritmo; acá sólo se pinta lo que llega y se hace correr el reloj.
rotulos();$('#cant').value=E.cant;pinta();grafico();
const _mide=()=>{grafico();dibujaTira()};addEventListener('resize',_mide);new ResizeObserver(_mide).observe(G);
if(document.fonts)document.fonts.ready.then(_mide);
let _seg=0,_min=AHORA();
setInterval(()=>{if(document.hidden)return;
 if(++_seg%4===0){_seg=0;fresca();pinta();/* la edad de lo que ya dijo también sigue corriendo */$$('.det [data-l]').forEach(e=>{e.innerHTML=lei(+e.dataset.l)});if(AHORA()-_min>6e4){_min=AHORA();Curva.en||grafico()}}else if(!corre)dibujaTira()},250);
L.alCambiar(que=>{fresca();
 if(que==='red')llegoRed();else if(que==='dex')llegoPrecio();else if(que==='historia'){pinta();Curva.en||grafico()}else if(que==='conexion')llegoConexion();else if(que==='nodo')llegoNodo();else if(que==='saldo')minero();else pinta();repasaMascara()/* lo que llega puede cambiar lo que el globo dice */});
// Lo que se recuerda se anota al irse, y cada minuto por si el aparato cierra la página sin avisar
addEventListener('pagehide',guarda);document.addEventListener('visibilitychange',()=>{if(document.hidden)guarda();else{fresca();pinta();_mide()}});setInterval(guarda,6e4);
if(E.mia)L.verNodo(E.mia);L.arranca();
