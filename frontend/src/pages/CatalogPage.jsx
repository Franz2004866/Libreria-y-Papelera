import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { apiRequest } from "../api/client.js";

export function CatalogPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [q, setQ] = useState(searchParams.get("q") || "");
  const [category, setCategory] = useState(searchParams.get("category") || "");
  const [minPrice, setMinPrice] = useState(searchParams.get("minPrice") || "");
  const [maxPrice, setMaxPrice] = useState(searchParams.get("maxPrice") || "");

  const [data, setData] = useState({ categories: [], products: [], pagination: { page: 1, totalPages: 1 } });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let ignore = false;
    setLoading(true);
    setError("");

    const qs = searchParams.toString();
    apiRequest(`/catalog/products${qs ? `?${qs}` : ""}`)
      .then((res) => {
        if (!ignore) setData(res);
      })
      .catch((err) => {
        if (!ignore) setError(err.message);
      })
      .finally(() => {
        if (!ignore) setLoading(false);
      });

    return () => {
      ignore = true;
    };
  }, [searchParams]);

  const applyFilters = (e) => {
    e.preventDefault();
    const next = new URLSearchParams();
    if (q.trim()) next.set("q", q.trim());
    if (category) next.set("category", category);
    if (minPrice) next.set("minPrice", minPrice);
    if (maxPrice) next.set("maxPrice", maxPrice);
    next.set("page", "1");
    setSearchParams(next);
  };

  const resetFilters = () => {
    setQ("");
    setCategory("");
    setMinPrice("");
    setMaxPrice("");
    setSearchParams({});
  };

  const goToPage = (page) => {
    const next = new URLSearchParams(searchParams);
    next.set("page", String(page));
    setSearchParams(next);
  };

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center mb-4 flex-wrap gap-2">
        <div>
          <h1 className="mb-1">Catálogo</h1>
          <p className="text-muted mb-0">Papelería creativa, útiles escolares y libros.</p>
        </div>
        <Link to="/carrito" className="btn btn-outline-velvet">
          <i className="bi bi-bag me-1"></i>Ver carrito
        </Link>
      </div>

      <form className="card card-velvet p-3 mb-4" onSubmit={applyFilters}>
        <div className="row g-2 align-items-center">
          <div className="col-md-4">
            <input
              className="form-control"
              placeholder="Buscar productos..."
              value={q}
              onChange={(e) => setQ(e.target.value)}
            />
          </div>
          <div className="col-md-3">
            <select className="form-select" value={category} onChange={(e) => setCategory(e.target.value)}>
              <option value="">Todas las categorías</option>
              {data.categories.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.name}
                </option>
              ))}
            </select>
          </div>
          <div className="col-md-2">
            <input
              type="number"
              min="0"
              step="0.01"
              className="form-control"
              placeholder="Precio mín."
              value={minPrice}
              onChange={(e) => setMinPrice(e.target.value)}
            />
          </div>
          <div className="col-md-2">
            <input
              type="number"
              min="0"
              step="0.01"
              className="form-control"
              placeholder="Precio máx."
              value={maxPrice}
              onChange={(e) => setMaxPrice(e.target.value)}
            />
          </div>
          <div className="col-md-1 d-grid">
            <button className="btn btn-velvet" type="submit">
              Buscar
            </button>
          </div>
        </div>
        {searchParams.toString() && (
          <div className="mt-2">
            <button type="button" className="btn btn-link btn-sm p-0" onClick={resetFilters}>
              Limpiar filtros
            </button>
          </div>
        )}
      </form>

      {error && <div className="alert alert-danger">{error}</div>}

      {loading ? (
        <div className="text-center py-5">
          <div className="spinner-border text-secondary"></div>
        </div>
      ) : data.products.length === 0 ? (
        <div className="card card-velvet p-5 text-center">
          <p className="mb-2 text-muted">No encontramos productos con esos criterios.</p>
          <button className="btn btn-outline-velvet mx-auto" onClick={resetFilters}>
            Ver todo el catálogo
          </button>
        </div>
      ) : (
        <>
          <div className="row g-4">
            {data.products.map((product) => (
              <div className="col-sm-6 col-lg-4" key={product.id}>
                <div className="card card-velvet h-100 overflow-hidden">
                  {product.imageUrl ? (
                    <img src={product.imageUrl} alt={product.name} className="card-img-top product-img-card" />
                  ) : (
                    <div className="product-placeholder d-flex align-items-center justify-content-center">
                      <i className="bi bi-journal-bookmark fs-1"></i>
                    </div>
                  )}
                  <div className="card-body d-flex flex-column">
                    <div className="d-flex justify-content-between align-items-center mb-1">
                      <small className="text-muted">{product.category?.name}</small>
                      {product.featured && <span className="badge badge-featured">Destacado</span>}
                    </div>
                    <h5 className="card-title">{product.name}</h5>
                    <p className="card-text text-muted small flex-grow-1">
                      {product.description.length > 110
                        ? `${product.description.slice(0, 110)}...`
                        : product.description}
                    </p>
                    <div className="d-flex justify-content-between align-items-center mt-2">
                      <span className="fw-bold fs-5">
                        {product.displayPrice ? `Bs ${product.displayPrice}` : "Sin precio"}
                      </span>
                      {product.available ? (
                        <span className="badge bg-success">Disponible</span>
                      ) : (
                        <span className="badge bg-secondary">Agotado</span>
                      )}
                    </div>
                    <Link to={`/producto/${product.id}`} className="btn btn-velvet mt-3">
                      Ver producto
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {data.pagination.totalPages > 1 && (
            <nav className="mt-4" aria-label="Paginación">
              <ul className="pagination justify-content-center">
                <li className={`page-item ${data.pagination.page <= 1 ? "disabled" : ""}`}>
                  <button
                    className="page-link"
                    onClick={() => goToPage(data.pagination.page - 1)}
                    disabled={data.pagination.page <= 1}
                  >
                    Anterior
                  </button>
                </li>
                <li className="page-item disabled">
                  <span className="page-link">
                    Página {data.pagination.page} de {data.pagination.totalPages}
                  </span>
                </li>
                <li
                  className={`page-item ${
                    data.pagination.page >= data.pagination.totalPages ? "disabled" : ""
                  }`}
                >
                  <button
                    className="page-link"
                    onClick={() => goToPage(data.pagination.page + 1)}
                    disabled={data.pagination.page >= data.pagination.totalPages}
                  >
                    Siguiente
                  </button>
                </li>
              </ul>
            </nav>
          )}
        </>
      )}
    </div>
  );
}
