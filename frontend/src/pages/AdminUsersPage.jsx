import { useCallback, useEffect, useState } from "react";
import { apiRequest } from "../api/client.js";
import { useAuth } from "../context/AuthContext.jsx";

export function AdminUsersPage() {
  const { user: currentUser } = useAuth();
  const [q, setQ] = useState("");
  const [roleFilter, setRoleFilter] = useState("");
  const [page, setPage] = useState(1);
  const [data, setData] = useState({ items: [], page: 1, totalPages: 1 });
  const [feedback, setFeedback] = useState("");
  const [error, setError] = useState("");

  const loadUsers = useCallback(() => {
    const qs = new URLSearchParams({ page: String(page) });
    if (q.trim()) qs.set("q", q.trim());
    if (roleFilter) qs.set("role", roleFilter);

    apiRequest(`/admin/users?${qs.toString()}`)
      .then(setData)
      .catch((err) => setError(err.message));
  }, [page, q, roleFilter]);

  useEffect(() => {
    loadUsers();
  }, [loadUsers]);

  const updateUser = async (targetId, payload) => {
    setFeedback("");
    setError("");
    try {
      const res = await apiRequest(`/admin/users/${targetId}`, {
        method: "PATCH",
        body: payload,
      });
      setFeedback(res.message);
      loadUsers();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div>
      <h1 className="mb-4">Gestión de usuarios y roles</h1>
      {feedback && <div className="alert alert-success">{feedback}</div>}
      {error && <div className="alert alert-danger">{error}</div>}

      <div className="card card-velvet p-3 mb-4">
        <div className="row g-2">
          <div className="col-md-6">
            <input
              className="form-control"
              placeholder="Buscar por correo, nombre o apellido..."
              value={q}
              onChange={(e) => {
                setQ(e.target.value);
                setPage(1);
              }}
            />
          </div>
          <div className="col-md-4">
            <select
              className="form-select"
              value={roleFilter}
              onChange={(e) => {
                setRoleFilter(e.target.value);
                setPage(1);
              }}
            >
              <option value="">Todos los roles</option>
              <option value="CUSTOMER">Cliente (CUSTOMER)</option>
              <option value="OPERATOR">Operador (OPERATOR)</option>
              <option value="ADMIN">Administrador (ADMIN)</option>
            </select>
          </div>
        </div>
      </div>

      <div className="card card-velvet p-3">
        <div className="table-responsive">
          <table className="table align-middle mb-0">
            <thead>
              <tr>
                <th>Usuario</th>
                <th>Pedidos</th>
                <th>Rol</th>
                <th>Estado</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {data.items.length === 0 ? (
                <tr>
                  <td colSpan="5" className="text-center text-muted py-4">
                    No se encontraron usuarios.
                  </td>
                </tr>
              ) : (
                data.items.map((u) => {
                  const isSelf = u.id === currentUser?.id;
                  return (
                    <tr key={u.id}>
                      <td>
                        <div className="fw-semibold">
                          {u.email} {isSelf && <span className="badge bg-info text-dark">Tú</span>}
                        </div>
                        <small className="text-muted">
                          {u.firstName} {u.lastName}
                        </small>
                      </td>
                      <td>{u._count?.orders ?? 0}</td>
                      <td style={{ width: "200px" }}>
                        <select
                          className="form-select form-select-sm"
                          value={u.role}
                          disabled={isSelf}
                          onChange={(e) => updateUser(u.id, { role: e.target.value })}
                        >
                          <option value="CUSTOMER">CUSTOMER</option>
                          <option value="OPERATOR">OPERATOR</option>
                          <option value="ADMIN">ADMIN</option>
                        </select>
                      </td>
                      <td>
                        <span className={`badge ${u.isActive ? "bg-success" : "bg-secondary"}`}>
                          {u.isActive ? "Activo" : "Inactivo"}
                        </span>
                      </td>
                      <td className="text-end">
                        <button
                          type="button"
                          className="btn btn-sm btn-outline-secondary"
                          disabled={isSelf}
                          onClick={() => updateUser(u.id, { isActive: !u.isActive })}
                        >
                          {u.isActive ? "Desactivar" : "Activar"}
                        </button>
                      </td>
                    </tr>
                  );
                })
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
