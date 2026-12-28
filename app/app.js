/* Kataribe · app instalable (estandar/app, APP-PAQUETE.md, estándar §20). La misma pieza en el panel y en el Portal.
   - Registra el service worker mínimo (sw.js: no guarda nada ni atiende pedidos). A la red sólo pide eso y, si va a haber entrada, su dibujo.
   - El aviso «instalar» (O35): discreto, en su renglón antes del contenido (no tapa nada). Sale por el estado de verdad: sólo si la
     página no está abierta como app y el navegador ofrece instalarla (beforeinstallprompt; Chrome no lo manda si ya está
     instalada, y lo vuelve a mandar después de desinstalarla). «No, gracias» lo cierra hasta que el navegador la vuelva a ofrecer
     (el próximo beforeinstallprompt); no se guarda nada, así que desinstalar la app lo trae de vuelta.
   - La entrada (O36): sólo al abrir la app instalada, una vez por sesión. Una apertura: el dragón que se asoma, grande en el centro de
     la pantalla, da un saltito y viaja a su lugar en la página; dura cuatro compases de 1/3 s. Se corta con cualquier toque,
     tecla, rueda o desplazamiento; con «reducir movimiento» o sin programa no aparece. Por eso va en la cabeza sin «defer».
   - Las barras del sistema (O37): <meta name="theme-color"> sigue al tema efectivo de la página. La cabeza de la marca trae dos
     con media prefers-color-scheme (los papeles de la marca, para antes de que haya programa); si el tema se elige a mano (el sol
     o la luna), el que manda es uno más, sin media, primero, con el papel que la página tiene pintado de verdad.
   No lee ni escribe nada del sitio: ni /api, ni montos, ni la sesión. Sólo una marca propia: sessionStorage «kataribe-app-entrada»
   (y borra la vieja localStorage «kataribe-app-aviso», que escondía el aviso para siempre). */
(() => {
  'use strict';
  const S = document.currentScript, D = (S && S.dataset) || {}, SITIO = D.sitio || '', SW = D.sw || '';
  const COMPAS = 1000 / 3;                                         // la entrada va de a tercios de segundo
  const AVISO = 'kataribe-app-aviso', ENTRADA = 'kataribe-app-entrada';
  const mm = (q) => !!(window.matchMedia && matchMedia(q).matches);
  const leer = (st, k) => { try { return window[st].getItem(k); } catch (e) { return null; } };
  const anotar = (st, k, v) => { try { window[st].setItem(k, v); } catch (e) { /* sin almacenamiento: vale sólo por esta vez */ } };
  const borrar = (st, k) => { try { window[st].removeItem(k); } catch (e) { /* sin almacenamiento: no hay nada que borrar */ } };
  const instalada = () => mm('(display-mode: standalone)') || mm('(display-mode: fullscreen)') || mm('(display-mode: minimal-ui)') || navigator.standalone === true;
  const quieto = () => mm('(prefers-reduced-motion: reduce)');

  // ---------------------------------------------------------------------------------------------- el service worker
  if (SW && 'serviceWorker' in navigator && window.isSecureContext) {
    addEventListener('load', () => { navigator.serviceWorker.register(SW, { updateViaCache: 'none' }).catch(() => {}); });
  }

  // ---------------------------------------------------------------------------------------------- el aviso «instalar»
  const TX = {
    es: { t: 'Kataribe se puede instalar: queda un acceso directo a esta página.', i: 'En el iPhone: Compartir y después «Agregar a inicio».', si: 'Instalar', no: 'No, gracias', x: 'Cerrar', r: 'Instalar la app' },
    en: { t: 'Kataribe can be installed: a shortcut straight to this page.', i: 'On iPhone: Share, then «Add to Home Screen».', si: 'Install', no: 'No, thanks', x: 'Close', r: 'Install the app' },
    pt: { t: 'O Kataribe pode ser instalado: fica um atalho direto para esta página.', i: 'No iPhone: Compartilhar e depois «Adicionar à Tela de Início».', si: 'Instalar', no: 'Não, obrigado', x: 'Fechar', r: 'Instalar o app' },
    ru: { t: 'Kataribe можно установить: ярлык прямо на эту страницу.', i: 'На iPhone: «Поделиться», затем «На экран „Домой“».', si: 'Установить', no: 'Нет, спасибо', x: 'Закрыть', r: 'Установить приложение' },
    ja: { t: 'Kataribe はインストールできます。このページへのショートカットです。', i: 'iPhone では「共有」から「ホーム画面に追加」。', si: 'インストール', no: '今はしない', x: '閉じる', r: 'アプリをインストール' },
    zh: { t: '可以安装 Kataribe：一个直达此页的快捷方式。', i: '在 iPhone 上：点「分享」，再点「添加到主屏幕」。', si: '安装', no: '不用了', x: '关闭', r: '安装应用' },
  };
  const tx = () => TX[(document.documentElement.lang || '').slice(0, 2).toLowerCase()] || TX.en;
  const IOS = /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  let pedido = null, aviso = null, modo = '';
  borrar('localStorage', AVISO);                                   // la marca vieja «no» lo escondía para siempre, aun desinstalada
  const sePuedeAvisar = () => !instalada();
  // cerrado (o instalada): fuera hasta que el navegador la vuelva a ofrecer; nada queda anotado
  const cerrar = () => { if (aviso) aviso.remove(); aviso = null; pedido = null; };
  const boton = (k, f) => { const b = document.createElement('button'); b.type = 'button'; b.dataset.k = k; b.addEventListener('click', f); return b; };
  const rotular = () => {
    if (!aviso) return;
    const x = tx();
    aviso.setAttribute('aria-label', x.r);
    aviso.querySelector('.ka-aviso-t').textContent = modo === 'ios' ? x.t + ' ' + x.i : x.t;
    aviso.querySelectorAll('button').forEach((b) => { b.textContent = x[b.dataset.k]; });
  };
  // el contenido del panel lo arma el programa del ser después de cargar: se espera a que exista <main>, sin plazo (el aviso no apura nada)
  const conMain = (f) => {
    const m = document.querySelector('main'); if (m) return f(m);
    const o = new MutationObserver(() => { const n = document.querySelector('main'); if (n) { o.disconnect(); f(n); } });
    o.observe(document.documentElement, { childList: true, subtree: true });
  };
  const mostrar = (m) => {
    if (aviso || !sePuedeAvisar()) return;
    modo = m;
    conMain((main) => {
      if (aviso || !sePuedeAvisar()) return;
      aviso = document.createElement('aside'); aviso.className = 'ka-aviso'; aviso.dataset.sitio = SITIO; aviso.dataset.modo = m;
      const p = document.createElement('p'); p.className = 'ka-aviso-t';
      const bs = document.createElement('div'); bs.className = 'ka-aviso-b';
      if (m === 'ios') bs.append(boton('x', cerrar));
      else bs.append(boton('si', () => { const e = pedido; cerrar(); if (e) e.prompt().catch(() => {}); }), boton('no', cerrar));
      aviso.append(p, bs);
      main.parentNode.insertBefore(aviso, main);
      rotular();
    });
  };
  new MutationObserver(rotular).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
  addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); pedido = e; mostrar('pedido'); });
  addEventListener('appinstalled', cerrar);
  // si la página pasa a abrirse como app (el navegador la mueve a su ventana), el aviso se va
  ['(display-mode: standalone)', '(display-mode: fullscreen)', '(display-mode: minimal-ui)'].forEach((q) => {
    const l = window.matchMedia && matchMedia(q); if (l && l.addEventListener) l.addEventListener('change', () => { if (instalada()) cerrar(); });
  });
  // Safari del iPhone no ofrece instalar (sin beforeinstallprompt): el aviso con los pasos sale en el navegador, no en la app;
  // cerrado, vuelve la próxima vez que se abra la página
  if (IOS && !('BeforeInstallPromptEvent' in window)) mostrar('ios');

  // ---------------------------------------------------------------------------------------------- la entrada
  // Una apertura (O36): al abrir la app instalada, la pantalla es del dragón hasta que llega a su lugar.
  //   1. app.js va en la cabeza sin «defer»: corre antes de que la página tenga nada que pintar y marca <html data-ka-entrada>;
  //      app.css esconde entonces el cuerpo (visibility), así que el primer cuadro es el papel del sitio, sin la página a medio
  //      armar. La página carga detrás igual que siempre; nada espera a la entrada.
  //   2. Una capa del tamaño de la pantalla lleva el dragón que se asoma (data-saludo y data-saludo-oscuro, en la etiqueta de este
  //      programa: el que va con el papel de la página), grande y en el centro (el tamaño lo pone app.css): aparece (un compás) y da un saltito (dos).
  //   3. Un compás más, el viaje: va al lugar del logo (.km-logo-svg) achicándose y se funde con él, el papel se aclara y la página se ve.
  //   Al terminar no queda nada. El dibujo se pide apenas corre este programa; si a los 600 ms de armada la página no llegó, no hay entrada.
  //   Cualquier toque, tecla, rueda o desplazamiento, o dejar la pestaña, la corta en el acto. El toque que la corta no llega a lo
  //   que estaba debajo (no se tocó nada que no se veía): la capa lo recibe y se va cuando ese toque termina.
  const PASOS = 4;
  const APARECE = [{ opacity: 0, transform: 'scale(.86)' }, { opacity: 1, transform: 'none' }];
  // se agacha, sube, cae y se acomoda: apoyado en los pies (transform-origin de app.css)
  const SALTO = [{ transform: 'none' }, { transform: 'scale(1.07, .91)', offset: .2 }, { transform: 'translateY(-16%) scale(.96, 1.05)', offset: .5 },
    { transform: 'scale(1.06, .93)', offset: .78 }, { transform: 'none' }];
  // el papel de la página: el fondo del cuerpo y, si es transparente, el de <html> (lo pinta la hoja del sitio, no este programa)
  const opaco = (c) => !!c && !/^transparent$|rgba\(.*,\s*0\)$/.test(c);
  const fondo = () => {
    const bd = document.body ? getComputedStyle(document.body).backgroundColor : '', ht = getComputedStyle(document.documentElement).backgroundColor;
    return opaco(bd) ? bd : opaco(ht) ? ht : '';
  };

  // ---------------------------------------------------------------------------------------------- las barras del sistema (O37)
  // El navegador pinta sus barras con el primer theme-color que aplica (sin media, o con media que se cumple). Los dos con media
  // siguen al tema del sistema; este, sin media y primero, sigue al tema que la página tiene de verdad, también el elegido a mano.
  // Se escribe en #rrggbb (el papel tal como lo pinta la hoja) y sólo si cambió; sin papel opaco no se pone nada.
  const hex = (c) => { const m = /^rgba?\((\d+),\s*(\d+),\s*(\d+)(?:,\s*1)?\)$/.exec(c); return m ? '#' + m.slice(1).map((x) => (+x).toString(16).padStart(2, '0')).join('') : c; };
  let barra = null;
  const barras = () => {
    const c = fondo(); if (!c) return;
    const v = hex(c);
    if (!barra) {
      barra = document.createElement('meta'); barra.name = 'theme-color'; barra.dataset.ka = '';
      const h = document.head || document.documentElement, pri = h.querySelector('meta[name="theme-color"]');
      h.insertBefore(barra, pri || null);
    }
    if (barra.content !== v) barra.content = v;
  };
  const seguir = () => { try { barras(); } catch (e) { /* sin barras propias: quedan las de la cabeza */ } };
  const tema = new MutationObserver(seguir);
  tema.observe(document.documentElement, { attributes: true });
  const conCuerpo = () => { if (document.body) tema.observe(document.body, { attributes: true }); seguir(); };
  if (document.body) conCuerpo(); else document.addEventListener('DOMContentLoaded', conCuerpo);
  addEventListener('load', seguir);
  if (window.matchMedia) { const q = matchMedia('(prefers-color-scheme: dark)'); if (q.addEventListener) q.addEventListener('change', seguir); else if (q.addListener) q.addListener(seguir); }
  const entrar = () => {
    if (!instalada() || quieto() || document.hidden || leer('sessionStorage', ENTRADA)) return;
    anotar('sessionStorage', ENTRADA, '1');
    const raiz = document.documentElement;
    raiz.setAttribute('data-ka-entrada', '');
    // los dos dibujos se piden ya: todavía no se sabe de qué color es el papel
    const pide = (u) => { const i = new Image(); i.alt = ''; if (u) i.src = u; return i; }, SALUDO = [pide(D.saludo), pide(D.saludoOscuro || D.saludo)];
    const oscuro = () => { const c = (/^rgba?\((\d+),\s*(\d+),\s*(\d+)/.exec(fondo()) || []).slice(1).map(Number); return c.length === 3 && .299 * c[0] + .587 * c[1] + .114 * c[2] < 128; };
    let capa = null, viva = true, raf = 0;
    const EV = ['pointerdown', 'keydown', 'wheel', 'scroll'], TOQUE = ['click', 'auxclick', 'pointercancel', 'contextmenu', 'pointerdown'];
    const fin = () => {
      if (!viva) return; viva = false; cancelAnimationFrame(raf);
      EV.forEach((e) => removeEventListener(e, cortar, true)); document.removeEventListener('visibilitychange', fin);
      document.removeEventListener('DOMContentLoaded', listo);
      raiz.removeAttribute('data-ka-entrada');
      if (capa && capa.dataset.cortada === undefined) capa.remove();
    };
    // el toque que corta cae sobre la capa: se deja de ver en el acto y se va cuando el toque termina (click, o el navegador lo toma)
    const soltar = () => { TOQUE.forEach((e) => removeEventListener(e, soltar, true)); if (capa) capa.remove(); };
    const cortar = (e) => {
      if (!viva) return;
      if (e.type === 'pointerdown' && capa) { capa.dataset.cortada = ''; TOQUE.forEach((t) => addEventListener(t, soltar, { capture: true })); }
      fin();
    };
    // el logo que se ve en la página: el primero con caja (hay uno para el teléfono y otro para la computadora)
    const elLogo = () => [...document.querySelectorAll('.km-logo-svg:not(.km-dragon)')].find((e) => e.getBoundingClientRect().width > 0);
    const empezar = (el, saludo) => {
      capa = document.createElement('div'); capa.className = 'ka-entrada'; capa.setAttribute('aria-hidden', 'true');
      capa.dataset.sitio = SITIO; capa.dataset.pasos = String(PASOS); capa.dataset.compas = String(COMPAS);
      const dib = document.createElement('div'); dib.className = 'ka-entrada-logo'; dib.append(saludo); capa.append(dib);
      const papel = fondo();
      if (papel) capa.style.backgroundColor = papel;
      document.body.append(capa);
      const mueve = (e, cuadros, opciones) => { if (e.animate) e.animate(cuadros, { duration: COMPAS, easing: 'ease', ...opciones }); };
      const viaje = () => {
        // un compás: del centro a su lugar en la página, del tamaño de la apertura al suyo; el papel se aclara y la página aparece
        raiz.removeAttribute('data-ka-entrada');
        const a = dib.getBoundingClientRect(), r = el.getBoundingClientRect(), s = a.width ? r.width / a.width : 1;
        capa.dataset.viaje = [r.left, r.top, r.width, r.height].map(Math.round).join(' ');
        dib.style.transformOrigin = '0 0';
        mueve(dib, [{ transform: 'none' }, { transform: `translate(${r.left - a.left}px, ${r.top + (r.height - a.height * s) / 2 - a.top}px) scale(${s})` }], { fill: 'forwards' });
        mueve(dib, [{ opacity: 1 }, { opacity: 1, offset: .6 }, { opacity: 0 }], { fill: 'forwards' });   // al llegar se funde con el logo
        mueve(capa, [{ backgroundColor: getComputedStyle(capa).backgroundColor }, { backgroundColor: 'transparent' }], { fill: 'forwards' });
      };
      const HACE = [() => mueve(dib, APARECE), () => mueve(dib, SALTO, { duration: 2 * COMPAS }), () => {}, viaje];
      const t0 = performance.now();
      let ultimo = -1;
      const paso = () => {
        if (!viva) return;
        try {
          const k = Math.floor((performance.now() - t0) / COMPAS);
          if (k >= PASOS) return fin();
          // si la página se trabó, los pasos que faltaron se hacen igual, en orden: el viaje siempre muestra la página
          while (ultimo < k) { ultimo++; capa.dataset.paso = String(ultimo); HACE[ultimo](); }
        } catch (e) { return fin(); }
        raf = requestAnimationFrame(paso);
      };
      paso();
    };
    // la página ya está armada: con el logo a la vista empieza la entrada; sin logo no hay nada que esperar y la página se ve ya
    const listo = () => {
      if (!viva) return;
      try {
        const el = elLogo(), s = SALUDO[oscuro() ? 1 : 0]; if (!el || !D.saludo) return fin();
        const va = () => { if (!viva || capa) return; try { if (s.complete && s.naturalWidth) empezar(el, s); else fin(); } catch (e) { fin(); } };
        if (s.complete) return va();
        s.addEventListener('load', va); s.addEventListener('error', va); setTimeout(va, 600);
      } catch (e) { fin(); }
    };
    EV.forEach((e) => addEventListener(e, cortar, { capture: true, passive: true })); document.addEventListener('visibilitychange', fin);
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', listo); else listo();
  };
  try { entrar(); } catch (e) { document.documentElement.removeAttribute('data-ka-entrada'); }
})();
