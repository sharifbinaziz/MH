import axios from "axios";

// Opened by double-clicking dist/index.html (file://) -> talk to the local backend.
// Served by the backend or Vite -> use the configured URL.
const baseURL =
  window.location.protocol === "file:"
    ? "http://localhost:5000/api"
    : import.meta.env.VITE_API_URL || "http://localhost:5000/api";

const api = axios.create({ baseURL });

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("accessToken");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export default api;
