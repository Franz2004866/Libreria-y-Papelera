# Arquitectura MVC — Velvet Paper (Express + React)

## Separación real de responsabilidades

| Capa | Ubicación | Responsabilidad |
|---|---|---|
| **Modelo (M)** | `backend/prisma/schema.prisma`, `backend/src/models/*.model.js` | Esquema relacional en PostgreSQL, restricciones, índices y consultas de datos |
| **Servicio** | `backend/src/services/*.service.js` | Reglas de negocio puras y transacciones atómicas (`$transaction`, `FOR UPDATE`, stock, cancelación, reportes) sin depender de `req`/`res` |
| **Controlador (C)** | `backend/src/controllers/*.controller.js`, `backend/src/routes/*.routes.js` | Validación HTTP (verbo, Zod, archivos), RBAC y respuesta JSON/CSV delegando la lógica al servicio |
| **Vista (V)** | `frontend/src/` (React + Bootstrap 5) | Presentación, estado de interfaz, formularios dinámicos y consumo de la API |

## Flujo de una petición

```text
React (Vista)
   │ HTTP (GET/POST/PATCH/DELETE + Cookie HttpOnly)
   ▼
Express Router + Middlewares (auth, rbac, validate, upload)
   │
   ▼
Controller (delgado: extrae datos del request)
   │
   ▼
Service (transacciones, máquina de estados, validaciones de dominio)
   │
   ▼
Model / PrismaClient ──► PostgreSQL
```
