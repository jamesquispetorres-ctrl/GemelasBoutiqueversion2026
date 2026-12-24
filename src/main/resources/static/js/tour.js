/* ==========================================================================
   Recorrido guiado — motor de spotlight propio (sin dependencias)
   Navega entre módulos, resalta elementos y ejecuta acciones de demo.
   ========================================================================== */
(() => {
  'use strict';
  const $ = (s) => document.querySelector(s);
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const isMobile = () => window.innerWidth <= 720;

  const STEPS = [
    {
      center: true, icon: 'fa-wand-magic-sparkles',
      title: 'Bienvenida a Gestiona tu Boutique',
      text: 'En <b>2 minutos</b> te muestro cómo una boutique vende, controla su catálogo, fideliza clientas y mide su negocio. Puedes usar las flechas del teclado.',
      chapters: ['Dashboard', 'Punto de venta', 'Ventas', 'Clientas', 'Equipo', 'Catálogo', 'Roles', 'Planes'],
      next: 'Comenzar',
    },
    {
      view: 'dashboard', target: ['[data-tour="sidebar"] .nav', '[data-tour="bottom-nav"]'],
      title: 'Navegación por módulos',
      text: 'Desde aquí accedes a cada área del sistema. En el móvil, la navegación pasa a una <b>barra inferior</b> cómoda para el pulgar.',
    },
    {
      view: 'dashboard', target: '[data-tour="kpis"]',
      title: 'Métricas en tiempo real',
      text: 'Ingresos, tickets, ticket promedio y clientas activas se calculan con los datos reales de la <b>API REST de Spring Boot</b>.',
      demoText: 'Ingresos, tickets, ticket promedio y clientas activas se recalculan al instante con cada venta que registras.',
    },
    {
      view: 'dashboard', target: '[data-tour="chart"]',
      title: 'Ingresos de la semana',
      text: 'Gráfico interactivo de los últimos 7 días. Pasa el cursor por los puntos para ver el detalle de cada día.',
    },
    {
      view: 'dashboard', target: ['[data-tour="palette"]', '[data-tour="help"]'],
      title: 'Búsqueda universal',
      text: 'Pulsa <span class="kbd">Ctrl</span> + <span class="kbd">K</span> para saltar a cualquier módulo, clienta o prenda sin usar el ratón.',
      mobileText: 'Este botón relanza el recorrido cuando quieras. En escritorio, además, tienes búsqueda universal con <span class="kbd">Ctrl</span> + <span class="kbd">K</span>.',
    },
    {
      view: 'dashboard', target: '[data-tour="theme"]',
      title: 'Modo claro y oscuro',
      text: 'La interfaz se adapta a la preferencia del sistema y recuerda tu elección.',
      action: { label: 'Probar el cambio de tema', icon: 'fa-circle-half-stroke', run: () => document.querySelector('[data-tour="theme"]').click() },
    },
    {
      view: 'pos', target: '[data-tour="products"]',
      title: 'Catálogo visual',
      text: 'Cada prenda muestra colección, stock y precio. Un toque la añade al ticket.',
      action: { label: 'Añadir una prenda por mí', icon: 'fa-hand-pointer', run: () => App.addDemoItem() },
    },
    {
      view: 'pos', target: '[data-tour="chips"]',
      title: 'Filtros por colección',
      text: 'Filtra al instante por colección o usa el buscador por nombre, color o material.',
    },
    {
      view: 'pos', target: '[data-tour="cart"]', before: () => { App.addDemoItem(); App.pickDemoClient(); },
      title: 'Ticket inteligente',
      text: 'Ajusta cantidades, elige clienta y asesora. El <b>IGV (18%)</b> y el total se calculan automáticamente.',
    },
    {
      view: 'pos', target: '[data-tour="pay"]',
      title: 'Método de pago',
      text: 'Efectivo, Yape/Plin o tarjeta: el método queda impreso en el comprobante.',
      action: { label: 'Elegir Yape / Plin', icon: 'fa-mobile-screen', run: () => App.setPay('Yape / Plin') },
    },
    {
      view: 'pos', target: '[data-tour="checkout"]', before: () => App.addDemoItem(),
      title: 'Cobra y emite el ticket',
      text: 'La venta se guarda en la base de datos con un <b>POST /api/ventas</b> y se genera un comprobante imprimible.',
      demoText: 'La venta se suma al historial, descuenta el stock y genera un comprobante imprimible.',
      action: { label: 'Emitir venta de prueba', icon: 'fa-receipt', pauseFor: '#modal-ticket', run: () => App.checkout() },
    },
    {
      view: 'ventas', target: ['[data-tour="export"]'],
      title: 'Historial y exportación',
      text: 'Todas las ventas con búsqueda. Exporta a <b>CSV</b> para Excel con un clic.',
    },
    {
      view: 'clientes', target: '[data-tour="new-cliente"]',
      title: 'CRM de clientas',
      text: 'Segmenta en VIP, Regular o Mayorista, revisa cuánto ha comprado cada una y contáctala por <b>WhatsApp</b> con un toque.',
    },
    {
      view: 'equipo', target: '[data-tour="team"]',
      title: 'Tu equipo',
      text: 'Cada asesora con sus ventas, lo generado y si tiene cuenta de acceso activa.',
    },
    {
      view: 'catalogo', target: '[data-tour="collections"]',
      title: 'Colecciones a tu medida',
      text: 'Crea, renombra o elimina colecciones con su propio ícono y color. Si borras una, sus prendas se mueven a otra, así <b>nada se pierde</b>.',
    },
    {
      view: 'catalogo', target: '[data-tour="stock"]',
      title: 'Precios y stock',
      text: 'Edita cada prenda y ajusta el stock con + / −. Las prendas con 5 unidades o menos se marcan como <b>stock bajo</b> y el POS no deja vender más de lo disponible.',
    },
    {
      view: 'equipo', target: ['[data-tour="role"]', '.role-pill'],
      title: 'Roles y permisos',
      text: 'Todas venden, pero cada rol tiene sus límites:<ul class="tour-roles"><li><b>Administradora</b>: todo, incluidas métricas, cuentas y planes.</li><li><b>Supervisora</b>: anula ventas y gestiona el catálogo.</li><li><b>Asesora</b>: vende y ve solo sus tickets. Para anular uno necesita el <b>código de la supervisora</b>.</li></ul>Pruébalo tocando tu perfil.',
    },
    {
      view: 'planes', target: '[data-tour="plans"]',
      title: 'Planes de suscripción',
      text: 'Modelo SaaS con facturación mensual o anual. Elige un plan y la boutique lo activa al instante.',
    },
    {
      center: true, icon: 'fa-champagne-glasses',
      title: '¡Recorrido completado!',
      text: 'Ya conoces lo esencial. Explora libremente: todo lo que hagas se guarda en la API. Puedes repetir el recorrido con el botón <i class="fa-solid fa-circle-question"></i>.',
      demoText: 'Ya conoces lo esencial. Explora libremente: lo que hagas se guarda solo en este navegador. Puedes repetir el recorrido con el botón <i class="fa-solid fa-circle-question"></i>.',
      next: 'Explorar por mi cuenta', last: true,
    },
  ];

  let i = 0, root, spot, pop, active = false, paused = false, currentEl = null;

  function build() {
    root = document.createElement('div');
    root.className = 'tour-root';
    root.innerHTML = '<div class="tour-blocker"></div><div class="tour-spot"></div><div class="tour-pop" role="dialog" aria-live="polite"></div>';
    document.body.appendChild(root);
    spot = root.querySelector('.tour-spot');
    pop = root.querySelector('.tour-pop');
    pop.addEventListener('click', (e) => {
      const b = e.target.closest('[data-t]');
      if (!b) return;
      const a = b.dataset.t;
      if (a === 'next') next();
      else if (a === 'prev') prev();
      else if (a === 'skip') stop();
      else if (a === 'do') doAction(b);
      else if (a === 'restart') { i = 0; show(); }
    });
    root.querySelector('.tour-blocker').addEventListener('click', () => {
      pop.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.03)' }, { transform: 'scale(1)' }], { duration: 300 });
    });
    window.addEventListener('resize', () => active && !paused && place());
    let raf = 0;
    window.addEventListener('scroll', () => {
      if (!active || paused) return;
      cancelAnimationFrame(raf); raf = requestAnimationFrame(place);
    }, { passive: true });
    document.addEventListener('keydown', (e) => {
      if (!active || paused) return;
      if (e.key === 'ArrowRight' || e.key === 'Enter') { e.preventDefault(); next(); }
      if (e.key === 'ArrowLeft') { e.preventDefault(); prev(); }
      if (e.key === 'Escape') stop();
    });
  }

  const visible = (el) => { if (!el) return false; const r = el.getBoundingClientRect(); return r.width > 0 && r.height > 0 && getComputedStyle(el).visibility !== 'hidden'; };
  function resolve(target) {
    const list = Array.isArray(target) ? target : [target];
    for (const s of list) { const el = document.querySelector(s); if (visible(el)) return el; }
    return null;
  }

  async function start() {
    if (!root) build();
    if (!document.getElementById('landing').classList.contains('hidden')) await App.enter('admin', { silent: true });
    if (App.state.role !== 'admin') App.setRole('admin');
    App.closeModals();
    $('#tour-prompt')?.classList.remove('show');
    active = true; paused = false; i = 0;
    document.body.classList.add('touring');
    App.updateFab();
    root.classList.add('active'); root.style.display = '';
    show();
  }

  function stop() {
    if (!root) return;
    active = false;
    document.body.classList.remove('touring');
    root.classList.remove('active');
    root.style.display = 'none';
    localStorage.setItem('gtb-tour-done', '1');
    App.updateFab();
  }

  function next() { if (STEPS[i].last) { stop(); App.toast('¡Disfruta explorando la boutique!', 'success'); return; } if (i < STEPS.length - 1) { i++; show(); } }
  function prev() { if (i > 0) { i--; show(); } }

  async function doAction(btn) {
    const s = STEPS[i];
    btn.disabled = true;
    if (s.action.pauseFor) {
      paused = true;
      root.style.display = 'none';
      await s.action.run();
      const modal = document.querySelector(s.action.pauseFor);
      if (modal && modal.classList.contains('open')) {
        await new Promise((res) => {
          const mo = new MutationObserver(() => { if (!modal.classList.contains('open')) { mo.disconnect(); res(); } });
          mo.observe(modal, { attributes: true, attributeFilter: ['class'] });
        });
      }
      paused = false;
      root.style.display = '';
      next();
      return;
    }
    await s.action.run();
    await sleep(350);
    btn.innerHTML = '<i class="fa-solid fa-check"></i> ¡Hecho!';
    place();
  }

  async function show() {
    const s = STEPS[i];
    pop.style.opacity = '0';
    if (s.view && App.state.view !== s.view) { App.go(s.view); await sleep(380); }
    if (s.before) { s.before(); await sleep(250); }

    currentEl = s.center ? null : resolve(s.target);
    if (currentEl) await scrollTo(currentEl);
    render(s);
    place();
    pop.style.opacity = '1';
  }

  async function scrollTo(el) {
    const r = el.getBoundingClientRect();
    const fixed = getComputedStyle(el).position === 'fixed' || el.closest('.sidebar, .bottom-nav, .topbar');
    if (fixed) return;
    const vh = window.innerHeight;
    const topSafe = 84;
    const bottomSafe = isMobile() ? 300 : 24;
    if (r.top < topSafe || r.bottom > vh - bottomSafe) {
      const y = window.scrollY + r.top - (isMobile() ? topSafe : Math.max(topSafe, (vh - r.height) / 2));
      window.scrollTo({ top: Math.max(0, y), behavior: 'instant' });
      await sleep(60);
    }
  }

  function render(s) {
    const total = STEPS.length - 2; // sin contar bienvenida y final
    const n = i;
    const text = (window.GTB_DEMO && s.demoText) || (isMobile() && s.mobileText) || s.text;
    pop.className = 'tour-pop' + (s.center ? ' center' : '');
    pop.innerHTML = `
      ${s.center ? `<div class="tp-hero"><i class="fa-solid ${s.icon}"></i></div>` : `
      <div class="tp-step"><span class="badge badge-brand">Paso ${n} de ${total}</span>
        <button class="btn btn-sm btn-text" data-t="skip">Saltar</button></div>`}
      <h3>${s.title}</h3>
      <div class="tp-text">${text}</div>
      ${s.chapters ? `<div class="tour-chapters">${s.chapters.map((c) => `<span class="badge">${c}</span>`).join('')}</div>` : ''}
      ${s.action ? `<div class="tp-do"><button class="btn btn-soft btn-block" data-t="do"><i class="fa-solid ${s.action.icon}"></i> ${s.action.label}</button></div>` : ''}
      ${s.center ? '' : `<div class="tp-progress"><span style="width:${(n / total) * 100}%"></span></div>`}
      <div class="tp-actions" style="${s.center ? 'margin-top:22px;justify-content:center' : ''}">
        ${s.center && !s.last ? '<button class="btn btn-ghost" data-t="skip">Ahora no</button>' : ''}
        ${s.last ? '<button class="btn btn-ghost" data-t="restart"><i class="fa-solid fa-rotate-left"></i> Repetir</button>' : ''}
        ${!s.center ? `<button class="btn btn-ghost btn-sm" data-t="prev" ${i === 0 ? 'disabled' : ''}><i class="fa-solid fa-arrow-left"></i></button><span class="spacer"></span>` : ''}
        <button class="btn btn-primary ${s.center ? '' : 'btn-sm'}" data-t="next">${s.next || (i === STEPS.length - 2 ? 'Finalizar' : 'Siguiente')} <i class="fa-solid fa-arrow-right"></i></button>
      </div>
      ${s.center ? '<div class="tp-keys"><span class="kbd">←</span><span class="kbd">→</span> para navegar · <span class="kbd">Esc</span> para salir</div>' : ''}
      <div class="tp-arrow"></div>`;
  }

  function place() {
    const arrow = pop.querySelector('.tp-arrow');
    if (!currentEl) {
      spot.className = 'tour-spot center';
      pop.style.left = `${(window.innerWidth - pop.offsetWidth) / 2}px`;
      pop.style.top = `${Math.max(20, (window.innerHeight - pop.offsetHeight) / 2)}px`;
      if (arrow) arrow.style.display = 'none';
      return;
    }
    const pad = 8, vw = window.innerWidth, vh = window.innerHeight;
    const r = currentEl.getBoundingClientRect();
    let top = Math.max(r.top - pad, 6), left = Math.max(r.left - pad, 6);
    let bottom = Math.min(r.bottom + pad, vh - 6), right = Math.min(r.right + pad, vw - 6);
    if (isMobile()) bottom = Math.min(bottom, vh - pop.offsetHeight - 24);
    if (bottom - top < 40) bottom = top + 40;
    spot.className = 'tour-spot pulse';
    Object.assign(spot.style, { top: `${top}px`, left: `${left}px`, width: `${right - left}px`, height: `${bottom - top}px` });

    if (isMobile()) { if (arrow) arrow.style.display = 'none'; pop.style.left = ''; pop.style.top = ''; return; }

    const pw = pop.offsetWidth, ph = pop.offsetHeight, gap = 18;
    const space = { right: vw - right, left: left, bottom: vh - bottom, top: top };
    let side = space.right > pw + gap + 10 ? 'right' : space.left > pw + gap + 10 ? 'left' : space.bottom > ph + gap + 10 ? 'bottom' : 'top';
    let x, y;
    if (side === 'right') { x = right + gap; y = top + (bottom - top) / 2 - ph / 2; }
    if (side === 'left') { x = left - gap - pw; y = top + (bottom - top) / 2 - ph / 2; }
    if (side === 'bottom') { x = left + (right - left) / 2 - pw / 2; y = bottom + gap; }
    if (side === 'top') { x = left + (right - left) / 2 - pw / 2; y = top - gap - ph; }
    x = Math.min(Math.max(12, x), vw - pw - 12);
    y = Math.min(Math.max(12, y), vh - ph - 12);
    pop.style.left = `${x}px`; pop.style.top = `${y}px`;

    if (arrow) {
      arrow.style.display = '';
      const ax = Math.min(Math.max(left + (right - left) / 2 - x - 7, 18), pw - 32);
      const ay = Math.min(Math.max(top + (bottom - top) / 2 - y - 7, 18), ph - 32);
      const st = { right: { left: '-8px', top: `${ay}px`, rot: -45 }, left: { left: `${pw - 7}px`, top: `${ay}px`, rot: 135 }, bottom: { left: `${ax}px`, top: '-8px', rot: 45 }, top: { left: `${ax}px`, top: `${ph - 7}px`, rot: 225 } }[side];
      Object.assign(arrow.style, { left: st.left, top: st.top, transform: `rotate(${st.rot}deg)` });
    }
  }

  window.Tour = { start, stop };
})();
