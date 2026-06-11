import axios from "axios";

const api = axios.create({
  baseURL: "https://localhost:60132", // <-- ¡Este es el puerto correcto y seguro!
  headers: { "Content-Type": "application/json" },
});

// Interceptor para manejo de errores global
api.interceptors.response.use(
  (res) => res,
  (err) => {
    const msg =
      err.response?.data?.message ||
      err.response?.data ||
      err.message ||
      "Error desconocido";
    return Promise.reject(new Error(typeof msg === "string" ? msg : JSON.stringify(msg)));
  }
);

export default api;