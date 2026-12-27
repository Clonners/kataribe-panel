// armar.mjs — junta las fuentes en lo que se publica: index.html y las letras.
//   node _panel/armar.mjs              escribe
//   node _panel/armar.mjs --comprobar  no escribe: avisa si lo publicado no es lo que sale de las fuentes (lo corre la prueba del repo)
// No usa internet ni nada instalado. Con las mismas fuentes da siempre el mismo resultado, letra por letra.
import fs from 'node:fs';import {createHash} from 'node:crypto';
import {sinPrograma} from './estatica.mjs';
const raiz=new URL('../',import.meta.url),lee=(...p)=>fs.readFileSync(new URL(p.join('/'),raiz)),txt=(...p)=>lee(...p).toString('utf8'),pag=n=>txt('_panel/pagina',n);
const huella=r=>createHash('sha256').update(fs.existsSync(new URL(r,raiz))?lee(r):'').digest('hex').slice(0,8),v=r=>`${r}?v=${huella(r)}`;
// Lo que es de la marca sale de _estandar/, que lo trae el estándar y lo cuida su lista de huellas. Pages no publica esa carpeta:
// los estilos, las olas, el dragón y el logo van adentro de index.html, y las letras con sus licencias se copian a letra/ y fonts/.
const PZ='_estandar/estandar/piezas',copia={'fonts/LICENSE-InstrumentSans.txt':PZ+'/letra/LICENSE-_fontsource-variable_instrument-sans.txt','fonts/LICENSE-Onest.txt':PZ+'/letra/LICENSE-onest.txt','fonts/LICENSE-Jost.txt':PZ+'/letra/LICENSE-_fontsource-variable_jost.txt'},letras=[];
const corta=b=>createHash('sha256').update(b).digest('hex').slice(0,8);
const delEstandar=n=>txt(PZ,n).replace(/url\(((?:\.\.\/)*[\w/-]*?([\w-]+\.woff2))\)/g,(_,r,n)=>{const de=PZ+'/'+r,a='letra/'+n;copia[a]=de;letras.push(a);return`url(${a}?v=${corta(lee(de))})`});
// Los dibujos de los estilos (las olas y el signo de aviso) van adentro, escritos en la misma hoja: se ven también sin conexión
const conDibujos=t=>t.replace(/url\((dibujo\/[\w-]+\.svg)\)/g,(_,r)=>'url("data:image/svg+xml,'+txt(PZ,r).trim().replace(/"/g,"'").replace(/[%#<>]/g,c=>encodeURIComponent(c))+'")');
const css=conDibujos([...['marca.css','piezas.css'].map(delEstandar),pag('panel.css'),delEstandar('estilo.css'),pag('panel-nuevo.css'),delEstandar('tocar.css'),pag('tocar-panel.css'),pag('panel-puntos.css')].join('\n'));
const guion=s=>'<script>\n'+s.trim().replace(/<\/(script)/gi,'<\\/$1').replace(/<!--/g,'<\\!--')+'\n</script>';
const logo=txt(PZ,'logo.svg').trim(),muestra=JSON.parse(txt('_panel/muestra.json')),textos=JSON.parse(pag('textos.json'));
// El dragón quieto viene en la página, uno por lugar y escondido; dragon.js lo muestra y lo mueve
const dragon=txt(PZ,'dragon-quieto.svg').trim(),conPiezas=h=>h.replace(/\{\{logo\}\}/g,()=>logo).replace(/\{\{dragon:(\w+)\}\}/g,(_,id)=>`<span class="dragon" id="${id}" aria-hidden="true" hidden>${dragon}</span>`);
// La curva es la pieza del estándar, la misma del Portal: marca.js le da los nombres que espera y panel.js, los datos
const PIEZAS=[...['memoria','ayudas','marca'].map(n=>pag(n+'.js')),txt(PZ,'curva.js'),...['cuadro','panel','tocar-panel','dragon','arranque'].map(n=>pag(n+'.js')),txt(PZ,'tocar.js')].join('\n');
const html=`<!doctype html>
<!-- Este archivo lo arma _panel/armar.mjs con las fuentes de _panel/. No se edita a mano. -->
<html lang="es">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta name="format-detection" content="telephone=no">
<meta name="robots" content="noindex">
<meta name="color-scheme" content="dark light">
<title>Kataribe Dashboard</title>
<link rel="icon" href="brand/dragon1-pestana-claro.svg" type="image/svg+xml" media="(prefers-color-scheme: light)">
<link rel="icon" href="brand/dragon1-pestana-oscuro.svg" type="image/svg+xml" media="(prefers-color-scheme: dark)">
<link rel="icon" href="brand/dragon1-pestana-claro-32.png" sizes="32x32" type="image/png" media="(prefers-color-scheme: light)">
<link rel="icon" href="brand/dragon1-pestana-oscuro-32.png" sizes="32x32" type="image/png" media="(prefers-color-scheme: dark)">
<link rel="apple-touch-icon" href="brand/dragon1-app-180.png">
<link rel="manifest" href="site.webmanifest">
<meta name="theme-color" content="#1B1429" media="(prefers-color-scheme: dark)">
<meta name="theme-color" content="#FFF9EC" media="(prefers-color-scheme: light)">
${letras.filter(a=>/jost|instrument/.test(a)).map(a=>`<link rel="preload" href="${a}?v=${corta(lee(copia[a]))}" as="font" type="font/woff2" crossorigin>`).join('\n')}
<link rel="stylesheet" href="${v('app/app.css')}">
<script src="${v('app/app.js')}" data-sitio="panel" data-sw="sw.js"></script>
<script>document.documentElement.className='js'</script>
<style>
${css.trim()}
</style>
</head>
<body class="con-barra">
<div id="sin">${sinPrograma(muestra,logo)}</div>
<div id="lienzo">${conPiezas(pag('panel.html').trim())}</div>
<template id="careta">${txt(PZ,'careta.svg').trim()}</template>
${guion('const TEXTOS='+JSON.stringify(textos)+';\n'+pag('textos.js'))}
${guion(txt('_panel/lecturas.js'))}
${guion(txt(PZ,'dragon-vivo.js'))}
${guion(`(()=>{"use strict";
// Si el programa no puede arrancar en este aparato, queda a la vista la página sin programa
try{(()=>{
${PIEZAS}
})();document.getElementById('sin').remove()}catch(e){document.documentElement.className='';document.documentElement.removeAttribute('data-ka-entrada');document.getElementById('lienzo').remove();console.error(e)}
})()`)}
</body>
</html>
`;
if(/\{\{\w/.test(html.replace(/<script[\s\S]*?<\/script>/g,'')))throw new Error('quedó un hueco {{…}} sin llenar');
// Todo lo que la página enlaza tiene que estar: lo del encabezado, el programa de la app y los íconos de su ficha
const enlaza=[...html.slice(0,html.indexOf('<style>')).matchAll(/\b(?:href|src|data-sw)="([^":#?]+)(?:\?[^"]*)?"/g)].map(m=>m[1]).filter(f=>!copia[f]),hayPieza=f=>fs.existsSync(new URL(f,raiz));
if(hayPieza('site.webmanifest'))enlaza.push(...JSON.parse(txt('site.webmanifest')).icons.map(i=>i.src.replace(/^\.?\//,'').replace(/\?.*/,'')));
const faltan=[...new Set(enlaza)].filter(f=>!hayPieza(f));if(faltan.length)throw new Error('la página enlaza lo que no existe: '+faltan.join(', '));
const sale={'index.html':html,...Object.fromEntries(Object.entries(copia).map(([a,de])=>[a,lee(de)]))};
if(process.argv.includes('--comprobar')){const mal=Object.entries(sale).filter(([f,s])=>!fs.existsSync(new URL(f,raiz))||!lee(f).equals(Buffer.from(s))).map(([f])=>f);if(mal.length){console.error('No es lo que sale de _panel/ y _estandar/: '+mal.join(', ')+'\nCorré: node _panel/armar.mjs');process.exit(1)}console.log(`Bien: ${Object.keys(sale).length} archivos iguales a lo que arman _panel/ y _estandar/`)}
else for(const[f,s]of Object.entries(sale)){fs.writeFileSync(new URL(f,raiz),s);console.log(f,(Buffer.byteLength(s)/1024).toFixed(0)+' KB')}
