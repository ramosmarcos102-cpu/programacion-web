import { useState, useCallback } from "react";
import { useFetch }    from "../hooks/useFetch";
import { useMutation } from "../hooks/useMutation";
import { useSearch }   from "../hooks/useSearch";
import { categoriasApi } from "../api/services";
import Modal from "../components/Modal";

const EMPTY = { nombreCategoria: "", descripcion: "" };

export default function Categorias() {
  const { data: categorias, loading, error, refetch } = useFetch(
    useCallback(() => categoriasApi.getAll(), [])
  );

  const { query, setQuery, filtered } = useSearch(categorias, ["nombreCategoria", "descripcion"]);

  const [modal, setModal]   = useState(null);
  const [form, setForm]     = useState(EMPTY);
  const [editId, setEditId] = useState(null);
  const [feedback, setFeedback] = useState(null);

  const notify = (msg, type = "success") => {
    setFeedback({ msg, type });
    setTimeout(() => setFeedback(null), 3000);
  };

  const { mutate: save, loading: saving } = useMutation(
    useCallback(
      (data) => editId ? categoriasApi.update(editId, data) : categoriasApi.create(data),
      [editId]
    ),
    {
      onSuccess: () => { setModal(null); refetch(); notify(editId ? "Categoría actualizada" : "Categoría creada"); },
      onError:   (e) => notify(e, "error"),
    }
  );

  const { mutate: remove } = useMutation(
    useCallback((id) => categoriasApi.delete(id), []),
    {
      onSuccess: () => { refetch(); notify("Categoría eliminada"); },
      onError:   (e) => notify(e, "error"),
    }
  );

  // FIX: usar categoriaID (el que devuelve el backend en camelCase)
  const openEdit = (cat) => {
    setForm({ nombreCategoria: cat.nombreCategoria, descripcion: cat.descripcion || "" });
    setEditId(cat.categoriaID);
    setModal("form");
  };

  const openCreate = () => {
    setForm(EMPTY);
    setEditId(null);
    setModal("form");
  };

  const handleChange = (e) => setForm((p) => ({ ...p, [e.target.name]: e.target.value }));
  const handleSubmit = (e) => { e.preventDefault(); save(form); };

  return (
    <div>
      {feedback && <div className={`alert alert-${feedback.type}`}>{feedback.msg}</div>}

      <div className="toolbar">
        <input className="search-input" placeholder="Buscar categoría…" value={query} onChange={(e) => setQuery(e.target.value)} />
        <button className="btn btn-primary" onClick={openCreate}>+ Nueva Categoría</button>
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
                <th>ID</th>
                <th>Nombre</th>
                <th>Descripción</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr><td colSpan={4}><div className="empty-state"><div className="empty-icon">🏷️</div>Sin resultados</div></td></tr>
              ) : filtered.map((cat) => (
                <tr key={cat.categoriaID}>
                  <td style={{ color: "var(--text-muted)" }}>#{cat.categoriaID}</td>
                  <td><strong>{cat.nombreCategoria}</strong></td>
                  <td style={{ color: "var(--text-muted)" }}>{cat.descripcion || "—"}</td>
                  <td>
                    <div className="actions-cell">
                      <button className="btn btn-ghost btn-sm" onClick={() => openEdit(cat)}>✏️ Editar</button>
                      <button className="btn btn-danger btn-sm" onClick={() => window.confirm("¿Eliminar esta categoría?") && remove(cat.categoriaID)}>🗑️</button>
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
          title={editId ? "Editar Categoría" : "Nueva Categoría"}
          onClose={() => setModal(null)}
          footer={
            <>
              <button className="btn btn-ghost" onClick={() => setModal(null)}>Cancelar</button>
              <button type="submit" form="categoria-form" className="btn btn-primary" disabled={saving}>
                {saving ? <span className="spinner" /> : (editId ? "Guardar cambios" : "Crear")}
              </button>
            </>
          }
        >
          <form id="categoria-form" onSubmit={handleSubmit}>
            <div className="form-group">
              <label className="form-label">Nombre</label>
              <input className="form-input" name="nombreCategoria" value={form.nombreCategoria} onChange={handleChange} required />
            </div>
            <div className="form-group">
              <label className="form-label">Descripción</label>
              <textarea className="form-textarea" name="descripcion" value={form.descripcion} onChange={handleChange} />
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
}
