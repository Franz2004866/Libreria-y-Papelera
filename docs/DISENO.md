# Diseño del sistema — Velvet Paper

## 1. Arquitectura MVC

```mermaid
flowchart TD
    A[Navegador] --> B[Vista: templates + static]
    B --> C[Adaptador: views.py + backend/core/mvc.py]
    C --> D[Controlador: controllers/ + services.py + forms.py]
    D --> E[Modelo: models.py + Django ORM]
    E --> F[(Microsoft SQL Server)]
    D --> G[Servicio SMTP / consola en desarrollo]
```

La separación de responsabilidades se detalla en `docs/MVC.md`.

## 2. Diagrama de casos de uso

```mermaid
usecaseDiagram
    actor Visitante
    actor Cliente
    actor Operador
    actor Administrador
    actor "Servicio de correo" as Correo

    rectangle "Velvet Paper" {
      usecase UC1 "Consultar catálogo"
      usecase UC2 "Buscar y filtrar productos"
      usecase UC3 "Registrarse y aceptar términos"
      usecase UC4 "Gestionar carrito"
      usecase UC5 "Confirmar pedido y pagar"
      usecase UC6 "Consultar historial y estados"
      usecase UC7 "Cancelar pedido permitido"
      usecase UC8 "Cambiar estado y registrar envío"
      usecase UC9 "Gestionar productos, categorías y usuarios"
      usecase UC10 "Consultar reportes por periodo"
      usecase UC11 "Enviar notificaciones"
    }

    Visitante --> UC1
    Visitante --> UC2
    Visitante --> UC3
    Cliente --> UC4
    Cliente --> UC5
    Cliente --> UC6
    Cliente --> UC7
    Operador --> UC8
    Administrador --> UC9
    Administrador --> UC10
    UC3 --> UC11
    UC5 --> UC11
    UC8 --> UC11
    UC7 --> UC11
```

## 3. Diagrama de clases (modelos principales)

```mermaid
classDiagram
    class User {
        +email: EmailField
        +first_name, last_name
        +terms_accepted: BooleanField
        +is_staff, is_superuser
    }
    class Category {
        +name, description, active
    }
    class Product {
        +name, description, image, active, featured
        +available() bool
        +display_price() Decimal
    }
    class ProductVariant {
        +sku, name, attributes, price, stock, active
        +available() bool
    }
    class InventoryMovement {
        +movement_type, quantity
        +previous_stock, new_stock, reason
    }
    class Address {
        +alias, department, city, zone, street, phone
    }
    class Order {
        +number, delivery_type, status
        +address_snapshot, tracking_reference
        +subtotal, tax, shipping_cost, total
    }
    class OrderItem {
        +product_snapshot, variant_snapshot, sku_snapshot
        +quantity, unit_price, subtotal
    }
    class Payment {
        +method, status, amount, reference, receipt, paid_at
    }

    User "1" --> "*" Address
    User "1" --> "*" Order
    User "1" --> "*" InventoryMovement
    Category "1" --> "*" Product
    Product "1" --> "*" ProductVariant
    ProductVariant "1" --> "*" InventoryMovement
    ProductVariant "1" --> "*" OrderItem
    Order "1" --> "*" OrderItem
    Order "1" --> "1" Payment
    Order "*" --> "0..1" Address
```

## 4. Diagramas de secuencia

### 4.1 Confirmación de pedido

```mermaid
sequenceDiagram
    participant C as Cliente
    participant V as CheckoutView
    participant DB as SQL Server
    participant M as Servicio de correo

    C->>V: POST /pedido/checkout/
    V->>V: Validar CheckoutForm
    V->>DB: BEGIN TRANSACTION
    V->>DB: SELECT ... FOR UPDATE (variantes)
    V->>DB: Validar stock nuevamente
    V->>DB: INSERT Order, OrderItem, Payment
    V->>DB: UPDATE stock + INSERT InventoryMovement(EXIT)
    V->>DB: COMMIT
    V->>M: Correo de pedido confirmado
    V-->>C: Redirect a detalle del pedido
```

### 4.2 Cancelación con restitución de stock

```mermaid
sequenceDiagram
    participant C as Cliente u Operador
    participant S as services.restock_and_cancel
    participant DB as SQL Server
    participant M as Servicio de correo

    C->>S: Cancelar pedido
    S->>DB: BEGIN TRANSACTION
    S->>DB: SELECT Order FOR UPDATE
    S->>DB: Por cada item: SELECT variante FOR UPDATE
    S->>DB: stock += cantidad; INSERT InventoryMovement(ENTRY)
    S->>DB: Order.status = cancelado; Payment.status = rechazado
    S->>DB: COMMIT
    S->>M: Correo de cancelación
    S-->>C: Pedido cancelado
```

### 4.3 Cambio de estado por el operador

```mermaid
sequenceDiagram
    participant O as Operador
    participant V as OperatorOrderUpdateView
    participant DB as SQL Server
    participant M as Servicio de correo

    O->>V: POST estado nuevo + referencia de envío
    V->>V: Validar transición permitida
    V->>DB: UPDATE Order(status, tracking_reference)
    V->>M: Correo de cambio de estado
    V-->>O: Redirect al panel de operaciones
```

## 5. Modelo entidad-relación (3FN)

```mermaid
erDiagram
    USER ||--o{ ADDRESS : posee
    USER ||--o{ ORDER : realiza
    USER ||--o{ INVENTORY_MOVEMENT : registra
    CATEGORY ||--o{ PRODUCT : agrupa
    PRODUCT ||--o{ PRODUCT_VARIANT : tiene
    PRODUCT_VARIANT ||--o{ INVENTORY_MOVEMENT : genera
    PRODUCT_VARIANT ||--o{ ORDER_ITEM : vendido_en
    ORDER ||--o{ ORDER_ITEM : contiene
    ORDER ||--o| PAYMENT : tiene
    ORDER }o--o| ADDRESS : usa
```

**Normalización hasta 3FN:**

- **1FN:** cada entidad tiene clave primaria simple (`id`) y atributos atómicos. Los
  atributos de una variante (color, tamaño) se guardan como JSON, pero no se repiten grupos
  de valores en una misma fila.
- **2FN:** todas las columnas no clave dependen de la clave completa. Los snapshot de
  producto/variante en `OrderItem` son dependientes del propio `OrderItem` (no de la variante
  actual), por lo que no hay dependencias parciales.
- **3FN:** no hay dependencias transitivas. La categoría se referencia por `category_id`
  desde `Product`, no se copia su descripción. Los totales se calculan y se almacenan en
  `Order` como resultado de la transacción, y los precios históricos se copian en `OrderItem`
  para preservar el valor al momento de la compra.

> Nota: el carrito no es una entidad persistente; vive en la sesión de Django. Los roles se
> gestionan con los modelos `Group` y `Permission` de Django, por lo que no existe una tabla
> `roles` propia.

## 6. Diccionario de datos

| Entidad | Campo | Tipo | Descripción |
|---|---|---|---|
| User | email | EmailField(unique) | Identificador de autenticación |
| User | terms_accepted | BooleanField | Consentimiento de términos y privacidad |
| Category | name | CharField(100, unique) | Nombre de la categoría |
| Product | image | FileField | Imagen JPG/PNG/WebP opcional |
| ProductVariant | sku | CharField(50, unique) | Código único de la variante |
| ProductVariant | price | DecimalField(10,2) | Precio unitario |
| ProductVariant | stock | PositiveIntegerField | Stock disponible |
| InventoryMovement | movement_type | CharField(choices) | entrada, salida o ajuste |
| InventoryMovement | previous_stock / new_stock | PositiveIntegerField | Stock antes y después |
| Address | user | FK(User) | Propietario de la dirección |
| Order | number | CharField(30, unique) | Número de pedido `VP-...` |
| Order | status | CharField(choices) | pendiente, confirmado, preparacion, listo, enviado, entregado, cancelado |
| Order | tracking_reference | CharField(120) | Referencia de envío del operador |
| Order | total | DecimalField(12,2) | subtotal + impuestos + envío |
| OrderItem | unit_price / subtotal | DecimalField(12,2) | Precio histórico y subtotal |
| Payment | method | CharField(choices) | transferencia o contra_entrega |
| Payment | status | CharField(choices) | pendiente, revision, aprobado, rechazado, pagado |

## 7. Prototipos de interfaz

Las plantillas de `frontend/templates/` constituyen el prototipo ejecutable de la interfaz:
`accounts/base.html` define la estructura (barra de navegación, mensajes y pie con enlaces
legales) y las plantillas hijas implementan catálogo, detalle, carrito, checkout, pedidos,
panel de operaciones y dashboard. El diseño usa Bootstrap 5 y la hoja
`frontend/static/css/velvet.css`.

## 8. Transiciones de estado

```text
pendiente ──► confirmado ──► preparacion ──► listo ──► enviado ──► entregado
    │              │              │
    └──────────────┴──────────────┴──► cancelado (restituye stock)
```

`listo` también puede pasar directamente a `entregado` (recogido en tienda). No se permiten
transiciones desde `entregado` ni desde `cancelado`.
