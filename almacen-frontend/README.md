# Almacén — Frontend React

Frontend para el sistema de gestión de almacén, construido con **React 18 + Vite + Axios**.

## Estructura del proyecto

```
src/
├── api/
│   ├── axiosClient.js     # Instancia de Axios con baseURL e interceptores
│   └── services.js        # Funciones para cada endpoint del API
├── hooks/
│   ├── useFetch.js        # Hook genérico para GET (con loading/error/refetch)
│   ├── useMutation.js     # Hook para POST/PATCH/DELETE (con callbacks)
│   └── useSearch.js       # Hook para filtrado client-side
├── components/
│   └── Modal.jsx          # Modal reutilizable
├── pages/
│   ├── Categorias.jsx
│   ├── Productos.jsx
│   ├── Proveedores.jsx
│   ├── Inventario.jsx
│   └── Pedidos.jsx
├── App.jsx                # Layout principal con sidebar
└── App.css                # Diseño completo (dark mode)
```

## Instalación y uso

```bash
# 1. Instalar dependencias
npm install

# 2. Asegúrate de que el backend (.NET) esté corriendo en http://localhost:5000
#    Si usa otro puerto, edita src/api/axiosClient.js → baseURL

# 3. Iniciar el frontend
npm run dev
# → http://localhost:3000
```

## Endpoints consumidos

| Módulo      | Base URL               |
|-------------|------------------------|
| Categorías  | `GET/POST/PATCH/DELETE /v1/Categoria` |
| Productos   | `GET/POST/PATCH/DELETE /v1/Producto`  |
| Proveedores | `GET/POST/PATCH/DELETE /v1/Proveedor` |
| Inventario  | `GET/POST/DELETE /v1/Inventario`      |
| Pedidos     | `GET/POST/PATCH/DELETE /v1/Pedido`    |

## Cambiar la URL del backend

Edita `src/api/axiosClient.js`:
```js
const api = axios.create({
  baseURL: "http://TU_HOST:PUERTO/v1",
});
```
