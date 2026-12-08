import axios from "axios";

const TOKEN_KEY = "geoassist_token";
const USER_KEY = "geoassist_user";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "/api",
  timeout: 15000,
  headers: { "Content-Type": "application/json" },
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem(TOKEN_KEY);
      localStorage.removeItem(USER_KEY);
      window.dispatchEvent(new Event("geoassist:unauthorized"));
    }
    return Promise.reject(error);
  }
);

export default api;
