import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { apiRequest } from "../api/client.js";
import { OrderStatusBadge, PaymentStatusBadge } from "../components/StatusBadge.jsx";

export function OrdersPage() {
  const [data, setData] = useState({ items: [], page: 1, totalPages: 1 });
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    setLoading(true);
    apiRequest(`/orders?page=${page}`)
      .then(setData)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [page]);

  return (
    <div>
      <h1 className="mb-4">Mis pedidos</h1>
      {error && <div className="alert alert-danger">{error}</div>}

      <div className="card card-velvet p-3">
        {loading ? (
          <div className="text-center py-4">
            <div className="spinner-border text-secondary"></div>
          </div>
        ) : data.items.length === 0 ? (
          <div className="text-center py-4">
            <p className="text-muted mb-3">Aún no realizaste ningún pedido.</p>
            <Link to="/" className="btn btn-velvet">
              Explorar catálogo
            </Link>
          </div>
        ) : (
          <div className="table-responsive">
            <table className="table align-middle mb-0">
              <thead>
                <tr>
                  <th>Número</th>
                  <th>Fecha</th>
                  <th>Estado</th>
                  <th>Pago</th>
                  <th>Total</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {data.items.map((order) => (
                  <tr key={order.id}>
                    <td className="fw-semibold">{order.number}</td>
                    <td>{new Date(order.createdAt).toLocaleString("es-BO")}</td>
                    <td>
                      <OrderStatusBadge status={order.status} />
                    </td>
                    <td>{order.payment ? <PaymentStatusBadge status={order.payment.status} /> : "—"}</td>
                    <td>Bs {Number(order.total).toFixed(2)}</td>
                    <td className="text-end">
                      <Link className="btn btn-sm btn-outline-velvet" to={`/mis-pedidos/${order.id}`}>
                        Ver detalle
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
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
