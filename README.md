# Velvet Paper

**Un espacio para tus ideas.**

Plataforma web de comercio electrónico para librería y papelería construida con **React + Vite**, **Express.js (MVC + Servicios)**, **Prisma ORM** y **PostgreSQL**.

## 1. Estructura del proyecto

```text
VelvetPaper/
├── package.json                  # Scripts raíz (dev, build, db:*, test)
├── .env.example
├── database/
│   └── schema.sql                # Esquema relacional PostgreSQL (3FN) con CHECK e índices
├── docs/
│   ├── MVC.md                    # Arquitectura MVC + capa de servicios
│   └── DATABASE.md               # Modelo entidad-relación y decisiones de BD
├── backend/                      # API Express (ESM)
│   ├── prisma/
│   │   ├── schema.prisma         # Modelos y migraciones de Prisma
│   │   └── seed.js               # Usuarios demo y catálogo inicial
│   ├── src/
│   │   ├── config/               # Variables de entorno y PrismaClient
│   │   ├── middlewares/          # Auth JWT, RBAC, Multer, Zod, ErrorHandler
│   │   ├── models/               # Capa Modelo (acceso a datos con Prisma)
│   │   ├── services/             # Lógica transaccional y reglas de negocio
│   │   ├── controllers/          # Capa Controlador (HTTP delgado)
│   │   ├── routes/               # Enrutamiento REST por módulo y verbo HTTP
│   │   └── utils/                # Transiciones de estado, CSV seguro, correo
│   └── tests/                    # Pruebas unitarias con node --test
└── frontend/                     # SPA React + Vite + Bootstrap 5
    ├── index.html
    ├── vite.config.js            # Proxy /api y /uploads hacia Express
    └── src/
        ├── api/                  # Cliente HTTP fetch con credenciales
        ├── components/           # Layout responsivo, modales, rutas protegidas
        ├── context/              # AuthContext y CartContext
        ├── pages/                # Tienda, cliente, operador y panel admin
        └── styles/               # Identidad visual Velvet Paper
```

## 2. Requisitos previos

- **Node.js 20+** y **npm 10+**
- **PostgreSQL 15+**

## 3. Instalación y puesta en marcha

1. Copia `.env.example` a `.env` y configura tu `DATABASE_URL` de PostgreSQL y `JWT_SECRET`.
2. Instala las dependencias de raíz, backend y frontend:
   ```powershell
   npm run install:all
   ```
3. Crea las tablas en PostgreSQL y carga los datos demo:
   ```powershell
   npm run db:generate
   npm run db:push
   npm run db:seed
   ```
4. Inicia backend (puerto `4000`) y frontend (puerto `5173`) al mismo tiempo:
   ```powershell
   npm run dev
   ```

## 4. Cuentas demo (`npm run db:seed`)

Contraseña para todas las cuentas demo: `VelvetDemo!2026`

- **Administrador:** `admin@velvetpaper.local`
- **Operador:** `operador@velvetpaper.local`
- **Cliente:** `cliente@velvetpaper.local`

## 5. Pruebas y compilación

```powershell
npm test
npm run build
```
