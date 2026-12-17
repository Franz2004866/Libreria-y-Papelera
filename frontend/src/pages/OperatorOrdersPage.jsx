import { useCallback, useEffect, useState } from "react";
import { apiRequest } from "../api/client.js";
import { OrderStatusBadge, PaymentStatusBadge } from "../components/StatusBadge.jsx";

export function OperatorOrdersPage() {
  const [statusFilter, setStatusFilter] = useState("");
  const [page, setPage] = useState(1);
  const [data, setData] = useState({ items: [], page: 1, totalPages: 1 });
  const [drafts, setDrafts] = useState({});
  const [feedback, setFeedback] = useState("");
  const [error, setError] = useState("");

  const loadOrders = useCallback(() => {
    const qs = new URLSearchParams({ page: String(page) });
    if (statusFilter) qs.set("status", statusFilter);

    apiRequest(`/operator/orders?${qs.toString()}`)
      .then((res) => {
        setData(res);
        const nextDrafts = {};
        res.items.forEach((o) => {
          nextDrafts[o.id] = {
            status: o.nextStatuses[0]?.value || "",
            trackingReference: o.trackingReference || "",
          };
        });
        setDrafts(nextDrafts);
      })
      .catch((err) => setError(err.message));
  }, [page, statusFilter]);

  useEffect(() => {
    loadOrders();
  }, [loadOrders]);

  const handleTransition = async (orderId) => {
    setFeedback("");
    setError("");
    const draft = drafts[orderId];
    if (!draft?.status) return;

    try {
      const res = await apiRequest(`/operator/orders/${orderId}/status`, {
        method: "PATCH",
        body: {
          status: draft.status,
          trackingReference: draft.trackingReference,
        },
      });
      setFeedback(res.message);
      loadOrders();
    } catch (err) {
      setError(err.message);
    }
  };

  const handlePaymentAction = async (orderId, nextPaymentStatus) => {
    setFeedback("");
    setError("");
    try {
      const res = await apiRequest(`/operator/orders/${orderId}/payment`, {
        method: "PATCH",
        body: { status: nextPaymentStatus },
      });
      setFeedback(res.message);
      loadOrders();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center mb-4 flex-wrap gap-2">
        <h1>Gestión de pedidos</h1>
        <select
          className="form-select"
          style={{ width: "220px" }}
          value={statusFilter}
          onChange={(e) => {
            setStatusFilter(e.target.value);
            setPage(1);
          }}
        >
          <option value="">Todos los estados</option>
          <option value="PENDING">Pendiente</option>
          <option value="CONFIRMED">Confirmado</option>
          <option value="PREPARING">En preparación</option>
          <option value="READY">Listo para recoger</option>
          <option value="SHIPPED">Enviado</option>
          <option value="DELIVERED">Entregado</option>
          <option value="CANCELLED">Cancelado</option>
        </select>
      </div>

      {feedback && <div className="alert alert-success">{feedback}</div>}
      {error && <div className="alert alert-danger">{error}</div>}

      <div className="card card-velvet p-3">
        <div className="table-responsive">
          <table className="table align-middle mb-0">
            <thead>
              <tr>
                <th>Pedido</th>
                <th>Cliente</th>
                <th>Detalle</th>
                <th>Estado / Pago</th>
                <th>Total</th>
                <th>Actualizar estado</th>
              </tr>
            </thead>
            <tbody>
              {data.items.length === 0 ? (
                <tr>
                  <td colSpan="6" className="text-center text-muted py-4">
                    No hay pedidos registrados.
                  </td>
                </tr>
              ) : (
                data.items.map((order) => (
                  <tr key={order.id}>
                    <td>
                      <div className="fw-semibold">{order.number}</div>
                      <small className="text-muted">
                        {new Date(order.createdAt).toLocaleString("es-BO")}
                      </small>
                    </td>
                    <td>{order.user?.email}</td>
                    <td>
                      <ul className="list-unstyled mb-0 small">
                        {order.items.map((item) => (
                          <li key={item.id}>
                            {item.productSnapshot} × {item.quantity}
                          </li>
                        ))}
                      </ul>
                    </td>
                    <td>
                      <div className="mb-1">
                        <OrderStatusBadge status={order.status} />
                      </div>
                      {order.payment && (
                        <div className="small">
                          <PaymentStatusBadge status={order.payment.status} />{" "}
                          {order.payment.receiptUrl && (
                            <a
                              href={`/api/orders/${order.id}/receipt`}
                              target="_blank"
                              rel="noreferrer"
                            >
                              Comprobante
                            </a>
                          )}
                          <div className="mt-1 d-flex gap-1 flex-wrap">
                            {(order.payment.status === "REVIEW" ||
                              order.payment.status === "PENDING") && (
                              <>
                                <button
                                  type="button"
                                  className="btn btn-sm btn-outline-success py-0 px-2"
                                  onClick={() => handlePaymentAction(order.id, "APPROVED")}
                                >
                                  Aprobar
                                </button>
                                <button
                                  type="button"
                                  className="btn btn-sm btn-outline-danger py-0 px-2"
                                  onClick={() => handlePaymentAction(order.id, "REJECTED")}
                                >
                                  Rechazar
                                </button>
                              </>
                            )}
                            {(order.payment.status === "APPROVED" ||
                              order.payment.status === "PENDING") && (
                              <button
                                type="button"
                                className="btn btn-sm btn-outline-primary py-0 px-2"
                                onClick={() => handlePaymentAction(order.id, "PAID")}
                              >
                                Marcar pagado
                              </button>
                            )}
                          </div>
                        </div>
                      )}
                    </td>
                    <td className="fw-semibold">Bs {Number(order.total).toFixed(2)}</td>
                    <td style={{ minWidth: "260px" }}>
                      {order.nextStatuses.length > 0 ? (
                        <div className="d-flex flex-column gap-1">
                          <div className="d-flex gap-1">
                            <select
                              className="form-select form-select-sm"
                              value={drafts[order.id]?.status || ""}
                              onChange={(e) =>
                                setDrafts((prev) => ({
                                  ...prev,
                                  [order.id]: { ...prev[order.id], status: e.target.value },
                                }))
                              }
                            >
                              {order.nextStatuses.map((s) => (
                                <option key={s.value} value={s.value}>
                                  {s.label}
                                </option>
                              ))}
                            </select>
                            <button
                              type="button"
                              className="btn btn-sm btn-velvet"
                              onClick={() => handleTransition(order.id)}
                            >
                              Guardar
                            </button>
                          </div>
                          <input
                            className="form-control form-control-sm"
                            placeholder="Referencia de envío (opcional)"
                            value={drafts[order.id]?.trackingReference || ""}
                            onChange={(e) =>
                              setDrafts((prev) => ({
                                ...prev,
                                [order.id]: { ...prev[order.id], trackingReference: e.target.value },
                              }))
                            }
                          />
                        </div>
                      ) : (
                        <span className="text-muted small">Sin transiciones</span>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {data.totalPages > 1 && (
        <div className="d-flex justify-content-center gap-2 mt-3">
          <button
            className="btn btn-sm btn-outline-secondary"
            disabled={page <= 1}
            onClick={() => setPage((p) => p - 1)}
          >
            Anterior
          </button>
          <span className="align-self-center small">
            Página {data.page} de {data.totalPages}
          </span>
          <button
            className="btn btn-sm btn-outline-secondary"
            disabled={page >= data.totalPages}
            onClick={() => setPage((p) => p + 1)}
          >
            Siguiente
          </button>
        </div>
      )}
    </div>
  );
}
