import axios from "axios";

// On Cloudflare the website and the API are on the same domain, so "/api" is enough.
// (For local development, vite.config.js forwards /api to the Worker on port 8787.)
const baseURL = import.meta.env.VITE_API_URL || "/api";

const api = axios.create({ baseURL });

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("accessToken");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// The access token lives 30 minutes. When the server says 401, get a new one with the refresh token
// (once), repeat the request, and only send the user to the login page if that also fails.
let refreshing = null;
api.interceptors.response.use(
  (res) => res,
  async (error) => {
    const original = error.config;
    const refreshToken = localStorage.getItem("refreshToken");
    const isAuthCall = original?.url?.includes("/login") || original?.url?.includes("/auth/refresh");

    if (error.response?.status === 401 && refreshToken && original && !original._retried && !isAuthCall) {
      original._retried = true;
      try {
        refreshing = refreshing || axios.post(`${baseURL}/auth/refresh`, { refreshToken }).finally(() => (refreshing = null));
        const { data } = await refreshing;
        localStorage.setItem("accessToken", data.accessToken);
        original.headers.Authorization = `Bearer ${data.accessToken}`;
        return api(original);
      } catch {
        localStorage.clear();
        window.location.href = "/login";
      }
    }
    return Promise.reject(error);
  }
);

export default api;
