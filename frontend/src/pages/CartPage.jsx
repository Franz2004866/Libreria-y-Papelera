import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { apiRequest } from "../api/client.js";
import { useCart } from "../context/CartContext.jsx";

export function CartPage() {
  const { items, setQuantity, removeItem, syncWithQuote } = useCart();
  const [quote, setQuote] = useState({ items: [], subtotal: "0.00" });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (items.length === 0) {
      setQuote({ items: [], subtotal: "0.00" });
      return;
    }

    let ignore = false;
    setLoading(true);
    apiRequest("/catalog/cart/quote", {
      method: "POST",
      body: { items, deliveryType: "PICKUP" },
    })
      .then((res) => {
        if (!ignore) {
          setQuote(res);
          syncWithQuote(res.items);
        }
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
  }, [items, syncWithQuote]);

  if (items.length === 0) {
    return (
      <div className="card card-velvet p-5 text-center">
        <h2>Tu carrito está vacío</h2>
        <p className="text-muted">Explora el catálogo y agrega tus productos favoritos.</p>
        <Link to="/" className="btn btn-velvet mx-auto">
          Ver catálogo
        </Link>
      </div>
    );
  }

  return (
    <div>
      <h1 className="mb-4">Carrito de compras</h1>
      {error && <div className="alert alert-danger">{error}</div>}

      <div className="card card-velvet p-3">
        {loading && quote.items.length === 0 ? (
          <div className="text-center py-4">
            <div className="spinner-border text-secondary"></div>
          </div>
        ) : (
          <div className="table-responsive">
            <table className="table align-middle mb-0">
              <thead>
                <tr>
                  <th>Producto</th>
                  <th>Precio unit.</th>
                  <th style={{ width: "130px" }}>Cantidad</th>
                  <th>Subtotal</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {quote.items.map((item) => (
                  <tr key={item.variantId}>
                    <td>
                      <div className="fw-semibold">
                        {item.productName} — {item.variantName}
                      </div>
                      <small className="text-muted">
                        SKU: {item.sku} · Stock disponible: {item.stock}
                      </small>
                      {item.adjustedForStock && (
                        <div className="text-warning small">
                          Cantidad ajustada al stock disponible.
                        </div>
                      )}
                    </td>
                    <td>Bs {item.unitPrice}</td>
                    <td>
                      <input
                        type="number"
                        className="form-control form-control-sm"
                        min="1"
                        max={item.stock}
                        value={item.quantity}
                        onChange={(e) => setQuantity(item.variantId, e.target.value, item.stock)}
                      />
                    </td>
                    <td className="fw-semibold">Bs {item.subtotal}</td>
                    <td className="text-end">
                      <button
                        type="button"
                        className="btn btn-sm btn-outline-danger"
                        onClick={() => removeItem(item.variantId)}
                      >
                        Quitar
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <div className="d-flex justify-content-between align-items-center mt-4 flex-wrap gap-3">
        <Link to="/" className="btn btn-outline-velvet">
          Seguir comprando
        </Link>
        <div className="text-end">
          <h4 className="mb-2">Subtotal: Bs {quote.subtotal}</h4>
          <small className="text-muted d-block mb-2">
            El costo de envío se calcula al elegir el tipo de entrega en el checkout.
          </small>
          <Link to="/checkout" className="btn btn-velvet btn-lg">
            Continuar compra
          </Link>
        </div>
      </div>
    </div>
  );
}
