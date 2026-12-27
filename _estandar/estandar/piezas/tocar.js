/* tocar.js — tocás un número de la página y la máscara asoma al lado, lo cuenta escrito en un globito y se va. Va con tocar.css.
   La misma pieza en el Portal y en el Panel. La página trae:
     <template id="careta" data-contame="{toca, pista}">…</template>   adentro, el dibujo de la máscara (careta.svg); en data-contame, el JSON
                                       con las frases, que arma el servidor. Va en un atributo: la página no lleva ningún <script> escrito adentro.
   toca: [{s, t, nombre, n, dibujo, cifra}]   s = qué se toca · t = la frase · nombre = cómo se llama, para el lector de pantalla
                                       n = qué número se marca (si no es el mismo que s) · dibujo = 1 si s es un gráfico
                                       cifra = 1 si sólo se puede tocar cuando en s hay un número escrito
   pista: {n, t}                       el globito de la primera vez, al lado de n. Sale una sola vez en este navegador.
   En t y en nombre, {selector} copia lo que está escrito ahí; {selector|min} lo pasa a minúscula; {selector|num} exige que haya un número.
   Reglas: · cada lugar que se toca recibe un <button class="cuenta"> transparente propio. Los enlaces, botones, campos y formularios de la
             página no se tocan ni se escuchan. Si el número vive en un enlace (la fila de un día), el botón va al lado del enlace, no adentro.
           · una frase con un número que no esté escrito en la página no sale. Con montos ocultos dice «•••», y cada monto lleva data-m.
           · nada dentro de un diálogo (la confirmación de un retiro), un campo, un botón o un desplegable se puede tocar.
           · el globo no tapa el número, un botón ni la navegación mientras haya un lugar así: prueba arriba, abajo y al costado, cada vez más ancho;
             si hace falta corre la hoja, y después alarga la cola para pasar por al lado de los botones. Si no hay ninguno, abre igual donde menos botones tape: un toque nunca queda mudo.
   Avisa: el documento recibe «mascara» con detail true cuando el globo se abre y false cuando se cierra (el dragón se queda quieto).
   Enganches: si la página define window.CONTAME_SITIO antes de este archivo, manda en lo que nombre:
             datos · barra · techo · graficos · evita = además de los botones, esto tampoco se tapa · mio(ev) = ese toque lo atiende la página · vuelve(boton) = el mismo lugar, si la página lo dibujó de nuevo
             y abre con CONTAME.abre(num, frase, {boton, toque, caja, salta, mas:{t, hace}}). */
(() => {
  'use strict';
  const SITIO = window.CONTAME_SITIO || {}, R = document.documentElement, CARA = document.getElementById('careta'), MAIN = document.querySelector('main');
  if (!CARA || !MAIN || !(SITIO.datos || CARA.dataset.contame)) return;
  const datos = SITIO.datos || JSON.parse(CARA.dataset.contame), quieto = matchMedia('(prefers-reduced-motion: reduce)');
  const PISTA = 'kataribe.mascara.pista';
  const $ = (s, e = document) => e.querySelector(s), $$ = (s, e = document) => [...e.querySelectorAll(s)], NS = 'http://www.w3.org/2000/svg';
  // Safari anterior a 17.4 no tiene checkVisibility: ahí, lo que no tiene caja o está en un desplegable cerrado no se ve
  const cerrado = (e) => { for (let d = e.closest('details'); d; d = d.parentElement.closest('details')) if (!d.open && !(d.querySelector(':scope > summary') || d).contains(e)) return true; return false; };
  const dibujado = (e) => (e.checkVisibility ? e.checkVisibility() : e.getClientRects().length > 0 && !cerrado(e));
  const visto = (e) => !!e && dibujado(e) && e.getBoundingClientRect().width > 0, uno = (s) => $$(s).find(visto) || null;
  const nota = { lee: (k) => { try { return localStorage.getItem(k); } catch { return null; } }, pon: (k, v) => { try { localStorage.setItem(k, v); } catch { /* vale para esta visita */ } } };
  window.CONTAME = { cierra: () => cierra(), get abierto() { return !!en; }, get de() { return en && en.boton; }, abre: (n, t, o) => abre(n, t, o), cuenta: (n, t, o) => cuenta(n, t, o) };
  let en = null, turno = 0, reloj = 0, desdeY = 0, propio = false, pinceles = [];

  // ---- la frase ----
  const escrito = (e) => { const c = e.cloneNode(true); c.querySelectorAll('.sr-only,.sr,svg,[aria-hidden="true"]').forEach((x) => x.remove()); return c.textContent.replace(/\s+/g, ' ').trim(); };
  // un monto: lleva coma, o es entero con su unidad («120 Qi»). Los porcentajes no son montos y no se ocultan.
  const M = String.raw`(?:US\$\s*\d[\d.]*(?:,\d+)?|\d[\d.]*(?:,\d+)?\s(?:Qi|WQI|Quai)\b|\d[\d.]*,\d+(?![\d]|\s?%))`;
  const MONTO = new RegExp(M, 'g'), PARTES = new RegExp(`(${M}|•••)`), PARTE = new RegExp(`${M}|•••`), CIFRA = new RegExp(`${M}|\\d[\\d.]*(?:,\\d+)?\\s?%`, 'g');
  const rellena = (t) => {
    let falta = false;
    const s = t.replace(/\{([^}]+)\}/g, (_, k) => { const [q, f] = k.split('|'), e = uno(q), v = e ? escrito(e) : ''; if (!v || (f === 'num' && !/\d/.test(v))) { falta = true; return ''; } return f === 'min' ? v[0].toLowerCase() + v.slice(1) : v; });
    return falta ? null : s;
  };
  function frase(q, pagina = escrito(MAIN).replace(/\s/g, '')) {
    const t = rellena(q.t); if (!t || (t.match(CIFRA) || []).some((m) => !pagina.includes(m.match(/\d[\d.]*(?:,\d+)?/)[0]))) return null;
    return R.dataset.montos === 'ocultos' ? t.replace(MONTO, '•••') : t;
  }
  const decible = (t) => t.replace(/•••/g, 'un monto oculto');

  // ---- la careta: mira, parpadea (CSS) y mueve la boca ----
  function careta() {
    const s = CARA.content.firstElementChild.cloneNode(true), g = document.createElementNS(NS, 'g'), o = document.createElementNS(NS, 'g'); g.classList.add('mira'); o.classList.add('ojos');
    const ojos = $$('.ojo', s), resto = [...$$('.cachete', s), $('.boca-c', s)]; s.append(g); g.append(...resto, o); o.append(...ojos);
    $('.boca-c', s).innerHTML = '<path class="labio"/><ellipse class="lengua" cx="256" cy="360" rx="0" ry="0"/>'; s.boca = (a) => boca(s, a); s.boca(0); return s;
  }
  // una sola boca que se abre y se cierra de a poco: cerrada es la sonrisa de siempre
  function boca(s, a) {
    const p = $('.labio', s), l = $('.lengua', s), w = 26 + 3 * a, b = 340 + 34 * a;
    p.setAttribute('d', a < .06 ? 'M230 328Q256 352 282 328' : `M${256 - w} 327Q256 ${352 - 13 * a} ${256 + w} 327C${256 + w - 1} ${327 + (b - 327) * .75} ${256 + 15} ${b} 256 ${b}C${256 - 15} ${b} ${256 - w + 1} ${327 + (b - 327) * .75} ${256 - w} 327Z`);
    p.style.fill = a < .06 ? 'none' : ''; l.setAttribute('cy', b - 6); l.setAttribute('rx', Math.max(0, 17 * a - 4)); l.setAttribute('ry', Math.max(0, 7 * a - 2));
  }
  function habla(s, t, ms, mio) {
    if (quieto.matches) return; const t0 = performance.now(); let a = 0;
    (function paso(ahora) {
      if (mio !== turno) { s.boca(0); return; }
      const k = (ahora - t0) / 1000, letra = t[Math.floor((ahora - t0) / ms * t.length)], fin = !letra;
      const meta = fin || /[.,:;]/.test(letra) ? 0 : .2 + .8 * Math.abs(Math.sin(k * 8.3) * Math.cos(k * 3.1 + .6)); a += (meta - a) * .3; s.boca(a);
      if (fin && a < .05) { s.boca(0); return; } requestAnimationFrame(paso);
    })(t0);
  }
  const mira = (s, dx, dy) => { const m = Math.hypot(dx, dy) || 1, f = Math.min(1, m / 40); s.style.setProperty('--mx', (dx / m * f).toFixed(2)); s.style.setProperty('--my', (dy / m * f).toFixed(2)); };

  // ---- medidas ----
  const hoja = () => { const b = document.body, r = b.getBoundingClientRect(); return getComputedStyle(b).position !== 'static' ? [r.left, r.top] : [-scrollX, -scrollY]; };
  const cruza = (a, b, m = 0) => a.x0 < b.x1 + m && a.x1 > b.x0 - m && a.y0 < b.y1 + m && a.y1 > b.y0 - m, C = (r) => ({ x0: r.left, y0: r.top, x1: r.right, y1: r.bottom });
  const area = (a, b) => Math.max(0, Math.min(a.x1, b.x1) - Math.max(a.x0, b.x0)) * Math.max(0, Math.min(a.y1, b.y1) - Math.max(a.y0, b.y0));
  const medidor = document.createElement('canvas').getContext('2d');
  /* renglones escritos de un elemento, ajustados a la letra (no al renglón entero), con la línea donde apoya */
  function letras(e, salta = '') {
    const w = document.createTreeWalker(e, NodeFilter.SHOW_TEXT), r = document.createRange(), o = [];
    for (let t; (t = w.nextNode());) {
      if (!t.data.trim() || t.parentElement.closest('.sr,.sr-only,svg,.globo,script,button.cuenta' + (salta && ',' + salta))) continue; const c = getComputedStyle(t.parentElement), fs = parseFloat(c.fontSize);
      medidor.font = `${c.fontWeight} ${fs}px ${c.fontFamily}`; const d = medidor.measureText('x').fontBoundingBoxDescent; r.selectNodeContents(t);
      for (const b of r.getClientRects()) if (b.width > 1) { const base = b.bottom - d; o.push({ x0: b.left, x1: b.right, y0: base - fs * .74, y1: base + fs * .2, base, fs }); }
    }
    return o;
  }
  const todo = (l) => ({ x0: Math.min(...l.map((q) => q.x0)), y0: Math.min(...l.map((q) => q.y0)), x1: Math.max(...l.map((q) => q.x1)), y1: Math.max(...l.map((q) => q.y1)) + 7 });
  const nombra = (e) => { const l = letras(e); return l.length ? todo(l) : C(e.getBoundingClientRect()); };
  const barraY = () => { const b = $(SITIO.barra || '.barra-secciones'), r = b && b.getBoundingClientRect(); return r && getComputedStyle(b).position === 'fixed' && r.width > innerWidth / 2 ? r.top : innerHeight; };
  const techo = () => { const b = $(SITIO.techo || '.barra'), r = b && b.getBoundingClientRect(); return r && r.width > innerWidth / 2 ? Math.max(8, Math.min(r.bottom, 70) + 6) : 8; };
  const CONTROL = ':is(.pill,.boton,button,input,select,textarea,summary,label,.seg):not(button.cuenta)';
  const BOTON = ':is(.pill,.boton,button,.seg):not(button.cuenta)';   // esto no se tapa jamás; un campo, una etiqueta o un desplegable, sólo si no queda otro lugar
  const rects = (s) => $$(s, MAIN).filter(visto).map((e) => C(e.getBoundingClientRect()));

  // ---- la pincelada ----
  function pincelada(e, salta) {
    borraPincel(); const [ox, oy] = hoja(), filas = [];
    for (const l of letras(e, salta)) { const f = filas.find((q) => Math.abs(q.base - l.base) < 5); if (f) { f.x0 = Math.min(f.x0, l.x0); f.x1 = Math.max(f.x1, l.x1); f.fs = Math.max(f.fs, l.fs); } else filas.push({ ...l }); }
    filas.forEach((f, i) => {
      const w = f.x1 - f.x0 + 6, h = Math.max(5, Math.min(10, f.fs * .3)), s = document.createElementNS(NS, 'svg'); s.classList.add('pincel'); s.setAttribute('aria-hidden', 'true');
      // entra cargado, se afina y termina seco, en tres hebras
      s.innerHTML = `<path d="M1 ${h * .5}C${w * .02} ${h * .1} ${w * .1} ${h * .12} ${w * .2} ${h * .16}C${w * .5} ${-h * .04} ${w * .75} ${h * .02} ${w} ${-h * .1}L${w - h * .9} ${h * .16}L${w + 2} ${h * .2}L${w - h * 1.6} ${h * .42}L${w - h * .2} ${h * .56}C${w * .8} ${h * .6} ${w * .5} ${h * .72} ${w * .22} ${h * .92}C${w * .1} ${h * 1.02} ${w * .02} ${h * .98} 1 ${h * .5}Z"/>`;
      s.setAttribute('width', w); s.setAttribute('height', h); s.style.cssText = `left:${f.x0 - 3 - ox}px;top:${f.base + Math.max(2, f.fs * .07) - oy}px;animation-delay:${.1 + i * .3}s`; document.body.append(s); pinceles.push(s);
    });
  }
  function borraPincel() { for (const s of pinceles) { s.classList.add('yendo'); setTimeout(() => s.remove(), quieto.matches ? 0 : 300); } pinceles = []; }

  // ---- el globo ----
  const G = document.createElement('div'); G.className = 'globo'; G.hidden = true;
  G.innerHTML = `<svg class="dib" aria-hidden="true"><path class="sombra"/><path class="papel"/></svg><p aria-hidden="true"></p><button type="button" class="mas" hidden></button>`;
  const DICE = document.createElement('p'); DICE.className = 'sr-only'; DICE.setAttribute('role', 'status'); document.body.append(G, DICE);
  const TX = $('p', G), MAS = $('.mas', G);
  function escribe(t, corto, tope = 300) {
    G.classList.toggle('corto', !!corto); TX.textContent = ''; let i = 0;
    for (const p of t.split(PARTES)) { const m = PARTE.test(p), en1 = m ? [p] : p.split(/(\s+)/); for (const w of en1) { if (!w.trim()) { TX.append(w); continue; } const s = document.createElement('i'); s.style.setProperty('--i', i++); s.textContent = w; if (m) { const b = document.createElement('b'); b.dataset.m = ''; b.append(s); TX.append(b); } else TX.append(s); } }
    // el ancho justo: la frase repartida en renglones parejos
    const ancho = Math.min(tope, R.clientWidth - 32);   // leído antes de tocar el estilo: con el ancho nuevo en el lugar viejo, el globo sobra por la derecha y el celular corre la hoja
    G.style.width = 'max-content'; G.style.maxWidth = ancho + 'px'; G.style.left = G.style.top = '0px';
    const r = document.createRange(); r.selectNodeContents(TX); const x = [...r.getClientRects()], c = getComputedStyle(TX), w = Math.max(...x.map((q) => q.right)) - Math.min(...x.map((q) => q.left)); G.style.width = Math.ceil(w + parseFloat(c.paddingLeft) + parseFloat(c.paddingRight)) + 1 + 'px';
    return { w: G.offsetWidth, h: G.offsetHeight };
  }
  /* contorno dibujado: lados apenas panzones y la cola sale del mismo trazo. (px,py) = punta, medida desde el globo */
  const esquina = (h) => Math.min(26, h * .42), pie = (w, h, px) => Math.max(esquina(h) + 14, Math.min(w - esquina(h) - 14, px + (px > w / 2 ? -14 : 14)));   // pie = dónde nace la cola
  function contorno(w, h, px, py) {
    const r = esquina(h), abajo = py > h, bx = pie(w, h, px), m = 11, l = abajo ? py - h : py, lados = `Q${w + 1} 0 ${w} ${r}Q${w + 4} ${h * .55} ${w - 1} ${h - r}Q${w} ${h} ${w - r} ${h}`, cierre = `L${r} ${h}Q-1 ${h + 1} 0 ${h - r}Q-4 ${h * .45} 1 ${r}Q1 1 ${r} 1Z`;
    if (abajo) return `M${r} 1Q${w * .45} -4 ${w - r - 3} 0${lados}Q${w - r - 6} ${h + 2} ${bx + m} ${h + 1.5}C${bx + m * .7} ${h + l * .45} ${px + 3} ${h + l * .7} ${px} ${py}C${px - 5} ${h + l * .72} ${bx - m * .9} ${h + l * .5} ${bx - m} ${h + 1.5}${cierre}`;
    return `M${r} 1Q${r + 4} -1 ${bx - m} -1.5C${bx - m * .7} ${l * .45} ${px - 3} ${l * .7} ${px} ${py}C${px + 5} ${l * .72} ${bx + m * .9} ${l * .5} ${bx + m} -1.5Q${w - r - 8} -2 ${w - r} 0${lados}Q${w * .55} ${h + 4} ${r + 4} ${h}${cierre}`;
  }
  function ponGlobo(l, med) {
    const [ox, oy] = hoja(), px = l.px - l.x, py = l.py - l.y, d = contorno(med.w, med.h, px, py), s = $('.sombra', G); G.style.left = l.x - ox + 'px'; G.style.top = l.y - oy + 'px';
    $('.papel', G).setAttribute('d', d); s.setAttribute('d', d); s.setAttribute('transform', 'translate(4 5)'); G.style.setProperty('--ox', px + 'px'); G.style.setProperty('--oy', py + 'px');
  }
  /* dónde entra el globo tapando lo menos posible: nunca el número, la máscara, un botón, un enlace de navegación ni la barra.
     Con `cede`, para cuando no hay ningún lugar así, afloja de a una cosa: 1 = el largo de la cola, que pasa por al lado de los botones ·
     2 = botones, los menos que se pueda · 3 = además las barras de arriba y de abajo · 4 = además el número, siempre adentro de la ventana. Tapa hasta que se cierra: un toque en el globo alcanza. */
  function lugar(med, masc, num, cede = 0) {
    const caja = MAIN.getBoundingClientRect(), der = R.clientWidth - 18, izq = Math.max(14, Math.min(caja.left + 6, masc.x0 - 20, der - med.w)), arriba = cede < 3 ? techo() : 8, piso = (cede < 3 ? barraY() : innerHeight) - 14, cx = (masc.x0 + masc.x1) / 2, medio = Math.min(R.clientWidth / 2, (caja.left + caja.right) / 2), tx = letras(MAIN), botones = [...rects(BOTON), ...$$('nav a').filter(visto).map((e) => C(e.getBoundingClientRect())), ...(SITIO.evita ? rects(SITIO.evita) : [])], evita = cede > 1 ? [] : botones, largo = cede === 1 ? innerHeight : 85, campos = rects(CONTROL), extra = graficos(); let mejor = null;
    for (const lado of [-1, 1]) for (let gap = 13; gap <= largo; gap += 4) for (let x = izq; x <= der - med.w; x += 8) {
      const y0 = lado < 0 ? masc.y0 - gap - med.h : masc.y1 + gap, y = cede < 4 ? y0 : Math.max(arriba, Math.min(piso - med.h, y0)), b = { x0: x, y0: y, x1: x + med.w, y1: y + med.h }; if (y < arriba || b.y1 > piso || cx < x + 6 || cx > b.x1 - 6) continue;
      const cola = { x0: cx - 9, x1: cx + 9, y0: lado < 0 ? b.y1 : masc.y1, y1: lado < 0 ? masc.y0 : y }, bx = x + pie(med.w, med.h, cx - x);
      // la cola se dibuja inclinada: por dónde pasa a la altura de q
      const alPaso = (q) => { const k = Math.max(0, Math.min(1, (lado < 0 ? masc.y0 - q.y0 : q.y1 - masc.y1) / gap)), c = cx + (bx - cx) * k; return { ...cola, x0: Math.min(cx - 5, c - 11), x1: Math.max(cx + 5, c + 11) }; };
      if ((cede < 4 && (cruza(b, num, 6) || cruza(cola, num, 1))) || evita.some((q) => cruza(b, q, 7) || cruza(alPaso(q), q, 0))) continue;
      const c = tx.reduce((s, q) => s + area(b, q) + 2 * area(cola, q), 0) / 40 + extra.reduce((s, q) => s + area(b, q), 0) / 60 + campos.reduce((s, q) => s + (cruza(b, q, 5) || cruza(cola, q, 0) ? 900 : 0), 0) + (cede > 1 ? botones.reduce((s, q) => s + area(b, q) + area(cola, q), 0) + 9 * area(b, num) : 0) + gap * 3 + Math.abs(x + med.w / 2 - medio) * .15; if (!mejor || c < mejor.c) mejor = { c, x, y, px: cx, py: lado < 0 ? masc.y0 - 3 : masc.y1 + 3 };
    }
    return mejor;
  }
  const graficos = () => rects(SITIO.graficos || '.lienzo, .barrita');

  // ---- la máscara asoma al lado de lo tocado, donde menos letras pise ----
  const CAJA = document.createElement('div'); CAJA.className = 'masc'; CAJA.hidden = true; CAJA.setAttribute('aria-hidden', 'true'); const CARETA = careta(); CAJA.append(CARETA); document.body.append(CAJA);
  function alLado(N, toque) {
    const W = R.clientWidth, piso = barraY() - 8, arriba = techo() - 6, cy = (N.y0 + N.y1) / 2 - 3, op = [], tx = [...letras(MAIN), ...rects('.barrita *').filter((r) => r.y1 - r.y0 < 14)], bt = rects(CONTROL); const m = [];
    if (toque) for (const dy of [-46, 14, -62]) op.push([Math.max(10, Math.min(W - 58, toque[0] - 24)), toque[1] + dy, 0]);
    else { for (const d of [3, 8, 14, 20]) op.push([N.x1 + d, cy - 22, d], [N.x0 - 48 - d, cy - 22, d + 2]);  for (let d = 40; d <= 160; d += 6) op.push([N.x1 + d, cy - 22, d * 2]); for (const x of [N.x1 - 48, N.x0, (N.x0 + N.x1) / 2 - 24]) op.push([x, N.y0 - 46, 30], [x, N.y1 + 2, 32]); }
    for (const [x, y, c0] of op) { const q = { x0: x + 2, y0: y + 3, x1: x + 46, y1: y + 40 }; if (x < 8 || x + 48 > W - 6 || y < arriba || y + 44 > piso || cruza(q, N, 0)) continue; const c = tx.reduce((s, t) => s + area(q, t), 0) + 3 * bt.reduce((s, t) => s + area(q, t), 0) + c0; m.push({ c, x, y }); }
    return m.sort((a, b) => a.c - b.c);   // primero el que menos estorba
  }
  const mirar = () => { if (!en) return; const a = en.caja || nombra(en.num), b = CARETA.getBoundingClientRect(); mira(CARETA, (a.x0 + a.x1) / 2 - b.left - b.width / 2, (a.y0 + a.y1) / 2 - b.top - b.height / 2); };

  // ---- contar y callar ----
  const vuelve = (b) => (b && !b.isConnected && SITIO.vuelve ? SITIO.vuelve(b) : b);
  const lectura = (t) => Math.max(1800, t.length * 62);
  /* boton = el lugar tocado (null en la pista). Devuelve false si a esta altura de la hoja no entra; con `sea` entra siempre: un toque no queda mudo. */
  function cuenta(num, t, { boton = null, toque = null, corto = false, caja = null, mas = null, salta = '', sea = false } = {}) {
    const N = caja || nombra(num), lados = alLado(N, toque);
    if (!lados.length) { if (!sea) return false; lados.push({ x: Math.max(8, Math.min(R.clientWidth - 54, N.x1 - 48)), y: Math.max(8, Math.min(innerHeight - 52, N.y1 + 2)) }); }
    borraPincel(); en = null; G.hidden = false; G.classList.remove('yendo', 'entra'); MAS.hidden = !mas; MAS.textContent = mas ? mas.t : ''; MAS.onclick = mas ? () => { cierra(); mas.hace(); } : null; let med, p, l; const formas = [];
    const donde = (cede) => lugar(med, { x0: p.x + 2, y0: p.y + 3, x1: p.x + 46, y1: p.y + 40 }, N, cede);
    // el mejor lado donde también entra el globo; si en ninguno, el globo más ancho, con un renglón menos cada vez
    for (let tope = 300; !l && (tope === 300 || tope < R.clientWidth); tope += 40) { med = escribe(t, corto, tope); if (formas.length && med.h >= formas.at(-1).med.h) continue; formas.push({ tope, med }); for (p of lados) if ((l = donde(0))) break; }
    // no hay lugar cerca: de todas las formas y todos los lados, con la cola más larga; y si tampoco, donde menos botones tape
    for (let cede = 1; sea && !l && cede < 5; cede++) { let q; for (const f of formas) { med = f.med; for (p of lados) { const o = donde(cede); if (o && (!l || o.c < l.c)) { l = o; q = { p, f }; } } } if (l) { p = q.p; med = escribe(t, corto, q.f.tope); } }
    if (!l) { G.hidden = CAJA.hidden = true; return false; }
    const mio = ++turno, [ox, oy] = hoja(); clearTimeout(reloj);
    CAJA.hidden = false; CAJA.classList.remove('seva', 'llega'); CAJA.style.left = p.x - ox + 'px'; CAJA.style.top = p.y - oy + 'px'; mira(CARETA, 0, 0); ponGlobo(l, med);
    void G.offsetWidth; CAJA.classList.add('llega'); G.classList.add('entra'); en = { num, boton, corto, caja }; avisa(true); desdeY = scrollY; DICE.textContent = decible(t); pincelada(num, salta); mirar();
    if (boton) boton.setAttribute('aria-expanded', 'true');
    if (!corto) habla(CARETA, t, lectura(t), mio);
    (function espera() { reloj = setTimeout(() => { if (mio !== turno) return; if (G.contains(document.activeElement)) espera(); else cierra(); }, lectura(t) + 3200); })();
    return true;
  }
  const avisa = (abierta) => document.dispatchEvent(new CustomEvent('mascara', { detail: abierta }));
  function cierra() {
    if (!en) return; avisa(false); const boton = vuelve(en.boton), foco = G.contains(document.activeElement), mio = ++turno; clearTimeout(reloj); en = null; borraPincel(); DICE.textContent = '';
    CARETA.boca(0); mira(CARETA, 0, 0); if (boton) { boton.setAttribute('aria-expanded', 'false'); if (foco) boton.focus({ preventScroll: true }); }
    G.classList.remove('entra'); G.classList.add('yendo'); CAJA.classList.remove('llega'); CAJA.classList.add('seva'); setTimeout(() => { if (mio === turno) G.hidden = CAJA.hidden = true; }, quieto.matches ? 0 : 200);
  }
  /* cuenta; si a esta altura no entra, la hoja se corre lo justo y cuenta */
  function abre(num, t, o = {}) {
    nota.pon(PISTA, 'si'); if (cuenta(num, t, o)) return;
    const r = nombra(num); baja((r.y0 + r.y1) / 2 - innerHeight * .45, () => { const n = o.cajaYa ? o.cajaYa() : null; if (!cuenta(num, t, { ...o, toque: null, caja: n, sea: !o.siNo }) && o.siNo) o.siNo(); });
  }
  function baja(dy, listo) {
    dy = Math.max(-scrollY, Math.min(R.scrollHeight - innerHeight - scrollY, dy));   // hasta donde la hoja llega: si no se puede correr, no hace esperar
    if (Math.abs(dy) < 2) { listo(); return; } propio = true; const y0 = scrollY, t0 = performance.now(), T = quieto.matches ? 1 : 420;
    (function paso(a) { const k = Math.min(1, (a - t0) / T), e = 1 - (1 - k) ** 3; scrollTo({ top: y0 + dy * e, behavior: 'instant' }); if (k < 1) requestAnimationFrame(paso); else { requestAnimationFrame(() => { propio = false; }); listo(); } })(t0);
  }

  // ---- lo que se puede tocar ----
  const lugares = [];
  function pon(l) {
    if (!l.e.isConnected) { const otro = uno(l.q.s); if (otro) l.e = otro; }   // la página rehízo la lista
    const { e, b } = l, a = e.closest('a[href],h1,h2,h3'); if (b.isConnected) return;
    if (a) { a.after(b); if (getComputedStyle(a.parentElement).position === 'static') a.parentElement.classList.add('con-cuenta'); }
    else { e.append(b); if (getComputedStyle(e).position === 'static') e.classList.add('con-cuenta'); }
  }
  for (const q of datos.toca) {
    const e = uno(q.s) || $(q.s); if (!e || !MAIN.contains(e) || e.closest('dialog,button,summary,label,input,select,textarea')) continue;
    const b = document.createElement('button'); b.type = 'button'; b.className = 'cuenta'; b.hidden = true; b.setAttribute('aria-expanded', 'false'); if (q.dibujo) b.classList.add('dibujo'); lugares.push({ q, e, b }); pon(lugares.at(-1));
  }
  /* aparece sólo donde hay algo verdadero para decir; la zona llega a 44 px si no pisa un enlace, un botón ni al número vecino */
  function repasa() {
    if (!lugares.length) return;
    const pagina = escrito(MAIN).replace(/\s/g, ''), van = [];
    for (const l of lugares) { pon(l); const { q, e, b } = l, ok = visto(e) && (!q.cifra || /\d/.test(escrito(e))) && !!frase(q, pagina); if (b.hidden === ok) b.hidden = !ok; if (!ok) continue; const n = rellena(q.nombre); if (n) b.setAttribute('aria-label', 'Contame: ' + n); b.style.cssText = 'left:0;top:0'; van.push(l); }
    const links = $$('a[href]', MAIN).filter(visto), controles = rects(CONTROL);
    for (const l of van) { const r = l.r = l.q.dibujo ? C(l.e.getBoundingClientRect()) : nombra(l.e); if (!l.q.dibujo) r.y1 -= 7; l.o = l.b.getBoundingClientRect(); const falta = l.q.dibujo ? 0 : Math.max(3, (44 - (r.y1 - r.y0)) / 2); const lado = l.q.dibujo ? 0 : Math.max(8, (44 - (r.x1 - r.x0)) / 2); l.z = { x0: r.x0 - lado, x1: r.x1 + lado, y0: r.y0 - falta, y1: r.y1 + falta }; }
    const recorta = (z, r, q) => { if (!cruza(z, q)) return; if (q.y1 <= r.y0 + 1) z.y0 = Math.max(z.y0, q.y1); else if (q.y0 >= r.y1 - 1) z.y1 = Math.min(z.y1, q.y0); else if (q.x1 <= r.x0 + 1) z.x0 = Math.max(z.x0, q.x1); else if (q.x0 >= r.x1 - 1) z.x1 = Math.min(z.x1, q.x0); else if (q.y0 > r.y0) { z.y1 = Math.min(z.y1, q.y0); z.y0 = Math.min(z.y0, z.y1 - 28); } };
    for (const l of van) {
      const mio = l.e.closest('a[href]'); if (mio) { const f = C(mio.getBoundingClientRect()); l.z.y0 = Math.max(l.z.y0, f.y0); l.z.y1 = Math.min(l.z.y1, f.y1); }
      for (const a of links) if (a !== mio && !l.e.contains(a)) recorta(l.z, l.r, C(a.getBoundingClientRect())); for (const c of controles) recorta(l.z, l.r, c);
      for (const o of van) if (o !== l && !o.q.dibujo) { const g = { ...o.r }; if (o.r.y1 <= l.r.y0 + 1) g.y1 = (o.r.y1 + l.r.y0) / 2; else if (o.r.y0 >= l.r.y1 - 1) g.y0 = (o.r.y0 + l.r.y1) / 2; else continue; g.x0 -= 8; g.x1 += 8; recorta(l.z, l.r, g); }
    }
    for (const { b, z, o } of van) b.style.cssText = `left:${(z.x0 - o.left).toFixed(1)}px;top:${(z.y0 - o.top).toFixed(1)}px;width:${(z.x1 - z.x0).toFixed(1)}px;height:${(z.y1 - z.y0).toFixed(1)}px`;
    visor.takeRecords();
  }
  let pedido = 0; const repasaYa = () => { cancelAnimationFrame(pedido); pedido = requestAnimationFrame(repasa); };
  const visor = new MutationObserver((l) => { if (l.some((m) => !(m.target.nodeType === 1 && m.target.matches('.cuenta')) && ![...m.addedNodes, ...m.removedNodes].some((n) => n.nodeType === 1 && n.matches('.cuenta') && n.isConnected))) repasaYa(); });
  visor.observe(MAIN, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ['hidden', 'open'] });
  repasa(); document.fonts.ready.then(repasa); new ResizeObserver(repasaYa).observe(MAIN);

  // ---- tocar, soltar ----
  document.addEventListener('click', (ev) => {
    if (SITIO.mio && SITIO.mio(ev)) return; const b = ev.target.closest('button.cuenta'), l = b && lugares.find((k) => k.b === b), mismo = en && l && en.boton === b;
    cierra(); if (!l || mismo) return; const t = frase(l.q), num = (l.q.n && uno(l.q.n)) || l.e; if (!t) return; nota.pon(PISTA, 'si');
    const toque = l.q.dibujo && ev.detail ? [ev.clientX, ev.clientY] : null; if (cuenta(num, t, { boton: b, toque })) return;
    const r = nombra(num); baja((r.y0 + r.y1) / 2 - innerHeight * .45, () => cuenta(num, t, { boton: b, sea: true }));   // no entraba: la hoja se corre lo justo, y ahí se cuenta sí o sí
  });
  document.addEventListener('keydown', (ev) => {
    if (!en) return; if (ev.key === 'Escape') { ev.preventDefault(); cierra(); return; }
    // con el globo abierto, Tab pasa por lo de adentro («¿Qué más?», si está) y vuelve al número
    if (ev.key !== 'Tab' || en.corto) return; const boton = vuelve(en.boton), F = document.activeElement, paso = [boton, ...(MAS.hidden ? [] : [MAS])], i = paso.indexOf(F); if (i < 0 || (i === 0 && ev.shiftKey)) return;
    const k = i + (ev.shiftKey ? -1 : 1); if (k > 0 && k < paso.length) { ev.preventDefault(); paso[k].focus(); } else { boton.focus({ preventScroll: true }); cierra(); if (ev.shiftKey) ev.preventDefault(); }
  });
  addEventListener('scroll', () => { if (en && !propio && Math.abs(scrollY - desdeY) > 28) cierra(); }, { passive: true });
  new MutationObserver(() => { cierra(); repasaYa(); }).observe(R, { attributes: true, attributeFilter: ['data-montos'] }); addEventListener('resize', () => cierra()); document.addEventListener('visibilitychange', () => { if (document.hidden) cierra(); });

  // ---- la pista: una sola vez; queda anotado apenas sale ----
  if (datos.pista && nota.lee(PISTA) !== 'si') document.fonts.ready.then(() => setTimeout(() => { const n = uno(datos.pista.n); if (n && !en && nota.lee(PISTA) !== 'si' && scrollY < 40 && cuenta(n, datos.pista.t, { corto: true })) nota.pon(PISTA, 'si'); }, 700));
})();
