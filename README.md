# Velvet Paper

**Un espacio para tus ideas.**

Plataforma web de comercio electrónico para una librería y papelería virtual de un solo negocio.
La versión actual está construida con **React + Vite**, **Express.js (MVC + capa de servicios)**,
**Prisma ORM** y **PostgreSQL**.

## 1. Identificación del proyecto

| Elemento | Definición |
|---|---|
| Nombre | Velvet Paper |
| Tipo | Tienda virtual de librería y papelería |
| Modelo | Comercio electrónico B2C de un solo negocio |
| Moneda | Bolivianos (Bs) |
| Público objetivo | Estudiantes, profesionales, docentes y público general |
| Plataforma | Aplicación web responsiva (SPA + API REST) |
| Versión actual | 2.0.0 |

Velvet Paper permite publicar productos, consultar disponibilidad, gestionar un carrito,
confirmar pedidos y administrar inventario, pagos y estados desde un panel administrativo.

## 2. Identificación del problema

Muchos comercios minoristas gestionan productos, pedidos e inventario mediante mensajería,
redes sociales, papel u hojas de cálculo desconectadas. Esto provoca:

- **Información dispersa:** no existe un catálogo centralizado, actualizado y consultable con
  filtros por categoría, precio o disponibilidad.
- **Procesamiento ineficiente:** el registro manual genera errores de transcripción,
  duplicidad y pérdida de solicitudes.
- **Inconsistencia de inventario:** no hay sincronización entre ventas y stock; se venden
  productos agotados.
- **Falta de trazabilidad:** el cliente no conoce el estado de su pedido sin contactar al vendedor.
- **Cobertura limitada:** la atención depende del horario y la ubicación del local.

**Problema central:** la ausencia de un sistema transaccional web integrado impide automatizar
el ciclo completo de venta (consulta, selección, pago, registro y seguimiento), reduciendo la
eficiencia operativa y la capacidad de crecimiento del negocio.

## 3. Justificación del sistema

### 3.1 Justificación técnica

La arquitectura cliente-servidor con API Express y base de datos relacional PostgreSQL
garantiza integridad referencial y transacciones ACID. La confirmación de pedidos usa
`prisma.$transaction()` y bloqueo de filas (`SELECT ... FOR UPDATE`) para mantener el
inventario consistente ante accesos concurrentes.

### 3.2 Justificación operativa

La automatización del flujo de pedidos reduce tiempos y errores. Los paneles de administrador
y operador centralizan productos, stock, usuarios, estados y reportes en una sola interfaz.

### 3.3 Justificación económica y social

El canal en línea amplía el alcance del negocio, está disponible las 24 horas y genera
información útil sobre ventas, pedidos y productos más solicitados para la toma de decisiones.

## 4. Objetivos

### 4.1 Objetivo general

Diseñar e implementar una plataforma de comercio electrónico que permita publicar un catálogo de
productos, gestionar carritos y usuarios, y administrar el ciclo de vida de los pedidos de forma
segura y escalable.

### 4.2 Objetivos específicos

- Levantar y especificar los requisitos funcionales y no funcionales.
- Modelar el sistema con UML y un modelo entidad-relación normalizado hasta 3FN (`docs/DATABASE.md`, `database/schema.sql`).
- Implementar el catálogo con búsqueda, filtros, paginación e imágenes.
- Implementar el carrito con persistencia local, cotización server-side, subtotales, impuestos y validación de stock.
- Implementar registro, autenticación JWT, control de acceso por roles y perfil.
- Implementar pedidos con estados, historial, restitución de stock y reportes.
- Verificar la calidad mediante pruebas unitarias y de integración con `node --test`.

## 5. Stack tecnológico

| Capa | Tecnología |
|---|---|
| Frontend | React 18, Vite 6, React Router 6, Bootstrap 5 y Bootstrap Icons |
| Backend | Node.js 20+, Express 4 (ESM), arquitectura MVC + servicios |
| Base de datos | PostgreSQL 15+ |
| ORM | Prisma 6 (`backend/prisma/schema.prisma`) |
| Validación | Zod (`backend/src/validators/schemas.js`) |
| Autenticación | JWT en cookie HttpOnly, hash bcrypt (`bcryptjs`) |
| Seguridad | Helmet, CORS restringido, `express-rate-limit`, Multer, `SameSite` |
| Correo | Nodemailer con SMTP configurable o salida por consola en desarrollo |
| Pruebas | `node --test` (15 pruebas) |
| Control de versiones | Git + GitHub |

## 6. Arquitectura

El sistema sigue un patrón **Modelo-Vista-Controlador (MVC)** con una capa de servicios:

```text
Navegador (React SPA)
        |  HTTPS / JSON
API Express  ->  middlewares  ->  controllers  ->  services  ->  models (Prisma)
                                                                  |
                                                            PostgreSQL
```

- **Modelo:** `backend/src/models/` usa PrismaClient para acceder a las entidades.
- **Servicios:** `backend/src/services/` concentra reglas de negocio y transacciones.
- **Controlador:** `backend/src/controllers/` es delgado: valida la petición y devuelve HTTP.
- **Vista:** `frontend/src/` (páginas, componentes, contextos y estilos).
- **Rutas y middlewares:** `backend/src/routes/` y `backend/src/middlewares/` (auth, RBAC, Zod, upload, rate limit, errores).

Detalle completo en `docs/MVC.md`.

## 7. Módulos del sistema

### Parte 1: Usuarios, autenticación y permisos

- Registro con correo único, contraseña hasheada y consentimiento obligatorio.
- Inicio/cierre de sesión con JWT en cookie HttpOnly; expiración configurable.
- Recuperación y restablecimiento de contraseña mediante token firmado.
- Edición de perfil y cambio de contraseña.
- Roles `CUSTOMER`, `OPERATOR` y `ADMIN` con rutas protegidas en API y SPA.
- Envío de correos de bienvenida, pedido y recuperación (SMTP o consola).

### Parte 2: Catálogo, productos e inventario

- Categorías activas/inactivas.
- Productos con imagen, descripción y estado activo/destacado.
- Variantes con SKU único, atributos JSON, precio y stock independiente.
- Búsqueda, filtros por categoría y rango de precio, y paginación.
- Cotización del carrito en servidor (`POST /api/catalog/cart/quote`).
- Entradas, salidas y ajustes de inventario con historial de movimientos.

### Parte 3: Carrito, pedidos, entregas y pagos

- Carrito persistido en `localStorage` (`CartContext`).
- Validación de stock al cotizar y nuevamente dentro de la transacción de confirmación.
- Recojo en tienda y entrega a domicilio con direcciones del cliente.
- Transferencia bancaria con referencia/comprobante y pago contra entrega.
- Subtotal, impuestos, costo de envío y total.
- Historial, detalle y estados del pedido; cancelación con restitución de stock.
- Revisión de pagos por el administrador/operador.

### Parte 4: Interfaz, administración y reportes

- SPA responsiva con Bootstrap 5 e identidad visual Velvet Paper.
- Panel de administración: usuarios y roles, categorías, productos, variantes e inventario.
- Panel de operaciones: estados de pedidos y revisión de pagos.
- Dashboard con ventas totales, pedidos pendientes, stock bajo y productos más vendidos.
- Filtro por rango de fechas y exportación CSV segura (BOM UTF-8 y escape de fórmulas).

## 8. Requisitos funcionales

| ID | Requisito | Estado |
|---|---|---|
| RF-01 | Registro de usuarios con correo único y consentimiento | Implementado |
| RF-02 | Autenticación por correo/contraseña y recuperación | Implementado |
| RF-03 | Catálogo con imagen, precio, descripción y disponibilidad | Implementado |
| RF-04 | Búsqueda, filtros por categoría/precio y paginación | Implementado |
| RF-05 | Agregar, modificar y eliminar productos del carrito | Implementado |
| RF-06 | Validación de stock al agregar y al confirmar | Implementado |
| RF-07 | Cálculo de subtotal, impuestos, envío y total | Implementado |
| RF-08 | Registro de pedido con detalle y dirección | Implementado |
| RF-09 | Transferencia bancaria o pago contra entrega | Implementado (sin pasarela externa) |
| RF-10 | Historial y estado de pedidos del cliente | Implementado |
| RF-11 | Crear, editar, desactivar y eliminar productos y categorías | Implementado (panel admin) |
| RF-12 | Cambio de estados con control de transiciones y RBAC | Implementado |
| RF-13 | Descuento automático de stock y restitución al cancelar | Implementado |
| RF-14 | Gestión de usuarios y roles | Implementado |
| RF-15 | Correos en registro, pedido y recuperación/cambios | Implementado |
| RF-16 | Reportes por periodo y exportación CSV | Implementado |

## 9. Requisitos no funcionales

| ID | Categoría | Descripción | Estado |
|---|---|---|---|
| RNF-01 | Rendimiento | 95 % de páginas < 3 s con 100 usuarios concurrentes | Requiere prueba de carga |
| RNF-02 | Seguridad | Contraseñas con hash bcrypt y HTTPS/TLS 1.2+ | Implementado; HTTPS en despliegue |
| RNF-03 | Seguridad | OWASP Top 10: ORM, escape React, Zod, Helmet, rate limit, CSV seguro | Implementado |
| RNF-04 | Seguridad | RBAC por roles y sesiones JWT con expiración | Implementado |
| RNF-05 | Usabilidad | Diseño responsivo; flujo de compra en 4 pasos | Implementado |
| RNF-06 | Disponibilidad | 99 % mensual | Requiere infraestructura de producción |
| RNF-07 | Integridad | Transacciones ACID y consistencia pedido-inventario | Implementado |
| RNF-08 | Mantenibilidad | Arquitectura MVC + servicios, código versionado y documentado | Implementado |
| RNF-09 | Portabilidad | Chrome, Firefox, Edge y Safari vigentes | Implementado |
| RNF-10 | Respaldo | Copias automáticas diarias de la base de datos | Pendiente en despliegue |
| RNF-11 | Escalabilidad | Diseño modular por capas y módulos | Implementado |

## 10. Modelo entidad-relación

Entidades principales (`backend/prisma/schema.prisma`, `database/schema.sql`):

- `users`, `addresses`
- `categories`, `products`, `product_variants`
- `inventory_movements`
- `orders`, `order_items`, `payments`

```text
User 1:N Address
User 1:N Order
User 1:N InventoryMovement
Category 1:N Product
Product 1:N ProductVariant
ProductVariant 1:N InventoryMovement
ProductVariant 1:N OrderItem
Order 1:N OrderItem
Order 1:1 Payment
Order N:1 Address (opcional)
```

El carrito no es una entidad persistente: se guarda en `localStorage`. Los roles se modelan
con el enum `Role` en `users`, por lo que no existe una tabla `roles` separada. El esquema está
normalizado hasta 3FN y se detalla en `docs/DATABASE.md`.

## 11. Reglas de negocio

- El correo electrónico debe ser único.
- Solo se muestran productos y variantes activos.
- No se puede comprar más stock del disponible; se valida al cotizar y al confirmar.
- El precio y los datos del producto quedan guardados en el detalle del pedido (snapshots).
- Una entrega a domicilio requiere dirección; el recojo en tienda no.
- Los productos con historial no se eliminan físicamente: se desactivan.
- Un pedido pendiente o confirmado puede cancelarse y restituye el stock.
- Los clientes solo ven sus propios pedidos; el panel de operaciones exige rol `OPERATOR` o `ADMIN`.
- Las transiciones de estado y de pago están controladas (`backend/src/utils/orderTransitions.js`).

## 12. Estructura del proyecto

```text
VelvetPaper/
├── package.json                  # Scripts raíz (dev, build, db:*, test)
├── .env.example
├── database/
│   └── schema.sql                # Esquema PostgreSQL (3FN) con CHECK e índices
├── docs/
│   ├── MVC.md                    # Arquitectura MVC + capa de servicios
│   └── DATABASE.md               # Modelo entidad-relación y decisiones de BD
├── backend/                      # API Express (ESM)
│   ├── prisma/
│   │   ├── schema.prisma         # Modelos y migraciones de Prisma
│   │   ├── migrations/           # Migración inicial
│   │   └── seed.js               # Usuarios demo y catálogo inicial
│   ├── src/
│   │   ├── config/               # Variables de entorno y PrismaClient
│   │   ├── middlewares/          # Auth JWT, RBAC, Multer, Zod, ErrorHandler
│   │   ├── models/               # Capa Modelo (acceso a datos con Prisma)
│   │   ├── services/             # Lógica transaccional y reglas de negocio
│   │   ├── controllers/          # Capa Controlador (HTTP delgado)
│   │   ├── routes/               # Enrutamiento REST por módulo
│   │   └── utils/                # Transiciones, CSV seguro, correo, errores
│   └── tests/                    # Pruebas con node --test
└── frontend/                     # SPA React + Vite + Bootstrap 5
    ├── index.html
    ├── vite.config.js            # Proxy /api y /uploads hacia Express
    └── src/
        ├── api/                  # Cliente HTTP fetch con credenciales
        ├── components/           # Layout, modales, rutas protegidas, badges
        ├── context/              # AuthContext y CartContext
        ├── pages/                # Tienda, cliente, operador y panel admin
        └── styles/               # Identidad visual Velvet Paper
```

## 13. Instalación en Windows

Requisitos: **Node.js 20+**, **npm 10+** y **PostgreSQL 15+**.

```powershell
git clone https://github.com/Franz2004866/Libreria-y-Papelera.git
cd Libreria-y-Papelera
copy .env.example .env
npm run install:all
npm run db:generate
npm run db:push
npm run db:seed
npm run dev
```

Edita `.env` con tu `DATABASE_URL` y un `JWT_SECRET` propio de al menos 32 caracteres.
El backend corre en `http://localhost:4000/api` y el frontend en `http://localhost:5173`.

### 13.1 Cuentas demo (`npm run db:seed`)

Contraseña para todas: `VelvetDemo!2026`

- **Administrador:** `admin@velvetpaper.local`
- **Operador:** `operador@velvetpaper.local`
- **Cliente:** `cliente@velvetpaper.local`

## 14. Configuración

| Variable | Descripción |
|---|---|
| `NODE_ENV` | `development` o `production` |
| `PORT` | Puerto del API (por defecto 4000) |
| `FRONTEND_URL` | Origen permitido por CORS y enlaces de correo |
| `DATABASE_URL` | Cadena de conexión PostgreSQL |
| `JWT_SECRET` | Clave para firmar tokens (obligatoria en producción) |
| `JWT_EXPIRES_IN` | Duración del token (por defecto `2h`) |
| `ORDER_TAX_RATE` | Tasa de impuestos (por defecto 0) |
| `ORDER_SHIPPING_COST` | Costo de envío a domicilio (por defecto 15.00) |
| `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `SMTP_SECURE` | Correo SMTP; si `SMTP_HOST` está vacío se imprime en consola |
| `DEFAULT_FROM_EMAIL` | Remitente de los correos |

Nunca subas `.env` al repositorio (está en `.gitignore`).

## 15. Comandos

```powershell
npm run install:all   # Instala dependencias raíz, backend y frontend
npm run dev           # Backend + frontend en paralelo
npm run dev:api       # Solo API
npm run dev:web       # Solo SPA
npm run db:generate   # Genera el cliente de Prisma
npm run db:push       # Sincroniza el esquema con PostgreSQL
npm run db:migrate    # Migraciones de Prisma
npm run db:seed       # Datos demo
npm test              # 15 pruebas con node --test
npm run build         # Compila el frontend para producción
```

## 16. Rutas principales

### Interfaz (frontend)

| Función | URL |
|---|---|
| Catálogo | `/` |
| Detalle de producto | `/producto/:id` |
| Carrito | `/carrito` |
| Checkout | `/checkout` |
| Registro / ingreso | `/registro`, `/ingresar` |
| Recuperar / restablecer | `/recuperar`, `/restablecer` |
| Perfil | `/perfil` |
| Mis pedidos | `/mis-pedidos`, `/mis-pedidos/:id` |
| Operaciones | `/operaciones` |
| Panel administrativo | `/admin`, `/admin/catalogo`, `/admin/usuarios` |
| Privacidad / términos | `/privacidad`, `/terminos` |

### API (prefijo `/api`)

| Módulo | Endpoints |
|---|---|
| Salud | `GET /health` |
| Autenticación | `/auth/register`, `/auth/login`, `/auth/logout`, `/auth/me`, `/auth/forgot-password`, `/auth/reset-password` |
| Perfil | `GET/PATCH /profile`, `PATCH /profile/password` |
| Direcciones | `GET/POST /addresses`, `PATCH /addresses/:id/primary`, `DELETE /addresses/:id` |
| Catálogo | `GET /catalog/products`, `GET /catalog/products/:id`, `POST /catalog/cart/quote` |
| Pedidos | `GET/POST /orders`, `GET /orders/:id`, `GET /orders/:id/receipt`, `POST /orders/:id/cancel` |
| Operador | `GET /operator/orders`, `PATCH /operator/orders/:id/status`, `PATCH /operator/orders/:id/payment` |
| Administrador | `/admin/dashboard`, `/admin/dashboard/export`, `/admin/users`, `/admin/categories`, `/admin/products`, `/admin/variants/:id`, `/admin/inventory/*` |

## 17. Cronograma por fases (12 semanas)

| Fase | Actividades | Semanas | Entregable |
|---|---|---|---|
| 1. Inicio y análisis | Requisitos, historias de usuario y casos de uso | 1 - 2 | Documento de requisitos |
| 2. Diseño | Modelo ER, UML, 3FN y prototipos | 3 - 4 | `docs/DATABASE.md` y `docs/MVC.md` |
| 3. Catálogo | CRUD, búsqueda, filtros y paginación | 5 - 6 | Catálogo funcional |
| 4. Usuarios | Registro, autenticación, RBAC y perfil | 5 - 7 | Gestión de usuarios |
| 5. Carrito y pedidos | Carrito, totales, confirmación y estados | 7 - 9 | Flujo de compra completo |
| 6. Pagos y notificaciones | Medios de pago y correos | 9 - 10 | Pagos y avisos integrados |
| 7. Pruebas | Unitarias, integración, funcionales y seguridad | 10 - 11 | Resultado de `npm test` |
| 8. Cierre | Despliegue, manual y documentación final | 12 | Entrega final |

## 18. Distribución del equipo

| Integrante | Responsabilidad |
|---|---|
| 1 | Configuración, usuarios, autenticación y permisos |
| 2 | Categorías, productos, variantes e inventario |
| 3 | Carrito, pedidos, entregas y pagos |
| 4 | Frontend, dashboard, reportes e integración visual |

## 19. Flujo de GitHub

Trabajar con ramas, commits pequeños y revisión antes de integrar:

```powershell
git switch -c feature/punto-1-usuarios
git add .
git commit -m "feat: completar módulo de usuarios"
git push -u origin feature/punto-1-usuarios
```

Nunca subir `.env`, `node_modules/`, `dist/`, `uploads/` ni credenciales.

## 20. Pruebas de aceptación

- Un cliente puede registrarse, iniciar sesión y recuperar su contraseña.
- Puede consultar, buscar y filtrar productos.
- Puede agregar variantes al carrito y el sistema valida el stock.
- Puede confirmar un pedido, elegir entrega y pago, y consultar su historial.
- El pedido queda guardado en PostgreSQL y el inventario se descuenta correctamente.
- Puede cancelar pedidos permitidos con restitución de stock.
- El operador actualiza estados y revisa pagos; el administrador gestiona catálogo y usuarios.
- El dashboard filtra por periodo y exporta CSV.
- `npm test` termina con 15 pruebas en verde.

## 21. Riesgos y mitigaciones

| Riesgo | Mitigación |
|---|---|
| Retrasos por estimación | Planificación por fases y seguimiento semanal |
| Vulnerabilidades web | Prisma, Zod, Helmet, rate limit, cookies HttpOnly, CSV seguro |
| Cambios de requisitos | Backlog priorizado y control de cambios |
| Pérdida de código o datos | Git remoto y respaldos de PostgreSQL en despliegue |
| Concurrencia sobre el stock | Transacciones Prisma y bloqueo `FOR UPDATE` |
| Fallas de correo | SMTP configurable con respaldo en consola |
| Conflictos de integración | Ramas, commits frecuentes y revisión de PR |

## 22. Funcionalidades futuras

- Pasarela de pago bancaria real.
- Notificaciones push y SMS.
- Aplicación móvil.
- Facturación electrónica.
- Reseñas y calificaciones.
- Cupones, descuentos avanzados y programa de puntos.
- Copias de seguridad automáticas y despliegue con HTTPS y monitoreo.

## 23. Despliegue y operación

Para producción:

- `NODE_ENV=production`, `JWT_SECRET` seguro, `FRONTEND_URL` real y `DATABASE_URL` de producción.
- Configurar SMTP real en `.env`; si no, los correos se imprimen en consola.
- Servir el frontend compilado (`npm run build`) desde Express o un servidor estático, siempre por HTTPS.
- Configurar copias automáticas de PostgreSQL y monitoreo.
- Verificar con `npm test` y revisar cabeceras/cookies en el navegador.

## 24. Mejoras y correcciones implementadas

### 24.1 Backend y seguridad (Express + Prisma)

- **Validación robusta con Zod:** se blindaron todas las entradas de datos, incluyendo la
  validación exhaustiva de pedidos (`POST /api/orders`), registro, login, contraseñas,
  variantes y movimientos de inventario en `backend/src/validators/schemas.js`.
- **Protección contra fuerza bruta:** `express-rate-limit` en
  `backend/src/middlewares/rateLimit.js`, aplicado a las rutas de autenticación
  (25 intentos por 15 minutos; más permisivo en pruebas).
- **Gestión segura de archivos:** Multer elimina del disco los archivos huérfanos cuando falla
  una validación o la transacción (`backend/src/middlewares/errorHandler.js`) y reemplaza la
  imagen anterior al editar productos.
- **Privacidad de comprobantes:** los comprobantes de pago ya no se exponen como archivos
  estáticos públicos; se sirven por la ruta protegida `GET /api/orders/:id/receipt` con control
  de acceso para el dueño del pedido, operadores y administradores. Solo las imágenes de
  productos se publican en `/uploads/products`.
- **Recuperación y cambio de contraseña:** tokens temporales criptográficos asociados al hash
  del usuario en `backend/src/services/auth.service.js`.

### 24.2 Base de datos (PostgreSQL)

- **Esquema 3FN:** sin tablas residuales de Django, con enums y llaves foráneas explícitas en
  `backend/prisma/schema.prisma` y `database/schema.sql`.
- **Restricciones CHECK de integridad:** la migración inicial
  `backend/prisma/migrations/20261217000000_init/migration.sql` garantiza `price >= 0`,
  `stock >= 0`, `quantity > 0` y `total >= 0`.

### 24.3 Frontend (React + Vite + Bootstrap 5)

- **Gestión de usuarios y roles:** `frontend/src/pages/AdminUsersPage.jsx` permite buscar
  usuarios, asignar roles (`CUSTOMER`, `OPERATOR`, `ADMIN`) y activar o suspender cuentas.
- **Edición completa del catálogo:** `frontend/src/pages/AdminCatalogPage.jsx` edita
  categorías, productos (con reemplazo de imagen) y variantes en línea, además de filtrar y
  paginar los movimientos de inventario.
- **Flujo de operaciones:** `frontend/src/pages/OperatorOrdersPage.jsx` permite aprobar o
  rechazar pedidos y marcar pagos como pagados (`PAID`).
- **Recuperación de contraseña:** vistas `ForgotPasswordPage.jsx` y `ResetPasswordPage.jsx`.
- **Carrito y perfil sincronizados:** `frontend/src/context/CartContext.jsx` ajusta cantidades
  según el stock devuelto por la cotización de la API y limpia el carrito al cerrar sesión.

## 25. Verificación del sistema

### 25.1 Pruebas automatizadas

`npm test` → **15/15 pruebas en verde**:

- Inicialización y salud de la API (`/api/health`).
- Bloqueo 401 en rutas protegidas.
- Prevención de inyección de fórmulas en exportaciones CSV.
- Máquina de estados de pedidos y transiciones de pago.
- Generación y verificación de tokens de restablecimiento de contraseña.
- Validaciones de esquemas Zod (registro, pedido, variantes y precios).

### 25.2 Compilación de producción

`npm run build` compila limpiamente los **60 módulos** de Vite/React sin errores ni advertencias.

### 25.3 Puesta en marcha (resumen)

```powershell
copy .env.example .env
npm run install:all
npm run db:push
npm run db:seed
npm run dev
```

- Frontend: `http://localhost:5173`
- API: `http://localhost:4000/api`
- Usuarios demo: `admin@velvetpaper.local`, `operador@velvetpaper.local` y
  `cliente@velvetpaper.local`, contraseña `VelvetDemo!2026`.
