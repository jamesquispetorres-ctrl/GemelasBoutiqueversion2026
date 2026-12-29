/* ==========================================================================
   Gestiona tu Boutique — App
   Vanilla JS · consume la API REST de Spring Boot (/api/*) o demo-api.js
   ========================================================================== */
(() => {
  'use strict';

  // ---------- Utilidades ----------
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const money = (n, d = 2) => 'S/ ' + Number(n || 0).toLocaleString('es-PE', { minimumFractionDigits: d, maximumFractionDigits: d });
  const initials = (name = '') => name.trim().split(/\s+/).slice(0, 2).map((w) => w[0]).join('').toUpperCase() || '?';
  const PALETTES = [['#a3466f', '#7b2d4f'], ['#d9bb84', '#a7814a'], ['#6c7fd8', '#4b62b8'], ['#4fb48d', '#2f8a68'], ['#e08a6b', '#b8583a'], ['#9b7bd1', '#6d4fb0']];
  const avatarStyle = (seed = '') => {
    let h = 0; for (const ch of String(seed)) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
    const [a, b] = PALETTES[h % PALETTES.length];
    return `--a1:${a};--a2:${b}`;
  };
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const pad = (n, l) => String(n).padStart(l, '0');
  const fmtDate = (s, opts) => {
    const d = new Date(s);
    if (isNaN(d)) return '—';
    return d.toLocaleString('es-PE', opts || { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' });
  };
  const relTime = (s) => {
    const d = new Date(s); if (isNaN(d)) return '';
    const m = Math.round((Date.now() - d) / 60000);
    if (m < 1) return 'ahora';
    if (m < 60) return `hace ${m} min`;
    const h = Math.round(m / 60); if (h < 24) return `hace ${h} h`;
    const dd = Math.round(h / 24); return dd === 1 ? 'ayer' : `hace ${dd} días`;
  };

  // ---------- Estado ----------
  const ROLES = {
    admin: { nombre: 'Administradora', icon: 'fa-crown', home: 'dashboard', user: 'Ana Gómez' },
    supervisora: { nombre: 'Supervisora', icon: 'fa-user-tie', home: 'ventas', user: 'Carla Pérez' },
    vendedora: { nombre: 'Asesora de moda', icon: 'fa-bag-shopping', home: 'pos', user: 'Sofía Pineda' },
  };
  const VIEWS = {
    dashboard: ['Dashboard', 'Resumen ejecutivo'],
    pos: ['Punto de venta', 'Catálogo y caja'],
    ventas: ['Ventas', 'Historial de tickets'],
    clientes: ['Clientas', 'Cartera y fidelización'],
    equipo: ['Equipo', 'Colaboradoras del atelier'],
    usuarios: ['Cuentas de acceso', 'Seguridad'],
    catalogo: ['Catálogo', 'Colecciones e inventario'],
    planes: ['Planes', 'Membresías'],
  };
  // Permisos por rol (patrón habitual en POS retail: todas venden; lo sensible lo autoriza la supervisora)
  const PERMS = {
    admin: ['anular', 'clientes.borrar', 'catalogo', 'equipo.gestionar', 'ventas.todas', 'planes'],
    supervisora: ['anular', 'clientes.borrar', 'catalogo', 'ventas.todas'],
    vendedora: [],
  };
  const LOCK_MSG = {
    anular: 'Solo la supervisora o la administradora pueden anular ventas',
    'clientes.borrar': 'Eliminar clientas requiere rol de supervisora o administradora',
    catalogo: 'El catálogo lo gestionan la supervisora y la administradora',
    'equipo.gestionar': 'Solo la administradora gestiona el equipo',
    planes: 'Solo la administradora puede cambiar el plan de suscripción',
  };
  // Código de autorización de la supervisora (demo)
  const SUPERVISOR_PIN = '2468';

  const DEFAULT_COLLECTIONS = [
    { nombre: 'Alta Costura', icon: 'fa-person-dress', color: '#7b2d4f' },
    { nombre: 'Otoño Chic', icon: 'fa-vest', color: '#c8735a' },
    { nombre: 'Tendencia', icon: 'fa-shirt', color: '#e7a9b8' },
    { nombre: 'Básicos Luxe', icon: 'fa-shirt', color: '#d8c3a0' },
    { nombre: 'Atelier', icon: 'fa-scissors', color: '#8f6e5b' },
    { nombre: 'Accesorios', icon: 'fa-gem', color: '#c9a55c' },
    { nombre: 'Bolsos', icon: 'fa-bag-shopping', color: '#2a2326' },
  ];
  const COLL_ICONS = ['fa-person-dress', 'fa-vest', 'fa-shirt', 'fa-scissors', 'fa-gem', 'fa-bag-shopping', 'fa-ring', 'fa-glasses', 'fa-socks', 'fa-shoe-prints', 'fa-crown', 'fa-leaf', 'fa-snowflake', 'fa-sun', 'fa-heart', 'fa-star'];
  const catIcon = (name) => state.collections.find((c) => c.nombre === name)?.icon || 'fa-shirt';
  const COLORS =['#d8c3a0', '#c8735a', '#e7a9b8', '#e9d9b0', '#8f6e5b', '#c9a55c', '#2f6b5a', '#b98b5b', '#2a2326', '#b9a3df', '#7b2d4f', '#5a7fa8'];
  const DEFAULT_PRODUCTS = [
    { id: 1, nombre: 'Vestido Midi Lino Champagne', categoria: 'Alta Costura', desc: 'Tallas S · M · L — Lino natural', precio: 249.9, color: '#d8c3a0', stock: 8 },
    { id: 2, nombre: 'Blazer Velvet Terracota', categoria: 'Otoño Chic', desc: 'Talla única — Forro de seda', precio: 320, color: '#c8735a', stock: 5 },
    { id: 3, nombre: 'Conjunto Rose Two-Piece', categoria: 'Tendencia', desc: 'Edición limitada — Algodón pima', precio: 185, color: '#e7a9b8', stock: 12 },
    { id: 4, nombre: 'Blusa Seda Vainilla', categoria: 'Básicos Luxe', desc: 'Seda italiana', precio: 145, color: '#e9d9b0', stock: 15 },
    { id: 5, nombre: 'Palazzo Moca Suave', categoria: 'Atelier', desc: 'Tallas 28 · 30 · 32 — Caída recta', precio: 195, color: '#8f6e5b', stock: 7 },
    { id: 6, nombre: 'Cinturón Hebilla Oro', categoria: 'Accesorios', desc: 'Cuero genuino hecho a mano', precio: 89, color: '#c9a55c', stock: 20 },
    { id: 7, nombre: 'Vestido Satén Esmeralda', categoria: 'Alta Costura', desc: 'Corte al bies — Satén de seda', precio: 389, color: '#2f6b5a', stock: 4 },
    { id: 8, nombre: 'Abrigo Lana Camel', categoria: 'Otoño Chic', desc: 'Lana merino — Doble botonadura', precio: 459, color: '#b98b5b', stock: 6 },
    { id: 9, nombre: 'Bolso Mini Noir', categoria: 'Bolsos', desc: 'Piel napa — Cadena dorada', precio: 279, color: '#2a2326', stock: 9 },
    { id: 10, nombre: 'Falda Plisada Lila', categoria: 'Tendencia', desc: 'Midi — Gasa plisada', precio: 159, color: '#b9a3df', stock: 11 },
  ];
  const PLANS = [
    { id: 'esencial', name: 'Atelier Esencial', desc: 'Para diseñadoras independientes con un punto de venta.', m: 129, a: 96, features: ['2 asesoras en caja', 'Hasta 500 clientas', 'Tickets y boletas express', 'Reporte mensual de ventas'] },
    { id: 'pro', name: 'Boutique Pro', desc: 'La solución completa para boutiques con alto flujo.', m: 289, a: 216, features: ['8 asesoras y supervisoras', 'Clientas ilimitadas', 'POS táctil avanzado', 'Programa de puntos VIP', 'Métricas en tiempo real'], popular: true },
    { id: 'imperial', name: 'Franquicia Imperial', desc: 'Para marcas multitienda y casas de alta costura.', m: 549, a: 410, features: ['Tiendas ilimitadas', 'Recomendador con IA', 'Facturación electrónica SUNAT', 'Asesor dedicado 24/7', 'App móvil VIP'] },
  ];

  const state = {
    role: 'admin',
    view: 'dashboard',
    clientes: [], empleados: [], usuarios: [], ventas: [],
    products: JSON.parse(localStorage.getItem('gtb-products') || 'null') || DEFAULT_PRODUCTS,
    collections: JSON.parse(localStorage.getItem('gtb-collections') || 'null') || DEFAULT_COLLECTIONS,
    editProd: null, editColl: null, catFilter: '', pinCb: null,
    cart: [],
    pay: 'Efectivo',
    filterCat: 'Todas',
    clienteSeg: '',
    plan: localStorage.getItem('gtb-plan') || 'pro',
    cycle: 'mensual',
    loaded: false,
    charts: {},
  };
  const saveProducts = () => localStorage.setItem('gtb-products', JSON.stringify(state.products));
  const saveCollections = () => localStorage.setItem('gtb-collections', JSON.stringify(state.collections));
  const can = (p) => PERMS[state.role].includes(p);
  const myUser = () => state.usuarios.find((u) => `${u.nombres} ${u.apellidos}`.startsWith(ROLES[state.role].user));
  const lockedBtn = (perm, icon = 'fa-lock', cls = 'icon-btn sm') =>
    `<button class="${cls} locked" data-lock-msg="${esc(LOCK_MSG[perm])}" aria-label="Bloqueado"><i class="fa-solid ${icon}"></i></button>`;

  // ---------- API ----------
  const api = window.GTB_DEMO ? window.DemoApi : {
    async get(path) {
      const r = await fetch(`/api/${path}`);
      if (!r.ok) throw new Error(`GET ${path} ${r.status}`);
      return r.json();
    },
    async post(path, body) {
      const r = await fetch(`/api/${path}`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
      if (!r.ok) throw new Error(`POST ${path} ${r.status}`);
      return r.json();
    },
    async del(path) {
      const r = await fetch(`/api/${path}`, { method: 'DELETE' });
      if (!r.ok) throw new Error(`DELETE ${path} ${r.status}`);
    },
  };

  async function loadAll() {
    try {
      const [c, e, u, v] = await Promise.all([api.get('clientes'), api.get('empleados'), api.get('usuarios'), api.get('ventas')]);
      Object.assign(state, { clientes: c, empleados: e, usuarios: u, ventas: v, loaded: true });
    } catch (err) {
      console.warn(err);
      toast('No se pudo conectar con la API. Revisa que el servidor esté activo.', 'danger');
    }
    renderAll();
  }

  // ---------- Toasts ----------
  function toast(msg, type = 'info') {
    const icons = { success: 'fa-check', danger: 'fa-triangle-exclamation', info: 'fa-wand-magic-sparkles' };
    const el = document.createElement('div');
    el.className = `toast ${type}`;
    el.innerHTML = `<span class="t-ic"><i class="fa-solid ${icons[type] || icons.info}"></i></span><span>${esc(msg)}</span>`;
    $('#toasts').appendChild(el);
    setTimeout(() => { el.classList.add('leaving'); setTimeout(() => el.remove(), 300); }, 3200);
  }

  // ---------- Modales ----------
  function openModal(id) { $('#' + id).classList.add('open'); document.body.classList.add('no-scroll'); }
  function closeModals() { $$('.modal.open').forEach((m) => m.classList.remove('open')); document.body.classList.remove('no-scroll'); }
  let confirmCb = null;
  function confirmDialog(title, text, cb) {
    $('#confirm-title').textContent = title;
    $('#confirm-text').textContent = text;
    confirmCb = cb;
    openModal('modal-confirm');
  }

  // ---------- Tema ----------
  function applyTheme(t) {
    document.documentElement.setAttribute('data-theme', t);
    localStorage.setItem('gtb-theme', t);
    $$('[data-theme-toggle] i').forEach((i) => { i.className = `fa-solid ${t === 'dark' ? 'fa-sun' : 'fa-moon'}`; });
    if (state.loaded) renderCharts();
  }
  const toggleTheme = () => applyTheme(document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark');

  // ---------- Entrada / Loader ----------
  const readCuentas = () => { try { return JSON.parse(localStorage.getItem('gtb-cuentas')) || {}; } catch { return {}; } };
  // Nombre visible: el de la cuenta registrada o el de la persona de ejemplo del rol
  const displayName = (role) => (role === 'admin' && state.cuenta) || ROLES[role].user;

  async function enter(role = 'admin', { silent = false, nombre } = {}) {
    if (nombre !== undefined || silent) state.cuenta = nombre || null;
    closeModals();
    const loader = $('#loader'), bar = $('#loader-bar');
    $('#loader-status').textContent = `Entrando como ${ROLES[role].nombre}…`;
    bar.style.transition = 'none'; bar.style.width = '0';
    loader.classList.add('active');
    await sleep(40);
    bar.style.transition = ''; bar.style.width = '100%';
    if (!state.loaded) await loadAll();
    await sleep(1000);
    setRole(role);
    $('#landing').classList.add('hidden');
    loader.classList.remove('active');
    renderCharts();
    if (!silent) {
      toast(`Bienvenida, ${displayName(role).split(' ')[0]} — modo ${ROLES[role].nombre}`, 'success');
      if (!localStorage.getItem('gtb-tour-done')) setTimeout(() => $('#tour-prompt').classList.add('show'), 1400);
    }
  }

  function logout() {
    $('#landing').classList.remove('hidden');
    closeSidebar();
    window.Tour?.stop();
  }

  function setRole(role) {
    state.role = role;
    const r = ROLES[role];
    $('#user-name').textContent = displayName(role);
    $('#user-role').textContent = r.nombre;
    $('#user-avatar').textContent = initials(displayName(role));
    $('#user-avatar').setAttribute('style', avatarStyle(displayName(role)));
    $('#role-pill-ic').className = `fa-solid ${r.icon}`;
    $('#role-pill-lbl').textContent = r.nombre;
    $$('[data-roles]').forEach((el) => {
      const ok = el.dataset.roles.split(',').includes(role);
      el.style.display = ok ? '' : 'none';
    });
    $$('[data-perm]').forEach((el) => {
      const ok = can(el.dataset.perm);
      el.classList.toggle('locked', !ok);
      if (ok) delete el.dataset.lockMsg; else el.dataset.lockMsg = LOCK_MSG[el.dataset.perm];
    });
    renderAll();
    go(r.home);
  }
  const canSee = (view) => {
    const el = $(`.nav-item[data-view="${view}"]`);
    return !el || !el.dataset.roles || el.dataset.roles.split(',').includes(state.role);
  };

  // ---------- Navegación ----------
  function go(view) {
    if (!VIEWS[view]) return;
    if (!canSee(view)) { toast(`Tu rol (${ROLES[state.role].nombre}) no tiene acceso a ${VIEWS[view][0]}`, 'danger'); return; }
    state.view = view;
    $$('.view').forEach((v) => v.classList.toggle('active', v.id === `view-${view}`));
    $$('[data-view]').forEach((b) => b.classList.toggle('active', b.dataset.view === view));
    $('#crumb-title').textContent = VIEWS[view][0];
    $('#crumb-sub').textContent = `Gestiona tu Boutique / ${VIEWS[view][1]}`;
    closeSidebar();
    window.scrollTo({ top: 0, behavior: 'instant' });
    updateFab();
    if (view === 'dashboard') requestAnimationFrame(renderCharts);
  }
  function openSidebar() { $('#sidebar').classList.add('open'); $('#scrim').classList.add('open'); }
  function closeSidebar() { $('#sidebar').classList.remove('open'); $('#scrim').classList.remove('open'); }

  // ---------- Render ----------
  function renderAll() {
    renderDashboard();
    renderProducts();
    renderCart();
    renderVentas();
    renderCatalogo();
    renderClientes();
    renderEquipo();
    renderUsuarios();
    renderPlans();
    fillSelects();
  }

  const clienteName = (v) => v.cliente?.nombres || 'Público general';
  const asesoraName = (v) => (v.usuario ? `${v.usuario.nombres} ${v.usuario.apellidos}` : 'Caja boutique');

  function last7() {
    const days = [];
    const today = new Date(); today.setHours(0, 0, 0, 0);
    for (let i = 6; i >= 0; i--) { const d = new Date(today); d.setDate(d.getDate() - i); days.push(d); }
    return days.map((d) => {
      const next = new Date(d); next.setDate(d.getDate() + 1);
      const vs = state.ventas.filter((v) => { const f = new Date(v.fecha); return f >= d && f < next; });
      return { label: d.toLocaleDateString('es-PE', { weekday: 'short' }).replace('.', ''), total: vs.reduce((a, v) => a + v.total, 0), count: vs.length };
    });
  }

  function countUp(el, to, fmt) {
    const from = 0, dur = 900, t0 = performance.now();
    const step = (t) => {
      const p = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - p, 3);
      el.textContent = fmt(from + (to - from) * e);
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }

  function sparkline(svg, values, color) {
    const w = 120, h = 46, max = Math.max(...values, 1);
    const pts = values.map((v, i) => [(i / (values.length - 1)) * w, h - 4 - (v / max) * (h - 10)]);
    const line = pts.map((p, i) => `${i ? 'L' : 'M'}${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(' ');
    const id = 'g' + Math.random().toString(36).slice(2, 7);
    svg.setAttribute('viewBox', `0 0 ${w} ${h}`);
    svg.innerHTML = `<defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${color}" stop-opacity=".28"/><stop offset="1" stop-color="${color}" stop-opacity="0"/></linearGradient></defs>
      <path d="${line} L${w},${h} L0,${h} Z" fill="url(#${id})"/><path d="${line}" fill="none" stroke="${color}" stroke-width="1.8" stroke-linecap="round"/>`;
  }

  function renderDashboard() {
    const v = state.ventas;
    const total = v.reduce((a, x) => a + x.total, 0);
    const week = last7();
    const now = Date.now();
    const thisWeek = v.filter((x) => now - new Date(x.fecha) < 7 * 864e5).reduce((a, x) => a + x.total, 0);
    const prevWeek = v.filter((x) => { const d = now - new Date(x.fecha); return d >= 7 * 864e5 && d < 14 * 864e5; }).reduce((a, x) => a + x.total, 0);
    const delta = prevWeek ? ((thisWeek - prevWeek) / prevWeek) * 100 : (thisWeek ? 100 : 0);
    const today = new Date(); today.setHours(0, 0, 0, 0);

    countUp($('#kpi-ingresos'), total, (n) => money(n, 0));
    countUp($('#kpi-tickets'), v.length, (n) => Math.round(n));
    countUp($('#kpi-promedio'), v.length ? total / v.length : 0, (n) => money(n, 0));
    countUp($('#kpi-clientes'), state.clientes.length, (n) => Math.round(n));
    $('#kpi-ingresos-delta').innerHTML = `<i class="fa-solid fa-arrow-trend-${delta >= 0 ? 'up' : 'down'}"></i> ${delta >= 0 ? '+' : ''}${delta.toFixed(0)}%`;
    $('#kpi-ingresos-delta').className = `badge ${delta >= 0 ? 'badge-success' : 'badge-warning'}`;
    $('#kpi-tickets-hoy').textContent = `${v.filter((x) => new Date(x.fecha) >= today).length} hoy`;
    $('#kpi-vip').textContent = `${state.clientes.filter((c) => c.tipo === 'VIP').length} VIP`;
    const css = getComputedStyle(document.documentElement);
    sparkline($('#spark-ingresos'), week.map((d) => d.total), css.getPropertyValue('--brand').trim());
    sparkline($('#spark-tickets'), week.map((d) => d.count), css.getPropertyValue('--gold').trim());

    const h = new Date().getHours();
    $('#greeting').textContent = (h < 12 ? 'Buenos días' : h < 19 ? 'Buenas tardes' : 'Buenas noches') + ', ' + displayName(state.role).split(' ')[0];

    // recientes
    const recent = [...v].sort((a, b) => new Date(b.fecha) - new Date(a.fecha)).slice(0, 5);
    $('#dash-recent').innerHTML = recent.length ? recent.map((x) => `
      <div class="list-row">
        <div class="avatar sm" style="${avatarStyle(clienteName(x))}">${initials(clienteName(x))}</div>
        <div class="meta"><strong>${esc(clienteName(x))}</strong><span>#VEN-${pad(x.id, 4)} · ${relTime(x.fecha)}</span></div>
        <div class="amount">${money(x.total)}</div>
      </div>`).join('') : emptyRow('fa-receipt', 'Aún no hay ventas');

    // top prendas (simulado por precio/stock)
    const top = [...state.products].sort((a, b) => b.precio * (20 - b.stock) - a.precio * (20 - a.stock)).slice(0, 4);
    $('#dash-top').innerHTML = top.map((p, i) => `
      <div class="list-row">
        <span class="rank">${i + 1}</span>
        <div class="swatch" style="background:${p.color}"><i class="fa-solid ${catIcon(p.categoria)}"></i></div>
        <div class="meta"><strong>${esc(p.nombre)}</strong><span>${esc(p.categoria)}</span></div>
        <div class="amount" style="font-size:15px">${money(p.precio, 0)}</div>
      </div>`).join('');

    // ranking equipo
    const byUser = {};
    v.forEach((x) => { const n = asesoraName(x); byUser[n] = (byUser[n] || 0) + x.total; });
    const rank = Object.entries(byUser).sort((a, b) => b[1] - a[1]).slice(0, 4);
    const maxU = rank[0]?.[1] || 1;
    $('#dash-team').innerHTML = rank.length ? rank.map(([n, t]) => `
      <div class="list-row">
        <div class="avatar sm" style="${avatarStyle(n)}">${initials(n)}</div>
        <div class="meta"><strong>${esc(n)}</strong><div class="bar"><span style="width:${(t / maxU) * 100}%"></span></div></div>
        <div class="amount" style="font-size:15px">${money(t, 0)}</div>
      </div>`).join('') : emptyRow('fa-user-tie', 'Sin datos aún');
  }
  const emptyRow = (icon, text) => `<div class="cart-empty"><div class="ill"><i class="fa-solid ${icon}"></i></div>${text}</div>`;

  function renderCharts() {
    if (typeof Chart === 'undefined' || state.view !== 'dashboard' || !state.loaded) return;
    const css = getComputedStyle(document.documentElement);
    const c = (n) => css.getPropertyValue(n).trim();
    const week = last7();
    Chart.defaults.font.family = 'Inter, system-ui, sans-serif';
    Chart.defaults.color = c('--muted');

    state.charts.ventas?.destroy();
    const ctx = $('#chart-ventas').getContext('2d');
    const grad = ctx.createLinearGradient(0, 0, 0, 280);
    grad.addColorStop(0, c('--brand') + '55'); grad.addColorStop(1, c('--brand') + '00');
    state.charts.ventas = new Chart(ctx, {
      type: 'line',
      data: {
        labels: week.map((d) => d.label),
        datasets: [{ data: week.map((d) => +d.total.toFixed(2)), borderColor: c('--brand'), backgroundColor: grad, fill: true, tension: .42, borderWidth: 2.5, pointRadius: 4, pointHoverRadius: 7, pointBackgroundColor: c('--surface'), pointBorderColor: c('--brand'), pointBorderWidth: 2 }],
      },
      options: {
        maintainAspectRatio: false, animation: { duration: 900, easing: 'easeOutQuart' },
        interaction: { intersect: false, mode: 'index' },
        plugins: { legend: { display: false }, tooltip: { backgroundColor: c('--ink'), titleColor: c('--surface'), bodyColor: c('--surface'), padding: 12, cornerRadius: 10, displayColors: false, callbacks: { label: (i) => money(i.parsed.y) + ` · ${week[i.dataIndex].count} tickets` } } },
        scales: {
          x: { grid: { display: false }, border: { display: false } },
          y: { beginAtZero: true, grid: { color: c('--line') }, border: { display: false }, ticks: { callback: (v) => 'S/ ' + v } },
        },
      },
    });

    const seg = { VIP: 0, Regular: 0, Mayorista: 0 };
    state.ventas.forEach((v) => { const t = v.cliente?.tipo; if (t in seg) seg[t] += v.total; });
    const colors = [c('--brand'), c('--gold'), c('--info')];
    state.charts.seg?.destroy();
    state.charts.seg = new Chart($('#chart-segmentos'), {
      type: 'doughnut',
      data: { labels: Object.keys(seg), datasets: [{ data: Object.values(seg).map((x) => +x.toFixed(2)), backgroundColor: colors, borderColor: c('--surface'), borderWidth: 4, hoverOffset: 6 }] },
      options: { maintainAspectRatio: false, cutout: '72%', plugins: { legend: { display: false }, tooltip: { callbacks: { label: (i) => ' ' + money(i.parsed) } } } },
    });
    const sum = Object.values(seg).reduce((a, b) => a + b, 0) || 1;
    $('#legend-segmentos').innerHTML = Object.entries(seg).map(([k, v], i) =>
      `<div class="legend-row"><i style="background:${colors[i]}"></i>${k}<strong>${Math.round((v / sum) * 100)}%</strong></div>`).join('');
  }

  // ---------- POS ----------
  function renderChips() {
    const cats = ['Todas', ...state.collections.map((c) => c.nombre).filter((n) => state.products.some((p) => p.categoria === n))];
    $('#pos-chips').innerHTML = cats.map((c) => `<button class="chip ${c === state.filterCat ? 'active' : ''}" data-cat="${esc(c)}">${esc(c)}</button>`).join('');
  }
  function renderProducts() {
    renderChips();
    const q = ($('#pos-search').value || '').toLowerCase();
    const list = state.products.filter((p) =>
      (state.filterCat === 'Todas' || p.categoria === state.filterCat) &&
      (p.nombre + ' ' + p.desc + ' ' + p.categoria).toLowerCase().includes(q));
    $('#products').innerHTML = list.length ? list.map((p) => `
      <button class="product" data-add="${p.id}">
        <div class="product-art" style="--c:${p.color}">
          <span class="product-tag">${esc(p.categoria)}</span>
          <span class="product-stock ${p.stock <= 5 ? 'low' : ''}">${p.stock ? p.stock + ' en stock' : 'Agotada'}</span>
          <i class="fa-solid ${catIcon(p.categoria)}"></i>
        </div>
        <div class="product-body">
          <h4>${esc(p.nombre)}</h4>
          <p>${esc(p.desc)}</p>
          <div class="product-foot"><span class="product-price">${money(p.precio)}</span><span class="add-btn"><i class="fa-solid fa-plus"></i></span></div>
        </div>
      </button>`).join('') : `<div class="card" style="grid-column:1/-1">${emptyRow('fa-magnifying-glass', 'No encontramos prendas con ese filtro')}</div>`;
  }

  function addToCart(id, el) {
    const p = state.products.find((x) => x.id == id);
    if (!p) return;
    const item = state.cart.find((x) => x.id == id);
    if ((item?.qty || 0) >= p.stock) return toast(p.stock ? `Solo hay ${p.stock} en stock de ${p.nombre}` : `${p.nombre} está agotada`, 'danger');
    if (item) item.qty++; else state.cart.push({ id: p.id, qty: 1 });
    if (el) { el.classList.remove('bump'); void el.offsetWidth; el.classList.add('bump'); }
    renderCart();
    toast(`${p.nombre} añadida al ticket`, 'success');
  }
  function cartLines() {
    return state.cart.map((c) => ({ ...state.products.find((p) => p.id == c.id), qty: c.qty })).filter((x) => x.nombre);
  }
  function cartTotals() {
    const sub = cartLines().reduce((a, x) => a + x.precio * x.qty, 0);
    return { sub, igv: sub * 0.18, total: sub * 1.18, count: state.cart.reduce((a, x) => a + x.qty, 0) };
  }
  function renderCart() {
    const lines = cartLines();
    const t = cartTotals();
    $('#cart-items').innerHTML = lines.length ? lines.map((x) => `
      <div class="cart-item">
        <div class="swatch" style="background:${x.color}"><i class="fa-solid ${catIcon(x.categoria)}"></i></div>
        <div class="meta"><strong>${esc(x.nombre)}</strong><span>${money(x.precio)} c/u</span></div>
        <div class="qty"><button data-qty="${x.id}" data-d="-1" aria-label="Quitar uno"><i class="fa-solid fa-minus"></i></button><span>${x.qty}</span><button data-qty="${x.id}" data-d="1" aria-label="Añadir uno"><i class="fa-solid fa-plus"></i></button></div>
      </div>`).join('') : `<div class="cart-empty"><div class="ill"><i class="fa-solid fa-bag-shopping"></i></div>Tu ticket está vacío.<br>Toca una prenda del catálogo.</div>`;
    $('#cart-subtotal').textContent = money(t.sub);
    $('#cart-igv').textContent = money(t.igv);
    $('#cart-total').textContent = money(t.total);
    $('#cart-count-lbl').textContent = `${t.count} ${t.count === 1 ? 'prenda' : 'prendas'}`;
    $$('[data-cart-count]').forEach((e) => { e.textContent = t.count || ''; });
    $('#fab-count').textContent = t.count;
    $('#fab-total').textContent = money(t.total);
    updateFab();
  }
  function updateFab() {
    $('#fab-cart').classList.toggle('show', state.view === 'pos' && state.cart.length > 0 && !document.body.classList.contains('touring'));
  }

  async function checkout() {
    if (!state.cart.length) { toast('Agrega al menos una prenda al ticket', 'danger'); return; }
    const t = cartTotals();
    const cid = $('#pos-cliente').value, uid = $('#pos-usuario').value;
    const btn = $('#btn-checkout');
    btn.disabled = true; btn.innerHTML = '<i class="fa-solid fa-circle-notch fa-spin"></i> Procesando…';
    try {
      const saved = await api.post('ventas', { total: +t.total.toFixed(2), cliente: cid ? { id: +cid } : null, usuario: uid ? { id: +uid } : null });
      const cl = state.clientes.find((c) => c.id == cid), us = state.usuarios.find((u) => u.id == uid);
      $('#t-id').textContent = `#VEN-${pad(saved.id, 4)}`;
      $('#t-fecha').textContent = fmtDate(saved.fecha || new Date(), { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });
      $('#t-cliente').textContent = cl?.nombres || 'Público general';
      $('#t-asesora').textContent = us ? `${us.nombres} ${us.apellidos}` : 'Caja boutique';
      $('#t-pago').textContent = state.pay;
      $('#t-items').innerHTML = cartLines().map((x) => `<div class="r-row"><span>${x.qty} × ${esc(x.nombre)}</span><span>${money(x.precio * x.qty)}</span></div>`).join('');
      $('#t-sub').textContent = money(t.sub); $('#t-igv').textContent = money(t.igv); $('#t-total').textContent = money(t.total);
      // descuenta stock
      state.cart.forEach((c) => { const p = state.products.find((x) => x.id == c.id); if (p) p.stock = Math.max(0, p.stock - c.qty); });
      saveProducts();
      state.cart = [];
      state.ventas = await api.get('ventas');
      renderCart(); renderProducts(); renderVentas(); renderDashboard(); renderClientes(); renderEquipo();
      openModal('modal-ticket');
    } catch (e) {
      toast('No se pudo registrar la venta', 'danger');
    } finally {
      btn.disabled = false; btn.innerHTML = '<i class="fa-solid fa-receipt"></i> Cobrar y emitir ticket';
    }
  }

  // ---------- Ventas ----------
  // La asesora solo ve sus propias ventas; supervisora y administradora ven todo el historial
  function visibleVentas() {
    if (can('ventas.todas')) return state.ventas;
    const me = myUser();
    return state.ventas.filter((v) => me && v.usuario?.id === me.id);
  }
  function renderVentas() {
    const q = ($('#search-ventas').value || '').toLowerCase();
    const own = visibleVentas();
    const all = can('ventas.todas');
    $('#ventas-title').textContent = all ? 'Ventas registradas' : 'Mis ventas';
    $('#ventas-sub').innerHTML = all ? 'Auditoría completa de tickets emitidos.'
      : '<i class="fa-solid fa-user-lock"></i> Solo ves tus tickets. Para anular uno se necesita el código de la supervisora.';
    const list = [...own].sort((a, b) => new Date(b.fecha) - new Date(a.fecha))
      .filter((v) => (clienteName(v) + ' ' + asesoraName(v) + ' ' + v.id).toLowerCase().includes(q));
    const total = own.reduce((a, v) => a + v.total, 0);
    $('#sum-total').textContent = money(total, 0);
    $('#sum-count').textContent = own.length;
    $('#sum-max').textContent = money(Math.max(0, ...own.map((v) => v.total)), 0);
    $('#tbody-ventas').innerHTML = list.length ? list.map((v) => `
      <tr>
        <td data-label="Ticket"><strong>#VEN-${pad(v.id, 4)}</strong></td>
        <td data-label="Clienta" class="primary"><div class="who"><div class="avatar sm" style="${avatarStyle(clienteName(v))}">${initials(clienteName(v))}</div><div><strong>${esc(clienteName(v))}</strong><span>${esc(v.cliente?.tipo || 'Mostrador')}</span></div></div></td>
        <td data-label="Atendida por">${esc(asesoraName(v))}</td>
        <td data-label="Fecha"><span title="${fmtDate(v.fecha)}">${fmtDate(v.fecha)}</span></td>
        <td data-label="Total"><span class="num">${money(v.total)}</span></td>
        <td class="actions">${can('anular')
          ? `<button class="icon-btn sm danger" data-del="ventas" data-id="${v.id}" aria-label="Anular" title="Anular venta"><i class="fa-solid fa-ban"></i></button>`
          : `<button class="icon-btn sm danger" data-pin-anular="${v.id}" aria-label="Solicitar anulación" title="Requiere código de supervisora"><i class="fa-solid fa-key"></i></button>`}</td>
      </tr>`).join('') : `<tr><td colspan="6" class="table-empty"><i class="fa-solid fa-receipt"></i>No hay ventas que coincidan</td></tr>`;
  }

  function exportCSV() {
    const rows = [['Ticket', 'Fecha', 'Clienta', 'Segmento', 'Asesora', 'Total']].concat(
      visibleVentas().map((v) => [`VEN-${pad(v.id, 4)}`, fmtDate(v.fecha, { dateStyle: 'short', timeStyle: 'short' }), clienteName(v), v.cliente?.tipo || '', asesoraName(v), v.total.toFixed(2)]));
    const csv = '﻿' + rows.map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(',')).join('\n');
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
    a.download = `ventas-boutique-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    toast('CSV exportado correctamente', 'success');
  }

  // ---------- Clientes ----------
  const segBadge = (t) => ({ VIP: 'badge-gold', Mayorista: 'badge-info', Regular: 'badge' }[t] || 'badge');
  function renderClientes() {
    const q = ($('#search-clientes').value || '').toLowerCase();
    const list = state.clientes.filter((c) => (!state.clienteSeg || c.tipo === state.clienteSeg) && (c.nombres.toLowerCase().includes(q) || c.documento.includes(q)));
    $('#tbody-clientes').innerHTML = list.length ? list.map((c) => {
      const vs = state.ventas.filter((v) => v.cliente?.id === c.id);
      const tot = vs.reduce((a, v) => a + v.total, 0);
      return `<tr>
        <td data-label="Clienta" class="primary"><div class="who"><div class="avatar" style="${avatarStyle(c.nombres)}">${initials(c.nombres)}</div><div><strong>${esc(c.nombres)}</strong><span>#CLI-${pad(c.id, 3)}</span></div></div></td>
        <td data-label="Segmento"><span class="badge ${segBadge(c.tipo)}">${c.tipo === 'VIP' ? '<i class="fa-solid fa-crown"></i> ' : ''}${esc(c.tipo)}</span></td>
        <td data-label="Documento"><span class="mono">${esc(c.documento)}</span></td>
        <td data-label="Teléfono"><a href="https://wa.me/51${esc(c.telefono)}" target="_blank" rel="noopener" style="text-decoration:none;color:var(--ink-2)"><i class="fa-brands fa-whatsapp" style="color:#25a366"></i> ${esc(c.telefono)}</a></td>
        <td data-label="Compras"><strong>${money(tot, 0)}</strong> <span style="color:var(--faint);font-size:12px">· ${vs.length}</span></td>
        <td class="actions">${can('clientes.borrar') ? `<button class="icon-btn sm danger" data-del="clientes" data-id="${c.id}" aria-label="Eliminar"><i class="fa-solid fa-trash-can"></i></button>` : lockedBtn('clientes.borrar')}</td>
      </tr>`;
    }).join('') : `<tr><td colspan="6" class="table-empty"><i class="fa-solid fa-crown"></i>No hay clientas con este filtro</td></tr>`;
  }

  // ---------- Equipo ----------
  function renderEquipo() {
    const q = ($('#search-equipo').value || '').toLowerCase();
    const list = state.empleados.filter((e) => (`${e.nombres} ${e.apellidos} ${e.dni}`).toLowerCase().includes(q));
    $('#team-grid').innerHTML = list.map((e) => {
      const full = `${e.nombres} ${e.apellidos}`;
      const acc = state.usuarios.find((u) => u.empleado?.id === e.id);
      const vs = acc ? state.ventas.filter((v) => v.usuario?.id === acc.id) : [];
      return `<div class="card member">
        ${can('equipo.gestionar') ? `<button class="icon-btn sm danger del" data-del="empleados" data-id="${e.id}" aria-label="Eliminar"><i class="fa-solid fa-trash-can"></i></button>` : lockedBtn('equipo.gestionar', 'fa-lock', 'icon-btn sm del')}
        <div class="avatar" style="${avatarStyle(full)}">${initials(full)}</div>
        <h4>${esc(full)}</h4>
        <div class="role">Asesora de imagen</div>
        <div style="margin-top:8px">${acc ? '<span class="badge badge-success badge-dot">Cuenta activa</span>' : '<span class="badge">Sin cuenta</span>'}</div>
        <div class="stats"><div><strong>${vs.length}</strong><span>ventas</span></div><div><strong>${money(vs.reduce((a, v) => a + v.total, 0), 0)}</strong><span>generado</span></div></div>
        <div class="contact"><div><i class="fa-solid fa-envelope"></i><span>${esc(e.correo)}</span></div><div><i class="fa-solid fa-id-card"></i><span>DNI ${esc(e.dni)}</span></div></div>
      </div>`;
    }).join('') + `<button class="card add-member ${can('equipo.gestionar') ? '' : 'locked'}" data-action="new-empleado" data-lock-msg="${LOCK_MSG['equipo.gestionar']}"><span><i class="fa-solid fa-user-plus"></i>Agregar colaboradora</span></button>`;
  }

  // ---------- Usuarios ----------
  function renderUsuarios() {
    $('#tbody-usuarios').innerHTML = state.usuarios.length ? state.usuarios.map((u) => {
      const full = `${u.nombres} ${u.apellidos}`;
      return `<tr>
        <td data-label="Usuario" class="primary"><div class="who"><div class="avatar" style="${avatarStyle(full)}">${initials(full)}</div><div><strong>${esc(full)}</strong><span>#USR-${pad(u.id, 3)}</span></div></div></td>
        <td data-label="Correo">${esc(u.correo)}</td>
        <td data-label="DNI"><span class="mono">${esc(u.dni)}</span></td>
        <td data-label="Colaboradora">${u.empleado ? `<span class="badge badge-brand">${esc(u.empleado.nombres)} ${esc(u.empleado.apellidos)}</span>` : '<span style="color:var(--faint)">General</span>'}</td>
        <td data-label="Estado"><span class="badge badge-success badge-dot">Activa</span></td>
        <td class="actions"><button class="icon-btn sm danger" data-del="usuarios" data-id="${u.id}" aria-label="Eliminar"><i class="fa-solid fa-trash-can"></i></button></td>
      </tr>`;
    }).join('') : `<tr><td colspan="6" class="table-empty"><i class="fa-solid fa-id-card"></i>No hay cuentas de acceso</td></tr>`;
  }

  // ---------- Planes ----------
  function renderPlans() {
    $('#plans').innerHTML = PLANS.map((p) => {
      const price = state.cycle === 'mensual' ? p.m : p.a;
      const current = state.plan === p.id;
      return `<div class="card plan ${p.popular ? 'featured' : ''}">
        ${p.popular ? '<span class="badge badge-gold ribbon"><i class="fa-solid fa-star"></i> Más popular</span>' : ''}
        <h3>${p.name}</h3>
        <p class="desc">${p.desc}</p>
        <div class="price"><span>S/</span><strong>${price}</strong><span>/ mes${state.cycle === 'anual' ? ' · anual' : ''}</span></div>
        <ul>${p.features.map((f) => `<li><i class="fa-solid fa-circle-check"></i>${f}</li>`).join('')}</ul>
        <button class="btn btn-block ${current ? 'btn-ghost' : p.popular ? 'btn-gold' : 'btn-primary'} ${!current && !can('planes') ? 'locked' : ''}" data-lock-msg="${LOCK_MSG.planes}" data-plan="${p.id}" ${current ? 'disabled' : ''}>
          ${current ? '<i class="fa-solid fa-check"></i> Plan actual' : 'Elegir ' + p.name}
        </button>
      </div>`;
    }).join('');
  }

  // ---------- Selects ----------
  const colorChips = (sel) => COLORS.map((c) => `<button type="button" class="chip swatch-chip ${c === sel ? 'active' : ''}" data-color="${c}" style="--c:${c}" aria-label="Color ${c}"></button>`).join('');
  function fillSelects() {
    const keepCli = $('#pos-cliente').value;
    $('#pos-cliente').innerHTML = '<option value="">Público general</option>' + state.clientes.map((c) => `<option value="${c.id}">${esc(c.nombres)} · ${esc(c.tipo)}</option>`).join('');
    $('#pos-cliente').value = state.clientes.some((c) => c.id == keepCli) ? keepCli : '';
    $('#pos-usuario').innerHTML = '<option value="">Caja boutique</option>' + state.usuarios.map((u) => `<option value="${u.id}">${esc(u.nombres)} ${esc(u.apellidos)}</option>`).join('');
    // Cada venta queda a nombre de quien inicia sesión; la asesora no puede atribuirla a otra persona
    $('#pos-usuario').value = myUser()?.id ?? '';
    $('#pos-usuario').disabled = state.role === 'vendedora';
    $('#usu-empleado').innerHTML = '<option value="">Selecciona…</option>' + state.empleados.map((e) => `<option value="${e.id}">${esc(e.nombres)} ${esc(e.apellidos)}</option>`).join('');
    $('#prod-categoria').innerHTML = state.collections.map((c) => `<option>${esc(c.nombre)}</option>`).join('');
    $('#cat-filter').innerHTML = '<option value="">Todas las colecciones</option>' + state.collections.map((c) => `<option ${c.nombre === state.catFilter ? 'selected' : ''}>${esc(c.nombre)}</option>`).join('');
  }

  // ---------- Catálogo (colecciones + prendas) ----------
  function renderCatalogo() {
    const P = state.products;
    const low = P.filter((p) => p.stock <= 5);
    const value = P.reduce((a, p) => a + p.precio * p.stock, 0);
    $('#cat-stats').innerHTML = `
      <div class="item"><span>Prendas</span><strong>${P.length}</strong></div>
      <div class="item"><span>Colecciones</span><strong>${state.collections.length}</strong></div>
      <div class="item ${low.length ? 'warn' : ''}"><span>Stock bajo (≤ 5)</span><strong>${low.length}</strong></div>
      <div class="item"><span>Valor del inventario</span><strong>${money(value, 0)}</strong></div>`;

    $('#coll-grid').innerHTML = state.collections.map((c, i) => {
      const items = P.filter((p) => p.categoria === c.nombre);
      return `<div class="coll-card" style="--c:${c.color}">
        <div class="coll-ic"><i class="fa-solid ${c.icon}"></i></div>
        <div class="coll-meta"><strong>${esc(c.nombre)}</strong><span>${items.length} ${items.length === 1 ? 'prenda' : 'prendas'} · ${items.reduce((a, p) => a + p.stock, 0)} uds.</span></div>
        <div class="coll-actions">
          <button class="icon-btn sm" data-coll-edit="${i}" aria-label="Editar colección"><i class="fa-solid fa-pen"></i></button>
          <button class="icon-btn sm danger" data-coll-del="${i}" aria-label="Eliminar colección"><i class="fa-solid fa-trash-can"></i></button>
        </div>
      </div>`;
    }).join('') + `<button class="coll-card coll-add" data-action="new-coleccion"><i class="fa-solid fa-plus"></i> Nueva colección</button>`;

    const q = ($('#search-catalogo').value || '').toLowerCase();
    const list = P.filter((p) => (!state.catFilter || p.categoria === state.catFilter) && (p.nombre + ' ' + p.desc).toLowerCase().includes(q));
    $('#tbody-catalogo').innerHTML = list.length ? list.map((p) => `
      <tr>
        <td data-label="Prenda" class="primary"><div class="who"><div class="swatch" style="background:${p.color}"><i class="fa-solid ${catIcon(p.categoria)}"></i></div><div><strong>${esc(p.nombre)}</strong><span>${esc(p.desc)}</span></div></div></td>
        <td data-label="Colección"><span class="badge">${esc(p.categoria)}</span></td>
        <td data-label="Precio"><span class="num">${money(p.precio)}</span></td>
        <td data-label="Stock"><div class="stock-cell">
          <div class="qty"><button data-stock="${p.id}" data-d="-1" aria-label="Restar stock"><i class="fa-solid fa-minus"></i></button><span>${p.stock}</span><button data-stock="${p.id}" data-d="1" aria-label="Sumar stock"><i class="fa-solid fa-plus"></i></button></div>
          ${p.stock === 0 ? '<span class="badge badge-warning">Agotado</span>' : p.stock <= 5 ? '<span class="badge badge-warning badge-dot">Stock bajo</span>' : ''}
        </div></td>
        <td class="actions">
          <button class="icon-btn sm" data-prod-edit="${p.id}" aria-label="Editar prenda"><i class="fa-solid fa-pen"></i></button>
          <button class="icon-btn sm danger" data-prod-del="${p.id}" aria-label="Eliminar prenda"><i class="fa-solid fa-trash-can"></i></button>
        </td>
      </tr>`).join('') : `<tr><td colspan="5" class="table-empty"><i class="fa-solid fa-shirt"></i>No hay prendas con este filtro</td></tr>`;
  }
  const refreshCatalog = () => { saveProducts(); saveCollections(); fillSelects(); renderCatalogo(); renderProducts(); renderCart(); renderDashboard(); };

  function openProductModal(id) {
    const p = state.products.find((x) => x.id == id);
    state.editProd = p ? p.id : null;
    $('#prod-title').textContent = p ? 'Editar prenda' : 'Nueva prenda';
    $('#prod-save').innerHTML = p ? '<i class="fa-solid fa-check"></i> Guardar cambios' : '<i class="fa-solid fa-plus"></i> Guardar prenda';
    $('#form-producto').reset();
    $('#prod-categoria').innerHTML = state.collections.map((c) => `<option>${esc(c.nombre)}</option>`).join('');
    if (p) {
      $('#prod-nombre').value = p.nombre; $('#prod-categoria').value = p.categoria; $('#prod-precio').value = p.precio;
      $('#prod-desc').value = p.desc; $('#prod-stock').value = p.stock;
    } else {
      $('#prod-stock').value = 10;
      if (state.catFilter) $('#prod-categoria').value = state.catFilter;
    }
    $('#prod-colors').innerHTML = colorChips(p?.color || COLORS[0]);
    openModal('modal-producto');
  }

  function openCollectionModal(idx) {
    const c = state.collections[idx];
    state.editColl = c ? idx : null;
    $('#coll-title').textContent = c ? 'Editar colección' : 'Nueva colección';
    $('#coll-save').innerHTML = c ? '<i class="fa-solid fa-check"></i> Guardar cambios' : '<i class="fa-solid fa-plus"></i> Crear colección';
    $('#coll-nombre').value = c?.nombre || '';
    const icon = c?.icon || COLL_ICONS[0], color = c?.color || COLORS[10];
    $('#coll-icons').innerHTML = COLL_ICONS.map((ic) => `<button type="button" class="icon-pick ${ic === icon ? 'active' : ''}" data-icon="${ic}" aria-label="${ic}"><i class="fa-solid ${ic}"></i></button>`).join('');
    $('#coll-colors').innerHTML = colorChips(color);
    openModal('modal-coleccion');
  }

  function deleteCollection(idx) {
    const c = state.collections[idx];
    if (!c) return;
    if (state.collections.length === 1) return toast('Debe existir al menos una colección', 'danger');
    const items = state.products.filter((p) => p.categoria === c.nombre);
    const dest = state.collections.find((x) => x !== c);
    confirmDialog(`¿Eliminar «${c.nombre}»?`,
      items.length ? `${items.length === 1 ? 'Su prenda pasará' : `Sus ${items.length} prendas pasarán`} a la colección «${dest.nombre}».` : 'La colección está vacía; no se pierde ninguna prenda.',
      () => {
        items.forEach((p) => { p.categoria = dest.nombre; });
        state.collections.splice(idx, 1);
        if (state.catFilter === c.nombre) state.catFilter = '';
        if (state.filterCat === c.nombre) state.filterCat = 'Todas';
        refreshCatalog();
        toast(`Colección «${c.nombre}» eliminada`, 'success');
      });
  }

  function deleteProduct(id) {
    const p = state.products.find((x) => x.id == id);
    if (!p) return;
    confirmDialog('¿Eliminar prenda?', `«${p.nombre}» dejará de aparecer en el punto de venta.`, () => {
      state.products = state.products.filter((x) => x !== p);
      state.cart = state.cart.filter((x) => x.id != p.id);
      refreshCatalog();
      toast('Prenda eliminada del catálogo', 'success');
    });
  }

  // ---------- Autorización de supervisora ----------
  function requestPin(text, cb) {
    state.pinCb = cb;
    $('#pin-text').textContent = text;
    $('#pin-error').textContent = '';
    $('#pin-input').value = '';
    $('#pin-box').classList.remove('shake');
    openModal('modal-pin');
    setTimeout(() => $('#pin-input').focus(), 60);
  }
  async function anularConPin(id) {
    requestPin(`La asesora solicita anular el ticket #VEN-${pad(id, 4)}. Una supervisora debe ingresar su código.`, async () => {
      try {
        await api.del(`ventas/${id}`);
        const sup = state.usuarios.find((u) => u.nombres === 'Carla');
        toast(`Venta #VEN-${pad(id, 4)} anulada · autorizó ${sup ? sup.nombres + ' ' + sup.apellidos.split(' ')[0] : 'la supervisora'}`, 'success');
        state.ventas = await api.get('ventas');
        renderVentas(); renderDashboard(); renderClientes(); renderEquipo();
      } catch { toast('No se pudo anular la venta', 'danger'); }
    });
  }

  // ---------- Formularios ----------
  async function submitForm(e, path, body, okMsg, after) {
    e.preventDefault();
    const btn = e.target.querySelector('[type=submit]');
    btn.disabled = true;
    try {
      await api.post(path, body);
      toast(okMsg, 'success');
      closeModals();
      e.target.reset();
      await after();
    } catch {
      toast('No se pudo guardar. Verifica que el DNI/correo no estén repetidos.', 'danger');
    } finally { btn.disabled = false; }
  }

  async function deleteRecord(path, id) {
    const labels = { ventas: ['¿Anular esta venta?', `El ticket #VEN-${pad(id, 4)} se eliminará del historial.`], clientes: ['¿Eliminar clienta?', 'Se quitará de tu cartera.'], empleados: ['¿Eliminar colaboradora?', 'Se quitará del equipo.'], usuarios: ['¿Eliminar cuenta?', 'La colaboradora perderá el acceso.'] };
    confirmDialog(...labels[path], async () => {
      try {
        await api.del(`${path}/${id}`);
        toast('Registro eliminado', 'success');
        await loadAll();
        renderCharts();
      } catch {
        toast(path === 'clientes' || path === 'usuarios' || path === 'empleados'
          ? 'No se puede eliminar: tiene ventas o una cuenta vinculada' : 'No se pudo eliminar', 'danger');
      }
    });
  }

  // ---------- Command palette ----------
  let palItems = [], palSel = 0;
  function paletteData(q) {
    const items = [];
    Object.entries(VIEWS).filter(([k]) => canSee(k)).forEach(([k, [t, s]]) => items.push({ g: 'Ir a', icon: navIcon(k), label: t, hint: s, run: () => go(k) }));
    items.push({ g: 'Acciones', icon: 'fa-route', label: 'Iniciar recorrido guiado', run: () => window.Tour.start() });
    items.push({ g: 'Acciones', icon: 'fa-user-plus', label: 'Registrar clienta', run: () => openModal('modal-cliente') });
    if (can('catalogo')) items.push({ g: 'Acciones', icon: 'fa-plus', label: 'Nueva prenda', run: () => openProductModal() });
    items.push({ g: 'Acciones', icon: 'fa-circle-half-stroke', label: 'Cambiar tema claro/oscuro', run: toggleTheme });
    items.push({ g: 'Acciones', icon: 'fa-arrows-rotate', label: 'Cambiar rol de la demo', run: () => openModal('modal-role') });
    state.clientes.forEach((c) => items.push({ g: 'Clientas', icon: 'fa-crown', label: c.nombres, hint: c.tipo, run: () => { go('clientes'); $('#search-clientes').value = c.nombres; renderClientes(); } }));
    state.products.forEach((p) => items.push({ g: 'Prendas', icon: catIcon(p.categoria), label: p.nombre, hint: money(p.precio), run: () => { go('pos'); addToCart(p.id); } }));
    const s = q.toLowerCase();
    return items.filter((i) => !s || (i.label + ' ' + (i.hint || '') + ' ' + i.g).toLowerCase().includes(s)).slice(0, 30);
  }
  const navIcon = (k) => $(`.nav-item[data-view="${k}"] i`)?.className.replace('fa-solid ', '') || 'fa-circle';
  function renderPalette() {
    palItems = paletteData($('#palette-q').value);
    palSel = Math.min(palSel, Math.max(0, palItems.length - 1));
    let g = '';
    $('#palette-list').innerHTML = palItems.map((it, i) => {
      const head = it.g !== g ? `<div class="palette-group">${(g = it.g)}</div>` : '';
      return `${head}<button class="palette-item ${i === palSel ? 'sel' : ''}" data-pi="${i}"><i class="fa-solid ${it.icon}"></i>${esc(it.label)}${it.hint ? `<small>${esc(it.hint)}</small>` : ''}</button>`;
    }).join('') || `<div class="cart-empty">Sin resultados</div>`;
    $('#palette-list .sel')?.scrollIntoView({ block: 'nearest' });
  }
  function openPalette() {
    if ($('#landing').classList.contains('hidden') === false) return;
    $('#palette-q').value = ''; palSel = 0; renderPalette(); openModal('modal-palette');
    setTimeout(() => $('#palette-q').focus(), 50);
  }
  function runPalette(i) { const it = palItems[i]; if (!it) return; closeModals(); it.run(); }

  // ---------- Eventos ----------
  function bind() {
    document.addEventListener('click', (e) => {
      const t = e.target.closest('button, a, [data-action], [data-view], [data-close]');
      if (!t) {
        if (e.target.classList.contains('modal')) closeModals();
        return;
      }
      if (t.matches('[data-close]')) return closeModals();
      if (t.classList.contains('locked')) {
        t.classList.remove('deny'); void t.offsetWidth; t.classList.add('deny');
        return toast(t.dataset.lockMsg || 'Tu rol no tiene permiso para esta acción', 'danger');
      }
      if (t.dataset.pinAnular) return anularConPin(t.dataset.pinAnular);
      if (t.dataset.stock) {
        const p = state.products.find((x) => x.id == t.dataset.stock);
        if (p) { p.stock = Math.max(0, p.stock + +t.dataset.d); refreshCatalog(); }
        return;
      }
      if (t.dataset.prodEdit) return openProductModal(t.dataset.prodEdit);
      if (t.dataset.prodDel) return deleteProduct(t.dataset.prodDel);
      if (t.dataset.collEdit) return openCollectionModal(+t.dataset.collEdit);
      if (t.dataset.collDel) return deleteCollection(+t.dataset.collDel);
      if (t.dataset.icon) { $$('#coll-icons .icon-pick').forEach((b) => b.classList.toggle('active', b === t)); return; }
      if (t.dataset.enter) return enter(t.dataset.enter);
      if (t.dataset.view) return go(t.dataset.view);
      if (t.dataset.goto) return go(t.dataset.goto);
      if (t.matches('[data-theme-toggle]')) return toggleTheme();
      if (t.dataset.add) return addToCart(t.dataset.add, t);
      if (t.dataset.cat) { state.filterCat = t.dataset.cat; return renderProducts(); }
      if (t.dataset.qty) {
        const it = state.cart.find((x) => x.id == t.dataset.qty);
        if (it) { it.qty += +t.dataset.d; if (it.qty <= 0) state.cart = state.cart.filter((x) => x !== it); }
        return renderCart();
      }
      if (t.dataset.pay) { state.pay = t.dataset.pay; $$('.pay-method').forEach((b) => b.classList.toggle('active', b === t)); return; }
      if (t.dataset.del) return deleteRecord(t.dataset.del, t.dataset.id);
      if (t.dataset.plan) {
        state.plan = t.dataset.plan; localStorage.setItem('gtb-plan', state.plan); renderPlans();
        return toast(`¡Plan ${PLANS.find((p) => p.id === state.plan).name} activado!`, 'success');
      }
      if (t.dataset.cycle) { state.cycle = t.dataset.cycle; $$('#seg-billing button').forEach((b) => b.classList.toggle('active', b === t)); return renderPlans(); }
      if (t.dataset.f !== undefined && t.closest('#seg-clientes')) { state.clienteSeg = t.dataset.f; $$('#seg-clientes button').forEach((b) => b.classList.toggle('active', b === t)); return renderClientes(); }
      if (t.dataset.v && t.closest('#cli-tipo-seg')) { $$('#cli-tipo-seg button').forEach((b) => b.classList.toggle('active', b === t)); return; }
      if (t.dataset.color) { $$('.chip', t.parentElement).forEach((b) => b.classList.toggle('active', b === t)); return; }
      if (t.dataset.pi) return runPalette(+t.dataset.pi);
      switch (t.dataset.action) {
        case 'tour': $('#tour-prompt').classList.remove('show'); closeSidebar(); return window.Tour.start();
        case 'role': return openModal('modal-role');
        case 'logout': return logout();
        case 'palette': return openPalette();
        case 'menu': return openSidebar();
        case 'new-product': return openProductModal();
        case 'new-coleccion': return openCollectionModal();
        case 'new-cliente': return openModal('modal-cliente');
        case 'new-empleado': return openModal('modal-empleado');
        case 'new-usuario': return openModal('modal-usuario');
      }
    });

    $('#btn-start-tour').addEventListener('click', async () => { await enter('admin', { silent: true }); window.Tour.start(); });
    // El registro vive en este navegador: guarda nombre y correo, nunca la contraseña
    const setSignup = (on) => {
      $('#login-form').classList.toggle('signup', on);
      $('#login-nombre').required = on;
      $('#login-email').value = on ? '' : 'admin@gemelasboutique.com';
      $('#login-pass').value = on ? '' : 'demo1234';
      $('#login-divider').textContent = on ? 'o crea tu cuenta' : 'o inicia sesión';
      $('#login-submit').textContent = on ? 'Crear mi cuenta' : 'Iniciar sesión';
      $('#signup-text').textContent = on ? '¿Ya tienes cuenta?' : '¿Aún no tienes cuenta?';
      $('#signup-toggle').textContent = on ? 'Inicia sesión' : 'Regístrate';
    };
    $('#signup-toggle').addEventListener('click', () => {
      const on = !$('#login-form').classList.contains('signup');
      setSignup(on);
      $(on ? '#login-nombre' : '#login-email').focus();
    });
    $('#login-form').addEventListener('submit', async (e) => {
      e.preventDefault();
      const m = $('#login-email').value.trim().toLowerCase();
      const cuentas = readCuentas();
      if ($('#login-form').classList.contains('signup')) {
        cuentas[m] = $('#login-nombre').value.trim();
        localStorage.setItem('gtb-cuentas', JSON.stringify(cuentas));
      }
      const nombre = Object.hasOwn(cuentas, m) ? cuentas[m] : null;
      await enter(nombre ? 'admin' : /supervis/.test(m) ? 'supervisora' : /(asesora|vendedora|cajera|pos)/.test(m) ? 'vendedora' : 'admin', { nombre });
      setSignup(false);
    });
    $('#menu-btn').addEventListener('click', openSidebar);
    $('#scrim').addEventListener('click', closeSidebar);
    $('#cart-clear').addEventListener('click', () => { state.cart = []; renderCart(); });
    $('#btn-checkout').addEventListener('click', checkout);
    $('#fab-go').addEventListener('click', () => $('#cart').scrollIntoView({ behavior: 'smooth' }));
    $('#btn-export').addEventListener('click', exportCSV);
    $('#confirm-ok').addEventListener('click', () => { closeModals(); confirmCb?.(); confirmCb = null; });
    $('#pos-search').addEventListener('input', renderProducts);
    $('#search-ventas').addEventListener('input', renderVentas);
    $('#search-clientes').addEventListener('input', renderClientes);
    $('#search-equipo').addEventListener('input', renderEquipo);
    $('#tp-yes').addEventListener('click', () => { $('#tour-prompt').classList.remove('show'); window.Tour.start(); });
    $('#tp-no').addEventListener('click', () => { $('#tour-prompt').classList.remove('show'); localStorage.setItem('gtb-tour-done', '1'); });

    $('#usu-empleado').addEventListener('change', (e) => {
      const emp = state.empleados.find((x) => x.id == e.target.value);
      if (!emp) return;
      $('#usu-nombres').value = emp.nombres; $('#usu-apellidos').value = emp.apellidos;
      $('#usu-dni').value = emp.dni; $('#usu-correo').value = emp.correo.replace('@', '.user@');
    });

    $('#form-cliente').addEventListener('submit', (e) => submitForm(e, 'clientes', {
      tipo: $('#cli-tipo-seg .active').dataset.v, nombres: $('#cli-nombres').value.trim(), documento: $('#cli-doc').value.trim(), telefono: $('#cli-tel').value.trim(),
    }, 'Clienta registrada en la cartera', async () => { state.clientes = await api.get('clientes'); renderClientes(); fillSelects(); renderDashboard(); }));

    $('#form-empleado').addEventListener('submit', (e) => submitForm(e, 'empleados', {
      nombres: $('#emp-nombres').value.trim(), apellidos: $('#emp-apellidos').value.trim(), dni: $('#emp-dni').value.trim(), correo: $('#emp-correo').value.trim(),
    }, 'Colaboradora agregada al equipo', async () => { state.empleados = await api.get('empleados'); renderEquipo(); fillSelects(); }));

    $('#form-usuario').addEventListener('submit', (e) => submitForm(e, 'usuarios', {
      nombres: $('#usu-nombres').value.trim(), apellidos: $('#usu-apellidos').value.trim(), dni: $('#usu-dni').value.trim(), correo: $('#usu-correo').value.trim(),
      empleado: $('#usu-empleado').value ? { id: +$('#usu-empleado').value } : null,
    }, 'Cuenta de acceso habilitada', async () => { state.usuarios = await api.get('usuarios'); renderUsuarios(); renderEquipo(); fillSelects(); }));

    $('#form-producto').addEventListener('submit', (e) => {
      e.preventDefault();
      const data = {
        nombre: $('#prod-nombre').value.trim(), categoria: $('#prod-categoria').value, desc: $('#prod-desc').value.trim(),
        precio: +$('#prod-precio').value, color: $('#prod-colors .active')?.dataset.color || COLORS[0], stock: Math.max(0, Math.round(+$('#prod-stock').value || 0)),
      };
      const editing = state.products.find((x) => x.id === state.editProd);
      if (editing) Object.assign(editing, data);
      else { state.products.unshift({ id: Date.now(), ...data }); state.filterCat = 'Todas'; }
      closeModals();
      refreshCatalog();
      toast(editing ? `“${data.nombre}” actualizada` : `“${data.nombre}” agregada al catálogo`, 'success');
      state.editProd = null;
    });

    $('#form-coleccion').addEventListener('submit', (e) => {
      e.preventDefault();
      const nombre = $('#coll-nombre').value.trim();
      const icon = $('#coll-icons .active')?.dataset.icon || COLL_ICONS[0];
      const color = $('#coll-colors .active')?.dataset.color || COLORS[0];
      const prev = state.collections[state.editColl];
      if (state.collections.some((c) => c !== prev && c.nombre.toLowerCase() === nombre.toLowerCase())) {
        return toast(`Ya existe una colección llamada «${nombre}»`, 'danger');
      }
      if (prev) {
        // Renombrar: las prendas de la colección la siguen
        state.products.forEach((p) => { if (p.categoria === prev.nombre) p.categoria = nombre; });
        if (state.filterCat === prev.nombre) state.filterCat = nombre;
        if (state.catFilter === prev.nombre) state.catFilter = nombre;
        Object.assign(prev, { nombre, icon, color });
      } else state.collections.push({ nombre, icon, color });
      closeModals();
      refreshCatalog();
      toast(prev ? `Colección «${nombre}» actualizada` : `Colección «${nombre}» creada`, 'success');
      state.editColl = null;
    });

    $('#form-pin').addEventListener('submit', (e) => {
      e.preventDefault();
      if ($('#pin-input').value === SUPERVISOR_PIN) {
        const cb = state.pinCb; state.pinCb = null;
        closeModals(); cb?.();
      } else {
        const box = $('#pin-box');
        box.classList.remove('shake'); void box.offsetWidth; box.classList.add('shake');
        $('#pin-error').textContent = 'Código incorrecto. Inténtalo de nuevo.';
        $('#pin-input').select();
      }
    });
    $('#search-catalogo').addEventListener('input', renderCatalogo);
    $('#cat-filter').addEventListener('change', (e) => { state.catFilter = e.target.value; renderCatalogo(); });

    $('#palette-q').addEventListener('input', () => { palSel = 0; renderPalette(); });
    document.addEventListener('keydown', (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); openPalette(); return; }
      if ($('#modal-palette').classList.contains('open')) {
        if (e.key === 'ArrowDown') { e.preventDefault(); palSel = Math.min(palSel + 1, palItems.length - 1); renderPalette(); }
        if (e.key === 'ArrowUp') { e.preventDefault(); palSel = Math.max(palSel - 1, 0); renderPalette(); }
        if (e.key === 'Enter') { e.preventDefault(); runPalette(palSel); }
      }
      if (e.key === 'Escape' && !document.body.classList.contains('touring')) { closeModals(); closeSidebar(); }
    });

    window.addEventListener('scroll', () => $('#topbar').classList.toggle('scrolled', window.scrollY > 4), { passive: true });
    let rT; window.addEventListener('resize', () => { clearTimeout(rT); rT = setTimeout(() => state.charts.ventas?.resize(), 150); });
  }

  // ---------- API pública (para el tour) ----------
  window.App = {
    go, enter, openModal, closeModals, addToCart, openSidebar, closeSidebar, toast, state, setRole,
    addDemoItem() { if (!state.cart.length) { const p = state.products.find((x) => x.stock > 0) || state.products[0]; addToCart(p.id, $(`[data-add="${p.id}"]`)); } },
    pickDemoClient() { const s = $('#pos-cliente'); if (s.options.length > 1 && !s.value) s.selectedIndex = 1; const u = $('#pos-usuario'); if (u.options.length > 1 && !u.value) u.selectedIndex = 1; },
    setPay(m) { $(`[data-pay="${m}"]`)?.click(); },
    checkout,
    updateFab,
  };

  // ---------- Init ----------
  document.addEventListener('DOMContentLoaded', () => {
    applyTheme(document.documentElement.getAttribute('data-theme'));
    bind();
    fillSelects();
    renderProducts();
    renderCart();
    renderPlans();
    loadAll();
    // Deep link: ?tour=1 abre la demo guiada directamente
    if (new URLSearchParams(location.search).get('tour') === '1') $('#btn-start-tour').click();
  });
})();
