# Especificación de Requisitos de Software (SRS) — Velvet Paper

Versión 1.0 · Diciembre 2026

> Nota: por indicación del equipo no se incluyen la selección de herramientas (sección 7 del
> documento original) ni la estimación económica (sección 4.2). La implementación efectiva
> utiliza Python/Django 5.2 y Microsoft SQL Server; ver `README.md`.

## 1. Identificación del problema

Un número significativo de comercios minoristas gestiona la exhibición de productos, la toma
de pedidos y el control de inventario mediante canales informales (mensajería instantánea,
redes sociales, registros en papel u hojas de cálculo desconectadas). Esto produce:

- **Información dispersa:** no existe un catálogo centralizado, actualizado y consultable con
  filtros por categoría, precio o disponibilidad.
- **Procesamiento ineficiente:** el registro manual produce errores de transcripción,
  duplicidad y pérdida de solicitudes.
- **Inconsistencia de inventario:** no hay sincronización entre ventas y stock; se venden
  productos agotados.
- **Falta de trazabilidad:** el cliente no conoce el estado de su pedido sin contactar al
  vendedor.
- **Cobertura limitada:** la atención depende del horario y la ubicación del local.

**Problema central:** la ausencia de un sistema transaccional web integrado impide automatizar
el ciclo completo de venta (consulta, selección, pago, registro y seguimiento), reduciendo la
eficiencia operativa y la capacidad de crecimiento.

## 2. Justificación del sistema

- **Técnica:** arquitectura cliente-servidor y base de datos relacional con integridad
  referencial y transacciones ACID (`transaction.atomic()` y `select_for_update()`) para la
  confirmación de pedidos y la consistencia del inventario ante accesos concurrentes.
- **Operativa:** automatización del flujo de pedidos que reduce el tiempo y el error humano;
  el panel centraliza productos, stock, pedidos y usuarios.
- **Económica y social:** canal en línea disponible 24/7 que amplía el mercado sin aumentar
  costos fijos y genera datos para la toma de decisiones.

## 3. Objetivos

**General.** Diseñar y planificar una plataforma de comercio electrónico que publique un
catálogo, gestione carritos y usuarios, y administre el ciclo de vida de los pedidos de forma
segura y escalable.

**Específicos.**

1. Especificar requisitos funcionales y no funcionales.
2. Modelar el sistema con UML y un modelo entidad-relación normalizado hasta 3FN
   (ver `docs/DISENO.md`).
3. Implementar catálogo con búsqueda, filtros y paginación.
4. Implementar carrito con persistencia en sesión, subtotales, impuestos y validación de stock.
5. Implementar usuarios con registro, autenticación, RBAC y perfil.
6. Implementar administración de pedidos con estados, historial e inventario automático.
7. Verificar la calidad mediante pruebas unitarias, integración, funcionales y de seguridad
   (ver `docs/PRUEBAS.md`).

## 4. Estudio de factibilidad

- **Técnica:** stack de código abierto disponible y conocido por el equipo; entorno local
  reproducible y repositorio en GitHub; certificado TLS en producción.
- **Operativa:** patrones de navegación estándar de comercio electrónico que no requieren
  capacitación avanzada.
- **Legal:** software de código abierto con licencias permisivas; el sistema incorpora
  política de privacidad, términos de venta y consentimiento obligatorio en el registro.

## 5. Usuarios y actores

| Actor | Tipo | Responsabilidades |
|---|---|---|
| Visitante | Primario | Consultar catálogo, buscar, filtrar, ver detalle y registrarse. |
| Cliente | Primario | Carrito, pedido, pago, historial, estados y perfil. |
| Administrador | Primario | Gestionar productos, categorías, inventario, usuarios y roles; supervisar pedidos y reportes. |
| Operador de ventas/despacho | Primario | Cambiar estados, registrar envíos y entregas. |
| Servicio de correo (SMTP) | Secundario | Confirmaciones de registro, pedido y cambio de estado. |

**RBAC:** Invitado (anónimo), Cliente, Operador y Administrador. Los grupos
`Clientes`, `Operadores` y `Administradores` se crean con `setup_roles` y reciben permisos
sobre los modelos del sistema. El panel de operaciones exige pertenecer a `Operadores` o
`Administradores` (o ser superusuario); el dashboard exige `is_staff`.

### 5.1 Historias de usuario

| ID | Historia | Criterio de aceptación |
|---|---|---|
| HU-01 | Como visitante quiero ver el catálogo para elegir productos | El listado muestra nombre, imagen, precio y disponibilidad. |
| HU-02 | Como visitante quiero buscar y filtrar para encontrar un producto rápido | Los filtros por nombre, categoría y precio devuelven resultados válidos. |
| HU-03 | Como cliente quiero registrarme para comprar | El registro valida correo único, contraseña y consentimiento. |
| HU-04 | Como cliente quiero gestionar mi carrito para ajustar mi compra | Puedo agregar, cambiar cantidades y eliminar items respetando el stock. |
| HU-05 | Como cliente quiero confirmar mi pedido para recibirlo | Se descuenta el stock, se guarda el pedido y recibo un correo. |
| HU-06 | Como cliente quiero ver el estado de mi pedido sin llamar al vendedor | El historial muestra estados y referencia de envío. |
| HU-07 | Como cliente quiero cancelar un pedido permitido | El stock se restituye y el pago queda rechazado. |
| HU-08 | Como operador quiero actualizar estados para despachar | Solo aplican transiciones válidas y el cliente es notificado. |
| HU-09 | Como administrador quiero reportes para decidir | Puedo filtrar por periodo, ver top products y exportar CSV. |

## 6. Requisitos funcionales

| ID | Requisito | Estado |
|---|---|---|
| RF-01 | Registro con correo único y consentimiento de términos/privacidad | Implementado |
| RF-02 | Autenticación por correo y contraseña; recuperación | Implementado |
| RF-03 | Catálogo con imagen, precio, descripción y disponibilidad | Implementado |
| RF-04 | Búsqueda por nombre y filtros por categoría y rango de precio; paginación | Implementado |
| RF-05 | Agregar, modificar y eliminar productos del carrito | Implementado |
| RF-06 | Validar stock al agregar y al confirmar el pedido | Implementado |
| RF-07 | Calcular subtotal, impuestos, envío y total | Implementado |
| RF-08 | Registrar pedido con detalle y dirección | Implementado |
| RF-09 | Transferencia bancaria o pago contra entrega (sin pasarela externa) | Implementado |
| RF-10 | Historial y estado de pedidos por cliente | Implementado |
| RF-11 | Crear, editar, desactivar y eliminar productos y categorías | Implementado (Admin) |
| RF-12 | Cambiar estados: pendiente, confirmado, preparación, listo, enviado, entregado, cancelado | Implementado (operador/Admin) |
| RF-13 | Descontar stock al confirmar el pedido y restituirlo al cancelarlo | Implementado |
| RF-14 | Gestionar usuarios y asignar roles | Implementado |
| RF-15 | Correos de registro, pedido confirmado y cambio de estado | Implementado |
| RF-16 | Reportes de ventas por periodo y productos más vendidos | Implementado |

> RF-13: el descuento ocurre en la confirmación del checkout (el botón "Confirmar pedido"),
> dentro de la misma transacción; el estado inicial del pedido es `pendiente` y pasa a
> `confirmado` por el operador. RF-09 se satisface con las alternativas previstas en el
> propio requisito; la pasarela externa queda como funcionalidad futura.

## 7. Arquitectura

Aplicación web sobre HTTP/HTTPS que sigue el patrón **Modelo-Vista-Controlador (MVC)**:

- **Modelo:** `models.py` y ORM de Django sobre SQL Server.
- **Vista:** plantillas HTML/Bootstrap y recursos estáticos.
- **Controlador:** `backend/apps/<app>/controllers/` y `services.py` por aplicación;
  `views.py` actúa como adaptador delgado que conecta las URLs con los controladores
  (`backend/core/mvc.py`).

El carrito se almacena en la sesión de Django; no requiere tabla permanente. Ver `docs/MVC.md`.

## 8. Requisitos no funcionales

| ID | Categoría | Descripción | Estado |
|---|---|---|---|
| RNF-01 | Rendimiento | 95 % de páginas < 3 s con 100 usuarios concurrentes | Requiere prueba de carga en producción |
| RNF-02 | Seguridad | Hash Argon2 y HTTPS/TLS 1.2+ | Implementado; HTTPS se configura en despliegue |
| RNF-03 | Seguridad | OWASP Top 10: ORM, escape, CSRF, `next` validado, archivos validados | Implementado |
| RNF-04 | Seguridad | RBAC y sesiones con expiración y regeneración de identificador | Implementado |
| RNF-05 | Usabilidad | Diseño responsivo; flujo de compra en 4 pasos | Implementado |
| RNF-06 | Disponibilidad | 99 % mensual | Requiere infraestructura de producción |
| RNF-07 | Integridad | Transacciones ACID y consistencia pedido-inventario | Implementado |
| RNF-08 | Mantenibilidad | Arquitectura MVC modular, código versionado y documentado (PEP 8) | Implementado |
| RNF-09 | Portabilidad | Chrome, Firefox, Edge y Safari vigentes | Implementado |
| RNF-10 | Respaldo | Copias diarias de la base de datos | Comando `backup_db` disponible; programable en producción |
| RNF-11 | Escalabilidad | Diseño modular por aplicaciones Django | Implementado |

## 9. Cronograma (12 semanas)

| Fase | Semanas | Entregable |
|---|---|---|
| Inicio y análisis | 1 - 2 | SRS |
| Diseño (UML, ER, 3FN, prototipos) | 3 - 4 | Documento de diseño |
| Catálogo | 5 - 6 | Catálogo funcional |
| Usuarios | 5 - 7 | Gestión de usuarios y RBAC |
| Carrito y pedidos | 7 - 9 | Flujo de compra completo |
| Pagos y notificaciones | 9 - 10 | Pagos y correos integrados |
| Pruebas | 10 - 11 | Informe de pruebas |
| Despliegue y cierre | 12 | Manual y entrega final |

## 10. Riesgos

| ID | Riesgo | Mitigación |
|---|---|---|
| R-01 | Retrasos por estimación o distribución de tareas | Planificación por sprints y seguimiento semanal |
| R-02 | Vulnerabilidades (inyección, XSS, CSRF, redirecciones) | ORM, escape, CSRF, validaciones y revisión OWASP |
| R-03 | Cambios de requisitos | Backlog priorizado y control de cambios |
| R-04 | Pérdida de código o datos | Git remoto y respaldos con `backup_db` |
| R-05 | Conocimiento insuficiente de una tecnología | Capacitación y documentación oficial |
| R-06 | Inconsistencia de inventario por concurrencia | Transacciones ACID y bloqueo de filas |
| R-07 | Indisponibilidad de medio de pago | Transferencia y contra entrega como alternativas |
| R-08 | Diferencias entre entornos | `.env` documentado y versiones fijadas en `requirements.txt` |
| R-09 | Conflictos de integración | Ramas, commits frecuentes y revisión de PR |
