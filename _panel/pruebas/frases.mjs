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
 const q=await con();assert.match(q.p.explica('hash').t,/cerca de 4,2 mil millones de intentos por segundo/);assert.match(q.p.explica('shares').t,/El nodo aceptó el 99,1\s%/)});
caso('en «Tu minero» los shares válidos se cuentan igual que los demás, con su propio porcentaje',async()=>{for(const idioma of IDIOMAS){const q=await con({idioma});q.p.E.min={q:MINERO};q.p.D.nodo.kata.gente[0].stale=250;q.p.pinta();const f=renglon(q,q.html('#mres'),'e.min.ok'),r=q.p.explica(f.x);assert.equal(f.x,'minok');assert.equal(r.t,q.p.T('f.min.shares',{'min.ok':f.v.replace(/ /g,'\u00a0')}));assert.ok(!r.q.includes(f.v.replace(/ /g,'\u00a0')),'¿Qué más? repite el porcentaje');assert.notEqual(r.t,q.p.explica('shares').t)}});
caso('lo bloqueado: es de la dirección y no se puede usar todavía; si no hay nada, lo dice',async()=>{for(const idioma of IDIOMAS){const q=await con({idioma}),{p}=q;p.E.min={q:MINERO};const g=p.D.nodo.kata.gente[0];g.gan=[12,null];assert.equal(p.explica('gan').t,p.T('f.gan'));g.gan=[0,null];assert.equal(p.explica('gan').t,p.T('f.gan0'));assert.notEqual(p.T('f.gan'),p.T('f.gan0'))}});
caso('con el dato viejo o sin conexión manda el aviso, no la frase del número',async()=>{const q=await con(),{p}=q,K=['hash','shares','blocks','minok','gan'];p.E.min={q:MINERO};p.D.nodo.kata.gente[0].gan=[12,null];p.D.nodo.kata.est='viejo';for(const k of K)assert.equal(p.explica(k).t,p.T('x.nodo.cayo'),k);
 p.D.nodo.kata.est='ok';p.D.conex=false;for(const k of K)assert.equal(p.explica(k).t,p.T('x.sin'),k);for(const k of['edad','cada'])assert.equal(p.explica(k).t,p.T('f.antes',p.V()),k)});

caso('los seis idiomas tienen los mismos textos, con los mismos datos adentro',async()=>{const{p}=await con(),de=l=>({...p.TEXTOS[l],...p.NUEVOS[l]}),es=de('es'),huecos=t=>[...new Set(t.match(/\{[\w.]+\}/g)||[])].sort().join();
 for(const l of IDIOMAS){const o=de(l);for(const k in es){if(k==='t.hubo1'&&/ru|ja|zh/.test(l)||/^n\.peta/.test(k)&&/ja|zh/.test(l))continue;/* ahí la forma de siempre vale para uno, y en ja y zh esos números ya tienen nombre */assert.ok(o[k]?.trim(),`${l}: falta ${k}`);assert.equal(huecos(o[k]),huecos(es[k]),`${l} ${k}`)}}});
caso('el aviso japonés de que el nodo dejó de contestar entra en tres renglones a 360',async()=>{const{p}=await con({idioma:'ja'}),t=dicen({p},'x.nodo.cayo');assert.ok([...t].length<=36,`${[...t].length} letras: ${t}`)});

// un límite se prueba en el número justo: lo de abajo no entra, el límite sí
caso('el monto más chico que acepta la calculadora es 0,001 justo, y lo dice en inglés',async()=>{for(const dir of['qi','quai']){const q=await con({idioma:'en',historia:{dias:9,precio:()=>1}}),{E,L}=q.p;E.dir=dir;assert.equal(L.cambiar(dir,.001).est,'ok',dir);assert.equal(L.cambiar(dir,.000999).est,'chico',dir);escribe(q,'0.001');assert.equal(llano(q.html('#cante')),'');escribe(q,'0.000999');assert.equal(q.html('#cante').replace(/<[^>]+>/g,'').trim(),'That amount is too small for the sum.')}});
caso('los bloques de un minero: 99 es 99 y con el tope dice «o más»',async()=>{for(const idioma of IDIOMAS){const q=await con({idioma}),ve=bl=>{q.p.E.min={q:MINERO};q.p.D.nodo.kata.gente[0].bl=bl;q.p.pinta();return renglon(q,q.html('#mres'),'e.min.bl').v};assert.equal(ve(99),'99');assert.equal(ve(100),q.p.T('n.tope',{n:'100'}).replace(/\u00a0/g,' '),idioma)}});

const INTENTOS={es:['0,4 intentos','1 intento','2 intentos','21 intentos','mil intentos','1,5 mil intentos','1 millón de intentos','4,2 mil millones de intentos','mil millones de intentos','2 billones de intentos','mil billones de intentos','20 mil billones de intentos'],
 en:['0.4 attempts','1 attempt','2 attempts','21 attempts','1 thousand attempts','1.5 thousand attempts','1 million attempts','4.2 billion attempts','1 billion attempts','2 trillion attempts','1 quadrillion attempts','20 quadrillion attempts'],
 pt:['0,4 tentativas','1 tentativa','2 tentativas','21 tentativas','mil tentativas','1,5 mil tentativas','1 milhão de tentativas','4,2 bilhões de tentativas','1 bilhão de tentativas','2 trilhões de tentativas','1 quatrilhão de tentativas','20 quatrilhões de tentativas'],
 ru:['0,4 попытки','1 попытка','2 попытки','21 попытка','1 тысяча попыток','1,5 тысячи попыток','1 миллион попыток','4,2 миллиарда попыток','1 миллиард попыток','2 триллиона попыток','1 квадриллион попыток','20 квадриллионов попыток'],
 ja:['0.4回','1回','2回','21回','1000回','1500回','100万回','42億回','10億回','2兆回','1000兆回','2京回'],
 zh:['0.4次','1次','2次','21次','1000次','1500次','100万次','42亿次','10亿次','2万亿次','1000万亿次','20,000万亿次']};
caso('los intentos por segundo se leen bien: uno, mil, un millón, mil billones',async()=>{for(const idioma of IDIOMAS){const q=await con({idioma});[[.4,'H/s'],[1,'H/s'],[2,'H/s'],[21,'H/s'],[1,'KH/s'],[1.5,'KH/s'],[999999,'H/s'],[4.2,'GH/s'],[1,'GH/s'],[2,'TH/s'],[1,'PH/s'],[20,'PH/s']].forEach((h,i)=>{q.p.D.nodo.kata.hash=h;const t=q.p.explica('hash').t.replace(/\u00a0/g,' ');assert.ok(new RegExp('(^|[^0-9.,])'+INTENTOS[idioma][i].replace(/[.]/g,'\\.')).test(t),`${idioma} ${h.join(' ')}: ${t}`)})}});
caso('la frase de los últimos bloques no depende del número, en ruso tampoco, y con 31 leídos dice 30',async()=>{const{p}=await con();assert.equal(p.V()['red.cuantos'],'30');for(const k of['f.cada','f.cada.mas'])assert.ok(!/блок\S*\s*\{red|\{red\.cuantos\}\s*блок/.test(p.TEXTOS.ru[k]),k)});
// «¿Qué más?» suma: no repite una oración ni un dato que la frase ya dijo
const partes=t=>t.replace(/\u00a0/g,' ').split(/(?<=[.。])\s*/).map(x=>x.trim()).filter(Boolean),primeras=(t,l)=>/ja|zh/.test(l)?t.slice(0,9):t.split(/\s+/).filter(w=>!/^quai$/i.test(w)).slice(0,4).join(' ');
caso('«¿Qué más?» de Edad y Cada no repite lo que la frase ya dijo',async()=>{for(const idioma of IDIOMAS)for(const edades of[undefined,[90,97,104]]){const{p}=await con({idioma,edades});for(const k of['edad','cada']){const r=p.explica(k),v=p.V(),q=r.q.replace(/\u00a0/g,' ');for(const d of['zona.edad','zona.media'])assert.ok(!r.q.includes(v[d]),`${idioma} ${k}: repite ${v[d]}`);
 const a=partes(r.t),b=partes(q);for(const x of a)for(const y of b)assert.notEqual(primeras(x,idioma),primeras(y,idioma),`${idioma} ${k}`)}}});
const nadie=async()=>{const fs=await import('node:fs'),d=new URL('../pagina/',import.meta.url),{p}=await con(),js=fs.readdirSync(d).filter(f=>/\.(js|html)$/.test(f)&&f!=='textos.js').map(f=>fs.readFileSync(new URL(f,d),'utf8')).join('\n');return{p,js}};
caso('no quedan textos que nadie usa',async()=>{const{p,js}=await nadie();for(const k of['f.pool.blocks0','h.subio','h.bajo','h.volvio'])assert.ok(!(k in p.TEXTOS.es)&&!(k in p.NUEVOS.es),k);});

let mal=0;for(const[n,f]of casos)try{await f();console.log('bien',n)}catch(e){mal++;console.log('MAL ',n,'·',String(e.message).split('\n').slice(0,4).join(' ').slice(0,300))}
console.log(`${casos.length-mal} de ${casos.length} casos bien`);process.exitCode=mal?1:0;
