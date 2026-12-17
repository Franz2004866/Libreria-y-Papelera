# Manual de usuario — Velvet Paper

## 1. Acceso

1. Abre la URL de la tienda (en local: `http://127.0.0.1:8000/`).
2. Desde la barra superior puedes ir a **Carrito**, **Iniciar sesión** o **Registrarse**.

## 2. Cliente

### 2.1 Registrarse

Entra a **Registrarse**, completa correo, nombre, apellido y contraseña, marca la casilla
de aceptación de términos y privacidad y pulsa **Registrarme**. Recibirás un correo de
bienvenida (en desarrollo se muestra en la consola del servidor).

### 2.2 Comprar

1. En el catálogo, busca por nombre, filtra por categoría o rango de precio y usa
   **Anterior/Siguiente** si hay varias páginas.
2. Abre un producto, elige la variante y la cantidad, y pulsa **Agregar**.
3. En **Carrito** ajusta cantidades o elimina items; el sistema limita la cantidad al stock.
4. Pulsa **Continuar compra**.
5. En **Confirmar pedido** elige:
   - **Recojo en tienda** o **Entrega a domicilio**. Si eliges domicilio, selecciona una
     dirección guardada o completa alias, departamento, ciudad, calle y teléfono.
   - **Transferencia bancaria** (indica referencia o adjunta comprobante JPG/PNG/WebP/PDF
     de hasta 5 MB) o **Pago contra entrega**.
6. Pulsa **Confirmar pedido**. Recibirás un correo con el número de pedido.

### 2.3 Seguir o cancelar

En **Mis pedidos** ves el historial. Abre un pedido para ver estado, items, total y
referencia de envío. Mientras esté **pendiente** o **confirmado** puedes pulsar
**Cancelar pedido**: el stock se restituye y recibirás un correo de cancelación.

### 2.4 Recuperar contraseña

En la pantalla de inicio de sesión, pulsa **¿Olvidaste tu contraseña?**, ingresa tu correo
y sigue el enlace enviado.

## 3. Operador

1. Inicia sesión con una cuenta del grupo **Operadores** (o Administradores).
2. En la barra superior pulsa **Operaciones**.
3. Filtra por estado si lo deseas. En cada pedido revisa items, estado y total.
4. En **Actualizar estado** elige la siguiente transición permitida:
   `pendiente → confirmado → preparacion → listo → enviado → entregado`.
   `listo` también puede pasar a `entregado` (recogida en tienda).
5. Si corresponde, escribe la referencia de envío y pulsa **Guardar**. El cliente recibe un
   correo con el cambio. Para cancelar, elige la transición **Cancelado**: se restituye el
   stock automáticamente.

## 4. Administrador

1. Entra a **Panel** para ver pedidos totales, pendientes, ventas, stock bajo y productos
   más vendidos.
2. Usa **Desde/Hasta** para filtrar el periodo y **Exportar CSV** para descargar el reporte.
3. Pulsa **Django Admin** para:
   - Alta, edición, desactivación y baja de categorías, productos y variantes.
   - Gestión de usuarios y asignación de grupos (Clientes, Operadores, Administradores).
   - Revisión de pagos, direcciones y movimientos de inventario.
4. Si cambias el estado de un pedido desde el Admin, se envía el correo correspondiente; si
   lo cambias a **Cancelado** desde un estado pendiente o confirmado, se restituye el stock.

## 5. Configuración inicial (administrador técnico)

```powershell
python -m pip install -r requirements.txt
copy .env.example .env
.\scripts\setup_database.ps1
python manage.py runserver
```

`setup_database.ps1` crea la base de datos si falta, aplica migraciones, crea los roles y
carga los productos demo. Si prefieres crear solo la base de datos desde SSMS, ejecuta
`database/create_database.sql` y luego `python manage.py migrate`, `setup_roles` y `seed_demo`.

Para un respaldo manual: `python manage.py backup_db`. La carpeta destino debe tener
permisos de escritura para la cuenta de servicio de SQL Server. Para producción, revisa
la sección 23 del `README.md`.

## 6. Políticas

Las páginas **Privacidad** y **Términos de venta** están disponibles en el pie de todas las
páginas y se aceptan explícitamente durante el registro.
