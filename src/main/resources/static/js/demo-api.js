/* ==========================================================================
   API simulada para la demo sin servidor (Vercel)
   Mismo contrato que /api/* de Spring Boot; los datos viven en localStorage.
   Se activa con window.GTB_DEMO = true o añadiendo ?demo=1 a la URL.
   Los datos iniciales replican DataInitializer.java.
   ========================================================================== */
(() => {
  'use strict';
  if (new URLSearchParams(location.search).get('demo') === '1') window.GTB_DEMO = true;
  if (!window.GTB_DEMO) return;

  const KEY = 'gtb-demo-db';
  const DAY = 864e5;
  const clone = (x) => JSON.parse(JSON.stringify(x));
  const wait = () => new Promise((r) => setTimeout(r, 120));
  // Fecha local sin zona horaria, igual que LocalDateTime
  const local = (d) => new Date(d.getTime() - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 19);
  const midnight = () => { const d = new Date(); d.setHours(0, 0, 0, 0); return d.getTime(); };

  const SALES = [
    [6, 249.90], [6, 185], [5, 520.50], [5, 145], [4, 378.40], [4, 89], [3, 612.80], [3, 230.10], [2, 249.90], [2, 455.20],
    [1, 320], [1, 198.50], [1, 710.30], [0, 275], [0, 389.90],
    [8, 210], [9, 345.50], [10, 189.90], [11, 402], [12, 260.40], [13, 520], [13, 145], [10, 298],
    [8, 612], [9, 480], [11, 355], [12, 398],
  ];

  function seed() {
    const cliente = (id, tipo, nombres, documento, telefono) => ({ id, tipo, nombres, documento, telefono });
    const persona = (id, nombres, apellidos, dni, correo) => ({ id, nombres, apellidos, dni, correo: `${correo}@gemelasboutique.com` });
    const now = Date.now();
    return {
      day: midnight(),
      next: { clientes: 7, empleados: 4, usuarios: 4, ventas: SALES.length + 1 },
      clientes: [
        cliente(1, 'VIP', 'Camila Torres Mendoza', '73829104', '987654321'),
        cliente(2, 'Regular', 'Valeria Quispe Salazar', '45902183', '912345678'),
        cliente(3, 'Mayorista', 'Luciana Fernández Vega', '80123456', '998877665'),
        cliente(4, 'VIP', 'Isabella Rojas Paredes', '70451236', '945112233'),
        cliente(5, 'Regular', 'Daniela Huamán Castro', '72019384', '956778899'),
        cliente(6, 'VIP', 'Mariana Céspedes Ríos', '71837465', '934556677'),
      ],
      empleados: [
        persona(1, 'Ana', 'Gómez Ramos', '71234567', 'ana.gomez'),
        persona(2, 'Carla', 'Pérez Morales', '78901234', 'carla.perez'),
        persona(3, 'Sofía', 'Pineda Ríos', '71829304', 'sofia.pineda'),
      ],
      usuarios: [
        { ...persona(1, 'Ana', 'Gómez Ramos', '71234567', 'admin'), empleado: 1 },
        { ...persona(2, 'Carla', 'Pérez Morales', '78901234', 'carla.user'), empleado: 2 },
        { ...persona(3, 'Sofía', 'Pineda Ríos', '71829304', 'sofia.user'), empleado: 3 },
      ],
      ventas: SALES.map(([days, total], i) => ({
        id: i + 1, seed: true, total, cliente: (i % 6) + 1, usuario: [2, 3, 1][i % 3],
        fecha: local(new Date(now - days * DAY - ((i % 5) + 1) * 36e5)),
      })),
    };
  }

  let db;
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(db)); } catch { /* sin almacenamiento: queda en memoria */ } };
  try { db = JSON.parse(localStorage.getItem(KEY)); } catch { db = null; }
  if (!db?.ventas) db = seed();
  // Las ventas de ejemplo avanzan con el calendario para que los gráficos nunca queden vacíos
  const elapsed = Math.round((midnight() - db.day) / DAY);
  if (elapsed > 0) {
    db.ventas.filter((v) => v.seed).forEach((v) => { const d = new Date(v.fecha); d.setDate(d.getDate() + elapsed); v.fecha = local(d); });
    db.day = midnight();
  }
  save();

  const find = (table, id) => db[table].find((x) => x.id === +id) || null;
  const usuario = (u) => u && { ...u, empleado: find('empleados', u.empleado) };
  const expand = {
    clientes: (c) => c,
    empleados: (e) => e,
    usuarios: usuario,
    ventas: ({ seed: _, ...v }) => ({ ...v, cliente: find('clientes', v.cliente), usuario: usuario(find('usuarios', v.usuario)) }),
  };
  const UNIQUE = { clientes: ['documento'], empleados: ['dni', 'correo'], usuarios: ['dni', 'correo', 'empleado'], ventas: [] };
  const USED_BY = { clientes: [['ventas', 'cliente']], empleados: [['usuarios', 'empleado']], usuarios: [['ventas', 'usuario']], ventas: [] };

  window.DemoApi = {
    async get(table) {
      await wait();
      return clone(db[table].map(expand[table]));
    },
    async post(table, body) {
      await wait();
      const row = clone(body);
      ['cliente', 'usuario', 'empleado'].forEach((k) => { if (k in row) row[k] = row[k]?.id ?? null; });
      if (table === 'ventas') row.fecha = local(new Date());
      if (UNIQUE[table].some((k) => row[k] && db[table].some((x) => x[k] === row[k]))) throw new Error(`POST ${table}: valor repetido`);
      row.id = db.next[table]++;
      db[table].push(row);
      save();
      return clone(expand[table](row));
    },
    async del(path) {
      await wait();
      const [table, id] = path.split('/');
      if (USED_BY[table].some(([t, k]) => db[t].some((x) => x[k] === +id))) throw new Error(`DELETE ${path}: tiene registros vinculados`);
      db[table] = db[table].filter((x) => x.id !== +id);
      save();
    },
  };

  // Textos que en la demo deben decir dónde se guardan realmente los datos
  document.addEventListener('DOMContentLoaded', () => {
    document.querySelectorAll('[data-demo-text]').forEach((el) => { el.textContent = el.dataset.demoText; });
    document.querySelectorAll('[data-server-only]').forEach((el) => el.remove());
  });
})();
