import { Link } from "react-router-dom";

export function NotFoundPage() {
  return (
    <div className="card card-velvet p-5 text-center">
      <h1>404</h1>
      <p className="text-muted">La página que buscas no existe o fue movida.</p>
      <Link to="/" className="btn btn-velvet mx-auto">
        Volver al catálogo
      </Link>
    </div>
  );
}
