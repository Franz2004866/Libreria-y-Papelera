const ORDER_BADGES = {
  PENDING: { label: "Pendiente", cls: "bg-warning text-dark" },
  CONFIRMED: { label: "Confirmado", cls: "bg-info text-dark" },
  PREPARING: { label: "En preparación", cls: "bg-primary" },
  READY: { label: "Listo para recoger", cls: "bg-secondary" },
  SHIPPED: { label: "Enviado", cls: "bg-dark" },
  DELIVERED: { label: "Entregado", cls: "bg-success" },
  CANCELLED: { label: "Cancelado", cls: "bg-danger" },
};

const PAYMENT_BADGES = {
  PENDING: { label: "Pendiente", cls: "bg-warning text-dark" },
  REVIEW: { label: "En revisión", cls: "bg-info text-dark" },
  APPROVED: { label: "Aprobado", cls: "bg-success" },
  PAID: { label: "Pagado", cls: "bg-success" },
  REJECTED: { label: "Rechazado", cls: "bg-danger" },
};

export function OrderStatusBadge({ status }) {
  const info = ORDER_BADGES[status] || { label: status, cls: "bg-secondary" };
  return <span className={`badge ${info.cls}`}>{info.label}</span>;
}

export function PaymentStatusBadge({ status }) {
  const info = PAYMENT_BADGES[status] || { label: status, cls: "bg-secondary" };
  return <span className={`badge ${info.cls}`}>{info.label}</span>;
}
