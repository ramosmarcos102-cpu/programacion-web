import { useState, useCallback } from "react";
import { useFetch }    from "../hooks/useFetch";
import { useMutation } from "../hooks/useMutation";
import { useSearch }   from "../hooks/useSearch";
import { inventarioApi, productosApi } from "../api/services";
import Modal from "../components/Modal";

const EMPTY = {
  productoID: "",
  tipoMovimiento: "Entrada",
  cantidad: "",
  fechaMovimiento: new Date().toISOString().slice(0, 16),
  motivo: "",
};

const TIPO_BADGE = {
  Entrada: "badge-green",
  Salida:  "badge-red",
  Ajuste:  "badge-yellow",
};

export default function Inventario() {
  const { data: movimientos, loading, error, refetch } = useFetch(useCallback(() => inventarioApi.getAll(), []));
  const { data: productos } = useFetch(useCallback(() => productosApi.getAll(), []));

  const { query, setQuery, filtered } = useSearch(movimientos, ["nombreProducto", "tipoMovimiento", "motivo"]);

  const [modal, setModal]   = useState(false);
  const [form, setForm]     = useState(EMPTY);
  const [feedback, setFeedback] = useState(null);

  const notify = (msg, type = "success") => {
    setFeedback({ msg, type });
    setTimeout(() => setFeedback(null), 3000);
  };

  const { mutate: save, loading: saving } = useMutation(
    useCallback((data) => inventarioApi.create(data), []),
    {
      onSuccess: () => { setModal(false); refetch(); notify("Movimiento registrado"); },
      onError:   (e) => notify(e, "error"),
    }
  );

  const { mutate: remove } = useMutation(
    useCallback((id) => inventarioApi.delete(id), []),
    { onSuccess: () => { refetch(); notify("Movimiento eliminado"); }, onError: (e) => notify(e, "error") }
  );

  const handleChange = (e) => setForm((p) => ({ ...p, [e.target.name]: e.target.value }));

  const handleSubmit = (e) => {
    e.preventDefault();
    save({
  productoID: parseInt(form.productoID, 10), // Asegúrate que sea int
  tipoMovimiento: form.tipoMovimiento,
  cantidad: parseInt(form.cantidad, 10),     // Asegúrate que sea int
  fechaMovimiento: new Date(form.fechaMovimiento).toISOString(),
  motivo: form.motivo,
});
  };

  const entradas = movimientos.filter((m) => m.tipoMovimiento === "Entrada").reduce((s, m) => s + (m.cantidad || 0), 0);
  const salidas  = movimientos.filter((m) => m.tipoMovimiento === "Salida").reduce((s, m) => s + (m.cantidad || 0), 0);

  return (
    <div>
      {feedback && <div className={`alert alert-${feedback.type}`}>{feedback.msg}</div>}

      <div className="stats-row">
        <div className="stat-card">
          <div className="stat-value">{movimientos.length}</div>
          <div className="stat-label">Movimientos</div>
        </div>
        <div className="stat-card">
          <div className="stat-value" style={{ color: "var(--success)" }}>+{entradas}</div>
          <div className="stat-label">Total Entradas</div>
        </div>
        <div className="stat-card">
          <div className="stat-value" style={{ color: "var(--danger)" }}>-{salidas}</div>
          <div className="stat-label">Total Salidas</div>
        </div>
      </div>

      <div className="toolbar">
        <input className="search-input" placeholder="Buscar movimiento…" value={query} onChange={(e) => setQuery(e.target.value)} />
        <button className="btn btn-primary" onClick={() => { setForm(EMPTY); setModal(true); }}>+ Registrar Movimiento</button>
      </div>

      {loading ? (
        <div className="loading-center"><div className="spinner" /> Cargando…</div>
      ) : error ? (
        <div className="alert alert-error">{error}</div>
      ) : (
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>ID</th><th>Producto</th><th>Tipo</th><th>Cantidad</th><th>Fecha</th><th>Motivo</th><th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr><td colSpan={7}><div className="empty-state"><div className="empty-icon">📊</div>Sin movimientos</div></td></tr>
              ) : filtered.map((m) => (
                <tr key={m.movimientoID}>
                  <td style={{ color: "var(--text-muted)" }}>#{m.movimientoID}</td>
                  <td><strong>{m.nombreProducto}</strong></td>
                  <td><span className={`badge ${TIPO_BADGE[m.tipoMovimiento] || "badge-blue"}`}>{m.tipoMovimiento}</span></td>
                  <td>{m.tipoMovimiento === "Salida" ? `-${m.cantidad}` : `+${m.cantidad}`}</td>
                  <td style={{ color: "var(--text-muted)" }}>{new Date(m.fechaMovimiento).toLocaleString("es-MX")}</td>
                  <td style={{ color: "var(--text-muted)" }}>{m.motivo || "—"}</td>
                  <td>
                    <button className="btn btn-danger btn-sm" onClick={() => window.confirm("¿Eliminar movimiento?") && remove(m.movimientoID)}>🗑️</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {modal && (
        <Modal
          title="Registrar Movimiento"
          onClose={() => setModal(false)}
          footer={
            <>
              <button className="btn btn-ghost" onClick={() => setModal(false)}>Cancelar</button>
              <button type="submit" form="form-inventario" className="btn btn-primary" disabled={saving}>
                {saving ? <span className="spinner" /> : "Registrar"}
              </button>
            </>
          }
        >
          <form id="form-inventario" onSubmit={handleSubmit}>
            <div className="form-group">
              <label className="form-label">Producto</label>
              <select className="form-select" name="productoID" value={form.productoID} onChange={handleChange} required>
                <option value="">Seleccionar…</option>
                {productos.map((p) => (
                  <option key={p.productoID} value={p.productoID}>{p.nombreProducto}</option>
                ))}
              </select>
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
              <div className="form-group">
                <label className="form-label">Tipo</label>
                <select className="form-select" name="tipoMovimiento" value={form.tipoMovimiento} onChange={handleChange}>
                  <option>Entrada</option>
                  <option>Salida</option>
                  <option>Ajuste</option>
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Cantidad</label>
                <input className="form-input" name="cantidad" type="number" min="1" value={form.cantidad} onChange={handleChange} required />
              </div>
            </div>
            <div className="form-group">
              <label className="form-label">Fecha</label>
              <input className="form-input" name="fechaMovimiento" type="datetime-local" value={form.fechaMovimiento} onChange={handleChange} required />
            </div>
            <div className="form-group">
              <label className="form-label">Motivo</label>
              <textarea className="form-textarea" name="motivo" value={form.motivo} onChange={handleChange} placeholder="Descripción del movimiento…" />
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
}
