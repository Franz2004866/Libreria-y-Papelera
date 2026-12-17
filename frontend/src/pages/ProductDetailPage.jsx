import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { apiRequest } from "../api/client.js";
import { useCart } from "../context/CartContext.jsx";

export function ProductDetailPage() {
  const { id } = useParams();
  const { addItem, items } = useCart();
  const [product, setProduct] = useState(null);
  const [quantities, setQuantities] = useState({});
  const [feedback, setFeedback] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    setLoading(true);
    apiRequest(`/catalog/products/${id}`)
      .then((res) => {
        setProduct(res.product);
        const initial = {};
        res.product.variants.forEach((v) => {
          initial[v.id] = 1;
        });
        setQuantities(initial);
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [id]);

  const handleAdd = (variant) => {
    const inCart = items.find((i) => i.variantId === variant.id)?.quantity || 0;
    const reqQty = Math.max(1, Number(quantities[variant.id] || 1));

    if (variant.stock <= 0 || inCart + reqQty > variant.stock) {
      setFeedback(
        `No hay stock suficiente para ${variant.name}. En carrito: ${inCart}, disponible: ${variant.stock}.`
      );
      return;
    }

    addItem(variant.id, reqQty, variant.stock);
    setFeedback(`Se agregó "${product.name} — ${variant.name}" al carrito.`);
  };

  if (loading) {
    return (
      <div className="text-center py-5">
        <div className="spinner-border text-secondary"></div>
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="alert alert-danger">
        {error || "Producto no encontrado."} <Link to="/">Volver al catálogo</Link>
      </div>
    );
  }

  return (
    <div>
      <Link to="/" className="btn btn-link ps-0 mb-3 text-decoration-none">
        <i className="bi bi-arrow-left me-1"></i>Volver al catálogo
      </Link>

      {feedback && (
        <div className="alert alert-info d-flex justify-content-between align-items-center">
          <span>{feedback}</span>
          <Link to="/carrito" className="btn btn-sm btn-velvet">
            Ir al carrito
          </Link>
        </div>
      )}

      <div className="card card-velvet p-4">
        <div className="row g-4">
          <div className="col-md-5">
            {product.imageUrl ? (
              <img src={product.imageUrl} alt={product.name} className="img-fluid rounded" />
            ) : (
              <div
                className="product-placeholder rounded d-flex align-items-center justify-content-center h-100"
                style={{ minHeight: "280px" }}
              >
                <i className="bi bi-journal-bookmark display-4"></i>
              </div>
            )}
          </div>
          <div className="col-md-7">
            <small className="text-muted text-uppercase">{product.category?.name}</small>
            <h1 className="mt-1">{product.name}</h1>
            <p className="text-muted">{product.description}</p>

            <h5 className="mt-4 mb-3">Variantes disponibles</h5>
            {product.variants.length === 0 ? (
              <p className="text-muted">Este producto aún no tiene variantes activas.</p>
            ) : (
              product.variants.map((variant) => {
                const attrs = Object.entries(variant.attributes || {});
                return (
                  <div
                    key={variant.id}
                    className="border rounded p-3 mb-2 d-flex justify-content-between align-items-center flex-wrap gap-2 bg-white"
                  >
                    <div>
                      <div className="fw-semibold">
                        {variant.name} — Bs {variant.price}
                      </div>
                      <small className="text-muted d-block">
                        SKU: {variant.sku} · Stock: {variant.stock}
                        {attrs.length > 0 &&
                          ` · ${attrs.map(([k, v]) => `${k}: ${v}`).join(", ")}`}
                      </small>
                    </div>

                    {variant.available ? (
                      <div className="d-flex align-items-center gap-2">
                        <input
                          type="number"
                          className="form-control form-control-sm"
                          style={{ width: "80px" }}
                          min="1"
                          max={variant.stock}
                          value={quantities[variant.id] || 1}
                          onChange={(e) =>
                            setQuantities((prev) => ({
                              ...prev,
                              [variant.id]: Math.max(1, Number(e.target.value) || 1),
                            }))
                          }
                        />
                        <button
                          type="button"
                          className="btn btn-sm btn-velvet"
                          onClick={() => handleAdd(variant)}
                        >
                          Agregar
                        </button>
                      </div>
                    ) : (
                      <span className="badge bg-secondary">Agotado</span>
                    )}
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
