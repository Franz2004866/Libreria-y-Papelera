import { useCallback, useEffect, useState } from "react";
import { apiRequest } from "../api/client.js";

export function AdminCatalogPage() {
  const [tab, setTab] = useState("products");
  const [categories, setCategories] = useState([]);
  const [products, setProducts] = useState([]);
  const [movementsData, setMovementsData] = useState({ items: [], page: 1, totalPages: 1 });
  const [movQuery, setMovQuery] = useState("");
  const [movPage, setMovPage] = useState(1);

  const [feedback, setFeedback] = useState("");
  const [error, setError] = useState("");

  const [catForm, setCatForm] = useState({ name: "", description: "" });
  const [editingCat, setEditingCat] = useState(null);

  const [prodForm, setProdForm] = useState({
    categoryId: "",
    name: "",
    description: "",
    featured: false,
    image: null,
  });
  const [editingProd, setEditingProd] = useState(null);

  const [variantForms, setVariantForms] = useState({});
  const [editingVariant, setEditingVariant] = useState(null);
  const [adjustForms, setAdjustForms] = useState({});

  const loadCatalog = useCallback(async () => {
    try {
      const [catRes, prodRes] = await Promise.all([
        apiRequest("/admin/categories"),
        apiRequest("/admin/products"),
      ]);
      setCategories(catRes.categories);
      setProducts(prodRes.products);
      if (catRes.categories.length > 0) {
        setProdForm((prev) => ({
          ...prev,
          categoryId: prev.categoryId || String(catRes.categories[0].id),
        }));
      }
    } catch (err) {
      setError(err.message);
    }
  }, []);

  const loadMovements = useCallback(async () => {
    try {
      const qs = new URLSearchParams({ page: String(movPage) });
      if (movQuery.trim()) qs.set("q", movQuery.trim());
      const res = await apiRequest(`/admin/inventory/movements?${qs.toString()}`);
      setMovementsData(res);
    } catch (err) {
      setError(err.message);
    }
  }, [movPage, movQuery]);

  useEffect(() => {
    loadCatalog();
  }, [loadCatalog]);

  useEffect(() => {
    loadMovements();
  }, [loadMovements]);

  const handleCreateCategory = async (e) => {
    e.preventDefault();
    setFeedback("");
    setError("");
    try {
      await apiRequest("/admin/categories", { method: "POST", body: catForm });
      setCatForm({ name: "", description: "" });
      setFeedback("Categoría creada.");
      loadCatalog();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleSaveCategory = async (e) => {
    e.preventDefault();
    if (!editingCat) return;
    setFeedback("");
    setError("");
    try {
      await apiRequest(`/admin/categories/${editingCat.id}`, {
        method: "PATCH",
        body: { name: editingCat.name, description: editingCat.description },
      });
      setEditingCat(null);
      setFeedback("Categoría actualizada.");
      loadCatalog();
    } catch (err) {
      setError(err.message);
    }
  };

  const toggleCategory = async (cat) => {
    await apiRequest(`/admin/categories/${cat.id}`, {
      method: "PATCH",
      body: { active: !cat.active },
    });
    loadCatalog();
  };

  const handleCreateProduct = async (e) => {
    e.preventDefault();
    setFeedback("");
    setError("");
    try {
      const fd = new FormData();
      fd.append("categoryId", prodForm.categoryId);
      fd.append("name", prodForm.name);
      fd.append("description", prodForm.description);
      fd.append("featured", String(prodForm.featured));
      if (prodForm.image) fd.append("image", prodForm.image);

      await apiRequest("/admin/products", { method: "POST", body: fd });
      setProdForm((prev) => ({ ...prev, name: "", description: "", featured: false, image: null }));
      setFeedback("Producto creado.");
      loadCatalog();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleSaveProduct = async (e) => {
    e.preventDefault();
    if (!editingProd) return;
    setFeedback("");
    setError("");
    try {
      const fd = new FormData();
      fd.append("categoryId", editingProd.categoryId);
      fd.append("name", editingProd.name);
      fd.append("description", editingProd.description);
      fd.append("featured", String(editingProd.featured));
      if (editingProd.image) fd.append("image", editingProd.image);

      await apiRequest(`/admin/products/${editingProd.id}`, { method: "PATCH", body: fd });
      setEditingProd(null);
      setFeedback("Producto actualizado.");
      loadCatalog();
    } catch (err) {
      setError(err.message);
    }
  };

  const toggleProduct = async (product) => {
    await apiRequest(`/admin/products/${product.id}`, {
      method: "PATCH",
      body: { active: !product.active },
    });
    loadCatalog();
  };

  const handleCreateVariant = async (e, productId) => {
    e.preventDefault();
    setFeedback("");
    setError("");
    const vf = variantForms[productId];
    if (!vf) return;
    try {
      await apiRequest(`/admin/products/${productId}/variants`, {
        method: "POST",
        body: vf,
      });
      setVariantForms((prev) => ({ ...prev, [productId]: undefined }));
      setFeedback("Variante agregada.");
      loadCatalog();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleSaveVariant = async (e) => {
    e.preventDefault();
    if (!editingVariant) return;
    setFeedback("");
    setError("");
    try {
      await apiRequest(`/admin/variants/${editingVariant.id}`, {
        method: "PATCH",
        body: {
          sku: editingVariant.sku,
          name: editingVariant.name,
          price: editingVariant.price,
          active: editingVariant.active,
        },
      });
      setEditingVariant(null);
      setFeedback("Variante actualizada.");
      loadCatalog();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleAdjustStock = async (variantId) => {
    setFeedback("");
    setError("");
    const af = adjustForms[variantId] || { movementType: "ENTRY", quantity: 1, reason: "" };
    try {
      await apiRequest(`/admin/inventory/variants/${variantId}/adjust`, {
        method: "POST",
        body: af,
      });
      setFeedback("Stock actualizado y movimiento registrado.");
      loadCatalog();
      loadMovements();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div>
      <h1 className="mb-4">Gestión de catálogo e inventario</h1>
      {feedback && <div className="alert alert-success">{feedback}</div>}
      {error && <div className="alert alert-danger">{error}</div>}

      <ul className="nav nav-tabs mb-4">
        <li className="nav-item">
          <button
            className={`nav-link ${tab === "products" ? "active" : ""}`}
            onClick={() => setTab("products")}
          >
            Productos y stock
          </button>
        </li>
        <li className="nav-item">
          <button
            className={`nav-link ${tab === "categories" ? "active" : ""}`}
            onClick={() => setTab("categories")}
          >
            Categorías
          </button>
        </li>
        <li className="nav-item">
          <button
            className={`nav-link ${tab === "movements" ? "active" : ""}`}
            onClick={() => setTab("movements")}
          >
            Movimientos de inventario
          </button>
        </li>
      </ul>

      {tab === "categories" && (
        <div className="row g-4">
          <div className="col-md-5">
            <div className="card card-velvet p-4">
              <h5>Nueva categoría</h5>
              <form onSubmit={handleCreateCategory}>
                <div className="mb-2">
                  <label className="form-label small">Nombre</label>
                  <input
                    className="form-control"
                    required
                    value={catForm.name}
                    onChange={(e) => setCatForm({ ...catForm, name: e.target.value })}
                  />
                </div>
                <div className="mb-3">
                  <label className="form-label small">Descripción</label>
                  <textarea
                    className="form-control"
                    rows="2"
                    value={catForm.description}
                    onChange={(e) => setCatForm({ ...catForm, description: e.target.value })}
                  />
                </div>
                <button className="btn btn-velvet" type="submit">
                  Crear categoría
                </button>
              </form>
            </div>
          </div>

          <div className="col-md-7">
            <div className="card card-velvet p-3">
              <table className="table mb-0 align-middle">
                <thead>
                  <tr>
                    <th>Categoría</th>
                    <th>Estado</th>
                    <th></th>
                  </tr>
                </thead>
                <tbody>
                  {categories.map((c) => (
                    <tr key={c.id}>
                      <td>
                        {editingCat?.id === c.id ? (
                          <form onSubmit={handleSaveCategory} className="d-flex flex-column gap-1">
                            <input
                              className="form-control form-control-sm"
                              required
                              value={editingCat.name}
                              onChange={(e) =>
                                setEditingCat({ ...editingCat, name: e.target.value })
                              }
                            />
                            <input
                              className="form-control form-control-sm"
                              value={editingCat.description}
                              onChange={(e) =>
                                setEditingCat({ ...editingCat, description: e.target.value })
                              }
                            />
                            <div className="d-flex gap-1">
                              <button className="btn btn-sm btn-velvet" type="submit">
                                Guardar
                              </button>
                              <button
                                className="btn btn-sm btn-outline-secondary"
                                type="button"
                                onClick={() => setEditingCat(null)}
                              >
                                Cancelar
                              </button>
                            </div>
                          </form>
                        ) : (
                          <>
                            <div className="fw-semibold">{c.name}</div>
                            <small className="text-muted">{c.description}</small>
                          </>
                        )}
                      </td>
                      <td>
                        <span className={`badge ${c.active ? "bg-success" : "bg-secondary"}`}>
                          {c.active ? "Activa" : "Inactiva"}
                        </span>
                      </td>
                      <td className="text-end">
                        <div className="d-flex gap-1 justify-content-end">
                          <button
                            className="btn btn-sm btn-outline-velvet"
                            onClick={() =>
                              setEditingCat({
                                id: c.id,
                                name: c.name,
                                description: c.description || "",
                              })
                            }
                          >
                            Editar
                          </button>
                          <button
                            className="btn btn-sm btn-outline-secondary"
                            onClick={() => toggleCategory(c)}
                          >
                            {c.active ? "Desactivar" : "Activar"}
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {tab === "products" && (
        <div className="row g-4">
          <div className="col-lg-4">
            <div className="card card-velvet p-4">
              <h5 className="mb-3">Nuevo producto</h5>
              <form onSubmit={handleCreateProduct}>
                <div className="mb-2">
                  <label className="form-label small">Categoría</label>
                  <select
                    className="form-select"
                    required
                    value={prodForm.categoryId}
                    onChange={(e) => setProdForm({ ...prodForm, categoryId: e.target.value })}
                  >
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="mb-2">
                  <label className="form-label small">Nombre</label>
                  <input
                    className="form-control"
                    required
                    value={prodForm.name}
                    onChange={(e) => setProdForm({ ...prodForm, name: e.target.value })}
                  />
                </div>
                <div className="mb-2">
                  <label className="form-label small">Descripción</label>
                  <textarea
                    className="form-control"
                    rows="2"
                    value={prodForm.description}
                    onChange={(e) => setProdForm({ ...prodForm, description: e.target.value })}
                  />
                </div>
                <div className="mb-2">
                  <label className="form-label small">Imagen (JPG/PNG/WebP)</label>
                  <input
                    type="file"
                    className="form-control form-control-sm"
                    accept=".jpg,.jpeg,.png,.webp"
                    onChange={(e) =>
                      setProdForm({ ...prodForm, image: e.target.files?.[0] || null })
                    }
                  />
                </div>
                <div className="form-check mb-3">
                  <input
                    className="form-check-input"
                    type="checkbox"
                    id="prodFeatured"
                    checked={prodForm.featured}
                    onChange={(e) => setProdForm({ ...prodForm, featured: e.target.checked })}
                  />
                  <label className="form-check-label small" htmlFor="prodFeatured">
                    Producto destacado
                  </label>
                </div>
                <button className="btn btn-velvet w-100" type="submit">
                  Crear producto
                </button>
              </form>
            </div>
          </div>

          <div className="col-lg-8">
            {products.map((product) => {
              const vf = variantForms[product.id] || { sku: "", name: "", price: "", stock: 0 };
              const isEditingThisProd = editingProd?.id === product.id;

              return (
                <div key={product.id} className="card card-velvet p-3 mb-3">
                  {isEditingThisProd ? (
                    <form onSubmit={handleSaveProduct} className="border rounded p-3 mb-3 bg-light">
                      <h6 className="mb-2">Editar producto</h6>
                      <div className="row g-2 mb-2">
                        <div className="col-md-6">
                          <input
                            className="form-control form-control-sm"
                            required
                            value={editingProd.name}
                            onChange={(e) =>
                              setEditingProd({ ...editingProd, name: e.target.value })
                            }
                          />
                        </div>
                        <div className="col-md-6">
                          <select
                            className="form-select form-select-sm"
                            value={editingProd.categoryId}
                            onChange={(e) =>
                              setEditingProd({ ...editingProd, categoryId: e.target.value })
                            }
                          >
                            {categories.map((c) => (
                              <option key={c.id} value={c.id}>
                                {c.name}
                              </option>
                            ))}
                          </select>
                        </div>
                        <div className="col-12">
                          <textarea
                            className="form-control form-control-sm"
                            rows="2"
                            value={editingProd.description}
                            onChange={(e) =>
                              setEditingProd({ ...editingProd, description: e.target.value })
                            }
                          />
                        </div>
                        <div className="col-md-6">
                          <input
                            type="file"
                            className="form-control form-control-sm"
                            accept=".jpg,.jpeg,.png,.webp"
                            onChange={(e) =>
                              setEditingProd({ ...editingProd, image: e.target.files?.[0] || null })
                            }
                          />
                        </div>
                        <div className="col-md-6 d-flex align-items-center">
                          <div className="form-check">
                            <input
                              className="form-check-input"
                              type="checkbox"
                              id={`feat-${product.id}`}
                              checked={editingProd.featured}
                              onChange={(e) =>
                                setEditingProd({ ...editingProd, featured: e.target.checked })
                              }
                            />
                            <label className="form-check-label small" htmlFor={`feat-${product.id}`}>
                              Destacado
                            </label>
                          </div>
                        </div>
                      </div>
                      <div className="d-flex gap-2">
                        <button className="btn btn-sm btn-velvet" type="submit">
                          Guardar cambios
                        </button>
                        <button
                          className="btn btn-sm btn-outline-secondary"
                          type="button"
                          onClick={() => setEditingProd(null)}
                        >
                          Cancelar
                        </button>
                      </div>
                    </form>
                  ) : (
                    <div className="d-flex justify-content-between align-items-center mb-2 flex-wrap gap-2">
                      <div>
                        <h5 className="mb-0">{product.name}</h5>
                        <small className="text-muted">{product.category?.name}</small>
                      </div>
                      <div className="d-flex gap-1">
                        <button
                          className="btn btn-sm btn-outline-velvet"
                          onClick={() =>
                            setEditingProd({
                              id: product.id,
                              categoryId: String(product.categoryId),
                              name: product.name,
                              description: product.description || "",
                              featured: product.featured,
                              image: null,
                            })
                          }
                        >
                          Editar
                        </button>
                        <button
                          className="btn btn-sm btn-outline-secondary"
                          onClick={() => toggleProduct(product)}
                        >
                          {product.active ? "Activo (Desactivar)" : "Inactivo (Activar)"}
                        </button>
                      </div>
                    </div>
                  )}

                  {product.variants.map((v) => {
                    const af = adjustForms[v.id] || {
                      movementType: "ENTRY",
                      quantity: 1,
                      reason: "",
                    };
                    const isEditingThisVar = editingVariant?.id === v.id;

                    return (
                      <div key={v.id} className="border rounded p-2 mb-2 bg-light">
                        {isEditingThisVar ? (
                          <form onSubmit={handleSaveVariant} className="row g-2 align-items-center">
                            <div className="col-md-3">
                              <input
                                className="form-control form-control-sm"
                                required
                                value={editingVariant.sku}
                                onChange={(e) =>
                                  setEditingVariant({ ...editingVariant, sku: e.target.value })
                                }
                              />
                            </div>
                            <div className="col-md-3">
                              <input
                                className="form-control form-control-sm"
                                required
                                value={editingVariant.name}
                                onChange={(e) =>
                                  setEditingVariant({ ...editingVariant, name: e.target.value })
                                }
                              />
                            </div>
                            <div className="col-md-2">
                              <input
                                type="number"
                                step="0.01"
                                min="0"
                                className="form-control form-control-sm"
                                required
                                value={editingVariant.price}
                                onChange={(e) =>
                                  setEditingVariant({ ...editingVariant, price: e.target.value })
                                }
                              />
                            </div>
                            <div className="col-md-2">
                              <div className="form-check">
                                <input
                                  className="form-check-input"
                                  type="checkbox"
                                  id={`var-act-${v.id}`}
                                  checked={editingVariant.active}
                                  onChange={(e) =>
                                    setEditingVariant({
                                      ...editingVariant,
                                      active: e.target.checked,
                                    })
                                  }
                                />
                                <label
                                  className="form-check-label small"
                                  htmlFor={`var-act-${v.id}`}
                                >
                                  Activa
                                </label>
                              </div>
                            </div>
                            <div className="col-md-2 d-flex gap-1">
                              <button className="btn btn-sm btn-velvet" type="submit">
                                OK
                              </button>
                              <button
                                className="btn btn-sm btn-outline-secondary"
                                type="button"
                                onClick={() => setEditingVariant(null)}
                              >
                                ×
                              </button>
                            </div>
                          </form>
                        ) : (
                          <div className="d-flex justify-content-between align-items-center flex-wrap gap-2">
                            <div className="small">
                              <strong>{v.name}</strong> ({v.sku}) — Bs {Number(v.price).toFixed(2)}{" "}
                              · Stock: <strong>{v.stock}</strong>{" "}
                              {!v.active && <span className="badge bg-secondary">Inactiva</span>}
                              <button
                                type="button"
                                className="btn btn-link btn-sm py-0 px-1"
                                onClick={() =>
                                  setEditingVariant({
                                    id: v.id,
                                    sku: v.sku,
                                    name: v.name,
                                    price: Number(v.price),
                                    active: v.active,
                                  })
                                }
                              >
                                Editar
                              </button>
                            </div>
                            <div className="d-flex gap-1 align-items-center">
                              <select
                                className="form-select form-select-sm"
                                style={{ width: "110px" }}
                                value={af.movementType}
                                onChange={(e) =>
                                  setAdjustForms((prev) => ({
                                    ...prev,
                                    [v.id]: { ...af, movementType: e.target.value },
                                  }))
                                }
                              >
                                <option value="ENTRY">Entrada</option>
                                <option value="EXIT">Salida</option>
                                <option value="ADJUSTMENT">Ajuste</option>
                              </select>
                              <input
                                type="number"
                                min="1"
                                className="form-control form-control-sm"
                                style={{ width: "70px" }}
                                value={af.quantity}
                                onChange={(e) =>
                                  setAdjustForms((prev) => ({
                                    ...prev,
                                    [v.id]: { ...af, quantity: Number(e.target.value) || 1 },
                                  }))
                                }
                              />
                              <input
                                className="form-control form-control-sm"
                                style={{ width: "130px" }}
                                placeholder="Motivo"
                                value={af.reason}
                                onChange={(e) =>
                                  setAdjustForms((prev) => ({
                                    ...prev,
                                    [v.id]: { ...af, reason: e.target.value },
                                  }))
                                }
                              />
                              <button
                                type="button"
                                className="btn btn-sm btn-velvet"
                                onClick={() => handleAdjustStock(v.id)}
                              >
                                Aplicar
                              </button>
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })}

                  <form
                    onSubmit={(e) => handleCreateVariant(e, product.id)}
                    className="row g-2 mt-1 align-items-center"
                  >
                    <div className="col-md-3">
                      <input
                        className="form-control form-control-sm"
                        placeholder="SKU"
                        required
                        value={vf.sku}
                        onChange={(e) =>
                          setVariantForms((prev) => ({
                            ...prev,
                            [product.id]: { ...vf, sku: e.target.value },
                          }))
                        }
                      />
                    </div>
                    <div className="col-md-3">
                      <input
                        className="form-control form-control-sm"
                        placeholder="Variante"
                        required
                        value={vf.name}
                        onChange={(e) =>
                          setVariantForms((prev) => ({
                            ...prev,
                            [product.id]: { ...vf, name: e.target.value },
                          }))
                        }
                      />
                    </div>
                    <div className="col-md-2">
                      <input
                        type="number"
                        step="0.01"
                        min="0"
                        className="form-control form-control-sm"
                        placeholder="Precio"
                        required
                        value={vf.price}
                        onChange={(e) =>
                          setVariantForms((prev) => ({
                            ...prev,
                            [product.id]: { ...vf, price: e.target.value },
                          }))
                        }
                      />
                    </div>
                    <div className="col-md-2">
                      <input
                        type="number"
                        min="0"
                        className="form-control form-control-sm"
                        placeholder="Stock"
                        value={vf.stock}
                        onChange={(e) =>
                          setVariantForms((prev) => ({
                            ...prev,
                            [product.id]: { ...vf, stock: Number(e.target.value) || 0 },
                          }))
                        }
                      />
                    </div>
                    <div className="col-md-2 d-grid">
                      <button className="btn btn-sm btn-outline-velvet" type="submit">
                        + Variante
                      </button>
                    </div>
                  </form>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {tab === "movements" && (
        <div>
          <div className="card card-velvet p-3 mb-3">
            <input
              className="form-control"
              placeholder="Filtrar movimientos por SKU, producto o motivo..."
              value={movQuery}
              onChange={(e) => {
                setMovQuery(e.target.value);
                setMovPage(1);
              }}
            />
          </div>

          <div className="card card-velvet p-3">
            <div className="table-responsive">
              <table className="table mb-0 align-middle">
                <thead>
                  <tr>
                    <th>Fecha</th>
                    <th>Producto / Variante</th>
                    <th>Tipo</th>
                    <th>Cant.</th>
                    <th>Anterior &rarr; Nuevo</th>
                    <th>Motivo</th>
                    <th>Usuario</th>
                  </tr>
                </thead>
                <tbody>
                  {movementsData.items.map((m) => (
                    <tr key={m.id}>
                      <td className="small">{new Date(m.createdAt).toLocaleString("es-BO")}</td>
                      <td>
                        {m.variant?.product?.name} — {m.variant?.name} ({m.variant?.sku})
                      </td>
                      <td>
                        <span className="badge bg-secondary">{m.movementType}</span>
                      </td>
                      <td>{m.quantity}</td>
                      <td>
                        {m.previousStock} &rarr; <strong>{m.newStock}</strong>
                      </td>
                      <td className="small">{m.reason || "—"}</td>
                      <td className="small">{m.user?.email}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {movementsData.totalPages > 1 && (
            <div className="d-flex justify-content-center gap-2 mt-3">
              <button
                className="btn btn-sm btn-outline-secondary"
                disabled={movPage <= 1}
                onClick={() => setMovPage((p) => p - 1)}
              >
                Anterior
              </button>
              <span className="align-self-center small">
                Página {movementsData.page} de {movementsData.totalPages}
              </span>
              <button
                className="btn btn-sm btn-outline-secondary"
                disabled={movPage >= movementsData.totalPages}
                onClick={() => setMovPage((p) => p + 1)}
              >
                Siguiente
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
