import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { apiRequest } from "../api/client.js";
import { ConfirmModal } from "../components/ConfirmModal.jsx";
import { OrderStatusBadge, PaymentStatusBadge } from "../components/StatusBadge.jsx";

export function OrderDetailPage() {
  const { id } = useParams();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [cancelling, setCancelling] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    setLoading(true);
    apiRequest(`/orders/${id}`)
      .then((res) => setOrder(res.order))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [id]);

  const handleCancel = async () => {
    setCancelling(true);
    setError("");
    try {
      const res = await apiRequest(`/orders/${id}/cancel`, { method: "POST" });
      setOrder(res.order);
      setMessage(res.message);
      setShowConfirm(false);
    } catch (err) {
      setError(err.message);
    } finally {
      setCancelling(false);
    }
  };

  if (loading) {
    return (
      <div className="text-center py-5">
        <div className="spinner-border text-secondary"></div>
      </div>
    );
  }

  if (!order) {
    return <div className="alert alert-danger">{error || "Pedido no encontrado."}</div>;
  }

  const canCancel = order.status === "PENDING" || order.status === "CONFIRMED";

  return (
    <div>
      <Link to="/mis-pedidos" className="btn btn-link ps-0 mb-3 text-decoration-none">
        <i className="bi bi-arrow-left me-1"></i>Volver a mis pedidos
      </Link>

      {message && <div className="alert alert-success">{message}</div>}
      {error && <div className="alert alert-danger">{error}</div>}

      <div className="card card-velvet p-4">
        <div className="d-flex justify-content-between align-items-start flex-wrap gap-2 mb-3">
          <div>
            <h1 className="mb-1">Pedido {order.number}</h1>
            <small className="text-muted">
              Fecha: {new Date(order.createdAt).toLocaleString("es-BO")}
            </small>
          </div>
          <OrderStatusBadge status={order.status} />
        </div>

        <div className="row g-3 mb-4">
          <div className="col-md-6">
            <div className="border rounded p-3 h-100 bg-light">
              <h6 className="fw-bold">Entrega</h6>
              <p className="mb-1">
                {order.deliveryType === "HOME" ? "Entrega a domicilio" : "Recojo en tienda"}
              </p>
              <small className="text-muted d-block">{order.addressSnapshot}</small>
              {order.trackingReference && (
                <div className="mt-2 small">
                  <strong>Referencia de envío:</strong> {order.trackingReference}
                </div>
              )}
            </div>
          </div>

          <div className="col-md-6">
            <div className="border rounded p-3 h-100 bg-light">
              <h6 className="fw-bold">Pago</h6>
              {order.payment ? (
                <>
                  <p className="mb-1">
                    Método:{" "}
                    {order.payment.method === "TRANSFER"
                      ? "Transferencia bancaria"
                      : "Pago contra entrega"}
                  </p>
                  <div className="mb-1">
                    Estado: <PaymentStatusBadge status={order.payment.status} />
                  </div>
                  {order.payment.reference && (
                    <small className="text-muted d-block">Ref: {order.payment.reference}</small>
                  )}
                  {order.payment.receiptUrl && (
                    <a
                      href={`/api/orders/${order.id}/receipt`}
                      target="_blank"
                      rel="noreferrer"
                      className="btn btn-sm btn-outline-secondary mt-2"
                    >
                      Ver comprobante
                    </a>
                  )}
                </>
              ) : (
                <span className="text-muted">Sin información de pago</span>
              )}
            </div>
          </div>
        </div>

        <h5>Detalle de productos</h5>
        <div className="table-responsive mb-3">
          <table className="table">
            <thead>
              <tr>
                <th>Producto</th>
                <th>SKU</th>
                <th>Cantidad</th>
                <th>Precio unit.</th>
                <th>Subtotal</th>
              </tr>
            </thead>
            <tbody>
              {order.items.map((item) => (
                <tr key={item.id}>
                  <td>
                    {item.productSnapshot} — {item.variantSnapshot}
                  </td>
                  <td>{item.skuSnapshot}</td>
                  <td>{item.quantity}</td>
                  <td>Bs {Number(item.unitPrice).toFixed(2)}</td>
                  <td>Bs {Number(item.subtotal).toFixed(2)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="text-end">
          <div>Subtotal: Bs {Number(order.subtotal).toFixed(2)}</div>
          <div>Impuestos: Bs {Number(order.tax).toFixed(2)}</div>
          <div>Envío: Bs {Number(order.shippingCost).toFixed(2)}</div>
          <h4 className="mt-2">Total: Bs {Number(order.total).toFixed(2)}</h4>
        </div>

        {canCancel && (
          <div className="mt-3">
            <button
              type="button"
              className="btn btn-outline-danger"
              onClick={() => setShowConfirm(true)}
            >
              Cancelar pedido
            </button>
          </div>
        )}
      </div>

      <ConfirmModal
        show={showConfirm}
        title="Cancelar pedido"
        message={`¿Seguro que deseas cancelar el pedido ${order.number}? Se restituirá el stock automáticamente.`}
        confirmLabel="Sí, cancelar pedido"
        loading={cancelling}
        onConfirm={handleCancel}
        onCancel={() => setShowConfirm(false)}
      />
    </div>
  );
}
