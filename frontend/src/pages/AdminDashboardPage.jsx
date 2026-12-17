import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { apiRequest } from "../api/client.js";
import { OrderStatusBadge } from "../components/StatusBadge.jsx";

export function AdminDashboardPage() {
  const [start, setStart] = useState("");
  const [end, setEnd] = useState("");
  const [data, setData] = useState(null);
  const [error, setError] = useState("");

  const loadDashboard = useCallback(() => {
    const qs = new URLSearchParams();
    if (start) qs.set("start", start);
    if (end) qs.set("end", end);

    apiRequest(`/admin/dashboard${qs.toString() ? `?${qs.toString()}` : ""}`)
      .then(setData)
      .catch((err) => setError(err.message));
  }, [start, end]);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  const exportUrl = () => {
    const qs = new URLSearchParams();
    if (start) qs.set("start", start);
    if (end) qs.set("end", end);
    return `/api/admin/dashboard/export${qs.toString() ? `?${qs.toString()}` : ""}`;
  };

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center mb-4 flex-wrap gap-2">
        <h1>Panel administrativo</h1>
        <div className="d-flex gap-2 flex-wrap">
          <Link className="btn btn-outline-velvet" to="/operaciones">
            Pedidos (operador)
          </Link>
          <Link className="btn btn-outline-velvet" to="/admin/usuarios">
            Usuarios
          </Link>
          <Link className="btn btn-velvet" to="/admin/catalogo">
            Catálogo e inventario
          </Link>
        </div>
      </div>

      <div className="card card-velvet p-3 mb-4">
        <div className="row g-2 align-items-end">
          <div className="col-md-3">
            <label className="form-label small">Desde</label>
            <input
              type="date"
              className="form-control"
              value={start}
              onChange={(e) => setStart(e.target.value)}
            />
          </div>
          <div className="col-md-3">
            <label className="form-label small">Hasta</label>
            <input
              type="date"
              className="form-control"
              value={end}
              onChange={(e) => setEnd(e.target.value)}
            />
          </div>
          <div className="col-md-3">
            <button
              type="button"
              className="btn btn-outline-secondary"
              onClick={() => {
                setStart("");
                setEnd("");
              }}
            >
              Limpiar periodo
            </button>
          </div>
          <div className="col-md-3 text-md-end">
            <a className="btn btn-outline-velvet" href={exportUrl()}>
              <i className="bi bi-download me-1"></i>Exportar CSV
            </a>
          </div>
        </div>
      </div>

      {error && <div className="alert alert-danger">{error}</div>}

      {!data ? (
        <div className="text-center py-5">
          <div className="spinner-border text-secondary"></div>
        </div>
      ) : (
        <>
          <div className="row g-3 mb-4">
            <div className="col-md-4">
              <div className="card card-velvet p-3">
                <small className="text-muted">Pedidos en periodo</small>
                <h2 className="mb-0">{data.totalOrders}</h2>
              </div>
            </div>
            <div className="col-md-4">
              <div className="card card-velvet p-3">
                <small className="text-muted">Pendientes</small>
                <h2 className="mb-0">{data.pendingOrders}</h2>
              </div>
            </div>
            <div className="col-md-4">
              <div className="card card-velvet p-3">
                <small className="text-muted">Ventas válidas</small>
                <h2 className="mb-0">Bs {data.salesTotal}</h2>
              </div>
            </div>
          </div>

          <div className="row g-4">
            <div className="col-lg-7">
              <div className="card card-velvet p-3">
                <h5 className="mb-3">Pedidos recientes</h5>
                <div className="table-responsive">
                  <table className="table mb-0">
                    <thead>
                      <tr>
                        <th>Número</th>
                        <th>Cliente</th>
                        <th>Estado</th>
                        <th>Total</th>
                      </tr>
                    </thead>
                    <tbody>
                      {data.recentOrders.length === 0 ? (
                        <tr>
                          <td colSpan="4" className="text-muted">
                            No hay pedidos.
                          </td>
                        </tr>
                      ) : (
                        data.recentOrders.map((o) => (
                          <tr key={o.id}>
                            <td>{o.number}</td>
                            <td>{o.user?.email}</td>
                            <td>
                              <OrderStatusBadge status={o.status} />
                            </td>
                            <td>Bs {Number(o.total).toFixed(2)}</td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>

            <div className="col-lg-5">
              <div className="card card-velvet p-3 mb-4">
                <h5 className="mb-3">Stock bajo (&le; 5)</h5>
                <ul className="list-group list-group-flush">
                  {data.lowStock.length === 0 ? (
                    <li className="list-group-item px-0 text-muted">
                      No hay variantes con stock bajo.
                    </li>
                  ) : (
                    data.lowStock.map((v) => (
                      <li
                        key={v.id}
                        className="list-group-item px-0 d-flex justify-content-between"
                      >
                        <span>
                          {v.productName} — {v.name} ({v.sku})
                        </span>
                        <span className="badge bg-danger">{v.stock}</span>
                      </li>
                    ))
                  )}
                </ul>
              </div>

              <div className="card card-velvet p-3">
                <h5 className="mb-3">Más vendidos</h5>
                <ul className="list-group list-group-flush">
                  {data.topProducts.length === 0 ? (
                    <li className="list-group-item px-0 text-muted">Sin ventas todavía.</li>
                  ) : (
                    data.topProducts.map((item) => (
                      <li
                        key={item.productName}
                        className="list-group-item px-0 d-flex justify-content-between"
                      >
                        <span>{item.productName}</span>
                        <span className="fw-semibold">{item.totalQuantity}</span>
                      </li>
                    ))
                  )}
                </ul>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
