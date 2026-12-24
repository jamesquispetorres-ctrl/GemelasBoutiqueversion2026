<div align="center">

# 💎 Gestiona tu Boutique

**Sistema de gestión y punto de venta para boutiques de moda** — POS, catálogo, CRM de clientas, equipo y dashboard ejecutivo en tiempo real.

[![Java 21](https://img.shields.io/badge/Java-21-orange?style=flat-square&logo=openjdk)](https://openjdk.org/)
[![Spring Boot](https://img.shields.io/badge/Spring%20Boot-3.4-6DB33F?style=flat-square&logo=springboot&logoColor=white)](https://spring.io/projects/spring-boot)
[![Chart.js](https://img.shields.io/badge/Chart.js-4-FF6384?style=flat-square&logo=chartdotjs&logoColor=white)](https://www.chartjs.org/)
[![Docker](https://img.shields.io/badge/Docker-ready-2496ED?style=flat-square&logo=docker&logoColor=white)](https://www.docker.com/)
[![Render](https://img.shields.io/badge/Deploy-Render-46E3B7?style=flat-square&logo=render&logoColor=white)](https://gemelasboutiqueversion2026.onrender.com/)

### [🌐 Ver demo en vivo](https://gemelasboutiqueversion2026.onrender.com/) · [🧭 Abrir con recorrido guiado](https://gemelasboutiqueversion2026.onrender.com/?tour=1)

<img src="docs/screenshots/01-landing.jpg" alt="Pantalla de bienvenida" width="100%">

</div>

---

## ✨ Qué incluye

| | Módulo | Detalle |
|---|---|---|
| 🧭 | **Recorrido guiado interactivo** | Tour de 17 pasos con *spotlight* propio (sin librerías): navega entre módulos, resalta cada sección y ejecuta acciones reales (añadir prenda, emitir una venta). Teclado ← → Esc, barra de progreso y versión *bottom-sheet* en móvil. |
| 📊 | **Dashboard ejecutivo** | KPIs con animación *count-up*, sparklines, comparativa vs. semana anterior, gráfico de ingresos de 7 días y dona por segmento (Chart.js), ranking del equipo. |
| 🛍️ | **Punto de venta (POS)** | Catálogo visual con filtros por colección y búsqueda, carrito con cantidades, método de pago, IGV 18 % automático, control de stock y ticket imprimible. |
| 👑 | **CRM de clientas** | Segmentos VIP / Regular / Mayorista, total comprado por clienta, contacto directo por WhatsApp. |
| 👩‍💼 | **Equipo y cuentas** | Tarjetas de colaboradoras con ventas generadas y estado de cuenta; cuentas de acceso vinculadas. |
| 🗂️ | **Catálogo y colecciones** | Crear, renombrar y eliminar colecciones (ícono y color propios), editar prendas, ajustar stock con alertas de *stock bajo*; el POS no vende más de lo disponible. |
| 🔐 | **Roles y permisos** | Las tres venden; lo sensible se restringe por rol. Si una asesora quiere anular una venta, se pide el **código de la supervisora** (demo: `2468`). |
| 💳 | **Planes SaaS** | Precios mensual/anual con selector de plan. |
| ⌨️ | **Paleta de comandos** | `Ctrl + K` para saltar a cualquier módulo, clienta o prenda. |
| 🌗 | **Modo claro / oscuro** | Respeta la preferencia del sistema y la recuerda. |
| 📤 | **Exportar CSV** | Historial de ventas listo para Excel. |
| 📱 | **Responsive real** | De 320 px a pantallas 4K: barra de navegación inferior en móvil, tablas que se convierten en tarjetas, modales tipo *bottom sheet*. |

## 🔐 Matriz de permisos

| Acción | Administradora | Supervisora | Asesora |
|---|:-:|:-:|:-:|
| Vender en el POS y emitir tickets | ✅ | ✅ | ✅ |
| Registrar clientas | ✅ | ✅ | ✅ |
| Ver historial de ventas | Todas | Todas | Solo las suyas |
| Anular ventas | ✅ | ✅ | 🔑 Con código de supervisora |
| Eliminar clientas | ✅ | ✅ | ❌ |
| Catálogo: colecciones, prendas y stock | ✅ | ✅ | ❌ |
| Ver equipo | ✅ | ✅ | ❌ |
| Agregar / eliminar colaboradoras | ✅ | ❌ | ❌ |
| Dashboard y métricas | ✅ | ❌ | ❌ |
| Cuentas de acceso y plan de suscripción | ✅ | ❌ | ❌ |

> Los permisos se aplican en la interfaz para la demo; en producción se replicarían en el backend con Spring Security.

## 📸 Capturas

| Dashboard | Punto de venta |
|---|---|
| ![Dashboard](docs/screenshots/02-dashboard.jpg) | ![POS](docs/screenshots/03-pos.jpg) |
| **Recorrido guiado** | **Modo oscuro** |
| ![Tour](docs/screenshots/04-tour.jpg) | ![Dark](docs/screenshots/05-dark-dashboard.jpg) |

<p align="center"><img src="docs/screenshots/06-dark-clientes.jpg" alt="CRM de clientas" width="70%"></p>

## 🛠️ Stack técnico

**Backend** — Java 21 · Spring Boot 3.4 · Spring Data JPA · H2 en memoria · Bean Validation · OpenAPI/Swagger
**Frontend** — HTML5 semántico · CSS moderno (custom properties, `color-mix`, grid, temas) · JavaScript ES2020 sin frameworks · Chart.js 4 · Font Awesome 6 · Fraunces + Inter
**DevOps** — Dockerfile multi-stage · Render

```
src/main/resources/static/
├── index.html        # Estructura y vistas
├── css/app.css       # Design system (tokens, temas, componentes, responsive)
└── js/
    ├── config.js     # Elige API real (Spring Boot) o demo sin servidor
    ├── demo-api.js   # API simulada en localStorage para la demo en Vercel
    ├── app.js        # Estado, API REST, renderizado, POS, paleta de comandos
    └── tour.js       # Motor del recorrido guiado (spotlight + pasos)
```

## 🚀 Ejecutar en local

```bash
git clone https://github.com/jamesquispetorres-ctrl/GemelasBoutiqueversion2026.git
cd GemelasBoutiqueversion2026
./mvnw spring-boot:run        # Windows: .\mvnw.cmd spring-boot:run
```

Abre `http://localhost:8080` (o `http://localhost:8080/?tour=1` para iniciar directamente el recorrido).
La base de datos se llena con datos de demostración al arrancar.

### Docker

```bash
docker build -t gestiona-tu-boutique .
docker run -p 8080:8080 gestiona-tu-boutique
```

### Demo sin servidor (Vercel)

`vercel.json` publica solo el frontend con `demo-api.js`, que simula la API de Spring Boot con el mismo contrato y guarda los datos en el navegador de cada visitante. Con el backend en marcha también se puede abrir con `/?demo=1`.

## 🔌 API REST

Documentación interactiva en **`/swagger-ui.html`**.

| Recurso | Endpoints |
|---|---|
| Ventas | `GET /api/ventas` · `POST /api/ventas` · `GET/DELETE /api/ventas/{id}` |
| Clientes | `GET /api/clientes` · `POST /api/clientes` · `GET/DELETE /api/clientes/{id}` |
| Empleados | `GET /api/empleados` · `POST /api/empleados` · `GET/PUT/DELETE /api/empleados/{id}` |
| Usuarios | `GET /api/usuarios` · `POST /api/usuarios` · `GET/PUT/DELETE /api/usuarios/{id}` |

---

<div align="center">
Desarrollado por <a href="https://github.com/jamesquispetorres-ctrl">James Quispe</a> · 2026
</div>
