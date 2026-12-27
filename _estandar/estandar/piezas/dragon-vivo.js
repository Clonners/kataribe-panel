/* dragon-vivo.js: sale de dragon/hacer.mjs, no se edita a mano. Dibujo: dragon/dragon.mjs sha256 6d80ca763c9c6843 */
const Dragon = (() => {
'use strict';
const FUENTE = (() => {
// ═════════ EL DRAGÓN DEFINITIVO: carmesí, forma 0 (púas) ═════════
// ÚNICA fuente del dibujo: colores, 8 gestos grandes y chicos de 32, 24 y 16 px. Los SVG se generan con «node hacer.mjs»; no se editan a mano.
// izq/der = como se ve en la pantalla.
// REGLAS: 1) el carmesí del personaje nunca se usa en números, líneas ni avisos de plata. 2) Nunca se le ve la cara entera. 3) La careta siempre sonríe.
const PALETA = {
  CARMESI: '#B31044', // cuerpo, manos, pies y cola
  TINTA: '#231A35', // contornos, pupilas, fondo de la boca, carita pintada
  AMBAR: '#FFB83D', // ojos, placa, punta de cola, lengua, cachetes de la careta
  CREMA: '#FFF3DB', // careta, cuernos, dientes, nube y globo
  HALO: '#EFE6FF', // borde claro, sólo sobre fondo oscuro
  GOTA: '#9FD8F0', // gota de preocupado
  BRILLO: '#FFFFFF', // brillo de la gota
  SUELTO_CLARO: '#231A35', // z y líneas de movimiento sobre fondo claro (tinta, a propósito no carmesí)
  SUELTO_OSCURO: '#FFF3DB', // las mismas sobre fondo oscuro
};
const { CARMESI, TINTA, AMBAR, CREMA, HALO, GOTA, BRILLO, SUELTO_CLARO, SUELTO_OSCURO } = PALETA;
const CAJA = '-54 -80 660 660';
const esp = (s) => `<g transform="matrix(-1 0 0 1 512 0)">${s}</g>`;
const p = (d, f, x = '') => `<path d="${d}" fill="${f}"${x ? ' ' + x : ''}/>`;
const lin = (d, w = 13, c = TINTA) => p(d, 'none', `stroke="${c}" stroke-width="${w}"`);
const el = (x, y, a, b, f, e = 'stroke="none"') => `<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="${f}" ${e}/>`;
const g = (t, s) => t ? `<g transform="${t}">${s}</g>` : s;
// pieza = dibujo + su silueta clara (sólo se usa en oscuro)
const pz = (d, s) => ({ d, s: s ?? d });
const mover = (t, q) => pz(g(t, q.d), g(t, q.s));

const cuerpoD = 'M256 78C278 76 292 58 304 40C312 62 328 76 352 79C378 83 402 82 424 76C416 102 422 126 437 143C452 158 470 164 484 180C464 192 455 210 455 231C455 252 463 268 476 283C458 290 449 304 448 326C446 426 396 480 256 480C116 480 66 426 64 326C63 304 54 290 36 283C49 268 57 252 57 231C57 210 48 192 28 180C42 164 60 158 75 143C90 126 96 102 88 76C110 82 134 83 160 79C184 76 200 62 208 40C220 58 234 76 256 78Z';
const cuerno = 'M176 130C92 136 22 84 42 -4C74 48 134 66 216 82Z';
const cola0 = p('M392 424C440 436 470 430 482 408C492 390 493 370 491 346L525 346C528 384 524 416 506 440C482 472 438 476 388 466Z', CARMESI) + p('M508 270C514 302 534 324 560 342C530 356 486 356 456 342C482 324 502 302 508 270Z', AMBAR);
const cola = {
  normal: pz(cola0),
  alta: mover('rotate(5 392 445)', pz(cola0)),
  piso: pz(p('M380 436C420 456 462 460 500 448L508 482C462 498 420 496 372 480Z', CARMESI) + g('translate(496 466) rotate(80) translate(-508 -346)', p('M508 270C514 302 534 324 560 342C530 356 486 356 456 342C482 324 502 302 508 270Z', AMBAR))),
};
const caretaS = p('M256 204C344 204 378 238 376 300C374 368 330 402 256 402C182 402 138 368 136 300C134 238 168 204 256 204Z', CREMA);
const careta0 = pz(caretaS + el(184, 334, 20, 13, AMBAR) + el(328, 334, 20, 13, AMBAR) + el(200, 292, 14, 18, TINTA) + el(312, 292, 14, 18, TINTA) + lin('M230 328Q256 352 282 328'), caretaS);
const careta = (dx, dy, giro) => mover(`translate(${dx} ${dy}) rotate(${giro} 256 300)`, careta0);
// puño que agarra: centro en (x, y), dedos hacia la derecha; lado -1 lo espeja
const punoS = p('M108 278C122 274 138 276 150 282C166 285 168 303 156 308C172 311 173 331 158 335C167 341 163 357 148 360C132 366 112 367 98 362C76 356 66 342 66 322C66 300 82 284 108 278Z', CARMESI);
const puno = (x, y, lado = 1, giro = 0) => mover(`translate(${x} ${y}) rotate(${giro})${lado < 0 ? ' scale(-1 1)' : ''} translate(-112 -320)`, pz(punoS + lin('M156 308L126 306M158 335L126 334'), punoS));
const dedos = (ls, ancho = 30) => { // ls: [d, ancho?]
  const c = (mas, col) => ls.map(([d, w = ancho]) => p(d, 'none', `stroke="${col}" stroke-width="${w + mas}"`)).join('');
  return pz(c(32, TINTA).replace(/^/, '') + c(0, CARMESI), c(43, HALO));
};
// brazo que sale del hombro: dos bordes sueltos y relleno abierto, para que se funda con el cuerpo; mano = dedos([...])
const brazo = (bordes, relleno, mano, detalle = '') => {
  const m = dedos(mano), corte = m.d.indexOf('<path', m.d.lastIndexOf(`stroke="${TINTA}"`));
  return pz(m.d.slice(0, corte) + lin(bordes, 16) + p(relleno, CARMESI, 'stroke="none"') + m.d.slice(corte) + detalle, m.s + lin(bordes, 27, HALO) + p(relleno, HALO));
};
// ojos: dibujo del lado izquierdo; el derecho espeja la forma pero no la pupila ni el brillo
const almendra = (n) => `M122 142C${146 - n * .1} ${122 + n * 1.2} ${208 - n * .3} ${134 + n * 1.2} 230 172C216 206 130 208 122 142Z`;
const FORMA = { feliz: 'M112 182C116 100 226 96 238 186C214 150 140 146 112 182Z', apenado: 'M116 164C142 156 194 146 228 138C238 172 214 202 174 202C142 202 120 188 116 164Z' };
const pupila = (x, y, k = 1) => el(x, y, 11 * k, 15 * k, TINTA) + `<circle cx="${x + 4 * k}" cy="${y - 5 * k}" r="${4.6 * k}" fill="${CREMA}" stroke="none"/>`;
const ojo = (lado, forma, x, y, k = 1) => {
  const d = typeof forma === 'number' ? almendra(forma) : FORMA[forma], m = (s) => lado < 0 ? esp(s) : s;
  return pz(m(p(d, AMBAR, 'stroke="none"')) + pupila(x, y, k) + m(lin(d)), '');
};
const cerrado = (lado, d, w = 16) => pz(lado < 0 ? esp(lin(d, w)) : lin(d, w), '');
const diente = (x, y, w = 14, h = 23) => p(`M${x - w} ${y}H${x + w}L${x} ${y + h}Z`, CREMA, `stroke="${CREMA}" stroke-width="5"`);
const boca = {
  dientes: p('M116 378C190 404 322 404 396 378C394 424 340 444 256 444C172 444 118 424 116 378Z', TINTA) + [-3, -2, -1, 0, 1, 2, 3].map((i) => diente(256 + i * 37, +(406 - i * i * 1.1).toFixed(1))).join(''),
  risa: p('M104 352C180 388 332 388 408 352C408 420 350 452 256 452C162 452 104 420 104 352Z', TINTA) + el(256, 434, 58, 15, AMBAR) + diente(146, 381, 13, 24) + diente(366, 381, 13, 24),
  habla: p('M170 366L384 334C398 408 356 456 284 456C222 456 176 424 170 366Z', TINTA) + el(290, 437, 44, 14, AMBAR) + diente(348, 356, 12, 24).replace('path', 'path transform="rotate(-10 348 356)"'),
  mueca: p('M146 432C150 388 362 388 366 432C368 450 350 450 340 446C290 432 222 432 172 446C162 450 144 450 146 432Z', CREMA, 'stroke-width="13"') + lin('M188 402V438M222 396V434M256 394V432M290 396V434M324 402V438', 9),
  hmm: diente(314, 414, 11, -22) + lin('M196 432Q222 412 248 428T300 426T346 408', 15), // el colmillo va detrás de la línea, para que no la parta en dos
  asoma: p('M270 300C340 316 396 304 420 266C436 340 396 402 300 402Z', TINTA) + diente(388, 306, 11, 27).replace('path', 'path transform="rotate(-22 388 306)"') + lin('M405 258Q421 252 433 268', 14),
  ronca: lin('M336 438Q386 432 404 396', 13),
};
const pie = (x, y, r = 0) => `<ellipse cx="${x}" cy="${y}" rx="48" ry="22" fill="${CARMESI}"${r ? ` transform="rotate(${r} ${x} ${y})"` : ''}/>`;
const pies = { normal: pie(180, 478) + pie(332, 478), salto: pie(172, 482, -14) + pie(340, 482, 14) };
const nube = 'M478 46C462 14 498 -16 522 -2C544 -26 588 0 574 28C590 58 556 82 532 70C508 88 474 72 478 46Z';

const base = () => ({ cola: cola.normal, pies: pies.normal, boca: boca.dientes, izq: ojo(1, 0, 198, 171), der: ojo(-1, 11, 346, 169), careta: careta(0, 0, -9), mi: puno(106, 325), md: puno(400, 311, -1), adorno: null, todo: '' });
const G = {
  quieto: () => ({}),
  asoma: () => ({ izq: cerrado(1, 'M126 180C150 148 204 148 228 182'), der: ojo(-1, 8, 338, 170), boca: boca.asoma, careta: careta(-16, 2, -15), mi: puno(98, 338), md: puno(226, 424, 1, -72) }),
  contento: () => ({ todo: 'translate(0 -24)', cola: cola.alta, pies: pies.salto, boca: boca.risa, izq: ojo(1, 'feliz', 180, 138, 1.15), der: ojo(-1, 'feliz', 338, 138, 1.15), careta: careta(0, -6, 9), mi: puno(104, 300), md: puno(406, 326, -1),
    adorno: pz(lin('M170 536H342M4 34L-20 16M-4 72L-34 68M508 34L532 16M516 72L546 68', 14, 'SUELTO'), '') }),
  pensando: () => ({ todo: 'rotate(-5 256 480)', boca: boca.hmm, izq: ojo(1, -16, 198, 148), der: ojo(-1, -16, 356, 140), careta: careta(-4, -4, 14), mi: puno(100, 292),
    md: puno(398, 338, -1), // agarra la careta como en los demás: un dedo suelto se leía mal (dueño, 26/12)
    adorno: pz(g('translate(10 -16)', p(nube, CREMA, 'stroke-width="13"') + [504, 527, 550].map((x) => el(x, 34, 7, 7, TINTA)).join('')) + el(512, 104, 14, 14, CREMA, 'stroke-width="11"') + el(488, 144, 9, 9, CREMA, 'stroke-width="9"'), g('translate(10 -16)', p(nube, CREMA)) + el(512, 104, 14, 14, CREMA) + el(490, 142, 8, 8, CREMA)) }),
  dormido: () => ({ cola: cola.piso, izq: cerrado(1, 'M124 160C150 192 204 196 232 176'), der: cerrado(-1, 'M124 160C150 192 204 196 232 176'), boca: boca.ronca, careta: careta(-2, 40, -22), mi: puno(112, 396), md: puno(396, 334, -1),
    adorno: pz(lin('M492 128H520L492 162H520M538 40H578L538 88H578', 14, 'SUELTO'), '') }),
  saludo: () => ({ todo: 'rotate(3 256 480)', der: ojo(-1, 4, 332, 168), izq: ojo(1, 2, 188, 169), careta: careta(18, 0, 10), md: puno(412, 330, -1),
    mi: brazo('M4 243L51 323Q63 344 67 366M61 210L106 288', 'M10 239L54 214L100 294Q124 340 100 364Q82 372 75 362Q71 340 58 319Z', [['M36 230L34 226', 46], ['M19 206L21 200', 62], ['M0 200L-28 142', 28], ['M20 190L14 116', 28], ['M40 196L58 130', 28], ['M40 218L82 192', 28]]),
    adorno: pz(lin('M-45 98Q-38 76 -16 66M2 54Q14 49 26 52', 13, 'SUELTO'), '') }),
  preocupado: () => ({ izq: ojo(1, 'apenado', 164, 178), der: ojo(-1, 'apenado', 312, 176), boca: boca.mueca, careta: careta(0, -4, -5), mi: puno(106, 318), md: puno(404, 304, -1),
    adorno: mover('translate(-18 20)', pz(p('M516 74C532 104 546 120 546 140C546 158 533 170 516 170C499 170 486 158 486 140C486 120 500 104 516 74Z', GOTA, 'stroke-width="13"') + lin('M502 142Q503 154 514 156', 7, BRILLO))) }),
  habla: () => ({ cola: cola.piso, boca: boca.habla, izq: ojo(1, 0, 202, 169), der: ojo(-1, 3, 346, 165), careta: careta(-20, -8, -12), mi: puno(90, 334),
    md: brazo('M437 392Q445 352 466 335L492 312M414 316L458 270', 'M429 390Q408 362 420 322L462 276L488 306L460 329Q438 348 429 390Z', [['M488 276L494 270', 58], ['M484 262L474 206', 28], ['M494 258L510 188', 28], ['M502 260L546 202', 28], ['M504 270L562 244', 28]]),
    adorno: pz(g('translate(7 -10)', p('M506 -34H560Q580 -34 580 -14V44Q580 64 560 64H540L504 100L510 64H506Q486 64 486 44V-14Q486 -34 506 -34Z', CREMA, 'stroke-width="13"') + lin('M508 0H558M508 29H540', 11))) }),
};
const GESTOS = Object.keys(G);
function piezas(x) {
  const z = { ...base(), ...G[x]() }, q = (v) => typeof v === 'string' ? pz(v) : v;
  return { todo: z.todo, lista: [['cola', z.cola], ['placa', pz(p('M218 104C226 66 240 42 256 22C272 42 286 66 294 104Z', AMBAR))],
    ['cuernos', pz(p(cuerno, CREMA) + lin('M48 58Q64 48 65 30M62 86Q84 70 87 46', 10) + esp(p(cuerno, CREMA) + lin('M48 58Q64 48 65 30M62 86Q84 70 87 46', 10)), p(cuerno, CREMA) + esp(p(cuerno, CREMA)))],
    ['cuerpo', pz(p(cuerpoD, CARMESI))], ['pies', q(z.pies)], ['boca', pz(z.boca, '')], ['ojo-izq', z.izq], ['ojo-der', z.der], ['careta', z.careta], ['mano-izq', z.mi], ['mano-der', z.md]], adorno: z.adorno };
}
const pinta = (s) => s.replace(new RegExp(` stroke="(?!${HALO})[^"]*"| stroke-width="1[13]"`, 'g'), '').replace(/fill="#[^"]*"/g, `fill="${HALO}"`);
function dragon(x, oscuro) {
  const { todo, lista, adorno } = piezas(x), t = todo ? ` transform="${todo}"` : '';
  const todas = [...lista, ...(adorno?.d ? [['adorno', adorno]] : [])];
  const capa = (f) => { const a = todas.filter(([n]) => n !== 'adorno').map(f).join(''), b = todas.filter(([n]) => n === 'adorno').map(f).join(''); return `<g data-capa="pose"${t}>${a}</g>${b}`; };
  const halo = oscuro ? `<g data-capa="halo" stroke="${HALO}" stroke-width="27" stroke-linejoin="round" stroke-linecap="round">${capa(([n, q]) => q.s ? `<g data-pieza="${n}">${pinta(q.s)}</g>` : '')}</g>` : '';
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${CAJA}">${halo}<g data-capa="dibujo" stroke="${TINTA}" stroke-width="16" stroke-linejoin="round" stroke-linecap="round">${capa(([n, q]) => `<g id="${n}" data-pieza="${n}">${q.d}</g>`)}</g></svg>`.replaceAll('SUELTO', oscuro ? SUELTO_OSCURO : SUELTO_CLARO);
}
// ───────── CHICOS ─────────
// Versiones chicas, dibujadas aparte (no son el grande achicado). 32 y 24 en grilla de 64; 16 en grilla de 16 px.
const id = (n, s) => s ? `<g id="${n}" data-pieza="${n}">${s}</g>` : '';
// 32 y 24: ojos izq/der, careta [dx, dy, giro], manos [x, y], en grilla de 64
const POSE = { // ojos izq/der, careta [dx, dy, giro], manos [x, y] | null
  quieto: { o: ['n', 'n'], c: [0, 0, -8], i: [11, 45], d: [53, 43] },
  asoma: { o: ['g', 'n'], c: [-4, 0, -14], i: [10, 46], d: [26, 58], boca: 'asoma' },
  contento: { o: ['f', 'f'], c: [0, -1, 9], i: [11, 42], d: [53, 45], boca: 'risa' },
  pensando: { o: ['u', 'a'], c: [-1, -1, 16], i: [10, 39], d: [53, 46], boca: 'hmm' },
  dormido: { o: ['c', 'c'], c: [-1, 4, -20], i: [12, 53], d: [52, 46] },
  saludo: { o: ['n', 'n'], c: [4, 1, 10], i: [7, 23], d: [55, 46], palma: 1 },
  preocupado: { o: ['p', 'p'], c: [0, -3, -5], i: [11, 41], d: [53, 40], boca: 'mueca' },
  habla: { o: ['n', 'n'], c: [-4, -2, -13], i: [8, 45], d: [57, 37], boca: 'habla', abierta: 1 },
};
function chico(x, px, oscuro) {
  const z = POSE[x], q = px <= 24, w = q ? 3.8 : 3.2, f = q ? 3 : 2.6;
  const e = (s) => `<g transform="matrix(-1 0 0 1 64 0)">${s}</g>`, sw = (n) => `stroke-width="${n}"`;
  const cu = q ? p('M21 16C9 16 1 10 2.500 -.5C8 6 17 7.500 27 11Z', CREMA, sw(2.6)) : p('M20 15C11 15 5 10 6 1C11 8 18 9 27 11Z', CREMA), cuernos = cu + e(cu);
  const placa = q ? '' : p('M27.500 12C28.500 7 30 4 32 1.500C34 4 35.500 7 36.500 12Z', AMBAR, sw(2.6));
  const cuerpo = p('M32 11C35 11 36 8 38 5C40 9 44 11 53 10C52 15 53 18 55 20C58 22 60 23 62 25C59 27 58 30 58 33C58 36 59 38 61 40C58 41 58 43 58 46C57 57 48 62 32 62C16 62 7 57 6 46C6 43 6 41 3 40C5 38 6 36 6 33C6 30 5 27 2 25C4 23 6 22 9 20C11 18 12 15 11 10C20 11 24 9 26 5C28 8 29 11 32 11Z', CARMESI);
  const OJ = { n: ['M9.500 15.500C16 14 25 17 29.500 24.500C24 28.500 11 27 9.500 15.500Z', 22.8, 22.6], m: ['M9.500 18C16 18.500 25 20 29.500 24.500C24 28.500 11 28 9.500 18Z', 22, 24], a: ['M9.500 13C16 11 26 15 29.500 23.500C24 28.500 10 27 9.500 13Z', 14, 18.5],
    u: ['M9.500 13C16 11 26 15 29.500 23.500C24 28.500 10 27 9.500 13Z', 22, 18.5],
    f: ['M8.500 26C8 10.500 28 10.500 30 26C25 20.500 13 20.500 8.500 26Z', 19, 18.4], p: ['M9.500 22C14 20 24 18 28.500 16.500C30.500 23 26 28.500 19 28.500C13 28.500 10 26.500 9.500 22Z', 17, 24], g: ['M10 25C14 18.500 24 18.500 28 25'], c: ['M9.500 21C13 27.500 25 28 29.500 24'] };
  const ojo = (t, der) => { const [d, a, b] = OJ[t], s = p(d, a ? AMBAR : 'none', sw(a ? f : f * 1.25)); const mira = { n: 21.6, a: 44.500, m: 22, f: 45, p: 15 }[t];
    const X = der ? (t === 'n' ? 44.4 : t === 'p' ? 42 : t === 'a' ? 47 : 45) : a; return (der ? e(s) : s) + (a && !(q && t === 'f') ? el(X, b, q ? 2.5 : 2.2, t === 'f' ? 2.7 : 2.9, TINTA) + (q ? '' : `<circle cx="${X + .8}" cy="${b - 1}" r=".9" fill="${CREMA}" stroke="none"/>`) : ''); };
  const boca = { risa: p('M13 49C20 55 44 55 51 49C50 57 44 59.500 32 59.500C20 59.500 14 57 13 49Z', TINTA, sw(1)) + el(32, 58.6, 6, 1.8, AMBAR), habla: p('M20 48L49 42C51 54 45 60.500 36 60.500C27 60.500 21 56 20 48Z', TINTA, sw(1)) + el(37, 57.8, 5.5, q ? 2.2 : 1.9, AMBAR),
    mueca: p('M19 58.500C20 53 44 53 45 58.500Z', CREMA, sw(q ? 2.6 : 2.2)), hmm: p('M24 59Q28 56.500 32 58.500T42 57', 'none', sw(q ? 2.6 : 2.2)), asoma: p('M38 42C46 42 51 39 53 33.500C56 45 50 54 38 54Z', TINTA, sw(1.6)) + (q ? '' : p('M47.500 41.500L51 40L50.500 45Z', CREMA, `stroke="${CREMA}" stroke-width=".8"`)) }[z.boca] || '';
  const ca = `<g transform="translate(${z.c[0]} ${z.c[1]}) rotate(${z.c[2]} 32 42)">${p('M32 28.500C44 28.500 48.500 34 48.500 42.500C48.500 52 42 56.500 32 56.500C22 56.500 15.500 52 15.500 42.500C15.500 34 20 28.500 32 28.500Z', CREMA)}${el(26, 40.500, q ? 2.5 : 2.1, q ? 3.1 : 2.7, TINTA)}${el(38, 40.500, q ? 2.5 : 2.1, q ? 3.1 : 2.7, TINTA)}${q ? '' : el(22, 46.500, 2.4, 1.6, AMBAR) + el(42, 46.500, 2.4, 1.6, AMBAR)}${p('M28 47Q32 51 36 47', 'none', sw(f))}</g>`;
  const mano = ([a, b], palma) => palma && q ? p(`M${a + 5} ${b + 14}C${a - 1} ${b + 12} ${a - 6} ${b + 4} ${a - 6} ${b - 6}C${a - 6} ${b - 15} ${a + 5} ${b - 15} ${a + 5} ${b - 6}V${b - 2}C${a + 8} ${b - 6} ${a + 13} ${b - 4} ${a + 11} ${b + 1}C${a + 9} ${b + 6} ${a + 9} ${b + 11} ${a + 5} ${b + 14}Z`, CARMESI) : palma ? p(`M${a + 5} ${b + 14}C${a - 1} ${b + 12} ${a - 6} ${b + 4} ${a - 6} ${b - 8}C${a - 6} ${b - 12} ${a - 2} ${b - 12} ${a - 1} ${b - 8}C${a - 1} ${b - 14} ${a + 4} ${b - 14} ${a + 4} ${b - 8}C${a + 5} ${b - 12} ${a + 9} ${b - 11} ${a + 9} ${b - 6}C${a + 9} ${b + 4} ${a + 10} ${b + 10} ${a + 5} ${b + 14}Z`, CARMESI) : `<ellipse cx="${a}" cy="${b}" rx="${q ? 6 : 6.5}" ry="${q ? 6 : 6.2}" fill="${CARMESI}"/>` + (q ? '' : p(a < 32 && z.boca !== 'asoma' || a < 20 ? `M${a + 6} ${b}H${a + 1.500}` : a > 32 ? `M${a - 6} ${b}H${a - 1.500}` : `M${a} ${b - 6}V${b - 1.500}`, 'none', sw(1.9)));
  const mi = mano(z.i, z.palma), md = z.abierta ? e(mano([64 - z.d[0], z.d[1]], 1)) : mano(z.d);
  const pie = q ? '' : `<ellipse cx="22" cy="62" rx="6.500" ry="2.600" fill="${CARMESI}"/><ellipse cx="42" cy="62" rx="6.500" ry="2.600" fill="${CARMESI}"/>`;
  const halo = oscuro ? `<g data-capa="halo" stroke="${HALO}" stroke-width="${w + 3.4}" stroke-linejoin="round">${(cuernos + placa + cuerpo + pie + mi + md).replace(/<path[^>]*fill="none"[^>]*>/g, '').replace(/ stroke-width="[^"]*"/g, '').replace(/fill="[^"]*"/g, `fill="${HALO}"`)}</g>` : '';
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${q ? '-3 -3 70 70' : '-3.5 -2.7 71 71'}">${halo}<g data-capa="dibujo" stroke="${TINTA}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round">${id('placa', placa) + id('cuernos', cuernos) + id('cuerpo', cuerpo) + id('pies', pie) + id('boca', boca) + id('ojo-izq', ojo(z.o[0])) + id('ojo-der', ojo(z.o[1], 1)) + id('careta', ca) + id('mano-izq', mi) + id('mano-der', md)}</g></svg>`;
}
// 16 px: sólo cuernos, dos ojos, careta y puños, alineado al píxel. Sin cola ni pies.
// Careta ancha con sonrisa en U más ancha que los ojos, y dos puños que la agarran. o = ojos, c = corrimiento de la careta, i/d = esquina de cada puño.
const POSE16 = {
  quieto: { o: 'nn', i: [2, 10], d: [12, 10] },
  asoma: { o: 'gn', c: -1, i: [1, 10], d: [10, 13], boca: 1 },
  contento: { o: 'ff', i: [2, 9], d: [12, 9] },
  pensando: { o: 'ua', i: [2, 9], d: [12, 11] },
  dormido: { o: 'cc', i: [2, 12], d: [12, 11] },
  saludo: { o: 'nn', c: 1, i: [1, 4], d: [13, 10], palma: 1 },
  preocupado: { o: 'pp', i: [2, 9], d: [12, 9] },
  habla: { o: 'nn', c: -1, i: [1, 10], d: [12, 7], abierta: 1, boca: 1 },
};
function mini(x, oscuro) {
  const z = POSE16[x], c = z.c || 0, r = (a, b, w, h, f, rx = 0) => `<rect x="${a}" y="${b}" width="${w}" height="${h}"${rx ? ` rx="${rx}"` : ''} fill="${f}"/>`;
  const e = (s) => `<g transform="matrix(-1 0 0 1 16 0)">${s}</g>`, borde = oscuro ? HALO : TINTA;
  const cuerno = p('M6 4C2.500 4 .4 2.800 .5 .3C2 1.800 3.500 2.200 6.500 2.300Z', CREMA, oscuro ? 'stroke="none"' : 'stroke-width=".7"');
  const cuerpo = 'M2.500 3L8 3L13.500 3L14 6L15.500 7.500L14.500 9.500V12C14.500 14.500 12.500 15.500 8 15.500C3.500 15.500 1.500 14.500 1.500 12V9.500L.5 7.500L2 6Z';
  const raya = (d) => p(d, 'none', `stroke="${TINTA}" stroke-width="1.1"`);
  const O = { n: p('M2.500 4L7 6V7.500H4L2.500 6Z', AMBAR) + r(5, 6, 1, 1.5, TINTA), f: p('M2.500 7C2.500 3.500 7 3.500 7 7L6 7C5.500 5.800 4 5.800 3.500 7Z', AMBAR), c: raya('M2.800 5.500Q4.500 7.500 6.800 6.300'), g: raya('M2.800 6.800Q4.700 4.300 6.700 6.800'),
    p: p('M2.500 6L7 4V7H3.500Z', AMBAR) + r(4, 6, 1, 1, TINTA), u: p('M2.500 4L7 5V7.500H4L2.500 6Z', AMBAR) + r(5, 5, 1, 1.5, TINTA), m: p('M2.500 6H7V7.500H3.500Z', AMBAR) + r(5, 6, 1, 1.5, TINTA), a: p('M2.500 4L7 5V7.500H4L2.500 6Z', AMBAR) + r(5, 5, 1, 1.5, TINTA) };
  const t = (n) => n + c, careta = r(t(3), 8, 10, 7, CREMA, 2.4) + r(t(6), 9, 1, 2, TINTA) + r(t(9), 9, 1, 2, TINTA) + r(t(5), 12, 1, 1, TINTA) + r(t(10), 12, 1, 1, TINTA) + r(t(6), 13, 4, 1, TINTA);
  const puno = ([a, b], w = 2, h = 3) => r(a - .5, b - .5, w + 1, h + 1, TINTA, 1.2) + r(a, b, w, h, CARMESI, .6);
  const mi = z.palma ? puno(z.i, 3, 4) : puno(z.i), md = z.abierta ? puno(z.d, 3, 4) : puno(z.d, ...(z.d[1] > 12 ? [3, 2] : []));
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16"><g data-capa="dibujo"><g stroke="${borde}" stroke-width="1" stroke-linejoin="round">${id('cuernos', cuerno + e(cuerno))}${id('cuerpo', p(cuerpo, CARMESI))}</g>${id('boca', z.boca ? r(11, 11, 2, 3, TINTA, .8) : '')}${id('ojo-izq', O[z.o[0]])}${id('ojo-der', e(O[z.o[1]]))}${id('careta', careta)}${id('mano-izq', mi)}${id('mano-der', md)}</g></svg>`;
}

return { PALETA, CAJA, piezas, GESTOS };
})();
// ═════════ EL MOVIMIENTO ═════════  No hay dibujo ni colores acá: las piezas y las 8 poses se leen de dragon.mjs (FUENTE).
// Motor: cuentas puras (sin página). Vivo: lo pone en un SVG. De lo viejo (vivo.js / gestos.js) quedan sua, loma, el reloj compartido y las reglas de pausa.
const { PALETA: C, CAJA, piezas, GESTOS: POSES } = FUENTE;
const PI = Math.PI, S = Math.sin, tope = (v, a, b) => v < a ? a : v > b ? b : v, mez = (a, b, k) => a + (b - a) * k;
const sua = (a, b, x) => { x = tope((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); }, loma = (k, a, b, c, d) => sua(a, b, k) * (1 - sua(c, d, k));
const giro = (x, y, g) => { const c = Math.cos(g), s = Math.sin(g); return [x * c - y * s, x * s + y * c]; }, RAD = PI / 180;

// ───── leer el dibujo: texto SVG → curvas con sus puntos ya ubicados
const mat = (t) => { let m = [1, 0, 0, 1, 0, 0]; const por = (a, b) => [a[0] * b[0] + a[2] * b[1], a[1] * b[0] + a[3] * b[1], a[0] * b[2] + a[2] * b[3], a[1] * b[2] + a[3] * b[3], a[0] * b[4] + a[2] * b[5] + a[4], a[1] * b[4] + a[3] * b[5] + a[5]];
  for (const [, n, v] of t.matchAll(/(\w+)\(([^)]*)\)/g)) { const [a, b = n === 'scale' ? a : 0, c = 0, d, e, f] = v.trim().split(/[ ,]+/).map(Number);
    if (n === 'matrix') m = por(m, [a, b, c, d, e, f]); else if (n === 'translate') m = por(m, [1, 0, 0, 1, a, b]); else if (n === 'scale') m = por(m, [a, 0, 0, b, 0, 0]);
    else { const k = Math.cos(a * RAD), s = Math.sin(a * RAD); m = por(m, [k, s, -s, k, b - k * b + s * c, c - s * b - k * c]); } } m.por = por; return m; };
// un trazo = { p0, c: [[x1,y1,x2,y2,x,y]…], z }
function trazos(d) { const r = []; let t, x = 0, y = 0, qx = 0, qy = 0; const cu = (a, b, e, f) => { t.c.push([mez(x, a, 2 / 3), mez(y, b, 2 / 3), mez(e, a, 2 / 3), mez(f, b, 2 / 3), e, f]); qx = a; qy = b; x = e; y = f; };
  for (const [, l, v] of d.matchAll(/([MLHVCQTZ])([^MLHVCQTZ]*)/g)) { const n = (v.match(/-?(?:\d+\.?\d*|\.\d+)/g) || []).map(Number), li = (a, b) => { t.c.push([mez(x, a, 1 / 3), mez(y, b, 1 / 3), mez(x, a, 2 / 3), mez(y, b, 2 / 3), a, b]); x = a; y = b; };
    if (l === 'M') { x = n[0]; y = n[1]; t = { p0: [x, y], c: [], z: 0 }; r.push(t); for (let i = 2; i < n.length; i += 2) li(n[i], n[i + 1]); }
    else if (l === 'L') for (let i = 0; i < n.length; i += 2) li(n[i], n[i + 1]); else if (l === 'H') n.forEach((a) => li(a, y)); else if (l === 'V') n.forEach((b) => li(x, b));
    else if (l === 'C') for (let i = 0; i < n.length; i += 6) { t.c.push(n.slice(i, i + 6)); x = n[i + 4]; y = n[i + 5]; }
    else if (l === 'Q') for (let i = 0; i < n.length; i += 4) cu(...n.slice(i, i + 4)); else if (l === 'T') for (let i = 0; i < n.length; i += 2) cu(2 * x - qx, 2 * y - qy, n[i], n[i + 1]); else t.z = 1; }
  return r; }
const redondo = (x, y, a, b) => { const k = .5523; return [{ p0: [x - a, y], c: [[x - a, y - b * k, x - a * k, y - b, x, y - b], [x + a * k, y - b, x + a, y - b * k, x + a, y], [x + a, y + b * k, x + a * k, y + b, x, y + b], [x - a * k, y + b, x - a, y + b * k, x - a, y]], z: 1 }]; };
const conF = (ts, f) => ts.map((t) => ({ p0: f(...t.p0), c: t.c.map((q) => [...f(q[0], q[1]), ...f(q[2], q[3]), ...f(q[4], q[5])]), z: t.z }));
function leer(s) { const r = [], pila = [mat('')];
  for (const [, cierra, tag, at] of s.matchAll(/<(\/?)(\w+)([^>]*)>/g)) { if (cierra) { if (tag === 'g') pila.pop(); continue; }
    const A = Object.fromEntries([...at.matchAll(/([\w-]+)="([^"]*)"/g)].map((q) => [q[1], q[2]])), u = pila.at(-1), m = A.transform ? u.por?.(u, mat(A.transform)) ?? mat(A.transform) : u; m.por = mat('').por; if (tag === 'g') { pila.push(m); continue; }
    const f = (x, y) => [m[0] * x + m[2] * y + m[4], m[1] * x + m[3] * y + m[5]], cx = +A.cx, cy = +A.cy;
    r.push({ t: conF(tag === 'path' ? trazos(A.d) : redondo(cx, cy, +(A.rx ?? A.r), +(A.ry ?? A.r)), f), f: A.fill, s: A.stroke, w: A['stroke-width'] ? +A['stroke-width'] : 16, e: tag === 'path' ? null : [...f(cx, cy), +(A.rx ?? A.r), +(A.ry ?? A.r)] }); }
  return r; }
const n1 = (v) => Math.round(v * 10) / 10, aTexto = (ts, f = (x, y) => [x, y]) => ts.map((t) => { const p = f(...t.p0); return 'M' + n1(p[0]) + ' ' + n1(p[1]) + t.c.map((q) => 'C' + [...f(q[0], q[1]), ...f(q[2], q[3]), ...f(q[4], q[5])].map(n1).join(' ')).join('') + (t.z ? 'Z' : ''); }).join('');
const cub = (a, q, k) => { const u = 1 - k, A = u * u * u, B = 3 * u * u * k, D = 3 * u * k * k, E = k * k * k; return [A * a[0] + B * q[0] + D * q[2] + E * q[4], A * a[1] + B * q[1] + D * q[3] + E * q[5]]; };
const parte = (a, q) => { const m = (x, y) => [(x[0] + y[0]) / 2, (x[1] + y[1]) / 2], b = [q[0], q[1]], c = [q[2], q[3]], d = [q[4], q[5]], ab = m(a, b), bc = m(b, c), cd = m(c, d), e = m(ab, bc), f = m(bc, cd), g = m(e, f); return [[...ab, ...e, ...g], [...f, ...cd, ...d]]; };
// n puntos parejos a lo largo de una tira de curvas
function parejos(p0, cs, n) { const P = [p0]; let a = p0; for (const q of cs) { for (let i = 1; i <= 24; i++) P.push(cub(a, q, i / 24)); a = [q[4], q[5]]; } const L = [0]; for (let i = 1; i < P.length; i++) L.push(L[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]));
  const r = []; let j = 1; for (let i = 0; i < n; i++) { const l = L.at(-1) * i / (n - 1); while (j < P.length - 1 && L[j] < l) j++; const k = tope((l - L[j - 1]) / (L[j] - L[j - 1] || 1), 0, 1); r.push(mez(P[j - 1][0], P[j][0], k), mez(P[j - 1][1], P[j][1], k)); } return r; }
// curva suave por una lista de puntos [[x,y]…]
const suave = (P) => P.slice(1).map((b, i) => { const a = P[i], z = P[i - 1] || a, d = P[i + 2] || b; return 'C' + [a[0] + (b[0] - z[0]) / 6, a[1] + (b[1] - z[1]) / 6, b[0] - (d[0] - a[0]) / 6, b[1] - (d[1] - a[1]) / 6, b[0], b[1]].map(n1).join(' '); }).join('');
const pt = (p) => n1(p[0]) + ' ' + n1(p[1]), pares = (a) => { const r = []; for (let i = 0; i < a.length; i += 2) r.push([a[i], a[i + 1]]); return r; };

// ───── cada pose de la fuente → los números que se mueven
const N = 17, OX = 256, OY = 300, PISO = 478, L0 = Object.fromEntries(POSES.map((x) => [x, piezas(x)])), pz = (x, n) => L0[x].lista.find((q) => q[0] === n)[1].d;
const LIBRE = { I: 'saludo', D: 'habla' }, HOMBRO = { I: [86, 327], D: [425, 354] };
const enCareta = (ma, x, y) => { const [a, b] = giro(x - OX - ma[0], y - OY - ma[1], -ma[2] * RAD); return [a, b]; };
const capsulas = (s) => leer(s).filter((q) => q.s === C.CARMESI && q.f === 'none').map((q) => ({ a: q.t[0].p0, b: q.t[0].c.at(-1).slice(4), w: q.w }));
const abierta = (s) => { const c = capsulas(s), p = c.reduce((a, b) => b.w >= a.w ? b : a), x = (p.a[0] + p.b[0]) / 2, y = (p.a[1] + p.b[1]) / 2, d = c.filter((q) => q !== p).sort((a, b) => a.w - b.w), r = [], L = leer(s);
  for (let i = 0; i < 5; i++) { const q = d[i]; r.push(...(q ? [q.a[0] - x, q.a[1] - y, q.b[0] - x, q.b[1] - y, q.w] : [0, 0, 0, 0, 0])); } return { p: [x, y], d: r, r: p.w / 2 + 8, bor: L.find((q) => q.s === C.TINTA && q.w === 16).t, rel: L.find((q) => q.f === C.CARMESI).t }; };
const abre = { I: abierta(pz(LIBRE.I, 'mano-izq')), D: abierta(pz(LIBRE.D, 'mano-der')) };
const dormida = (k) => { const q = leer(pz('dormido', k))[0].t[0]; return [...q.p0, ...q.c[0]]; };
// boca que es una línea con un colmillo suelto (pensando): en la fuente el colmillo viene primero, detrás de la línea; acá la línea se lee siempre primero
const laBoca = (x) => { const q = leer(pz(x, 'boca')); if (q[0].s === C.CREMA) q.push(q.shift()); return q; };
const COL = POSES.map((x) => { const q = laBoca(x), e = q[0].f === 'none' && q.find((e) => e.f === C.CREMA); return e && { x, t: e.t, b: [(e.t[0].p0[0] + e.t[0].c[0][4]) / 2, e.t[0].p0[1]] }; }).find(Boolean);
function pose(x) {
  const P = {}, z = L0[x];
  { const m = pz(x, 'careta').match(/translate\((\S+) (\S+)\) rotate\((\S+)/); P.ma = [+m[1], +m[2], +m[3]]; }
  P.ro = [+(z.todo.match(/rotate\((\S+)/)?.[1] || 0)]; P.wag = [+(pz(x, 'cola').match(/^<g transform="rotate\((\S+)/)?.[1] || 0)];
  P.co = L0[x].lista[0][1].d === pz('dormido', 'cola') ? [376, 458, 397, 467, 418, 473, 440, 474, 462, 475, 483, 472, 502, 465] : [390, 445, 439, 456, 476, 451, 494, 424, 508, 403, 510, 377, 508, 346];
  for (const [l, k] of [['I', 'ojo-izq'], ['D', 'ojo-der']]) { const q = leer(pz(x, k)), ab = q.find((e) => e.f === C.AMBAR);
    if (ab) { const { p0, c } = ab.t[0], lo = c.length === 2 ? parte([c[0][4], c[0][5]], c[1]) : [c[1], c[2]]; P['e' + l] = [...p0, ...c[0], ...lo[0], ...lo[1]]; P['c' + l] = [0]; P['k' + l] = dormida(k); const p = q.find((e) => e.e && e.f === C.TINTA).e; P['p' + l] = [p[0], p[1], p[2] / 11]; }
    else { P['c' + l] = [1]; P['k' + l] = [...q[0].t[0].p0, ...q[0].t[0].c[0]]; } }
  { const q = laBoca(x), b = q[0], t = b.t[0], raya = b.f === 'none', sup = parejos(t.p0, raya ? t.c : t.c.slice(0, 1), N); P.bu = sup;
    P.bl = raya ? sup : pares(parejos(t.c[0].slice(4), t.z ? [...t.c.slice(1), ...(Math.hypot(t.c.at(-1)[4] - t.p0[0], t.c.at(-1)[5] - t.p0[1]) > 1 ? [[...t.c.at(-1).slice(4), ...t.p0, ...t.p0]] : [])] : t.c.slice(1), N)).reverse().flat();
    P.bw = [b.w]; P.mu = [b.f === C.CREMA ? 1 : 0]; const l = q.find((e) => e.e); P.le = l ? l.e : [256, 440, 0, 0];
    const D = Array(7); P.hm = [raya && COL && x === COL.x ? 1 : 0]; for (const e of q.slice(1)) if (!raya && e.f === C.CREMA && !e.e) { const c = e.t[0], v = [...c.p0, ...c.c[0].slice(4), ...c.c[1].slice(4)], i = tope(Math.round(((v[0] + v[2]) / 2 - 256) / 37), -3, 3) + 3; D[i] = v; }
    P.di = [...D].flatMap((v, i) => { const j = Math.round((i + 1) / 8 * (N - 1)) * 2; return v || [sup[j], sup[j + 1], sup[j], sup[j + 1], sup[j], sup[j + 1]]; });
    P.ds = [...D].map((v) => v ? 1 : 0); P.so = [x === 'asoma' ? 1 : 0]; P.ha = [x === 'habla' ? 1 : 0]; }
  for (const [l, k] of [['I', 'mano-izq'], ['D', 'mano-der']]) { const s = pz(x, k), f = s.match(/^<g transform="translate\((\S+) (\S+)\) rotate\((\S+)\)/), li = !f && LIBRE[l] === x; const q = f ? [+f[1], +f[2]] : null; let d = null; const g = f ? +f[3] + (l === 'D' && !s.includes('scale(-1') ? 180 : 0) : 0; /* puño sin espejar: mismos dedos, media vuelta */
    if (!f) d = abierta(s).d;
    if (q) { const [a, b] = enCareta(P.ma, ...q); let an = Math.atan2(b, a); if (l === 'I' && an < 0) an += 2 * PI; P['h' + l] = [an, Math.hypot(a, b)]; } P['g' + l] = [g]; P['L' + l] = [li ? 1 : 0]; P['a' + l] = [f ? 0 : 1]; if (d) P['d' + l] = d; }
  return P; }
const T = Object.fromEntries(POSES.map((x) => [x, pose(x)]));
for (const x of POSES) for (const k in T.quieto) if (!T[x][k]) T[x][k] = T.quieto[k]; // lo que una pose no dice, como en quieto
for (const x of POSES) for (const l of 'ID') if (!T[x]['d' + l]) T[x]['d' + l] = null; // puño: los dedos quedan como estaban
// resortes [dureza, freno]: primero los ojos, después careta y manos, al final el cuerpo y la cola
const RES = { ma: [240, 18], ro: [110, 13], wag: [80, 9], co: [75, 11.5], e: [400, 36], c: [900, 60], k: [600, 48], p: [300, 28], b: [330, 29], h: [210, 24], g: [210, 23], L: [150, 18.5], a: [1500, 76], d: [260, 30] };
const resorte = (k) => RES[k] || RES[k[0]] || RES.b;
const CU = leer(pz('quieto', 'cuerpo')), CN = leer(pz('quieto', 'cuernos')), PL = leer(pz('quieto', 'placa')), PIE = leer(pz('quieto', 'pies')), CA = leer(pz('quieto', 'careta').replace(/^<g transform="[^"]*">/, '<g>')), PUNTA = leer(pz('quieto', 'cola')).find((q) => q.f === C.AMBAR);
const PU = (() => { const q = leer(pz('quieto', 'mano-izq').replace(/^<g transform="[^"]*">/, '<g>')), b = pares(parejos(q[0].t[0].p0, q[0].t[0].c, 41)).slice(0, 40).map(([x, y]) => [x - 112, y - 320]); return { b, c: b.map(([x, y]) => { const l = Math.hypot(x, y); return [x / l, y / l]; }), r: conF(q[1].t, (x, y) => [x - 112, y - 320]) }; })();
const MUE = leer(pz('preocupado', 'boca')).at(-1), HOY = leer(pz('asoma', 'boca')).at(-1);
const AD = Object.fromEntries(POSES.map((x) => { const q = L0[x].adorno ? leer(L0[x].adorno.d) : []; return [x, q.flatMap((e) => (e.f === 'none' && e.s === 'SUELTO' ? e.t.map((t) => ({ ...e, t: [t] })) : [e]))]; }));
const centro = (ts) => { let a = 1e9, b = 1e9, c = -1e9, d = -1e9; for (const t of ts) for (const [x, y] of [t.p0, ...t.c.map((q) => q.slice(4))]) { a = Math.min(a, x); b = Math.min(b, y); c = Math.max(c, x); d = Math.max(d, y); } return [(a + c) / 2, (b + d) / 2]; };

// ───── LOS GESTOS: t en segundos. p = pose adonde va; lo demás se suma: sq aplasta(+)/estira(−) · ro inclina · dx,dy,gi careta · su manos que no acompañan a la careta
// par párpados · mx,my mirada (manda sobre el puntero) · ola saludo · y altura del salto · tempo apuro de los resortes · ad adorno 0–1
const salto = (t, a, d, h) => { const k = (t - a) / d; return k <= 0 || k >= 1 ? 0 : 4 * h * k * (1 - k); };
const pestaneo = (t, a) => loma(t, a, a + .07, a + .09, a + .19);
const disimula = (t, a, o) => { const m = loma(t, a, a + .12, a + 1, a + 1.2); o.mx = -19 * m; o.my = -8 * m; o.mira = m; o.par += pestaneo(t, a + .4) + pestaneo(t, a + .64); o.ro += 1.6 * loma(t, a, a + .25, a + .9, a + 1.2) * S((t - a) * 9); };
const GUION = {
  quieto: { f() {} },
  saluda: { dura: 2.5, f(t, o) { o.p = t < 2.05 ? 'saludo' : 'quieto'; const e = loma(t, .42, .6, 1.75, 2.0); o.ola = 12 * S((t - .42) * 2 * PI * 2.1) * e; o.ro = -1.3 * S((t - .5) * 2 * PI * 2.1) * e; o.sq = -.025 * e; o.ad = e; } },
  contento: { dura: 2.9, f(t, o) { o.p = t < 2.45 ? 'contento' : 'quieto'; o.sq = .19 * loma(t, .02, .2, .22, .3) - .10 * loma(t, .27, .33, .42, .55) + .03 * loma(t, .48, .55, .6, .68) + .17 * loma(t, .73, .78, .82, .93) - .07 * loma(t, .92, .98, 1.05, 1.14) + .09 * loma(t, 1.24, 1.28, 1.31, 1.42);
    o.y = salto(t, .29, .46, 66) + salto(t, .93, .32, 28); o.dy = 5 * loma(t, .02, .2, .24, .32); o.ro = 2.2 * S((t - 1.4) * 9) * loma(t, 1.4, 1.6, 2.1, 2.4); o.ad = loma(t, .3, .42, 1.7, 2.0); } },
  asoma: { dura: 2.9, f(t, o) { o.p = t > .06 && t < 1.32 ? 'asoma' : 'quieto'; o.sq = .11 * loma(t, 0, .06, .08, .2) + .08 * loma(t, 1.24, 1.32, 1.34, 1.42) - .05 * loma(t, 1.42, 1.5, 1.52, 1.66); const a = loma(t, .12, .3, 1.2, 1.32);
    o.dy = 6 * a - 13 * loma(t, 1.4, 1.47, 1.5, 1.64); o.dx = -5 * a; o.gi = -3 * a; o.ro = -2.6 * a; if (t > 1.3 && t < 1.9) o.tempo = 1.75; if (t > 1.5) disimula(t, 1.55, o); } },
  acomoda: { dura: 2.7, f(t, o) { const c = sua(0, 1.05, t) * .8 + .2 * sua(.95, 1.12, t), s = 1 - sua(1.46, 1.56, t); o.dy = 27 * c * s - 11 * loma(t, 1.48, 1.56, 1.6, 1.75) - 5 * loma(t, 1.84, 1.9, 1.92, 2.04); o.gi = -8 * c * s + 5 * loma(t, 1.5, 1.6, 1.66, 1.82) - 4 * loma(t, 1.8, 1.9, 1.94, 2.1); o.dx = -4 * c * s;
    o.su = -27 * c * s * (1 - sua(1.08, 1.32, t)); const m = loma(t, .55, .7, 1.5, 1.65); o.mira = m; o.my = 14 * m; o.mx = 4 * m; o.sq = .09 * loma(t, 1.24, 1.4, 1.44, 1.52) - .06 * loma(t, 1.5, 1.58, 1.62, 1.8); o.par = .3 * loma(t, .5, .75, 1.3, 1.4) + pestaneo(t, 1.95); } },
  pensando: { f(t, o) { o.p = 'pensando'; const c = S(t * .9); o.ro = -1.2 * c; o.mira = .55; o.mx = 5 * c; o.my = -4; const d = loma(t % 3.4, 1.4, 1.6, 2.5, 2.8); o.dy = -3 * d; o.gi = 3 * d * S(t * 5); o.ad = sua(.35, .9, t); } },
  preocupado: { f(t, o) { o.p = 'preocupado'; const b = loma(t % 2.6, .5, .6, 1.0, 1.3); o.tiem = b; o.sq = .035 + .012 * b; o.dy = -3 * b; const q = t % 3.2; o.mira = .8; o.mx = q < .9 ? 0 : q < 1.9 ? -13 : q < 2.6 ? 13 : 0; o.my = 2; o.ad = sua(.25, .5, t); } },
  dormido: { f(t, o) { const c = loma(t, .5, 1.45, 1.52, 1.64); o.p = t < 2.3 ? 'quieto' : 'dormido'; o.par = t < 2.3 ? .55 * sua(0, .5, t) + .4 * c - .45 * loma(t, 1.56, 1.66, 1.8, 2.2) : 0; o.dy = 15 * c - 5 * loma(t, 1.6, 1.7, 1.74, 1.95); o.gi = -5 * c; o.su = -7 * c; o.ro = -3 * c; o.sq = .06 * c - .03 * loma(t, 1.58, 1.66, 1.7, 1.9) + (t > 2.3 ? .045 * sua(2.3, 3.6, t) : 0); o.mira = loma(t, 0, .3, 2.2, 2.5); o.my = 6 * o.mira;
    if (t > 2.3) { o.tempo = .45; o.sueno = sua(2.4, 3.6, t); const r = (t - 3.6) / 3.3, i = Math.floor(r); if (r > 0) o.dy += 3.2 * Math.min(3, i + sua(.45, .75, r - i)); o.ad = sua(3.1, 3.7, t); } } },
  despierta: { dura: 2.1, f(t, o) { o.sq = -.09 * loma(t, 0, .07, .12, .3) + .07 * loma(t, .22, .32, .36, .5); o.y = salto(t, .05, .22, 14); o.dy = -12 * loma(t, .12, .22, .26, .45); if (t < .7) o.tempo = 1.9; disimula(t, .6, o); } },
  habla: { f(t, o) { o.p = 'habla'; o.ad = sua(.2, .5, t); } },
};
const cero = () => ({ p: 'quieto', sq: 0, ro: 0, dx: 0, dy: 0, gi: 0, su: 0, par: 0, mx: 0, my: 0, mira: 0, ola: 0, y: 0, tempo: 1, ad: 0, tiem: 0, sueno: 0 });
const ALIAS = { saludo: 'saluda' };

class Motor {
  constructor({ azar = Math.random, solo = true } = {}) { this.az = azar; this.solo = solo; this.s = {}; this.v = {}; this.g = { n: 'quieto', t: 0 }; this.T = 0; this.niv = 0; this.nv = 0; this.puntero = null; this.pb = 2; this.pg = 2; this.pa = 11 + 9 * azar(); this.bl = 9; this.ox = this.oy = 0; this.fijo = false;
    for (const k in T.quieto) { const a = T.quieto[k] || abre[k[1]].d; this.s[k] = Float64Array.from(a); this.v[k] = new Float64Array(a.length); }
    this.e = {}; for (const k of ['sq', 'be', 'cs', 'ca', 'w1', 'w2', 'im', 'dx', 'dy', 'gi', 'mx', 'my', 'ol', 'o2', 'nu', 'ro']) this.e[k] = [0, 0]; this.pant = this.pobj = 'quieto'; this.tp = 9; this.y = 0; this.vt = null; this.o = cero(); this.adn = null; this.ad = 0; }
  get gesto() { return this.g.n; }
  hace(n) { n = ALIAS[n] || n; if (!GUION[n]) return false; if (n === this.g.n && !GUION[n].dura) return true; if (n === 'quieto' && this.g.n === 'dormido') n = 'despierta'; this.g = { n, t: 0 }; if (!this.solo || n !== 'quieto') this.pa = 14 + 12 * this.az(); return true; }
  toca() { return this.hace(this.g.n === 'dormido' ? 'despierta' : 'asoma'); }
  nivel(v) { this.niv = tope(+v || 0, 0, 1); }
  _r(k, a, d, f, h) { const q = this.e[k]; q[1] += ((a - q[0]) * d - q[1] * f) * h; q[0] += q[1] * h; }
  // dos cuadros en el mismo instante no mueven nada (dividir por cero dejaba el dibujo roto)
  paso(dt) { if (!(dt > 0)) return; const n = Math.max(1, Math.ceil(dt * 240 - 1e-6)); for (let i = 0; i < n; i++) this._paso(dt / n); }
  // sin animación: directo a la pose final (movimiento reducido)
  planta(n) { n = ALIAS[n] || n; const x = { saluda: 'saludo', acomoda: 'quieto', despierta: 'quieto' }[n] || n; this.g = { n, t: 0 }; for (const k in this.s) { const a = T[x][k]; if (a) this.s[k].set(a); this.v[k].fill(0); } for (const k in this.e) this.e[k][0] = this.e[k][1] = 0; this.y = 0; this.pobj = this.pant = x; this.adn = x; this.ad = AD[x].length ? 1 : 0; this.fijo = true; this.o = cero(); this.nv = .6; }
  _paso(h) {
    this.fijo = false; this.T += h; this.g.t += h; const G = GUION[this.g.n]; if (G.dura && this.g.t >= G.dura) this.g = { n: 'quieto', t: 0 };
    const o = this.o = cero(), g = this.g, z = this.az; GUION[g.n].f(g.t, o); const tr = this.T;
    // solo: parpadea sin ritmo fijo, mira para los costados y de vez en cuando se le resbala la careta
    if ((this.pb -= h) < 0) { this.pb = z() < .18 ? .3 : 1.7 + 3.8 * z(); if (o.par < .05 && g.n !== 'contento') this.bl = 0; } this.bl += h; const bl = pestaneo(this.bl, 0);
    if ((this.pg -= h) < 0) { this.pg = 1.3 + 2.6 * z(); const q = z() < .45; this.ox = q ? 0 : (z() * 2 - 1) * 13; this.oy = q ? 0 : (z() * 2 - 1) * 6; }
    if (this.solo && g.n === 'quieto' && (this.pa -= h) < 0) this.hace('acomoda');
    // cambio de pose: primero junta impulso para el otro lado (anticipación) y recién después va
    if (o.p !== this.pobj) { this.pant = this.pobj; this.pobj = o.p; this.tp = 0; if (!T[o.p].cI[0] && !T[o.p].cD[0] && o.tempo === 1) this.bl = 0; } this.tp += h;
    const B = T[o.p], A = T[this.pant], ant = .13 / Math.max(1, o.tempo), junta = this.tp < ant && o.tempo >= 1, hp = h * o.tempo;
    for (const k in this.s) { const s = this.s[k], v = this.v[k], [d, f] = resorte(k), l = k[1], esMano = k.length === 2 && 'hgLa'.includes(k[0]) && 'ID'.includes(l) && k !== 'ha'; let a = B[k];
      if (k[0] === 'd' && 'ID'.includes(l)) { if (!a) continue; if (this.s['a' + l][0] < .12) { s.set(a); v.fill(0); continue; } }
      const cuerpo = k === 'ma' || k === 'ro' || k === 'co' || esMano;
      for (let i = 0; i < s.length; i++) { let b = a[i]; if (k[0] === 'a' && k.length === 2 && this.s['L' + l][0] > .22) b = 1; /* lejos de la careta, la mano siempre abierta: un brazo con puño se lee mal */ else if (junta && k[0] !== 'a' && cuerpo && A[k]) b = A[k][i] - (k === 'ma' || k === 'ro' ? .28 : k === 'co' ? .1 : 0) * (a[i] - A[k][i]); v[i] += ((b - s[i]) * d - v[i] * f) * hp; s[i] += v[i] * hp; } }
    // la voz: abre rápido, cierra más despacio
    this.nv += (this.niv - this.nv) * (1 - Math.exp(-h * (this.niv > this.nv ? 38 : 17))); const vo = this.s.ha[0] * this.nv;
    const E = this.e, des = 1 - o.sueno, tem = o.tiem * S(tr * 47);
    this._r('sq', o.sq + (junta ? .055 : 0) - .035 * vo, 300, 17, h); this._r('ro', o.ro + 1.8 * vo * S(tr * 5.3) + .55 * tem, 190, 17, h); this._r('dx', o.dx + 1.2 * tem, 420, 27, h); this._r('dy', o.dy - 5 * vo, 420, 27, h); this._r('gi', o.gi - 2.5 * vo, 380, 25, h); this._r('nu', o.su, 420, 40, h);
    let lx = this.ox, ly = this.oy; if (this.puntero) { const [x, y] = this.puntero, a = x - 262, b = y - 165, l = Math.hypot(a, b) + 170; lx = 24 * a / l; ly = 15 * b / l; } this._r('mx', mez(lx, o.mx, o.mira), 260, 27, h); this._r('my', mez(ly, o.my, o.mira), 260, 27, h);
    this._r('ol', o.ola - 7 * vo * S(tr * 6.1) * (o.p === 'habla' ? 1 : 0), 420, 26, h); this._r('o2', E.ol[0], 170, 12, h);
    // respira: el pecho se ensancha y sube apenas; dormido, hondo y lento
    this.fr = (this.fr || 0) + h * mez(1.75, 3.0, des); this.br = S(this.fr) * mez(1.75, 1, des); this.y = o.y;
    this._r('be', 0, 120, 10, h);
    // lo que llega tarde: cuernos, cola y careta sienten cada cambio de velocidad de la cabeza
    const c = this.W(256, 80), q = this.vt, vx = q ? (c[0] - q[0]) / h : 0, vy = q ? (c[1] - q[1]) / h : 0, ax = q ? tope(vx - q[2], -90, 90) : 0, ay = q ? tope(vy - q[3], -700, 700) : 0; this.vt = [c[0], c[1], vx, vy];
    E.cs[1] += ay * .34; E.ca[1] -= ax * .42; E.w1[1] += ay * .30 - ax * .5; E.im[1] -= ay * .16; E.be[1] -= ax * .045;
    this._r('cs', 0, 210, 9.5, h); this._r('ca', 0, 170, 8.5, h); this._r('w1', this.s.wag[0] + 3.2 * S(tr * 1.45) * des + 1.4 * S(tr * 2.3 + 1) * des, 85, 7.5, h); this._r('w2', E.w1[0], 95, 8, h); this._r('im', 0, 330, 21, h);
    for (const [k, m] of [['cs', 15], ['ca', 13], ['w1', 20], ['w2', 26], ['im', 12], ['be', 4]]) if (Math.abs(E[k][0]) > m) { E[k][0] = tope(E[k][0], -m, m); E[k][1] *= .5; }
    this.par = Math.max(bl, tope(o.par, 0, 1));
    const na = AD[o.p].length && o.ad > .01 ? o.p : null; if (na && this.adn !== na && this.ad < .03) { this.adn = na; this.ta = 0; } this.ta = (this.ta || 0) + h; const m = na === this.adn && na ? o.ad : 0; this.ad += (m - this.ad) * (1 - Math.exp(-h * (m > this.ad ? 14 : 20)));
  }
  // el cuerpo es blando: cada punto se corre según su altura. Los pies quedan plantados
  W(x, y, pie) { const E = this.e, sq = E.sq[0], br = this.br || 0, H = (PISO - y) / 400, b = S(PI * tope(H, 0, 1)), a = pie ? 0 : (this.s.ro[0] + E.ro[0] + E.be[0] * H * 1.6) * RAD * tope(.35 + H * 1.6, 0, 1); const X = (x - OX) * (1 + sq * (.55 + .6 * b) + .014 * br * b), Y = (y - PISO) * (1 - sq + .011 * br * tope(H * 2, 0, 1)), [p, q] = giro(X, Y, a); return [OX + p, PISO + q - this.y]; }
  // careta: rígida, nunca se dobla ni cambia. Se frena antes de destapar la cara
  careta() { const E = this.e, m = this.s.ma, dx = tope(m[0] + E.dx[0], -26, 24), dy = tope(m[1] - 9 * tope(this.s.ha[0], 0, 1) /* hablando, la careta sube un poco y deja ver la boca */ + E.dy[0] + E.im[0], -16, 54), [x, y] = this.W(OX + dx, OY + dy), g = m[2] + E.gi[0] + this.s.ro[0] + E.ro[0]; return { x, y, g: g * RAD }; }
  mano(l, K) { const s = this.s, h = s['h' + l], E = this.e, lado = l === 'I' ? -1 : 1; const [a, b] = giro(Math.cos(h[0]) * h[1], Math.sin(h[0]) * h[1], K.g), pe = this.fijo ? 0 : 1, R = [K.x + a, K.y + b + E.nu[0] * pe];
    const L = tope(s['L' + l][0], 0, 1.12), H = HOMBRO[l], on = (l === 'I' ? 1 : -1) * E.ol[0] * RAD, [u, v] = giro(abre[l].p[0] - H[0], abre[l].p[1] - H[1], on), F = this.W(H[0] + u, H[1] + v), sh = this.W(...H), ar = S(PI * tope(L, 0, 1)) * 16;
    return { x: mez(R[0], F[0], L) + lado * ar, y: mez(R[1], F[1], L) + ar * .3, L, sh, g: (s['g' + l][0] + s.ro[0] + E.ro[0]) * RAD + (K.g - (s.ma[2] + s.ro[0]) * RAD) * .6, gd: ((l === 'I' ? 1 : -1) * (E.o2[0] * 1.7) + s.ro[0] + E.ro[0]) * RAD, lado }; }
  // la lista de trazos de este cuadro, siempre los mismos y en el mismo orden: { k, d, f relleno, s línea, w grosor, h grosor del borde claro, c recorte }
  cuadro() {
    const r = [], s = this.s, E = this.e, W = (x, y) => this.W(x, y), pon = (k, d, f, st, w = 16, h = 0, c) => r.push({ k, d, f, s: st, w: Math.max(0, w), h, c });
    // cola: una cinta gruesa que se dobla más hacia la punta
    { const P = pares([...s.co]), p0 = P[0], f = ([x, y], i) => { const k = i / 6, [a, b] = giro(x - p0[0], y - p0[1], (E.w1[0] * k + (E.w2[0] - E.w1[0]) * k * k) * RAD), z = W(p0[0], p0[1]); return [z[0] + a, z[1] + b]; }, Q = P.map(f), d = `M${pt(Q[0])}C${pt(Q[1])} ${pt(Q[2])} ${pt(Q[3])}C${pt(Q[4])} ${pt(Q[5])} ${pt(Q[6])}`, an = Math.atan2(Q[6][1] - Q[5][1], Q[6][0] - Q[5][0]) + PI / 2 + (E.w2[0] - E.w1[0]) * .8 * RAD;
      pon('cola', d, 'none', C.TINTA, 50, 61); pon('cola2', d, 'none', C.CARMESI, 18); pon('punta', aTexto(PUNTA.t, (x, y) => { const [a, b] = giro(x - 508, y - 346, an); return [Q[6][0] + a, Q[6][1] + b]; }), C.AMBAR, C.TINTA, 16, 27); }
    PL.forEach((q, i) => pon('placa' + i, aTexto(q.t, (x, y) => { const [a, b] = W(x, y), k = tope((104 - y) / 82, 0, 1); return [a + E.ca[0] * k * .7, b + E.cs[0] * k * .25]; }), q.f, C.TINTA, q.w, 27));
    CN.forEach((q, i) => { const iz = centro(q.t)[0] < 256, bx = iz ? 138 : 374; pon('cuerno' + i, aTexto(q.t, (x, y) => { const k = Math.min(1.15, Math.hypot(x - bx, y - 104) / 130), g = ((iz ? -1 : 1) * E.cs[0] + E.ca[0]) * k * k * RAD, [a, b] = giro(x - bx, y - 104, g); return W(bx + a, 104 + b); }), q.f, C.TINTA, q.w, q.f === 'none' ? 0 : 27); });
    pon('cuerpo', aTexto(CU[0].t, W), C.CARMESI, C.TINTA, 16, 27);
    { const al = tope(this.y / 24, 0, 1); PIE.forEach((q, i) => { const c = q.e, l = i ? 1 : -1; pon('pie' + i, aTexto(q.t, (x, y) => { const [a, b] = giro(x - c[0], (y - c[1]) * (1 + .12 * al), l * 14 * al * RAD); const z = this.W(c[0] + l * 8 * al, c[1], 1); return [z[0] + a, z[1] + b + 5 * al]; }), C.CARMESI, C.TINTA, 16, 27); }); }
    // boca: labio de arriba, labio de abajo; los dientes cuelgan del de arriba
    { const ha = tope(s.ha[0], 0, 1), vo = sua(0, .6, this.nv), baja = 60 * ha * (1 - .2 * vo) /* hablando, el labio de arriba se queda debajo de la careta y abre el de abajo: así la boca se ve entera, callada o a los gritos */, corre = (p) => [p[0], p[1] + baja], U = pares([...s.bu]).map(corre), D0 = pares([...s.bl].map((v, i) => i % 2 ? s.bu[i] + (v - s.bu[i]) * (1 - .53 * ha) : v)).map(corre), ab = mez(1, .13 + .95 * this.nv, ha), Lo = D0.map((p, i) => [mez(U[i][0], p[0], mez(1, ab, .85)), mez(U[i][1], p[1], ab)]), u = U.map((p) => W(...p)), lo = Lo.map((p) => W(...p)), d = 'M' + pt(u[0]) + suave(u) + 'L' + pt(lo.at(-1)) + suave([...lo].reverse()) + 'Z';
      pon('boca', d, C.TINTA, C.TINTA, s.bw[0]); r.at(-1).clip = 1; const mu = tope(s.mu[0], 0, 1), pl = u.map((p, i) => [mez(p[0], lo[i][0], mu), mez(p[1], lo[i][1], mu)]);
      const le = s.le, l1 = le[1] + (48 * ha * vo - 34) * ha, ly = mez(330 + l1 * .1, l1, ab) + 60 * ha * (1 - vo) * ab; pon('lengua', aTexto(redondo(le[0], ly, Math.max(0, le[2]), Math.max(0, le[3] * (1 - .3 * ha) * Math.min(1, ab * 1.2))), W), C.AMBAR, 'none', 0, 0, 'boca');
      for (let i = 0; i < 7; i++) { const t = s.di.subarray(i * 6, i * 6 + 6), k = tope(s.ds[i], 0, 1); pon('diente' + i, k < .03 ? '' : 'M' + pt(W(t[0], t[1] + baja)) + 'L' + pt(W(t[2], t[3] + baja)) + 'L' + pt(W(t[4], t[5] + baja)) + 'Z', C.CREMA, C.CREMA, 5 * k, 0, 'boca'); }
      pon('apretados', mu < .02 ? '' : 'M' + pt(u[0]) + suave(u) + 'L' + pt(pl.at(-1)) + suave([...pl].reverse()) + 'Z', C.CREMA, 'none', 0, 0, 'boca');
      pon('rayitas', mu < .02 ? '' : aTexto(MUE.t, (x, y) => { const c = W(x, y), m = u[8]; return [c[0], mez(m[1], c[1], mu)]; }), 'none', C.TINTA, 9 * mu, 0, 'boca'); const hm = COL ? tope(s.hm[0], 0, 1.05) : 0; pon('colmillo', hm < .05 ? '' : aTexto(COL.t, (x, y) => W(COL.b[0] + (x - COL.b[0]) * hm, COL.b[1] + 10 * (1 - hm) + (y - COL.b[1]) * hm)), C.CREMA, C.CREMA, 5 * hm); pon('labio', d, 'none', C.TINTA, s.bw[0]); const so = tope(s.so[0], 0, 1.05), e = U.at(-1), h = HOY.t[0].c[0]; pon('hoyuelo', so < .05 ? '' : aTexto(HOY.t, (x, y) => W(e[0] + (x - 420) * so, e[1] + (y - 266) * so)), 'none', C.TINTA, 14 * so); }
    // ojos: los párpados se juntan sobre la raya del ojo cerrado
    for (const l of 'ID') { const e = s['e' + l], k = s['k' + l], c = tope(Math.max(s['c' + l][0], this.par || 0), 0, 1), k0 = [k[0], k[1]], q = [...k.subarray(2)], [m1, m2] = parte(k0, q), rev = (a, z) => [z[2], z[3], z[0], z[1], a[0], a[1]], K = [...k0, ...q, ...rev(m1.slice(4), m2), ...rev(k0, m1)], P = pares([...e].map((v, i) => mez(v, K[i], c))).map((p) => W(...p)), d = 'M' + pt(P[0]) + [1, 4, 7].map((i) => 'C' + pt(P[i]) + ' ' + pt(P[i + 1]) + ' ' + pt(P[i + 2])).join('') + 'Z';
      pon('ojo' + l, d, C.AMBAR, 'none', 0); r.at(-1).clip = 1; const p = s['p' + l], z = W(p[0] + E.mx[0] * (this.fijo ? 0 : 1), p[1] + E.my[0]), t = p[2]; pon('pupila' + l, aTexto(redondo(z[0], z[1], 11 * t, 15 * t)), C.TINTA, 'none', 0, 0, 'ojo' + l); pon('brillo' + l, aTexto(redondo(z[0] + 4 * t, z[1] - 5 * t, 4.6 * t, 4.6 * t)), C.CREMA, 'none', 0, 0, 'ojo' + l); pon('parpado' + l, d, 'none', C.TINTA, mez(13, 16, c)); }
    const K = this.careta(); CA.forEach((q, i) => pon('careta' + i, aTexto(q.t, (x, y) => { const [a, b] = giro(x - OX, y - OY, K.g); return [K.x + a, K.y + b]; }), q.f, q.s === 'none' ? 'none' : C.TINTA, q.w, 0));
    // manos: siempre agarradas del borde de la careta, o con su brazo saliendo del hombro
    for (const l of 'ID') { const m = this.mano(l, K), a = tope(s['a' + l][0], 0, 1), ci = sua(0, .6, a), ex = sua(.06, .8, a) /* los dedos asoman antes de que se borre el puño: sin pasar por un óvalo liso */, d = s['d' + l], c = Math.cos(m.g), S1 = Math.sin(m.g), g = ([x, y]) => { x *= -m.lado; return [m.x + x * c - y * S1, m.y + x * S1 + y * c]; }, B = PU.b.map((p, i) => [mez(p[0], PU.c[i][0] * abre[l].r, ci), mez(p[1], PU.c[i][1] * abre[l].r, ci)]), cer = (P) => { const Q = P.map(g), n = Q.length; return 'M' + pt(Q[0]) + Q.map((p, i) => { const b = Q[(i + 1) % n], z = Q[(i + n - 1) % n], e = Q[(i + 2) % n]; return 'C' + [p[0] + (b[0] - z[0]) / 6, p[1] + (b[1] - z[1]) / 6, b[0] - (e[0] - p[0]) / 6, b[1] - (e[1] - p[1]) / 6, b[0], b[1]].map(n1).join(' '); }).join('') + 'Z'; };
      pon('mano' + l, cer(B), C.CARMESI, C.TINTA, 16, 27); const cg = Math.cos(m.gd), sg = Math.sin(m.gd), D = []; for (let i = 0; i < 5; i++) { const q = d.subarray(i * 5, i * 5 + 5), f = (x, y) => [m.x + x * cg - y * sg, m.y + x * sg + y * cg], A = f(q[0] * ex, q[1] * ex), Z = f(mez(q[0], q[2], ex) * ex, mez(q[1], q[3], ex) * ex); D.push([ex < .02 || q[4] < 1 ? '' : 'M' + pt(A) + 'L' + pt(Z), q[4]]); }
      D.forEach(([t, w], i) => pon('dedoA' + l + i, t, 'none', C.TINTA, (w + 32) * Math.min(1, .55 + ex), (w + 43) * Math.min(1, .55 + ex)));
      // brazo: el de la fuente, pegado al cuerpo en el hombro y llevado por la palma en la otra punta
      const H = HOMBRO[l], P0 = abre[l].p, l0 = Math.hypot(P0[0] - H[0], P0[1] - H[1]), u0 = [(P0[0] - H[0]) / l0, (P0[1] - H[1]) / l0], dx = m.x - m.sh[0], dy = m.y - m.sh[1], len = Math.hypot(dx, dy) || 1, k = sua(.12, .6, m.L), si = k > .15, pe = sua(.35, .95, m.L), u1 = [dx / len, dy / len];
      const br = (x, y) => { const X = x - H[0], Y = y - H[1], u = X * u0[0] + Y * u0[1], v = (Y * u0[0] - X * u0[1]) * k, U = u * len / l0, A = [m.sh[0] + u1[0] * U - u1[1] * v, m.sh[1] + u1[1] * U + u1[0] * v], B = this.W(x, y), w = (1 - sua(-.05, .75, u / l0)) * pe; return [mez(A[0], B[0], w), mez(A[1], B[1], w)]; };
      pon('brazo' + l, si ? aTexto(abre[l].bor, br) : '', 'none', C.TINTA, 16 * k, 27 * k); pon('brazoR' + l, si ? aTexto(abre[l].rel, br) : '', C.CARMESI, 'none', 0, .01);
      pon('palma' + l, si || ex > 0 ? cer(B.map(([x, y]) => { const q = Math.hypot(x, y); return [x * (q - 8) / q, y * (q - 8) / q]; })) : '', C.CARMESI, 'none', 0); D.forEach(([t, w], i) => pon('dedoB' + l + i, t, 'none', C.CARMESI, w * Math.min(1, .55 + ex)));
      pon('raya' + l, ci > .95 ? '' : aTexto(PU.r, (x, y) => g([x, y])), 'none', C.TINTA, 13 * (1 - ci)); }
    // adornos: aparecen creciendo desde su centro; no son parte del cuerpo
    for (let i = 0; i < 9; i++) { const n = this.adn, L = n ? AD[n] : [], q = L[i]; let d = '', w = 0, st = 'none', f = 'none', h = 0;
      if (q && this.ad > .02) { let k = this.ad, dx = 0, dy = 0; const t = this.fijo ? 0 : this.ta; let c = centro(q.t);
        if (!this.fijo) { if (n === 'dormido') { const z = (t * .34 + i * .5) % 1; k *= S(PI * z) ** .6; dx = 16 * S(z * 5 + i); dy = 26 - 52 * z; } else if (n === 'preocupado') { const z = (t % 2.4) / 2.4; c = [515, 96]; k *= loma(z, 0, .16, .84, 1); dy = 60 * z * z; } else if (n === 'pensando') { k = sua(0, 1, tope(this.ad * 2.2 - (i === 4 ? .5 : i === 5 ? 0 : 1.1), 0, 1.1)); c = i > 3 ? c : [533, 18]; dy = 3 * S(t * 2 + (i > 3 ? i : 0)); } else if (n === 'habla') { c = [512, 90]; dy = 2 * S(t * 2.2) - 4 * this.nv; } else if (n === 'contento' && !i) { k *= .55 + .45 * tope(1 - this.y / 90, 0, 1); } }
        d = aTexto(q.t, (x, y) => [c[0] + (x - c[0]) * k + dx, c[1] + (y - c[1]) * k + dy]); w = q.s === 'none' ? 0 : q.w * Math.min(1, k); st = q.s === 'none' ? 'none' : q.s || C.TINTA; f = q.f; h = f !== 'none' && f !== C.TINTA && f !== C.BRILLO ? 27 * Math.min(1, k) : 0; }
      pon('adorno' + i, d, f, st, w, h); }
    return r; }
}

// ───── en la página
const vivos = new Set(); let rafa = 0; const NAV = typeof document !== 'undefined', quietud = NAV ? matchMedia('(prefers-reduced-motion: reduce)') : null, SVG = 'http://www.w3.org/2000/svg'; let serie = 0;
// un solo reloj para todos, y sólo mientras alguno se ve
function late(ms) { rafa = 0; if (document.hidden) return; let n = 0; for (const v of vivos) { if (v.lejos || v.o.manual) continue; v._late(ms); if (!v.quieto) n++; } if (n) rafa = requestAnimationFrame(late); }
const anda = () => { if (NAV && !rafa && !document.hidden && vivos.size) rafa = requestAnimationFrame(late); };
let cerca; if (NAV) { document.addEventListener('visibilitychange', anda); quietud.addEventListener('change', () => { for (const v of vivos) { v.sucio = true; if (!v.quieto && v.m.fijo) v.m.g.t = 0; } anda(); }); cerca = new IntersectionObserver((L) => { for (const e of L) if (e.target._v) e.target._v.lejos = !e.isIntersecting; anda(); }, { rootMargin: '80px' });
  addEventListener('pointermove', (e) => { for (const v of vivos) if (!v.lejos && !v.o.manual) v.mirar(e.clientX, e.clientY); }, { passive: true }); document.documentElement.addEventListener('pointerleave', () => { for (const v of vivos) v.mirar(null); }); }
class Vivo {
  // oscuro: con borde claro · solo: se acomoda la careta por su cuenta · toque: reacciona al dedo · manual: el reloj lo lleva quien llama, con paso(dt)
  constructor(en, { oscuro = false, solo = true, toque = true, manual = false, azar } = {}) { this.o = { oscuro, solo, toque, manual }; this.m = new Motor({ solo, azar }); this.id = 'dragon' + ++serie; const v = this.svg = document.createElementNS(SVG, 'svg'); v.setAttribute('viewBox', CAJA); v.setAttribute('aria-hidden', 'true'); v.style.cssText = 'display:block;width:100%;height:100%;overflow:visible;touch-action:manipulation'; en.append(v); v._v = this; this.lejos = false; this.sucio = true;
    this._arma(); this._pinta(); vivos.add(this); cerca.observe(v); if (toque) v.addEventListener('pointerdown', (e) => { this.mirar(e.clientX, e.clientY); this.toca(); }); anda(); }
  get quieto() { return quietud.matches && !this.o.manual; }
  _arma() { this.svg.replaceChildren(); this.E = {}; const cap = () => { const g = document.createElementNS(SVG, 'g'); g.setAttribute('stroke-linejoin', 'round'); g.setAttribute('stroke-linecap', 'round'); return g; }, ha = cap(), di = cap(), defs = document.createElementNS(SVG, 'defs'), nu = (p) => p.appendChild(document.createElementNS(SVG, 'path'));
    for (const q of this.m.cuadro()) { const e = this.E[q.k] = { a: {} }; if (this.o.oscuro) e.h = nu(ha); if (q.clip) { const c = document.createElementNS(SVG, 'clipPath'); c.id = this.id + q.k; e.c = nu(c); defs.append(c); } let en = di; if (q.c) { en = document.createElementNS(SVG, 'g'); en.setAttribute('clip-path', `url(#${this.id + q.c})`); di.append(en); } e.p = nu(en); } this.svg.append(defs, ha, di); }
  _pinta() { const su = this.o.oscuro ? C.SUELTO_OSCURO : C.SUELTO_CLARO, pon = (e, n, el, at, v) => { if (e.a[n] !== v) { e.a[n] = v; el.setAttribute(at, v); } };
    for (const q of this.m.cuadro()) { const e = this.E[q.k]; pon(e, 'd', e.p, 'd', q.d); pon(e, 'f', e.p, 'fill', q.f); pon(e, 's', e.p, 'stroke', q.s === 'SUELTO' ? su : q.s); pon(e, 'w', e.p, 'stroke-width', n1(q.w)); if (e.c) pon(e, 'cd', e.c, 'd', q.d); if (e.h) { pon(e, 'hd', e.h, 'd', q.h ? q.d : ''); pon(e, 'hf', e.h, 'fill', q.f === 'none' ? 'none' : C.HALO); pon(e, 'hs', e.h, 'stroke', C.HALO); pon(e, 'hw', e.h, 'stroke-width', n1(q.h)); } } }
  _late(ms) { if (this.quieto) { this.u = 0; if (this.sucio) { this.sucio = false; this.m.planta(this.m.g.n); this._pinta(); } return; } const dt = this.u ? Math.min(.05, (ms - this.u) / 1000) : 1 / 60; if (this.m.g.n === 'quieto' && this.m.g.t > 1.5 && ms - this.u < 30) return; this.u = ms; this._voz(); this.m.paso(dt); this._pinta(); }
  _voz() { if (!this.vu) return; const d = performance.now() - this.vu; if (d > 250) this.m.nivel(0); if (d > 1300) { this.vu = 0; if (this.va && this.m.g.n === 'habla') this.m.hace('quieto'); this.va = false; } }
  paso(dt) { this.m.paso(dt); this._pinta(); }
  gesto(n) { const r = this.m.hace(n); this.va = false; this.sucio = true; anda(); return r; }
  toca() { this.m.toca(); this.sucio = true; anda(); }
  // LA VOZ SE ENCHUFA ACÁ: volumen de 0 a 1, muchas veces por segundo. Entra solo en «habla»; un cuarto de segundo sin llamar cierra la boca y a los 1,3 s vuelve a quieto
  habla(v) { this.vu = performance.now(); this.m.nivel(v); if (this.m.g.n !== 'habla') { this.m.hace('habla'); this.va = true; this.sucio = true; anda(); } }
  mirar(x, y) { if (x === null) { this.m.puntero = null; return; } const b = this.svg.getBoundingClientRect(); if (!b.width) return; const k = 660 / b.width; this.m.puntero = [-54 + (x - b.left) * k, -80 + (y - b.top) * k]; }
  quita() { vivos.delete(this); cerca.unobserve(this.svg); this.svg.remove(); }
}
return { Vivo, Motor, GESTOS: ['quieto', 'acomoda', 'asoma', 'saludo', 'pensando', 'preocupado', 'contento', 'dormido', 'habla'] };

})();
if (typeof module !== 'undefined') module.exports = Dragon;
