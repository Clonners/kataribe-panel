// barra.mjs — la barra de secciones en un Chrome (CHROME, o google-chrome): en la computadora el nombre y su dato apoyan en el mismo renglón; en el celular el nombre sigue abajo de su dato.
//   node barra.mjs [raíz]
// Sin red: lo que puede decir cada dato (número, palabra, aviso, «…») se escribe y se mide en el mismo paso, con los textos de la página.
import fs from'node:fs';import path from'node:path';import{fileURLToPath,pathToFileURL}from'node:url';import{cerrado,manda,oyen,perfil}from'./chrome.mjs';
const RAIZ=path.resolve(process.argv[2]||fileURLToPath(new URL('../../',import.meta.url))),TAMANOS=[[320,640],[390,664],[999,800],[1000,800],[1280,800],[1920,1080]],IDIOMAS=['es','en','pt','ru','ja','zh'],malos=[];let medidas=0;
const TEXTOS=JSON.parse(fs.readFileSync(path.join(RAIZ,'_panel/pagina/textos.json'),'utf8')),NUEVOS=Function(fs.readFileSync(path.join(RAIZ,'_panel/pagina/textos.js'),'utf8')+';return NUEVOS')(),dichos=l=>Object.fromEntries(['c.bien','c.lenta','c.frenada','c.no','c.viejo','c.nadie','n.de'].map(k=>[k,NUEVOS[l][k]??TEXTOS[l][k]]));

const MIDE=`(${dichos=>{
 const base=n=>{const s=document.createElement('span');s.style.cssText='display:inline-block;width:0;height:0';n.append(s);const y=s.getBoundingClientRect().bottom;s.remove();return y},aviso=k=>'<i class="alerta" aria-hidden="true"></i>'+dichos[k],de=dichos['n.de'].replace('{a}','7').replace('{b}','12');
 const CASOS={numero:['135,90',dichos['c.bien'],de],palabra:[aviso('c.viejo'),aviso('c.frenada'),dichos['c.nadie']],lenta:['1.135,90',aviso('c.lenta'),'0'],'sin datos':[aviso('c.no'),aviso('c.no'),aviso('c.no')],leyendo:['…','…','…']},o=[],nav=document.querySelector('#temas');
 for(const[caso,datos]of Object.entries(CASOS)){['#v-mercado','#v-red','#v-min'].forEach((q,i)=>{document.querySelector(q).innerHTML=datos[i]});
  const N=nav.getBoundingClientRect();o.push(...[...nav.querySelectorAll('a')].map(a=>{const b=a.querySelector('b'),s=a.querySelector('span'),A=a.getBoundingClientRect(),B=b.getBoundingClientRect(),S=s.getBoundingClientRect();
   return{caso,tema:s.textContent,dato:b.textContent,yb:base(b),ys:base(s),alto:A.height,medio:(Math.min(B.top,S.top)+Math.max(B.bottom,S.bottom))/2-(A.top+A.bottom)/2,separa:B.left-S.right,debajo:S.top-B.top,centros:(S.left+S.right-B.left-B.right)/2,sale:Math.max(A.left-Math.min(B.left,S.left),Math.max(B.right,S.right)-A.right,A.right-N.right),ancha:document.documentElement.scrollWidth-innerWidth}}))}
 return o}})`;

async function caso(w,h,l,t){const{targetId}=await manda('Target.createTarget',{url:'about:blank'}),{sessionId:s}=await manda('Target.attachToTarget',{targetId,flatten:true}),c=(m,p)=>manda(m,p,s),dice=async e=>{const r=await c('Runtime.evaluate',{expression:e,awaitPromise:true,returnByValue:true});if(r.exceptionDetails)throw Error(r.exceptionDetails.exception?.description||r.exceptionDetails.text);return r.result.value};
 await c('Page.enable');await c('Emulation.setDeviceMetricsOverride',{width:w,height:h,deviceScaleFactor:1,mobile:w<999});await c('Page.addScriptToEvaluateOnNewDocument',{source:'window.fetch=()=>new Promise(()=>{})'});
 const carga=new Promise(r=>{const f=m=>{if(m.sessionId===s&&m.method==='Page.loadEventFired'){oyen.delete(f);r()}};oyen.add(f)});await c('Page.navigate',{url:pathToFileURL(path.join(RAIZ,'index.html'))+`?idioma=${l}&tema=${t}`});await carga;
 await dice(`(async()=>{await document.fonts.ready;while(document.documentElement.hasAttribute('data-ka-entrada')||document.querySelector('.ka-entrada'))await new Promise(r=>requestAnimationFrame(r))})()`);
 const l0=await dice(`${MIDE}(${JSON.stringify(dichos(l))})`);if(l0.length!==15)malos.push(`${w} ${l} ${t}: se midieron ${l0.length} datos y no 15`);
 for(const q of l0){medidas++;const mal=x=>malos.push(`${w} ${l} ${t} «${q.tema}» «${q.dato}» (${q.caso}): ${x}`);
  if(q.ancha>0)mal('la página se ensancha');if(q.alto<44)mal(`mide ${q.alto} px de alto, menos de 44`);
  if(w>=1000){if(q.sale>.5)mal(`se sale ${q.sale.toFixed(1)} px de su lugar`);if(Math.abs(q.yb-q.ys)>.1)mal(`el dato apoya ${(q.yb-q.ys).toFixed(2)} px más abajo que el nombre`);if(q.separa<4)mal('el nombre no va antes que su dato, separado');if(Math.abs(q.medio)>3)mal(`corrido ${q.medio.toFixed(1)} px del medio de la barra`)}
  else{if(q.debajo<=0)mal('el nombre ya no va abajo de su dato');if(Math.abs(q.centros)>1)mal('el nombre y su dato no están centrados')}}
 await manda('Target.closeTarget',{targetId})}

const casos=TAMANOS.flatMap(([w,h])=>IDIOMAS.flatMap(l=>['claro','oscuro'].map(t=>[w,h,l,t])));
try{await Promise.all(Array.from({length:4},async()=>{for(let q;q=casos.shift();)await caso(...q)}))}catch(e){malos.push(String(e.stack||e))}
await manda('Browser.close').catch(()=>{});await cerrado;fs.rmSync(perfil,{recursive:true,force:true,maxRetries:5,retryDelay:200});
console.log(`barra: ${medidas} medidas`);malos.slice(0,40).forEach(m=>console.log('MAL '+m));if(malos.length||!medidas){console.log(`${malos.length} fallas`);process.exitCode=1}else console.log('Bien: el nombre y su dato, en el mismo renglón');
