import api from "./axiosClient";

// ── Categorías ──────────────────────────────────────────
export const categoriasApi = {
  getAll:   ()         => api.get("/v1/Categoria/GetAllCategorias"),
  getById:  (id)       => api.get(`/v1/Categoria/${id}`),
  create:   (data)     => api.post("/v1/Categoria/PostCategoria", data),
  update:   (id, data) => api.patch(`/v1/Categoria/${id}`, data), 
  delete:   (id)       => api.delete(`/v1/Categoria/${id}`),
};

// ── Productos ───────────────────────────────────────────
export const productosApi = {
  // Quitamos los nombres de los métodos del backend
  getAll:   ()           => api.get("/v1/producto"),
  getById:  (id)         => api.get(`/v1/producto/${id}`),
  create:   (data)       => api.post("/v1/producto", data),
  update:   (id, data)   => api.patch(`/v1/producto/${id}`, data), 
  delete:   (id)         => api.delete(`/v1/producto/${id}`),
};

// ── Proveedores ─────────────────────────────────────────
export const proveedoresApi = {
  getAll:   ()         => api.get("/v1/Proveedor/GetAllProveedores"),
  getById:  (id)       => api.get(`/v1/Proveedor/${id}`),
  create:   (data)     => api.post("/v1/Proveedor/PostProveedor", data),
  update:   (id, data) => api.patch(`/v1/Proveedor/${id}`, data), 
  delete:   (id)       => api.delete(`/v1/Proveedor/${id}`),
};

// ── Inventario ──────────────────────────────────────────
export const inventarioApi = {
  getAll:        ()           => api.get("/v1/Inventario/GetAllMovimientos"),
  getById:       (id)         => api.get(`/v1/Inventario/${id}`),
  getByProducto: (productoId) => api.get(`/v1/Inventario/producto/${productoId}`), // Ajusta si en C# lo nombraste distinto
  create:        (data)       => api.post("/v1/Inventario/PostMovimiento", data),
  delete:        (id)         => api.delete(`/v1/Inventario/${id}`),
};

// ── Pedidos ─────────────────────────────────────────────
export const pedidosApi = {
  getAll:        ()           => api.get("/v1/Pedido/GetAllPedidos"),
  getById:       (id)         => api.get(`/v1/Pedido/${id}`),
  getDetalles:   (id)         => api.get(`/v1/Pedido/${id}/detalles`), // Ajusta si en C# lo nombraste distinto
  create:        (data)       => api.post("/v1/Pedido/PostPedido", data),
  createDetalle: (data)       => api.post("/v1/Pedido/detalle", data),
  update:        (id, data)   => api.patch(`/v1/Pedido/${id}`, data), 
  delete:        (id)         => api.delete(`/v1/Pedido/${id}`),
};