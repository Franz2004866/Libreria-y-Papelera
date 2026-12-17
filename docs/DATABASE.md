# Base de Datos — Velvet Paper (PostgreSQL)

El esquema está normalizado en **3FN** y limpio de tablas internas de frameworks anteriores.

## Tablas principales

- `users`: usuarios con rol (`CUSTOMER`, `OPERATOR`, `ADMIN`), hash `bcrypt` y consentimiento de términos.
- `addresses`: direcciones de entrega por usuario con bandera `is_primary` controlada transaccionalmente.
- `categories`: categorías activas/inactivas del catálogo.
- `products`: productos asociados a categoría con imagen y estado `active` / `featured`.
- `product_variants`: variantes por producto con `sku` único, `attributes` JSONB, `price` y `stock`.
- `inventory_movements`: auditoría de entradas, salidas y ajustes de stock.
- `orders`: pedidos con código único, tipo de entrega (`PICKUP`, `HOME`), estado y snapshot de dirección.
- `order_items`: detalle inmutable del pedido con snapshots de producto, variante, SKU y precio unitario.
- `payments`: registro 1:1 del método de pago (`TRANSFER`, `COD`), estado y comprobante.

El DDL completo con restricciones `CHECK` e índices está disponible en `database/schema.sql` y en `backend/prisma/schema.prisma`.
