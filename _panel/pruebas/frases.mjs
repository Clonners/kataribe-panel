// frases.mjs — lo que el Panel dice con palabras: que cada aviso nombre lo que pasó, que cada número tenga su propia frase y que ninguna prometa lo que la red no cumple.
// Sin dependencias: node _panel/pruebas/frases.mjs. Con otra carpeta como argumento prueba esa copia de la página.
import assert from 'node:assert/strict';import{abre,llano,IDIOMAS}from'./mundo.mjs';
const casos=[],caso=(n,f)=>casos.push([n,f]),con=(o={})=>abre({historia:{dias:9,precio:()=>68},seg:5,...o}),escribe=(q,v)=>{q.busca('#cant').value=v;q.toca('#cant','input')};
const dicen=(q,k)=>q.p.NUEVOS[q.p.X.l][k]??q.p.TEXTOS[q.p.X.l][k],MINERO='0x00'+'1'.repeat(38);
// el renglón que muestra un nombre: su clave de explicación y su valor
const renglon=(q,h,k)=>{const f=[...h.matchAll(/<div class="fila"([^>]*)><span>([^]*?)<\/span><b>([^]*?)<\/b>/g)].find(m=>llano(m[2]).toLowerCase()===llano(q.p.T(k)).toLowerCase());assert.ok(f,'falta el renglón '+k);return{x:(/data-x="(\w+)"/.exec(f[1])||[])[1],v:f[3].replace(/<[^>]+>/g,'').replace(/\u00a0/g,' ')}};

caso('la calculadora dice cuál de los dos límites falló, para los dos lados',async()=>{for(const idioma of IDIOMAS){const q=await con({idioma}),{T,E,L}=q.p,aviso=v=>{escribe(q,v);return llano(q.html('#cante'))},chico=llano(T('x.calc.chico')),grande=llano(T('x.calc.grande'));assert.notEqual(chico,grande);
 for(const dir of['qi','quai']){E.dir=dir;for(const v of['0.0005','0.0000001'].map(s=>/es|pt|ru/.test(idioma)?s.replace('.',','):s))assert.equal(aviso(v),chico,`${idioma} ${dir} ${v}`);assert.equal(aviso('1000000001'),grande,`${idioma} ${dir}`);assert.equal(aviso('100'),'');
  assert.equal(L.cambiar(dir,.01).est,'ok');assert.equal(L.cambiar(dir,1e9).est,'ok')}}});
caso('lo que da casi nada también es un monto demasiado chico',async()=>{const q=await con({historia:{dias:9,precio:()=>1e5}});assert.equal(q.p.L.cambiar('quai',.002).est,'chico')});

const PLAZO={es:/dos semanas/i,en:/two weeks/i,pt:/duas semanas/i,ru:/две недели/i,ja:/二週間/,zh:/两周/},MINIMO={es:/dos semanas o más/i,en:/two weeks or more/i,pt:/duas semanas ou mais/i,ru:/две недели или дольше/i,ja:/二週間以上/,zh:/两周或更久/};
caso('toda frase que nombra las dos semanas dice que es lo mínimo',async()=>{const{p}=await con();for(const l of IDIOMAS){let van=0;for(const[k,t]of Object.entries({...p.TEXTOS[l],...p.NUEVOS[l]}))if(PLAZO[l].test(t)){van++;assert.match(t,MINIMO[l],`${l} ${k}`)}assert.ok(van>=8,`${l}: sólo ${van}`)}});

caso('«Bloques encontrados»: con 99 dice 99, con 100 dice «100 o más», y la explicación también',async()=>{for(const idioma of IDIOMAS){const ve=async bloques=>{const q=await con({idioma,bloques});return{v:renglon(q,q.html('#nodoc'),'e.pool.blocks').v,t:q.p.explica('blocks').t,q}};
 const a=await ve(99),b=await ve(100),c=await ve(0),mas=b.q.p.T('n.tope',{n:'100'}).replace(/\u00a0/g,' ');assert.equal(a.v,'99');assert.equal(b.v,mas);assert.notEqual(mas,'100');assert.match(mas,/100/);
 const q=b.q,con100=v=>q.p.T(v,{'pool.blocks':'100','pool.uptime':q.p.V()['pool.uptime']});assert.equal(b.t,con100('f.blocks.tope'));assert.notEqual(con100('f.blocks.tope'),con100('f.blocks'));assert.ok(a.t.includes('99')&&a.t!==a.q.p.T('f.blocks.tope',a.q.p.V()));
 if(c.v==='0')assert.equal(c.t,c.q.p.T('f.blocks0'))}});

caso('los tres renglones de Red se explican cada uno con lo suyo',async()=>{for(const idioma of IDIOMAS){const q=await con({idioma}),h=q.html('#redf'),t=[['x.red.edad','edad'],['x.red.media','cada'],['x.red.normal','normal']].map(([k,x])=>{assert.equal(renglon(q,h,k).x,x);return q.p.explica(x).t});assert.equal(new Set(t).size,3);for(const s of t)assert.ok(!/—|\{|undefined/.test(s),s)}
 const q=await con();assert.match(q.p.explica('normal').t,/6\.000 bloques seguidos, medido el 23 de diciembre/)});
caso('Red dice si la espera es normal con la vara de siempre',async()=>{const t=async(edades,k)=>(await con({edades})).p.explica(k).t,lentos=Array.from({length:40},(_,i)=>3+i*20);
 assert.match(await t(undefined,'edad'),/una espera normal/);assert.match(await t([90,97,104],'edad'),/más de lo habitual/);assert.match(await t(undefined,'cada'),/dentro de lo normal/);assert.match(await t(lentos,'cada'),/más lento que lo habitual/)});
caso('potencia, shares y bloques tienen su frase; la de siempre queda en «¿Qué más?»',async()=>{for(const idioma of IDIOMAS){const q=await con({idioma}),h=q.html('#nodoc'),{T,V,explica}=q.p;for(const[k,x]of[['e.pool.hash','hash'],['e.pool.val','shares'],['e.pool.blocks','blocks']]){assert.equal(renglon(q,h,k).x,x);const r=explica(x);assert.equal(r.t,T('f.'+x,V()));assert.ok(!/— ?[,.]|—$|\{|undefined/.test(r.t+r.q),r.t+r.q)}
 for(const x of['hash','shares'])assert.ok(explica(x).q.startsWith(T('f.pool.'+x,V())),x)}
 const q=await con();assert.match(q.p.explica('hash').t,/unos 4,2 mil millones de intentos por segundo/);assert.match(q.p.explica('shares').t,/El nodo aceptó el 99,1\s%/)});
caso('en «Tu minero» los shares válidos se cuentan igual que los demás, con su propio porcentaje',async()=>{for(const idioma of IDIOMAS){const q=await con({idioma});q.p.E.min={q:MINERO};q.p.D.nodo.kata.gente[0].stale=250;q.p.pinta();const f=renglon(q,q.html('#mres'),'e.min.ok'),r=q.p.explica(f.x);assert.equal(f.x,'minok');assert.equal(r.t,q.p.T('f.shares',{'pool.val.p':f.v.replace(/ /g,'\u00a0')}));assert.notEqual(r.t,q.p.explica('shares').t)}});
caso('lo bloqueado: es de la dirección y no se puede usar todavía; si no hay nada, lo dice',async()=>{for(const idioma of IDIOMAS){const q=await con({idioma}),{p}=q;p.E.min={q:MINERO};const g=p.D.nodo.kata.gente[0];g.gan=[12,null];assert.equal(p.explica('gan').t,p.T('f.gan'));g.gan=[0,null];assert.equal(p.explica('gan').t,p.T('f.gan0'));assert.notEqual(p.T('f.gan'),p.T('f.gan0'))}});
caso('con el dato viejo o sin conexión manda el aviso, no la frase del número',async()=>{const q=await con(),{p}=q,K=['hash','shares','blocks','minok','gan'];p.E.min={q:MINERO};p.D.nodo.kata.gente[0].gan=[12,null];p.D.nodo.kata.est='viejo';for(const k of K)assert.equal(p.explica(k).t,p.T('x.nodo.cayo'),k);
 p.D.nodo.kata.est='ok';p.D.conex=false;for(const k of K)assert.equal(p.explica(k).t,p.T('x.sin'),k);for(const k of['edad','cada'])assert.equal(p.explica(k).t,p.T('f.antes',p.V()),k)});

caso('los seis idiomas tienen los mismos textos, con los mismos datos adentro',async()=>{const{p}=await con(),de=l=>({...p.TEXTOS[l],...p.NUEVOS[l]}),es=de('es'),huecos=t=>[...new Set(t.match(/\{[\w.]+\}/g)||[])].sort().join();
 for(const l of IDIOMAS){const o=de(l);for(const k in es){if(k==='t.hubo1'&&/ru|ja|zh/.test(l))continue;/* ahí la forma de siempre vale para uno */assert.ok(o[k]?.trim(),`${l}: falta ${k}`);assert.equal(huecos(o[k]),huecos(es[k]),`${l} ${k}`)}}});
caso('el aviso japonés de que el nodo dejó de contestar entra en tres renglones a 360',async()=>{const{p}=await con({idioma:'ja'}),t=dicen({p},'x.nodo.cayo');assert.ok([...t].length<=36,`${[...t].length} letras: ${t}`)});

let mal=0;for(const[n,f]of casos)try{await f();console.log('bien',n)}catch(e){mal++;console.log('MAL ',n,'·',String(e.message).split('\n').slice(0,4).join(' ').slice(0,300))}
console.log(`${casos.length-mal} de ${casos.length} casos bien`);process.exitCode=mal?1:0;
