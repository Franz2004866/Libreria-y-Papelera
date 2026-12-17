import { useState } from "react";
import { Link } from "react-router-dom";
import { apiRequest } from "../api/client.js";

export function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage("");
    setError("");
    setLoading(true);
    try {
      const res = await apiRequest("/auth/forgot-password", {
        method: "POST",
        body: { email },
      });
      setMessage(res.message);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="row justify-content-center">
      <div className="col-md-5">
        <div className="card card-velvet p-4">
          <h2 className="mb-3">Recuperar contraseña</h2>
          <p className="text-muted small">
            Ingresa tu correo electrónico y te enviaremos un enlace para restablecer tu contraseña.
          </p>
          {message && <div className="alert alert-success">{message}</div>}
          {error && <div className="alert alert-danger">{error}</div>}
          <form onSubmit={handleSubmit}>
            <div className="mb-3">
              <label className="form-label">Correo electrónico</label>
              <input
                type="email"
                className="form-control"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
            <button className="btn btn-velvet w-100" type="submit" disabled={loading}>
              {loading ? "Enviando..." : "Enviar instrucciones"}
            </button>
          </form>
          <p className="mt-3 mb-0 small text-center">
            <Link to="/ingresar">Volver a iniciar sesión</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
