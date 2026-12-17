import { useEffect, useState } from "react";
import { apiRequest } from "../api/client.js";
import { useAuth } from "../context/AuthContext.jsx";

export function ProfilePage() {
  const { user, refreshUser } = useAuth();
  const [firstName, setFirstName] = useState(user?.firstName || "");
  const [lastName, setLastName] = useState(user?.lastName || "");
  const [passwords, setPasswords] = useState({ currentPassword: "", newPassword: "", confirm: "" });
  const [addresses, setAddresses] = useState([]);
  const [newAddress, setNewAddress] = useState({
    alias: "",
    department: "",
    city: "",
    zone: "",
    street: "",
    reference: "",
    phone: "",
    isPrimary: true,
  });
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const loadAddresses = () => {
    apiRequest("/addresses")
      .then((res) => setAddresses(res.addresses))
      .catch(() => {});
  };

  useEffect(() => {
    loadAddresses();
  }, []);

  const handleProfileSave = async (e) => {
    e.preventDefault();
    setMessage("");
    setError("");
    try {
      const res = await apiRequest("/profile", {
        method: "PATCH",
        body: { firstName, lastName },
      });
      await refreshUser();
      setMessage(res.message);
    } catch (err) {
      setError(err.message);
    }
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    setMessage("");
    setError("");
    if (passwords.newPassword !== passwords.confirm) {
      setError("Las nuevas contraseñas no coinciden.");
      return;
    }
    try {
      const res = await apiRequest("/profile/password", {
        method: "PATCH",
        body: {
          currentPassword: passwords.currentPassword,
          newPassword: passwords.newPassword,
        },
      });
      setPasswords({ currentPassword: "", newPassword: "", confirm: "" });
      setMessage(res.message);
    } catch (err) {
      setError(err.message);
    }
  };

  const handleAddressCreate = async (e) => {
    e.preventDefault();
    setMessage("");
    setError("");
    try {
      await apiRequest("/addresses", {
        method: "POST",
        body: newAddress,
      });
      setNewAddress({
        alias: "",
        department: "",
        city: "",
        zone: "",
        street: "",
        reference: "",
        phone: "",
        isPrimary: false,
      });
      loadAddresses();
      setMessage("Dirección agregada correctamente.");
    } catch (err) {
      setError(err.message);
    }
  };

  const handleSetPrimary = async (id) => {
    await apiRequest(`/addresses/${id}/primary`, { method: "PATCH" });
    loadAddresses();
  };

  const handleDeleteAddress = async (id) => {
    await apiRequest(`/addresses/${id}`, { method: "DELETE" });
    loadAddresses();
  };

  return (
    <div className="row g-4">
      <div className="col-12">
        <h1>Mi perfil</h1>
        {message && <div className="alert alert-success">{message}</div>}
        {error && <div className="alert alert-danger">{error}</div>}
      </div>

      <div className="col-lg-5">
        <div className="card card-velvet p-4 mb-4">
          <h5 className="mb-3">Datos personales</h5>
          <p className="text-muted small mb-3">
            <strong>Correo:</strong> {user?.email} · <strong>Rol:</strong> {user?.role}
          </p>
          <form onSubmit={handleProfileSave}>
            <div className="mb-3">
              <label className="form-label">Nombre</label>
              <input
                className="form-control"
                required
                value={firstName}
                onChange={(e) => setFirstName(e.target.value)}
              />
            </div>
            <div className="mb-3">
              <label className="form-label">Apellido</label>
              <input
                className="form-control"
                required
                value={lastName}
                onChange={(e) => setLastName(e.target.value)}
              />
            </div>
            <button className="btn btn-velvet" type="submit">
              Guardar cambios
            </button>
          </form>
        </div>

        <div className="card card-velvet p-4">
          <h5 className="mb-3">Cambiar contraseña</h5>
          <form onSubmit={handlePasswordChange}>
            <div className="mb-2">
              <label className="form-label small">Contraseña actual</label>
              <input
                type="password"
                className="form-control form-control-sm"
                required
                value={passwords.currentPassword}
                onChange={(e) =>
                  setPasswords({ ...passwords, currentPassword: e.target.value })
                }
              />
            </div>
            <div className="mb-2">
              <label className="form-label small">Nueva contraseña (mín. 8 caracteres)</label>
              <input
                type="password"
                className="form-control form-control-sm"
                minLength={8}
                required
                value={passwords.newPassword}
                onChange={(e) => setPasswords({ ...passwords, newPassword: e.target.value })}
              />
            </div>
            <div className="mb-3">
              <label className="form-label small">Confirmar nueva contraseña</label>
              <input
                type="password"
                className="form-control form-control-sm"
                required
                value={passwords.confirm}
                onChange={(e) => setPasswords({ ...passwords, confirm: e.target.value })}
              />
            </div>
            <button className="btn btn-outline-velvet btn-sm" type="submit">
              Actualizar contraseña
            </button>
          </form>
        </div>
      </div>

      <div className="col-lg-7">
        <div className="card card-velvet p-4 mb-4">
          <h5 className="mb-3">Mis direcciones</h5>
          {addresses.length === 0 ? (
            <p className="text-muted">No tienes direcciones guardadas.</p>
          ) : (
            <ul className="list-group mb-3">
              {addresses.map((addr) => (
                <li
                  key={addr.id}
                  className="list-group-item d-flex justify-content-between align-items-center flex-wrap gap-2"
                >
                  <div>
                    <div className="fw-semibold">
                      {addr.alias}{" "}
                      {addr.isPrimary && <span className="badge bg-success ms-1">Principal</span>}
                    </div>
                    <small className="text-muted">
                      {addr.department}, {addr.city} — {addr.street} · Tel: {addr.phone}
                    </small>
                  </div>
                  <div className="d-flex gap-2">
                    {!addr.isPrimary && (
                      <button
                        type="button"
                        className="btn btn-sm btn-outline-velvet"
                        onClick={() => handleSetPrimary(addr.id)}
                      >
                        Hacer principal
                      </button>
                    )}
                    <button
                      type="button"
                      className="btn btn-sm btn-outline-danger"
                      onClick={() => handleDeleteAddress(addr.id)}
                    >
                      Eliminar
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}

          <h6 className="mt-2 mb-3">Agregar nueva dirección</h6>
          <form onSubmit={handleAddressCreate} className="row g-2">
            <div className="col-md-6">
              <input
                className="form-control form-control-sm"
                placeholder="Alias (Casa, Oficina...)"
                required
                value={newAddress.alias}
                onChange={(e) => setNewAddress({ ...newAddress, alias: e.target.value })}
              />
            </div>
            <div className="col-md-6">
              <input
                className="form-control form-control-sm"
                placeholder="Teléfono"
                required
                value={newAddress.phone}
                onChange={(e) => setNewAddress({ ...newAddress, phone: e.target.value })}
              />
            </div>
            <div className="col-md-4">
              <input
                className="form-control form-control-sm"
                placeholder="Departamento"
                required
                value={newAddress.department}
                onChange={(e) => setNewAddress({ ...newAddress, department: e.target.value })}
              />
            </div>
            <div className="col-md-4">
              <input
                className="form-control form-control-sm"
                placeholder="Ciudad"
                required
                value={newAddress.city}
                onChange={(e) => setNewAddress({ ...newAddress, city: e.target.value })}
              />
            </div>
            <div className="col-md-4">
              <input
                className="form-control form-control-sm"
                placeholder="Zona"
                value={newAddress.zone}
                onChange={(e) => setNewAddress({ ...newAddress, zone: e.target.value })}
              />
            </div>
            <div className="col-12">
              <input
                className="form-control form-control-sm"
                placeholder="Calle y número"
                required
                value={newAddress.street}
                onChange={(e) => setNewAddress({ ...newAddress, street: e.target.value })}
              />
            </div>
            <div className="col-12">
              <input
                className="form-control form-control-sm"
                placeholder="Referencia adicional"
                value={newAddress.reference}
                onChange={(e) => setNewAddress({ ...newAddress, reference: e.target.value })}
              />
            </div>
            <div className="col-12 d-flex justify-content-between align-items-center mt-2">
              <div className="form-check">
                <input
                  className="form-check-input"
                  type="checkbox"
                  id="addrPrimary"
                  checked={newAddress.isPrimary}
                  onChange={(e) => setNewAddress({ ...newAddress, isPrimary: e.target.checked })}
                />
                <label className="form-check-label small" htmlFor="addrPrimary">
                  Marcar como dirección principal
                </label>
              </div>
              <button className="btn btn-sm btn-velvet" type="submit">
                Guardar dirección
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
