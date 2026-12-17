# Velvet Paper

**Un espacio para tus ideas.**

Plataforma web de comercio electrónico para una librería y papelería virtual de un solo negocio.

## 1. Identificación del proyecto

| Elemento | Definición |
|---|---|
| Nombre | Velvet Paper |
| Tipo | Tienda virtual de librería y papelería |
| Modelo | Comercio electrónico B2C de un solo negocio |
| Moneda | Bolivianos (Bs) |
| Público objetivo | Estudiantes, profesionales, docentes y público general |
| Plataforma | Aplicación web responsiva |
| Duración académica | 12 semanas (cronograma por fases, ver §17) |

Velvet Paper permite publicar productos, consultar disponibilidad, gestionar un carrito, confirmar pedidos y administrar inventario, pagos y estados desde un panel administrativo.

## 2. Identificación del problema

Muchos comercios minoristas gestionan productos, pedidos e inventario mediante mensajería, redes sociales, papel u hojas de cálculo desconectadas. Esto provoca:

- Catálogo disperso y difícil de actualizar.
- Errores y duplicidad al registrar pedidos manualmente.
- Ventas de productos agotados por falta de sincronización.
- Falta de seguimiento del estado del pedido.
- Atención limitada al horario y alcance del local.

El problema central es la ausencia de un sistema web transaccional que integre catálogo, selección, compra, pago, inventario y seguimiento.

## 3. Justificación

### Técnica

Django y SQL Server permiten trabajar con arquitectura por capas, ORM, integridad referencial y transacciones atómicas para mantener la consistencia del inventario.

### Operativa

El sistema centraliza productos, clientes, pedidos, pagos e inventario en una sola plataforma y reduce el trabajo manual.

### Económica y social

El canal digital amplía el alcance del negocio, está disponible todo el día y genera información útil sobre ventas, pedidos y productos más solicitados.

## 4. Objetivos

### Objetivo general

Desarrollar una plataforma web de comercio electrónico para Velvet Paper mediante Python, Django y Microsoft SQL Server, que permita gestionar productos, variantes, usuarios, carritos, pedidos, pagos e inventario.

### Objetivos específicos

- Especificar los requisitos funcionales y no funcionales.
- Diseñar el modelo entidad-relación y la arquitectura del sistema.
- Implementar un catálogo con búsqueda, categorías, precios y paginación.
- Implementar un carrito de sesión con validación de stock.
- Implementar registro, autenticación, perfiles y roles.
- Gestionar pedidos, entregas y métodos de pago.
- Actualizar el inventario automáticamente mediante transacciones.
- Generar reportes básicos de ventas e inventario.
- Verificar la calidad mediante pruebas de Django.

## 5. Stack tecnológico

| Componente | Tecnología |
|---|---|
| Backend | Python + Django 5.2 |
| Frontend | HTML5, CSS3 y JavaScript |
| Diseño | Bootstrap 5 |
| Base de datos | Microsoft SQL Server 2025 Express |
| ORM | Django ORM |
| Conector | mssql-django 2.0 |
| Controlador | ODBC Driver 18 for SQL Server |
| Editor | Visual Studio Code |
| Control de versiones | Git + GitHub |
| Pruebas | Django Test Client |

## 6. Arquitectura MVC

El sistema usa una arquitectura **Modelo-Vista-Controlador (MVC)** explícita sobre Django:

```text
Cliente / navegador
        |
Vista (V): frontend/templates + frontend/static (Bootstrap y CSS)
        |
Adaptador: views.py (delgado) + backend/core/mvc.py
        |
Controlador (C): backend/apps/<app>/controllers/ + services.py + forms.py
        |
Modelo (M): backend/apps/<app>/models.py + Django ORM + Microsoft SQL Server
```

- **Modelo:** `backend/apps/<app>/models.py` define entidades, relaciones y reglas de negocio.
- **Vista:** `frontend/templates/` y `frontend/static/` producen la interfaz; sin lógica de negocio.
- **Controlador:** `controllers/` por aplicación recibe la petición, valida, coordina transacciones
  y permisos, y devuelve un `ControllerResult`.
- **Adaptador:** `views.py` solo conecta las URLs con los controladores mediante `mvc_view`.

Detalle completo en `docs/MVC.md`.

## 7. Módulos del sistema

### Parte 1: Usuarios, configuración y permisos

- Registro con correo único y consentimiento obligatorio de términos y privacidad.
- Inicio y cierre de sesión; recuperación de contraseña.
- Edición del perfil.
- Contraseñas con hash Argon2; sesiones con expiración configurable.
- RBAC con grupos `Clientes`, `Operadores` y `Administradores` y permisos asignados.
- Panel de operaciones para cambiar estados y registrar referencias de envío.
- Páginas de privacidad y términos de venta.
- Correos de bienvenida, pedido confirmado y cambio de estado (consola en desarrollo, SMTP por `.env`).
- Panel Django Admin.

### Parte 2: Catálogo, productos e inventario

- Categorías activas.
- Productos con descripción e imagen (JPG/PNG/WebP) mostrada en catálogo y detalle.
- Variantes por producto.
- SKU único por variante.
- Precio y stock independiente por variante.
- Búsqueda, filtros por categoría y rango de precio (entradas inválidas ignoradas).
- Paginación con controles.
- Entradas, salidas y ajustes de inventario con historial de movimientos.

### Parte 3: Carrito, pedidos, entregas y pagos

- Carrito basado en sesión con cantidades positivas y validación de stock.
- Agregar, modificar y quitar variantes.
- Costo de envío configurable por `.env`.
- Recojo en tienda y entrega a domicilio con direcciones.
- Transferencia bancaria y pago contra entrega.
- Comprobante validado (imagen/PDF, máximo 5 MB).
- Historial y estados del pedido con transiciones controladas.
- Cancelación con devolución de stock y movimientos de inventario.

### Parte 4: Interfaz, administración y reportes

- Interfaz responsiva con Bootstrap 5.
- Identidad visual de Velvet Paper.
- Dashboard administrativo con filtro por periodo y exportación CSV.
- Gestión de usuarios, categorías, productos, variantes y pedidos.
- Ventas totales y pedidos pendientes.
- Productos más vendidos y productos con stock bajo.
- Respaldo diario de base de datos mediante comando de gestión.

## 8. Requisitos funcionales implementados

| ID | Requisito | Estado |
|---|---|---|
| RF-01 | Registro con correo único y consentimiento | Implementado |
| RF-02 | Autenticación y recuperación | Implementado |
| RF-03 | Catálogo con imagen, precio y disponibilidad | Implementado |
| RF-04 | Búsqueda, categorías, precio y paginación | Implementado |
| RF-05 | Carrito con cantidades y eliminación | Implementado |
| RF-06 | Validación de stock | Implementado |
| RF-07 | Subtotal, impuestos, envío y total | Implementado |
| RF-08 | Registro de pedido y dirección | Implementado |
| RF-09 | Transferencia y pago contra entrega | Implementado (sin pasarela externa) |
| RF-10 | Historial y estados | Implementado |
| RF-11 | Gestión de productos y categorías | Implementado mediante Django Admin |
| RF-12 | Cambio de estados con RBAC | Implementado en panel de operaciones y Admin |
| RF-13 | Descuento y restitución de stock | Implementado |
| RF-14 | Gestión de usuarios y roles | Implementado con permisos por grupo |
| RF-15 | Correos en registro, pedido y cambio de estado | Implementado (SMTP por `.env`) |
| RF-16 | Reportes por periodo y productos más vendidos | Implementado con exportación CSV |

## 9. Requisitos no funcionales

- Contraseñas protegidas con hash Argon2.
- Protección CSRF en formularios; sesiones con expiración y cookies `SameSite`/`HttpOnly`.
- ORM para evitar consultas SQL manuales inseguras; redirecciones `next` validadas.
- Escape automático de contenido en plantillas; comprobantes validados por tipo y tamaño.
- Control de acceso por autenticación, grupos RBAC y `staff_member_required`.
- Transacciones y bloqueo de variantes al confirmar pedidos.
- Interfaz adaptable mediante Bootstrap (flujo de compra en 4 pasos).
- Código modular, versionado con Git y documentado en `docs/`.
- Variables de conexión y correo fuera del repositorio.
- Diseño compatible con Chrome, Edge, Firefox y Safari actuales.

Las métricas de producción como 99 % de disponibilidad, 100 usuarios concurrentes, HTTPS y copias automáticas requieren un servidor de despliegue y no se pueden demostrar completamente en el entorno local.

## 10. Modelo entidad-relación

### Entidades

- `User`: clientes, operadores y administradores.
- `Category`: categorías de productos.
- `Product`: información general del producto.
- `ProductVariant`: variante, SKU, precio y stock.
- `InventoryMovement`: historial de entradas, salidas y ajustes.
- `Address`: direcciones del cliente.
- `Order`: información general del pedido.
- `OrderItem`: productos vendidos y precios históricos.
- `Payment`: método, monto, estado y comprobante.

### Relaciones

```text
User 1:N Address
User 1:N Order
Category 1:N Product
Product 1:N ProductVariant
ProductVariant 1:N InventoryMovement
Order 1:N OrderItem
ProductVariant 1:N OrderItem
Order 1:1 Payment
```

El carrito se almacena en la sesión de Django y no requiere una tabla permanente.

## 11. Reglas de negocio

- El correo electrónico debe ser único.
- Solo se muestran productos y variantes activos.
- No se puede comprar más stock del disponible.
- El stock se valida nuevamente dentro de una transacción al confirmar.
- El precio queda guardado en el detalle del pedido.
- Una entrega a domicilio requiere dirección.
- El recojo en tienda no requiere dirección.
- Los productos vendidos no se eliminan físicamente; se desactivan.
- Un pedido pendiente o confirmado puede cancelarse y restituir stock.
- Los clientes solo ven sus propios pedidos.
- El panel administrativo requiere permisos de staff.

## 12. Estructura del proyecto

```text
VelvetPaper/
├── manage.py
├── backend/                 # Servidor Django
│   ├── config/              # settings, urls, wsgi y asgi
│   ├── core/                # mvc.py, notifications.py, context_processors.py
│   │                        # y management/commands/backup_db.py
│   └── apps/
│       ├── accounts/        # models.py, controllers/, views.py, forms.py, tests/
│       ├── catalogo/        # models.py, controllers/, views.py, tests/
│       ├── inventario/      # models.py, services.py, tests/
│       └── pedidos/         # models.py, controllers/, services.py, cart.py, tests/
├── frontend/                # Vista
│   ├── templates/           # accounts/, catalogo/, pedidos/
│   └── static/              # css/, js/, img/
├── media/                   # Archivos cargados
├── backups/                 # Respaldos generados por backup_db
├── database/                # create_database.sql (creación de la BD)
├── docs/                    # SRS, MVC, UML/ER, manual e informe de pruebas
├── scripts/                 # setup_database.ps1 y backup.ps1
├── requirements.txt
├── README.md
├── .env.example
└── .gitignore
```

## 13. Instalación en Windows

```powershell
git clone URL_DEL_REPOSITORIO
cd VelvetPaper
py -3.12 -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install -r requirements.txt
```

Copia `.env.example` como `.env`. No subas `.env` a GitHub.

## 14. Configuración de SQL Server

Ejemplo para autenticación de Windows:

```env
SECRET_KEY=tu-clave-secreta
DEBUG=True
ALLOWED_HOSTS=127.0.0.1,localhost
DB_NAME=VelvetPaperDB
DB_HOST=DESKTOP-STQQ1IF\SQLEXPRESS
DB_PORT=
DB_DRIVER=ODBC Driver 18 for SQL Server
DB_USER=
DB_PASSWORD=
DB_EXTRA_PARAMS=TrustServerCertificate=yes
ORDER_TAX_RATE=0
ORDER_SHIPPING_COST=15.00
SESSION_COOKIE_AGE=7200
SESSION_EXPIRE_AT_BROWSER_CLOSE=True
EMAIL_BACKEND=django.core.mail.backends.console.EmailBackend
EMAIL_HOST=smtp.example.com
EMAIL_PORT=587
EMAIL_HOST_USER=
EMAIL_HOST_PASSWORD=
EMAIL_USE_TLS=True
DEFAULT_FROM_EMAIL=noreply@velvetpaper.local
BACKUP_DIR=
SECURE_SSL_REDIRECT=False
SESSION_COOKIE_SECURE=False
CSRF_COOKIE_SECURE=False
SECURE_HSTS_SECONDS=0
```

Para autenticación de SQL Server, coloca `DB_USER` y `DB_PASSWORD`. Cada integrante puede usar su propia instancia y configuración sin modificar el código.

## 15. Comandos de administración

```powershell
python manage.py setup_database
python manage.py check
python manage.py makemigrations
python manage.py migrate
python manage.py setup_roles
python manage.py seed_demo
python manage.py createsuperuser
python manage.py test backend.apps.accounts backend.apps.catalogo backend.apps.inventario backend.apps.pedidos
python manage.py backup_db
python manage.py check --deploy
python manage.py runserver
```

### 15.1 Preparar la base de datos en otro equipo

El repositorio **no incluye** la base de datos ni sus archivos (`.mdf`, `.ldf`, `.bak`, `.sqlite3`).
Para que un compañero tenga el mismo estado inicial, desde la raíz del proyecto:

```powershell
.\scripts\setup_database.ps1
```

Ese script ejecuta `python manage.py setup_database`, que:

1. Crea `VelvetPaperDB` en la instancia de SQL Server configurada en `.env` si no existe.
2. Aplica todas las migraciones (esquema completo).
3. Crea los grupos y permisos RBAC (`setup_roles`).
4. Carga los productos de demostración (`seed_demo`).
5. Crea el superusuario si se definen `DJANGO_SUPERUSER_EMAIL` y `DJANGO_SUPERUSER_PASSWORD`.

También existe `database/create_database.sql` para crear solo la base de datos desde SSMS.
Si se define `DJANGO_SUPERUSER_*`, usa contraseñas reales solo en el entorno local, nunca en el repo.

## 16. Rutas principales

| Función | URL |
|---|---|
| Catálogo | `/` |
| Registro | `/cuenta/registro/` |
| Inicio de sesión | `/cuenta/ingresar/` |
| Perfil | `/cuenta/perfil/` |
| Recuperar contraseña | `/cuenta/recuperar/` |
| Privacidad | `/cuenta/privacidad/` |
| Términos de venta | `/cuenta/terminos/` |
| Carrito | `/pedido/carrito/` |
| Checkout | `/pedido/checkout/` |
| Mis pedidos | `/pedido/mis-pedidos/` |
| Panel de operaciones | `/pedido/operaciones/` |
| Panel administrativo y reportes | `/pedido/panel/` |
| Django Admin | `/admin/` |

## 17. Cronograma por fases (12 semanas)

| Fase | Actividades | Semanas | Entregable |
|---|---|---|---|
| 1. Inicio y análisis | Requisitos, historias de usuario y casos de uso | 1 - 2 | `docs/SRS.md` |
| 2. Diseño | Modelo ER, UML, 3FN y prototipos | 3 - 4 | `docs/DISENO.md` |
| 3. Catálogo | CRUD, búsqueda, filtros y paginación | 5 - 6 | Catálogo funcional |
| 4. Usuarios | Registro, autenticación, RBAC y perfil | 5 - 7 | Gestión de usuarios |
| 5. Carrito y pedidos | Carrito, totales, confirmación y estados | 7 - 9 | Flujo de compra completo |
| 6. Pagos y notificaciones | Medios de pago y correos transaccionales | 9 - 10 | Pagos y avisos integrados |
| 7. Pruebas | Unitarias, integración, funcionales y seguridad | 10 - 11 | `docs/PRUEBAS.md` |
| 8. Despliegue y cierre | Configuración de producción, manual y documentación | 12 | `docs/MANUAL.md` y entrega final |

## 18. Distribución del equipo

| Integrante | Responsabilidad |
|---|---|
| 1 | Configuración, usuarios, autenticación y permisos |
| 2 | Categorías, productos, variantes e inventario |
| 3 | Carrito, pedidos, entregas y pagos |
| 4 | Frontend, dashboard, reportes e integración visual |

Todos deben trabajar con ramas, commits pequeños y revisiones antes de integrar cambios.

## 19. Flujo de GitHub

```powershell
git init
git switch -c feature/punto-1-usuarios
git status
git add .
git commit -m "feat: completar plataforma Velvet Paper"
git remote add origin URL_DEL_REPOSITORIO
git push -u origin feature/punto-1-usuarios
```

Nunca deben subirse:

- `.env`
- `.venv/`
- `__pycache__/`
- archivos privados o contraseñas

Las migraciones sí deben subirse al repositorio.

## 20. Pruebas de aceptación

El sistema se considera listo cuando:

- Un cliente puede registrarse e iniciar sesión.
- Puede consultar, buscar y filtrar productos.
- Puede agregar variantes al carrito.
- El sistema valida el stock.
- Puede confirmar un pedido.
- Puede elegir entrega y pago.
- El pedido queda guardado en SQL Server.
- El inventario se descuenta correctamente.
- El cliente puede consultar y cancelar pedidos permitidos.
- El operador actualiza estados con transiciones válidas y notifica al cliente.
- El administrador gestiona productos, pedidos y roles por grupo.
- El dashboard filtra ventas por periodo y exporta CSV.
- El registro exige consentimiento y existen páginas de privacidad y términos.
- Las 32 pruebas automatizadas terminan correctamente.

## 21. Riesgos y mitigaciones

| Riesgo | Mitigación |
|---|---|
| Fallas de conexión SQL Server | `.env` configurable y opción de SQL Authentication |
| Inconsistencia de inventario | `transaction.atomic()` y `select_for_update()` |
| Pérdida de código | GitHub y ramas por integrante |
| Conflictos de integración | Commits pequeños y revisión diaria |
| Vulnerabilidades web | ORM, CSRF, escape, validación de archivos y `next` seguro |
| Pérdida de información | Comando `backup_db` programable diariamente |
| Cambios de alcance | Priorizar el flujo completo de compra |

## 22. Funcionalidades futuras

- Pasarela de pago bancaria real (actualmente transferencia y contra entrega).
- Aplicación móvil.
- Facturación electrónica.
- Reseñas y calificaciones.
- Cupones y descuentos avanzados.
- Programa de puntos.
- Programación del respaldo con el Programador de tareas de Windows.
- Despliegue con HTTPS, HSTS y monitoreo (variables `SECURE_*` en `.env`).

## 23. Despliegue y operación

Para producción, copia `.env.example` y ajusta:

- `DEBUG=False` y `ALLOWED_HOSTS` con el dominio real.
- `SECURE_SSL_REDIRECT=True`, `SESSION_COOKIE_SECURE=True`, `CSRF_COOKIE_SECURE=True` y `SECURE_HSTS_SECONDS=31536000` detrás de HTTPS.
- `EMAIL_BACKEND=django.core.mail.backends.smtp.EmailBackend` con las credenciales SMTP reales.
- `BACKUP_DIR` apuntando a una carpeta con permisos de escritura para la cuenta de servicio de SQL Server, y programa `python manage.py backup_db` una vez al día.
- `python manage.py check --deploy` para verificar la configuración de seguridad.

Los entregables académicos (SRS, arquitectura MVC, UML/ER, manual e informe de pruebas) están en `docs/`.
