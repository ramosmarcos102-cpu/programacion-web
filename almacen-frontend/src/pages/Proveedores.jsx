import { useState, useCallback } from "react";
import { useFetch }    from "../hooks/useFetch";
import { useMutation } from "../hooks/useMutation";
import { useSearch }   from "../hooks/useSearch";
import { proveedoresApi } from "../api/services";
import Modal from "../components/Modal";

const EMPTY = { nombreProveedor: "", contacto: "", telefono: "", correo: "", direccion: "" };

export default function Proveedores() {
  const { data: proveedores, loading, error, refetch } = useFetch(
    useCallback(() => proveedoresApi.getAll(), [])
  );
  //console.log("Datos recibidos de la API:", proveedores);

  const { query, setQuery, filtered } = useSearch(proveedores, ["nombreProveedor", "contacto", "correo"]);

  const [modal, setModal]   = useState(null);
  const [form, setForm]     = useState(EMPTY);
  const [editId, setEditId] = useState(null);
  const [feedback, setFeedback] = useState(null);

  const notify = (msg, type = "success") => {
    setFeedback({ msg, type });
    setTimeout(() => setFeedback(null), 3000);
  };

  const { mutate: save, loading: saving } = useMutation(
    useCallback((data) => editId ? proveedoresApi.update(editId, data) : proveedoresApi.create(data), [editId]),
    {
      onSuccess: () => { setModal(null); refetch(); notify(editId ? "Proveedor actualizado" : "Proveedor creado"); },
      onError:   (e) => notify(e, "error"),
    }
  );

  const { mutate: remove } = useMutation(
    useCallback((id) => proveedoresApi.delete(id), []),
    { onSuccess: () => { refetch(); notify("Proveedor eliminado"); }, onError: (e) => notify(e, "error") }
  );

  const openCreate = () => { setForm(EMPTY); setEditId(null); setModal("form"); };

  // FIX: usar proveedorID (camelCase que devuelve el backend)
  const openEdit = (p) => {
    setForm({
      nombreProveedor: p.nombreProveedor,
      contacto:  p.contacto  || "",
      telefono:  p.telefono  || "",
      correo:    p.correo    || "",
      direccion: p.direccion || "",
    });
    setEditId(p.proveedorID);
    setModal("form");
  };

  const handleChange = (e) => setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  const handleSubmit = (e) => { e.preventDefault(); save(form); };

  return (
    <div>
      {feedback && <div className={`alert alert-${feedback.type}`}>{feedback.msg}</div>}
      <div className="toolbar">
        <input className="search-input" placeholder="Buscar proveedor…" value={query} onChange={(e) => setQuery(e.target.value)} />
        <button className="btn btn-primary" onClick={openCreate}>+ Nuevo Proveedor</button>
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
                <th>ID</th><th>Nombre</th><th>Contacto</th><th>Teléfono</th><th>Correo</th><th>Dirección</th><th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr><td colSpan={7}><div className="empty-state"><div className="empty-icon">🏭</div>Sin resultados</div></td></tr>
              ) : filtered.map((p) => (
                <tr key={p.proveedorID}>
                  <td style={{ color: "var(--text-muted)" }}>{p.proveedorID}</td>
                  <td><strong>{p.nombreProveedor}</strong></td>
                  <td>{p.contacto || "—"}</td>
                  <td>{p.telefono || "—"}</td>
                  <td>{p.correo || "—"}</td>
                  <td style={{ maxWidth: 180, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{p.direccion || "—"}</td>
                  <td>
                    <div className="actions-cell">
                      <button className="btn btn-ghost btn-sm" onClick={() => openEdit(p)}>✏️ Editar</button>
                      <button className="btn btn-danger btn-sm" onClick={() => window.confirm("¿Eliminar proveedor?") && remove(p.proveedorID)}>🗑️</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {modal === "form" && (
        <Modal
          title={editId ? "Editar Proveedor" : "Nuevo Proveedor"}
          onClose={() => setModal(null)}
          footer={
            <>
              <button className="btn btn-ghost" onClick={() => setModal(null)}>Cancelar</button>
              <button type="submit" form="proveedor-form" className="btn btn-primary" disabled={saving}>
                {saving ? <span className="spinner" /> : (editId ? "Guardar cambios" : "Crear")}
              </button>
            </>
          }
        >
          <form id="proveedor-form" onSubmit={handleSubmit}>
            {[
              { name: "nombreProveedor", label: "Nombre", required: true },
              { name: "contacto",        label: "Contacto" },
              { name: "telefono",        label: "Teléfono" },
              { name: "correo",          label: "Correo electrónico", type: "email" },
            ].map(({ name, label, type = "text", required = false }) => (
              <div className="form-group" key={name}>
                <label className="form-label">{label}</label>
                <input className="form-input" name={name} type={type} value={form[name]} onChange={handleChange} required={required} />
              </div>
            ))}
            <div className="form-group">
              <label className="form-label">Dirección</label>
              <textarea className="form-textarea" name="direccion" value={form.direccion} onChange={handleChange} />
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
}
