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
| Duración académica | Una semana de desarrollo intensivo |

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

## 6. Arquitectura

El sistema utiliza una arquitectura web de tres capas:

```text
Cliente / navegador
        |
Presentación: HTML + Bootstrap + CSS + JavaScript
        |
Lógica: Python + Django + vistas + formularios
        |
Datos: Django ORM + Microsoft SQL Server
```

## 7. Módulos del sistema

### Parte 1: Usuarios, configuración y permisos

- Registro con correo único.
- Inicio y cierre de sesión.
- Recuperación de contraseña mediante correo de consola en desarrollo.
- Edición del perfil.
- Grupos `Clientes`, `Operadores` y `Administradores`.
- Panel Django Admin.

### Parte 2: Catálogo, productos e inventario

- Categorías activas.
- Productos con descripción e imagen.
- Variantes por producto.
- SKU único por variante.
- Precio y stock independiente por variante.
- Búsqueda, filtros por categoría y rango de precio.
- Paginación.
- Entradas, salidas y ajustes de inventario.

### Parte 3: Carrito, pedidos, entregas y pagos

- Carrito basado en sesión.
- Agregar, modificar y quitar variantes.
- Validación de stock al agregar y confirmar.
- Recojo en tienda.
- Entrega a domicilio.
- Direcciones de entrega.
- Transferencia bancaria.
- Pago contra entrega.
- Comprobante de transferencia.
- Historial y estados del pedido.
- Cancelación con devolución de stock.

### Parte 4: Interfaz, administración y reportes

- Interfaz responsiva con Bootstrap 5.
- Identidad visual de Velvet Paper.
- Dashboard administrativo.
- Gestión de usuarios, categorías, productos, variantes y pedidos.
- Ventas totales.
- Pedidos pendientes.
- Productos más vendidos.
- Productos con stock bajo.

## 8. Requisitos funcionales implementados

| ID | Requisito | Estado |
|---|---|---|
| RF-01 | Registro con correo único | Implementado |
| RF-02 | Autenticación y recuperación | Implementado |
| RF-03 | Catálogo con imagen, precio y disponibilidad | Implementado |
| RF-04 | Búsqueda, categorías, precio y paginación | Implementado |
| RF-05 | Carrito con cantidades y eliminación | Implementado |
| RF-06 | Validación de stock | Implementado |
| RF-07 | Subtotal, impuestos, envío y total | Implementado |
| RF-08 | Registro de pedido y dirección | Implementado |
| RF-09 | Transferencia y pago contra entrega | Implementado |
| RF-10 | Historial y estados | Implementado |
| RF-11 | Gestión de productos y categorías | Implementado mediante Django Admin |
| RF-12 | Cambio de estados | Implementado mediante Django Admin |
| RF-13 | Descuento y restitución de stock | Implementado |
| RF-14 | Gestión de usuarios y grupos | Implementado |
| RF-15 | Notificación de pedido en consola | Implementado en desarrollo |
| RF-16 | Reportes básicos | Implementado |

## 9. Requisitos no funcionales

- Contraseñas protegidas con hash de Django.
- Protección CSRF en formularios.
- ORM para evitar consultas SQL manuales inseguras.
- Escape automático de contenido en plantillas.
- Control de acceso con autenticación y `staff_member_required`.
- Transacciones y bloqueo de variantes al confirmar pedidos.
- Interfaz adaptable mediante Bootstrap.
- Código modular y versionado con Git.
- Variables de conexión fuera del repositorio.
- Diseño compatible con Chrome, Edge y Firefox actuales.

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
├── accounts/        # Usuarios y autenticación
├── catalogo/        # Categorías, productos y variantes
├── inventario/      # Movimientos de stock
├── pedidos/         # Carrito, pedidos y pagos
├── config/          # Configuración principal de Django
├── templates/       # Plantillas HTML
│   ├── accounts/
│   ├── catalogo/
│   └── pedidos/
├── static/          # CSS y recursos estáticos
├── media/           # Archivos cargados
├── manage.py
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
```

Para autenticación de SQL Server, coloca `DB_USER` y `DB_PASSWORD`. Cada integrante puede usar su propia instancia y configuración sin modificar el código.

## 15. Comandos de administración

```powershell
python manage.py check
python manage.py makemigrations
python manage.py migrate
python manage.py setup_roles
python manage.py seed_demo
python manage.py createsuperuser
python manage.py test accounts catalogo pedidos
python manage.py runserver
```

## 16. Rutas principales

| Función | URL |
|---|---|
| Catálogo | `/` |
| Registro | `/cuenta/registro/` |
| Inicio de sesión | `/cuenta/ingresar/` |
| Perfil | `/cuenta/perfil/` |
| Recuperar contraseña | `/cuenta/recuperar/` |
| Carrito | `/pedido/carrito/` |
| Checkout | `/pedido/checkout/` |
| Mis pedidos | `/pedido/mis-pedidos/` |
| Panel administrativo | `/pedido/panel/` |
| Django Admin | `/admin/` |

## 17. Cronograma ajustado a una semana

| Día | Actividad | Entregable |
|---|---|---|
| 1 | Entorno, SQL Server, Django y autenticación | Proyecto funcionando |
| 2 | Modelos, categorías, productos y variantes | Base de datos y catálogo |
| 3 | Inventario y administración | CRUD y stock |
| 4 | Carrito y validación | Carrito funcional |
| 5 | Pedidos, entregas y pagos | Flujo de compra |
| 6 | Frontend, dashboard y reportes | Sistema integrado |
| 7 | Pruebas, documentación y presentación | Entrega final |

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
- El administrador puede gestionar productos y pedidos.
- El dashboard muestra ventas y stock.
- Las pruebas automatizadas terminan correctamente.

## 21. Riesgos y mitigaciones

| Riesgo | Mitigación |
|---|---|
| Fallas de conexión SQL Server | `.env` configurable y opción de SQL Authentication |
| Inconsistencia de inventario | `transaction.atomic()` y `select_for_update()` |
| Pérdida de código | GitHub y ramas por integrante |
| Conflictos de integración | Commits pequeños y revisión diaria |
| Cambios de alcance | Priorizar el flujo completo de compra |
| Falta de tiempo | Mantener pagos manuales y reportes básicos |

## 22. Funcionalidades futuras

- Pasarela de pago bancaria real.
- SMTP productivo y notificaciones completas.
- Aplicación móvil.
- Facturación electrónica.
- Reseñas y calificaciones.
- Cupones y descuentos avanzados.
- Programa de puntos.
- Copias de seguridad automáticas en producción.
- Despliegue con HTTPS y monitoreo.
