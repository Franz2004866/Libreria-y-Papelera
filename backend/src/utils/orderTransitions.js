export const ORDER_STATUS_LABELS = {
  PENDING: "Pendiente",
  CONFIRMED: "Confirmado",
  PREPARING: "En preparación",
  READY: "Listo para recoger",
  SHIPPED: "Enviado",
  DELIVERED: "Entregado",
  CANCELLED: "Cancelado",
};

export const ALLOWED_ORDER_TRANSITIONS = {
  PENDING: ["CONFIRMED", "CANCELLED"],
  CONFIRMED: ["PREPARING", "CANCELLED"],
  PREPARING: ["READY", "CANCELLED"],
  READY: ["SHIPPED", "DELIVERED"],
  SHIPPED: ["DELIVERED"],
  DELIVERED: [],
  CANCELLED: [],
};

export const CUSTOMER_CANCELLABLE_STATUSES = ["PENDING", "CONFIRMED"];

export const ALLOWED_PAYMENT_TRANSITIONS = {
  PENDING: ["REVIEW", "APPROVED", "PAID", "REJECTED"],
  REVIEW: ["APPROVED", "PAID", "REJECTED"],
  APPROVED: ["PAID", "REJECTED"],
  REJECTED: ["REVIEW"],
  PAID: [],
};

export function canTransitionOrder(fromStatus, toStatus) {
  return (ALLOWED_ORDER_TRANSITIONS[fromStatus] || []).includes(toStatus);
}

export function canCustomerCancel(status) {
  return CUSTOMER_CANCELLABLE_STATUSES.includes(status);
}

export function canTransitionPayment(fromStatus, toStatus) {
  return (ALLOWED_PAYMENT_TRANSITIONS[fromStatus] || []).includes(toStatus);
}
