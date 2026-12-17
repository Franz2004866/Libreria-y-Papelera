import { Link, NavLink, Outlet, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import { useCart } from "../context/CartContext.jsx";

export function Layout() {
  const { user, isAuthenticated, isOperator, isAdmin, logout } = useAuth();
  const { count, clearCart } = useCart();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    clearCart();
    navigate("/ingresar");
  };

  return (
    <div className="d-flex flex-column min-vh-100">
      <nav className="navbar navbar-expand-lg navbar-dark navbar-velvet sticky-top shadow-sm">
        <div className="container">
          <Link className="navbar-brand fw-semibold d-flex align-items-center gap-2" to="/">
            <i className="bi bi-journal-richtext"></i>
            Velvet Paper
          </Link>

          <button
            className="navbar-toggler"
            type="button"
            data-bs-toggle="collapse"
            data-bs-target="#mainNavbar"
            aria-controls="mainNavbar"
            aria-expanded="false"
            aria-label="Alternar navegación"
          >
            <span className="navbar-toggler-icon"></span>
          </button>

          <div className="collapse navbar-collapse" id="mainNavbar">
            <ul className="navbar-nav me-auto mb-2 mb-lg-0">
              <li className="nav-item">
                <NavLink className="nav-link" to="/">
                  Catálogo
                </NavLink>
              </li>
              {isAuthenticated && (
                <li className="nav-item">
                  <NavLink className="nav-link" to="/mis-pedidos">
                    Mis pedidos
                  </NavLink>
                </li>
              )}
              {isOperator && (
                <li className="nav-item">
                  <NavLink className="nav-link" to="/operaciones">
                    Operaciones
                  </NavLink>
                </li>
              )}
              {isAdmin && (
                <>
                  <li className="nav-item">
                    <NavLink className="nav-link" to="/admin">
                      Panel
                    </NavLink>
                  </li>
                  <li className="nav-item">
                    <NavLink className="nav-link" to="/admin/catalogo">
                      Catálogo
                    </NavLink>
                  </li>
                  <li className="nav-item">
                    <NavLink className="nav-link" to="/admin/usuarios">
                      Usuarios
                    </NavLink>
                  </li>
                </>
              )}
            </ul>

            <div className="d-flex align-items-center gap-2 flex-wrap">
              <Link className="btn btn-outline-light btn-sm position-relative" to="/carrito">
                <i className="bi bi-bag me-1"></i>
                Carrito
                {count > 0 && (
                  <span className="badge rounded-pill bg-warning text-dark ms-2">{count}</span>
                )}
              </Link>

              {isAuthenticated ? (
                <>
                  <Link className="btn btn-link text-white text-decoration-none btn-sm" to="/perfil">
                    <i className="bi bi-person-circle me-1"></i>
                    {user.firstName || user.email}
                  </Link>
                  <button className="btn btn-outline-light btn-sm" onClick={handleLogout} type="button">
                    Cerrar sesión
                  </button>
                </>
              ) : (
                <>
                  <Link className="btn btn-link text-white text-decoration-none btn-sm" to="/ingresar">
                    Iniciar sesión
                  </Link>
                  <Link className="btn btn-light btn-sm" to="/registro">
                    Registrarse
                  </Link>
                </>
              )}
            </div>
          </div>
        </div>
      </nav>

      <main className="container py-4 flex-grow-1">
        <Outlet />
      </main>

      <footer className="border-top py-4 text-center text-muted bg-white bg-opacity-50">
        <small>
          Velvet Paper · Un espacio para tus ideas ·{" "}
          <Link to="/privacidad" className="text-decoration-none">
            Privacidad
          </Link>{" "}
          ·{" "}
          <Link to="/terminos" className="text-decoration-none">
            Términos de venta
          </Link>
        </small>
      </footer>
    </div>
  );
}
