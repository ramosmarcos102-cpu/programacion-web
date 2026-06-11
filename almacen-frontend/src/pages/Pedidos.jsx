import { useState, useCallback } from "react";
import { useFetch } from "../hooks/useFetch";
import { useMutation } from "../hooks/useMutation";
import { useSearch } from "../hooks/useSearch";
import { pedidosApi, proveedoresApi, productosApi } from "../api/services";
import Modal from "../components/Modal";

const EMPTY_PEDIDO = {
  proveedorID: "",
  fechaPedido: new Date().toISOString().slice(0, 16),
  fechaEntrega: "",
  estado: "Pendiente",
  observaciones: "",
};
const EMPTY_DETALLE = { productoID: "", cantidad: "", precioUnitario: "" };

const ESTADO_BADGE = { Pendiente: "badge-yellow", Recibido: "badge-green", Cancelado: "badge-red" };

export default function Pedidos() {
  // 1. Obtenemos refetch de pedidos y refetchProductos de productos
  const { data: pedidos, loading, error, refetch } = useFetch(useCallback(() => pedidosApi.getAll(), []));
  const { data: proveedores } = useFetch(useCallback(() => proveedoresApi.getAll(), []));
  const { data: productos, refetch: refetchProductos } = useFetch(useCallback(() => productosApi.getAll(), []));

  const { query, setQuery, filtered } = useSearch(pedidos, ["estado", "observaciones"]);

  const [modal, setModal] = useState(null);
  const [selectedPedido, setSelectedPedido] = useState(null);
  const [detalles, setDetalles] = useState([]);
  const [form, setForm] = useState(EMPTY_PEDIDO);
  const [detalleForm, setDetalleForm] = useState(EMPTY_DETALLE);
  const [nuevoEstado, setNuevoEstado] = useState("");
  const [feedback, setFeedback] = useState(null);

  const notify = (msg, type = "success") => {
    setFeedback({ msg, type });
    setTimeout(() => setFeedback(null), 3000);
  };

  const { mutate: createPedido, loading: creating } = useMutation(
    useCallback((data) => pedidosApi.create(data), []),
    { onSuccess: () => { setModal(null); refetch(); notify("Pedido creado"); }, onError: (e) => notify(e, "error") }
  );

  const [estadoPedidoId, setEstadoPedidoId] = useState(null);
  const { mutate: updateEstado, loading: updating } = useMutation(
    useCallback((data) => pedidosApi.update(estadoPedidoId, data), [estadoPedidoId]),
    { onSuccess: () => { setModal(null); refetch(); notify("Estado actualizado"); }, onError: (e) => notify(e, "error") }
  );

  const { mutate: deletePedido } = useMutation(
    useCallback((id) => pedidosApi.delete(id), []),
    { onSuccess: () => { refetch(); notify("Pedido eliminado"); }, onError: (e) => notify(e, "error") }
  );

  // 2. Aquí está la corrección: 'loading' se nombra 'addingDetalle' para evitar el error de referencia
  const { mutate: addDetalle, loading: addingDetalle } = useMutation(
    (data) => pedidosApi.createDetalle(data),
    {
      onSuccess: () => {
        notify("Detalle agregado y stock actualizado");
        // 3. Usamos los refetch declarados al inicio
        refetch();         // Refresca la tabla de pedidos
        refetchProductos(); // Refresca la tabla de productos
        setModal("detalle");
        loadDetalles(selectedPedido.pedidoID); // Actualiza la lista de detalles del modal
      },
      onError: (e) => notify("Error al guardar: " + e, "error")
    }
  );

  const loadDetalles = useCallback(async (id) => {
    try {
      const res = await pedidosApi.getDetalles(id);
      setDetalles(res.data);
    } catch { setDetalles([]); }
  }, []);

  const openDetalle = (pedido) => {
    setSelectedPedido(pedido);
    loadDetalles(pedido.pedidoID);
    setModal("detalle");
  };

  const openEstado = (pedido) => {
    setSelectedPedido(pedido);
    setEstadoPedidoId(pedido.pedidoID);
    setNuevoEstado(pedido.estado);
    setModal("estado");
  };

  const handleChange = (e) => setForm((p) => ({ ...p, [e.target.name]: e.target.value }));
  const handleDetalleChange = (e) => setDetalleForm((p) => ({ ...p, [e.target.name]: e.target.value }));

  const handleCreatePedido = (e) => {
    e.preventDefault();
    createPedido({
      proveedorID: parseInt(form.proveedorID),
      fechaPedido: new Date(form.fechaPedido).toISOString(),
      fechaEntrega: form.fechaEntrega ? new Date(form.fechaEntrega).toISOString() : null,
      estado: form.estado,
      observaciones: form.observaciones,
    });
  };

  const handleAddDetalle = (e) => {
    e.preventDefault();
    addDetalle({
      pedidoID: selectedPedido.pedidoID,
      productoID: parseInt(detalleForm.productoID),
      cantidad: parseInt(detalleForm.cantidad),
      precioUnitario: parseFloat(detalleForm.precioUnitario),
    });
  };

  const pendientes = pedidos.filter((p) => p.estado === "Pendiente").length;
  const recibidos = pedidos.filter((p) => p.estado === "Recibido").length;

  return (
    <div>
      {feedback && <div className={`alert alert-${feedback.type}`}>{feedback.msg}</div>}

      <div className="stats-row">
        <div className="stat-card"><div className="stat-value">{pedidos.length}</div><div className="stat-label">Pedidos</div></div>
        <div className="stat-card"><div className="stat-value" style={{ color: "var(--warning)" }}>{pendientes}</div><div className="stat-label">Pendientes</div></div>
        <div className="stat-card"><div className="stat-value" style={{ color: "var(--success)" }}>{recibidos}</div><div className="stat-label">Recibidos</div></div>
      </div>

      <div className="toolbar">
        <input className="search-input" placeholder="Buscar pedido…" value={query} onChange={(e) => setQuery(e.target.value)} />
        <button className="btn btn-primary" onClick={() => { setForm(EMPTY_PEDIDO); setModal("create"); }}>+ Nuevo Pedido</button>
      </div>

      {loading ? (
        <div className="loading-center"><div className="spinner" /> Cargando…</div>
      ) : error ? (
        <div className="alert alert-error">{error}</div>
      ) : (
        <div className="table-wrap">
          <table>
            <thead>
              <tr><th>ID</th><th>Proveedor</th><th>Fecha Pedido</th><th>Fecha Entrega</th><th>Estado</th><th>Observaciones</th><th>Acciones</th></tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr><td colSpan={7}><div className="empty-state"><div className="empty-icon">🛒</div>Sin pedidos</div></td></tr>
              ) : filtered.map((p) => {
                // FIX: buscar proveedor por camelCase
                const prv = proveedores.find((v) => v.proveedorID === p.proveedorID);
                
                return (
                  <tr key={p.pedidoID}>
                    <td style={{ color: "var(--text-muted)" }}>{p.pedidoID}</td>
                    <td><strong>{prv?.nombreProveedor || `${p.proveedorID}`}</strong></td>
                    <td>{new Date(p.fechaPedido).toLocaleDateString("es-MX")}</td>
                    <td style={{ color: "var(--text-muted)" }}>{p.fechaEntrega ? new Date(p.fechaEntrega).toLocaleDateString("es-MX") : "—"}</td>
                    <td><span className={`badge ${ESTADO_BADGE[p.estado] || "badge-blue"}`}>{p.estado}</span></td>
                    <td style={{ color: "var(--text-muted)", maxWidth: 160, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{p.observaciones || "—"}</td>
                    <td>
                      <div className="actions-cell">
                        <button className="btn btn-ghost btn-sm" onClick={() => openDetalle(p)}>📋 Detalles</button>
                        <button className="btn btn-ghost btn-sm" onClick={() => openEstado(p)}>🔄</button>
                        <button className="btn btn-danger btn-sm" onClick={() => window.confirm("¿Eliminar pedido?") && deletePedido(p.pedidoID)}>🗑️</button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* Modal crear pedido */}
      {modal === "create" && (
        <Modal title="Nuevo Pedido" onClose={() => setModal(null)} footer={
          <>
            <button className="btn btn-ghost" onClick={() => setModal(null)}>Cancelar</button>
            <button type="submit" form="pedido-form" className="btn btn-primary" disabled={creating}>
              {creating ? <span className="spinner" /> : "Crear Pedido"}
            </button>
          </>
        }>
          <form id="pedido-form" onSubmit={handleCreatePedido}>
            <div className="form-group">
              <label className="form-label">Proveedor</label>
              <select className="form-select" name="proveedorID" value={form.proveedorID} onChange={handleChange} required>
                <option value="">Seleccionar…</option>
                {proveedores.map((p) => <option key={p.proveedorID} value={p.proveedorID}>{p.nombreProveedor}</option>)}
              </select>
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
              <div className="form-group">
                <label className="form-label">Fecha Pedido</label>
                <input className="form-input" name="fechaPedido" type="datetime-local" value={form.fechaPedido} onChange={handleChange} required />
              </div>
              <div className="form-group">
                <label className="form-label">Fecha Entrega (opcional)</label>
                <input className="form-input" name="fechaEntrega" type="datetime-local" value={form.fechaEntrega} onChange={handleChange} />
              </div>
            </div>
            <div className="form-group">
              <label className="form-label">Estado</label>
              <select className="form-select" name="estado" value={form.estado} onChange={handleChange}>
                <option>Pendiente</option><option>Recibido</option><option>Cancelado</option>
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Observaciones</label>
              <textarea className="form-textarea" name="observaciones" value={form.observaciones} onChange={handleChange} />
            </div>
          </form>
        </Modal>
      )}

      {/* Modal detalles */}
      {modal === "detalle" && selectedPedido && (
        <Modal title={`Detalles — Pedido ${selectedPedido.pedidoID}`} onClose={() => setModal(null)} footer={
          <button className="btn btn-primary" onClick={() => { setDetalleForm(EMPTY_DETALLE); setModal("detalle-add"); }}>+ Agregar artículo</button>
        }>
          {detalles.length === 0 ? (
            <div className="empty-state"><div className="empty-icon">📋</div>Sin artículos aún</div>
          ) : (
            <div className="table-wrap">
              <table>
                <thead><tr><th>Producto</th><th>Cantidad</th><th>Precio Unit.</th><th>Subtotal</th></tr></thead>
                <tbody>
                  {detalles.map((d, i) => (
                    <tr key={d.detallePedidoID || i}>
                      <td>{d.nombreProducto || `${d.productoID}`}</td>
                      <td>{d.cantidad}</td>
                      <td>${parseFloat(d.precioUnitario).toLocaleString("es-MX", { minimumFractionDigits: 2 })}</td>
                      <td><strong>${(d.cantidad * d.precioUnitario).toLocaleString("es-MX", { minimumFractionDigits: 2 })}</strong></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Modal>
      )}

      {/* Modal agregar detalle */}
      {modal === "detalle-add" && (
        <Modal title="Agregar Artículo" onClose={() => setModal("detalle")} footer={
          <>
            <button className="btn btn-ghost" onClick={() => setModal("detalle")}>Cancelar</button>
            <button type="submit" form="detalle-form" className="btn btn-primary" disabled={addingDetalle}>
              {addingDetalle ? <span className="spinner" /> : "Agregar"}
            </button>
          </>
        }>
          <form id="detalle-form" onSubmit={handleAddDetalle}>
            <div className="form-group">
              <label className="form-label">Producto</label>
              <select className="form-select" name="productoID" value={detalleForm.productoID} onChange={handleDetalleChange} required>
                <option value="">Seleccionar…</option>
                {productos.map((p) => <option key={p.productoID} value={p.productoID}>{p.nombreProducto}</option>)}
              </select>
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
              <div className="form-group">
                <label className="form-label">Cantidad</label>
                <input className="form-input" name="cantidad" type="number" min="1" value={detalleForm.cantidad} onChange={handleDetalleChange} required />
              </div>
              <div className="form-group">
                <label className="form-label">Precio Unitario</label>
                <input className="form-input" name="precioUnitario" type="number" step="0.01" min="0" value={detalleForm.precioUnitario} onChange={handleDetalleChange} required />
              </div>
            </div>
          </form>
        </Modal>
      )}

      {/* Modal cambiar estado */}
      {modal === "estado" && selectedPedido && (
        <Modal title={`Cambiar Estado — Pedido ${selectedPedido.pedidoID}`} onClose={() => setModal(null)} footer={
          <>
            <button className="btn btn-ghost" onClick={() => setModal(null)}>Cancelar</button>
            <button
              className="btn btn-primary"
              onClick={() => updateEstado({ ...selectedPedido, estado: nuevoEstado })}
              disabled={updating}
            >
              {updating ? <span className="spinner" /> : "Guardar Estado"}
            </button>
          </>
        }>
          <div className="form-group">
            <label className="form-label">Estado</label>
            <select className="form-select" value={nuevoEstado} onChange={(e) => setNuevoEstado(e.target.value)}>
              <option>Pendiente</option><option>Recibido</option><option>Cancelado</option>
            </select>
          </div>
        </Modal>
      )}
    </div>
  );
}
