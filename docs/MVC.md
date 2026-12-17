# Arquitectura MVC — Velvet Paper

## 1. Separación de responsabilidades

| Capa MVC | Ubicación | Responsabilidad | No debe contener |
|---|---|---|---|
| **Modelo (M)** | `backend/apps/<app>/models.py` | Entidades, relaciones, validaciones, reglas de negocio y consultas | Lógica de petición/respuesta ni HTML |
| **Vista (V)** | `frontend/templates/**/*.html`, `frontend/static/css/velvet.css` | Presentación al usuario | Consultas a base de datos ni decisiones de negocio |
| **Controlador (C)** | `backend/apps/<app>/controllers/`, `pedidos/services.py`, `forms.py` | Recibir la petición, validar, aplicar RBAC, coordinar transacciones, servicios y correo | HTML ni configuración de URLs |
| **Adaptador** | `views.py` de cada app, `backend/core/mvc.py` | Conectar URLs con controladores y convertir `ControllerResult` en `HttpResponse` | Reglas de negocio |

## 2. Flujo de una petición

```mermaid
sequenceDiagram
    participant U as Navegador
    participant V as views.py (adaptador)
    participant C as Controlador
    participant S as Servicios / Modelo
    participant T as Template (Vista)

    U->>V: HTTP request
    V->>C: Controller(request, *args, **kwargs).handle()
    C->>S: Validación, ORM, transacciones, permisos
    S-->>C: Datos / resultado
    C-->>V: ControllerResult(template, context) o redirect / HttpResponse
    V-->>U: render() o redirect()
```

## 3. Contrato del controlador

`backend/core/mvc.py` define:

- `BaseController`: guarda `request`, `args` y `kwargs`; exige implementar `handle()`.
- `ControllerResult`: `template`, `context`, `redirect_to`. También se puede devolver un
  `HttpResponse` directo (por ejemplo, la exportación CSV).
- `mvc_view(ControllerClass)`: crea la vista de Django que instancia el controlador y
  convierte su resultado.

Ejemplo de controlador:

```python
class CartController(BaseController):
    def handle(self):
        cart = Cart(self.request)
        return ControllerResult(
            template="pedidos/cart.html",
            context={"cart_items": cart.items(), "cart_total": cart.total()},
        )
```

Y su adaptador:

```python
cart = mvc_view(CartController)
```

## 4. Mapa de controladores

| URL | Controlador | Plantilla / resultado |
|---|---|---|
| `/` | `ProductListController` | `catalogo/product_list.html` |
| `/producto/<pk>/` | `ProductDetailController` | `catalogo/product_detail.html` |
| `/cuenta/registro/` | `RegisterController` | `accounts/register.html` |
| `/cuenta/perfil/` | `ProfileController` | `accounts/profile.html` |
| `/cuenta/privacidad/`, `/cuenta/terminos/` | `PrivacyController`, `TermsController` | plantillas legales |
| `/pedido/carrito/` | `CartController` | `pedidos/cart.html` |
| `/pedido/carrito/agregar/<id>/` | `AddToCartController` | redirección |
| `/pedido/carrito/actualizar/` | `UpdateCartController` | redirección |
| `/pedido/carrito/eliminar/<id>/` | `RemoveCartController` | redirección |
| `/pedido/checkout/` | `CheckoutController` | `pedidos/checkout.html` o detalle |
| `/pedido/mis-pedidos/` | `OrderListController` | `pedidos/order_list.html` |
| `/pedido/mis-pedidos/<pk>/` | `OrderDetailController` | `pedidos/order_detail.html` |
| `/pedido/mis-pedidos/<pk>/cancelar/` | `CancelOrderController` | redirección |
| `/pedido/operaciones/` | `OperatorOrdersController` | `pedidos/operator_orders.html` |
| `/pedido/operaciones/<pk>/estado/` | `OperatorStatusController` | redirección |
| `/pedido/panel/` | `AdminDashboardController` | `pedidos/admin_dashboard.html` o CSV |

Las vistas de autenticación (`LoginView`, `LogoutView`, recuperación de contraseña) son
controladores provistos por Django y se exponen desde `accounts/views.py`.

## 5. Servicios compartidos

- `backend/apps/pedidos/services.py`: `restock_order()` y `restock_and_cancel()` concentran
  la restitución de stock y los movimientos de inventario. Los controladores de cancelación
  (cliente, operador y Admin) los reutilizan, evitando lógica duplicada.
- `backend/core/notifications.py`: `send_notification()` centraliza el correo.
- `backend/core/context_processors.py`: expone `is_operator` y `default_from_email` a las
  plantillas.

## 6. Cómo agregar una funcionalidad

1. **Modelo:** crear o modificar el modelo en `models.py` y generar la migración.
2. **Controlador:** crear el módulo en `controllers/` con la clase y su `handle()`,
   devolviendo `ControllerResult` o un `HttpResponse`; exportarla en `controllers/__init__.py`.
3. **Vista:** exponerla en `views.py` con `mvc_view(MiController)`; aplicar decoradores
   como `@staff_member_required` aquí si aplica.
4. **URL:** agregar la ruta en `urls.py` apuntando a `views.mi_funcion`.
5. **Vista HTML:** crear o editar la plantilla en `frontend/templates/<app>/`.
6. **Prueba:** agregar el caso en `tests/test_*.py` del app correspondiente.

## 7. Verificación

La refactorización conserva el comportamiento: `python manage.py check` sin problemas y
las 32 pruebas siguen pasando con
`python manage.py test backend.apps.accounts backend.apps.catalogo backend.apps.inventario backend.apps.pedidos`.
