import { useState, useCallback, useEffect } from "react";
import { useFetch } from "../hooks/useFetch";
import { useMutation } from "../hooks/useMutation";
import { useSearch } from "../hooks/useSearch";
import { productosApi, categoriasApi, proveedoresApi } from "../api/services";
import Modal from "../components/Modal";

// 1. Declarado FUERA del componente
const EMPTY = {
  nombreProducto: "", descripcion: "", precio: "", stock: "",
  categoriaID: "", proveedorID: "",
};

export default function Productos() {
  const [modal, setModal] = useState(null);
  const [form, setForm] = useState(EMPTY);
  const [editId, setEditId] = useState(null);
  const [feedback, setFeedback] = useState(null);
  const [productosList, setProductosList] = useState([]);

  // Fetch inicial
  const { data: fetchedData, loading, error } = useFetch(
    useCallback(() => productosApi.getAll(), [])
  );

  useEffect(() => {
    if (fetchedData) setProductosList(fetchedData);
  }, [fetchedData]);

  // Hook de búsqueda - IMPORTANTE: Pasa la lista actual del estado local
  const { query, setQuery, filtered } = useSearch(productosList, ["nombreProducto", "nombreCategoria", "nombreProveedor"]);

  const { data: categorias = [] } = useFetch(useCallback(() => categoriasApi.getAll(), []));
  const { data: proveedores = [] } = useFetch(useCallback(() => proveedoresApi.getAll(), []));

  const notify = (msg, type = "success") => {
    setFeedback({ msg, type });
    setTimeout(() => setFeedback(null), 3000);
  };

  const forceUpdate = async () => {
    const data = await productosApi.getAll();
    setProductosList(Array.isArray(data) ? data : []);
  };

  const { mutate: save, loading: saving } = useMutation(
    useCallback((data) => editId ? productosApi.update(editId, data) : productosApi.create(data), [editId]),
    {
      onSuccess: async () => { 
        setModal(null);
        notify(editId ? "Producto actualizado" : "Producto creado");
        await forceUpdate();
      },
      onError: (e) => notify(e, "error"),
    }
  );

  const { mutate: remove } = useMutation(
    useCallback((id) => productosApi.delete(id), []),
    { 
      onSuccess: async () => { 
        notify("Producto eliminado");
        await forceUpdate();
      }, 
      onError: (e) => notify(e, "error") 
    }
  );

  const openCreate = () => { setForm(EMPTY); setEditId(null); setModal("form"); };
  const openEdit = (p) => {
    setForm({
      nombreProducto: p.nombreProducto,
      descripcion: p.descripcion || "",
      precio: p.precio,
      stock: p.stock,
      categoriaID: p.categoriaID,
      proveedorID: p.proveedorID,
    });
    setEditId(p.productoID);
    setModal("form");
  };

  const handleChange = (e) => setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  const handleSubmit = (e) => {
    e.preventDefault();
    save({
      ...form,
      precio: parseFloat(form.precio) || 0,
      stock: parseInt(form.stock, 10) || 0,
      categoriaID: parseInt(form.categoriaID, 10) || 0,
      proveedorID: parseInt(form.proveedorID, 10) || 0,
    });
  };

  const stockBadge = (stock) => {
    if (stock === 0) return <span className="badge badge-red">Sin stock</span>;
    if (stock <= 5) return <span className="badge badge-yellow">Bajo ({stock})</span>;
    return <span className="badge badge-green">{stock} uds.</span>;
  };

  return (
    <div>
      {feedback && <div className={`alert alert-${feedback.type}`}>{feedback.msg}</div>}
      
      <div className="stats-row">
        <div className="stat-card"><div className="stat-value">{productosList.length}</div><div className="stat-label">Productos</div></div>
        <div className="stat-card"><div className="stat-value" style={{ color: "var(--danger)" }}>{productosList.filter(p => p.stock === 0).length}</div><div className="stat-label">Sin Stock</div></div>
        <div className="stat-card"><div className="stat-value" style={{ color: "var(--success)" }}>${productosList.reduce((s, p) => s + (parseFloat(p.precio) || 0) * (parseInt(p.stock) || 0), 0).toLocaleString("es-MX", { minimumFractionDigits: 2 })}</div><div className="stat-label">Valor en inventario</div></div>
      </div>

      <div className="toolbar">
        <input className="search-input" placeholder="Buscar producto…" value={query} onChange={(e) => setQuery(e.target.value)} />
        <button className="btn btn-primary" onClick={openCreate}>+ Nuevo Producto</button>
      </div>

      {loading ? (
        <div className="loading-center"><div className="spinner" /> Cargando…</div>
      ) : (
        <div className="table-wrap">
          <table>
  <thead>
    <tr>
      <th>ID</th>
      <th>Producto</th>
      <th>Categoría</th>
      <th>Precio</th>
      <th>Stock</th>
      <th>Acciones</th>
    </tr>
  </thead>
  <tbody>
    {(!filtered || filtered.length === 0) ? (
      <tr>
        {/* Cambiado colSpan de 7 a 6 */}
        <td colSpan={6}>
          <div className="empty-state">📦 Sin productos</div>
        </td>
      </tr>
    ) : filtered.map((p) => (
      <tr key={p.productoID}>
        <td>{p.productoID}</td>
        <td><strong>{p.nombreProducto}</strong></td>
        <td><span className="badge badge-blue">{p.nombreCategoria}</span></td>
        {/* Aquí eliminé la celda de nombreProveedor que faltaba en tu código original */}
        <td>${parseFloat(p.precio).toLocaleString("es-MX", { minimumFractionDigits: 2 })}</td>
        <td>{stockBadge(p.stock)}</td>
        <td>
          <button className="btn btn-ghost btn-sm" onClick={() => openEdit(p)}>✏️ Editar</button>
          <button className="btn btn-danger btn-sm" onClick={() => window.confirm("¿Eliminar?") && remove(p.productoID)}>🗑️</button>
        </td>
      </tr>
    ))}
  </tbody>
</table>
        </div>
      )}

        
      {modal === "form" && (
        <Modal title={editId ? "Editar Producto" : "Nuevo Producto"} onClose={() => setModal(null)} footer={
          <>
            <button className="btn btn-ghost" onClick={() => setModal(null)}>Cancelar</button>
            <button type="submit" form="producto-form" className="btn btn-primary" disabled={saving}>{saving ? "Guardando..." : "Guardar"}</button>
          </>
        }>
          <form id="producto-form" onSubmit={handleSubmit}>
            <div className="form-group"><label>Nombre</label><input name="nombreProducto" value={form.nombreProducto} onChange={handleChange} required className="form-input" /></div>
            <div className="form-group"><label>Descripción</label><textarea name="descripcion" value={form.descripcion} onChange={handleChange} className="form-textarea" /></div>
            <div className="form-group"><label>Precio</label><input name="precio" type="number" value={form.precio} onChange={handleChange} required className="form-input" /></div>
            <div className="form-group"><label>Stock</label><input name="stock" type="number" value={form.stock} onChange={handleChange} required className="form-input" /></div>
            <div className="form-group"><label>Categoría</label><select name="categoriaID" value={form.categoriaID} onChange={handleChange} required className="form-select"><option value="">Seleccionar...</option>{categorias.map(c => <option key={c.categoriaID} value={c.categoriaID}>{c.nombreCategoria}</option>)}</select></div>
            <div className="form-group"><label>Proveedor</label><select name="proveedorID" value={form.proveedorID} onChange={handleChange} required className="form-select"><option value="">Seleccionar...</option>{proveedores.map(p => <option key={p.proveedorID} value={p.proveedorID}>{p.nombreProveedor}</option>)}</select></div>
          </form>
        </Modal>
      )}
    </div>
  );
}