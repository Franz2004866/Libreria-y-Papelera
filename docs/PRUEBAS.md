# Informe de pruebas — Velvet Paper

Fecha: 16 de diciembre de 2026 · Django 5.2.20 · SQL Server Express · Python 3.12

## 1. Comando ejecutado

```powershell
python manage.py test backend.apps.accounts backend.apps.catalogo backend.apps.inventario backend.apps.pedidos --verbosity 1 --noinput
```

**Resultado:** `Ran 32 tests ... OK` · 0 fallos · 0 errores.

Comandos complementarios:

```powershell
python manage.py check                  # 0 issues
python manage.py makemigrations --check --dry-run   # No changes detected
python manage.py check --deploy         # advertencias esperadas en desarrollo; ver README §23
```

Después de la conversión a MVC (`docs/MVC.md`) y de la reorganización en `backend/` y
`frontend/` se repitieron `check`, `makemigrations --check` y las 32 pruebas con el mismo
resultado: 0 fallos y 0 errores. Las pruebas están divididas en paquetes `tests/test_*.py`
por aplicación.

## 2. Cobertura por tipo de prueba

| Tipo | Casos | Descripción |
|---|---|---|
| Unitarias | 9 (accounts) | Registro con consentimiento, hash Argon2, login, perfil, logout, páginas legales y asignación de permisos RBAC. |
| Funcionales | 7 (catalogo) | Catálogo, búsqueda, filtro por categoría, filtro de precio válido e inválido, paginación y visualización de imágenes. |
| Integración | 2 (inventario) | Movimientos `EXIT` al confirmar y `ENTRY` al cancelar, con stock anterior y nuevo. |
| Integración y seguridad | 14 (pedidos) | Checkout, correos, comprobantes, cantidades inválidas/negativas, open redirect, aislamiento de pedidos, RBAC, transiciones de estado, dashboard por periodo y CSV. |

## 3. Casos relevantes de seguridad

| ID | Caso | Resultado |
|---|---|---|
| S-01 | `?min_price=abc` en el catálogo | HTTP 200; entrada inválida ignorada (antes producía 500). |
| S-02 | `quantity=-3` al agregar al carrito | No se agrega el item; mensaje de error. |
| S-03 | `quantity=abc` al agregar al carrito | HTTP 302; se usa cantidad 1, sin error 500. |
| S-04 | `next=https://evil.example.com` | Redirección forzada al carrito interno. |
| S-05 | POST `quantity_<id_ajeno>` | La variante no se agrega al carrito. |
| S-06 | Comprobante `virus.exe` subido en checkout | Formulario rechazado; no se crea el pedido. |
| S-07 | Cliente consulta pedido de otro usuario | HTTP 404. |
| S-08 | Cliente accede al panel de operaciones | HTTP 403. |
| S-09 | Operador intenta `pendiente → entregado` | Transición rechazada; estado permaneció `pendiente`. |
| S-10 | Contraseñas almacenadas | Prefijo `argon2` verificado. |

## 4. Casos funcionales principales

- Registro crea usuario en el grupo `Clientes`, guarda `terms_accepted=True` y envía correo.
- Checkout descuenta stock, crea `Order`/`OrderItem`/`Payment` y notifica al cliente.
- Cancelación restituye stock, crea movimiento de entrada, rechaza el pago y notifica.
- Operador cambia `pendiente → confirmado`, registra referencia de envío y notifica.
- Dashboard filtra por rango de fechas y exporta CSV con el pedido de prueba.
- Listado paginado muestra controles y accede a la página 2.
- Imagen del producto aparece en el detalle.

## 5. Pendiente de verificación en producción

- RNF-01: prueba de carga con 100 usuarios concurrentes.
- RNF-06: disponibilidad del 99 % mensual.
- RNF-10: programación diaria del comando `backup_db` con permisos del servicio de SQL Server.
- Configuración HTTPS, HSTS y cookies seguras (`check --deploy`).
