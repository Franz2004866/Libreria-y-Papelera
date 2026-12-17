import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { apiRequest } from "../api/client.js";
import { useCart } from "../context/CartContext.jsx";

export function CheckoutPage() {
  const { items, clearCart } = useCart();
  const navigate = useNavigate();

  const [deliveryType, setDeliveryType] = useState("HOME");
  const [addresses, setAddresses] = useState([]);
  const [addressId, setAddressId] = useState("new");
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
  const [paymentMethod, setPaymentMethod] = useState("TRANSFER");
  const [paymentReference, setPaymentReference] = useState("");
  const [receiptFile, setReceiptFile] = useState(null);

  const [quote, setQuote] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    apiRequest("/addresses")
      .then((res) => {
        setAddresses(res.addresses);
        const primary = res.addresses.find((a) => a.isPrimary) || res.addresses[0];
        if (primary) {
          setAddressId(String(primary.id));
        }
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (items.length === 0) return;
    apiRequest("/catalog/cart/quote", {
      method: "POST",
      body: { items, deliveryType },
    })
      .then(setQuote)
      .catch((err) => setError(err.message));
  }, [items, deliveryType]);

  if (items.length === 0) {
    return (
      <div className="card card-velvet p-5 text-center">
        <h2>No hay productos en tu carrito</h2>
        <Link to="/" className="btn btn-velvet mx-auto mt-2">
          Ir al catálogo
        </Link>
      </div>
    );
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);

    try {
      const formData = new FormData();
      formData.append("items", JSON.stringify(items));
      formData.append("deliveryType", deliveryType);
      formData.append("paymentMethod", paymentMethod);

      if (deliveryType === "HOME") {
        if (addressId !== "new") {
          formData.append("addressId", addressId);
        } else {
          formData.append("newAddress", JSON.stringify(newAddress));
        }
      }

      if (paymentMethod === "TRANSFER") {
        formData.append("paymentReference", paymentReference);
        if (receiptFile) {
          formData.append("receipt", receiptFile);
        }
      }

      const res = await apiRequest("/orders", {
        method: "POST",
        body: formData,
      });

      clearCart();
      navigate(`/mis-pedidos/${res.order.id}`);
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div>
      <h1 className="mb-4">Confirmar pedido</h1>
      {error && <div className="alert alert-danger">{error}</div>}

      <form onSubmit={handleSubmit} className="row g-4">
        <div className="col-lg-7">
          <div className="card card-velvet p-4 mb-4">
            <h5 className="mb-3">1. Tipo de entrega</h5>
            <div className="d-flex gap-3">
              <div className="form-check">
                <input
                  className="form-check-input"
                  type="radio"
                  name="deliveryType"
                  id="delHome"
                  checked={deliveryType === "HOME"}
                  onChange={() => setDeliveryType("HOME")}
                />
                <label className="form-check-label" htmlFor="delHome">
                  Entrega a domicilio {quote ? `(Bs ${quote.configuredShippingCost})` : ""}
                </label>
              </div>
              <div className="form-check">
                <input
                  className="form-check-input"
                  type="radio"
                  name="deliveryType"
                  id="delPickup"
                  checked={deliveryType === "PICKUP"}
                  onChange={() => setDeliveryType("PICKUP")}
                />
                <label className="form-check-label" htmlFor="delPickup">
                  Recojo en tienda (Gratis)
                </label>
              </div>
            </div>

            {deliveryType === "HOME" && (
              <div className="mt-4">
                <label className="form-label fw-semibold">Dirección de envío</label>
                <select
                  className="form-select mb-3"
                  value={addressId}
                  onChange={(e) => setAddressId(e.target.value)}
                >
                  {addresses.map((addr) => (
                    <option key={addr.id} value={addr.id}>
                      {addr.alias} — {addr.city}, {addr.street}
                      {addr.isPrimary ? " (Principal)" : ""}
                    </option>
                  ))}
                  <option value="new">+ Registrar nueva dirección</option>
                </select>

                {addressId === "new" && (
                  <div className="row g-2 border rounded p-3 bg-light">
                    <div className="col-md-6">
                      <label className="form-label small">Alias (ej. Casa, Trabajo)</label>
                      <input
                        className="form-control form-control-sm"
                        required
                        value={newAddress.alias}
                        onChange={(e) => setNewAddress({ ...newAddress, alias: e.target.value })}
                      />
                    </div>
                    <div className="col-md-6">
                      <label className="form-label small">Teléfono</label>
                      <input
                        className="form-control form-control-sm"
                        required
                        value={newAddress.phone}
                        onChange={(e) => setNewAddress({ ...newAddress, phone: e.target.value })}
                      />
                    </div>
                    <div className="col-md-4">
                      <label className="form-label small">Departamento</label>
                      <input
                        className="form-control form-control-sm"
                        required
                        value={newAddress.department}
                        onChange={(e) => setNewAddress({ ...newAddress, department: e.target.value })}
                      />
                    </div>
                    <div className="col-md-4">
                      <label className="form-label small">Ciudad</label>
                      <input
                        className="form-control form-control-sm"
                        required
                        value={newAddress.city}
                        onChange={(e) => setNewAddress({ ...newAddress, city: e.target.value })}
                      />
                    </div>
                    <div className="col-md-4">
                      <label className="form-label small">Zona</label>
                      <input
                        className="form-control form-control-sm"
                        value={newAddress.zone}
                        onChange={(e) => setNewAddress({ ...newAddress, zone: e.target.value })}
                      />
                    </div>
                    <div className="col-12">
                      <label className="form-label small">Calle y número</label>
                      <input
                        className="form-control form-control-sm"
                        required
                        value={newAddress.street}
                        onChange={(e) => setNewAddress({ ...newAddress, street: e.target.value })}
                      />
                    </div>
                    <div className="col-12">
                      <label className="form-label small">Referencia</label>
                      <input
                        className="form-control form-control-sm"
                        value={newAddress.reference}
                        onChange={(e) => setNewAddress({ ...newAddress, reference: e.target.value })}
                      />
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>

          <div className="card card-velvet p-4">
            <h5 className="mb-3">2. Método de pago</h5>
            <select
              className="form-select mb-3"
              value={paymentMethod}
              onChange={(e) => setPaymentMethod(e.target.value)}
            >
              <option value="TRANSFER">Transferencia bancaria</option>
              <option value="COD">Pago contra entrega</option>
            </select>

            {paymentMethod === "TRANSFER" && (
              <div className="border rounded p-3 bg-light">
                <div className="mb-3">
                  <label className="form-label small">Número o referencia de transferencia</label>
                  <input
                    className="form-control"
                    placeholder="Ej. TRF-849201"
                    value={paymentReference}
                    onChange={(e) => setPaymentReference(e.target.value)}
                  />
                </div>
                <div>
                  <label className="form-label small">
                    Comprobante (JPG, PNG, WebP o PDF — máx. 5 MB)
                  </label>
                  <input
                    type="file"
                    className="form-control"
                    accept=".jpg,.jpeg,.png,.webp,.pdf"
                    onChange={(e) => setReceiptFile(e.target.files?.[0] || null)}
                  />
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="col-lg-5">
          <div className="card card-velvet p-4">
            <h5 className="mb-3">Resumen de compra</h5>
            {!quote ? (
              <div className="spinner-border spinner-border-sm"></div>
            ) : (
              <>
                <ul className="list-group list-group-flush mb-3">
                  {quote.items.map((item) => (
                    <li
                      key={item.variantId}
                      className="list-group-item px-0 d-flex justify-content-between"
                    >
                      <span>
                        {item.productName} ({item.variantName}) × {item.quantity}
                      </span>
                      <span>Bs {item.subtotal}</span>
                    </li>
                  ))}
                </ul>
                <div className="d-flex justify-content-between mb-1">
                  <span>Subtotal</span>
                  <span>Bs {quote.subtotal}</span>
                </div>
                <div className="d-flex justify-content-between mb-1">
                  <span>Impuestos</span>
                  <span>Bs {quote.tax}</span>
                </div>
                <div className="d-flex justify-content-between mb-2">
                  <span>Envío</span>
                  <span>Bs {quote.shippingCost}</span>
                </div>
                <hr />
                <div className="d-flex justify-content-between fw-bold fs-5 mb-4">
                  <span>Total a pagar</span>
                  <span>Bs {quote.total}</span>
                </div>
                <button
                  type="submit"
                  className="btn btn-velvet w-100 btn-lg"
                  disabled={submitting || quote.items.length === 0}
                >
                  {submitting ? "Confirmando pedido..." : "Confirmar pedido"}
                </button>
              </>
            )}
          </div>
        </div>
      </form>
    </div>
  );
}
