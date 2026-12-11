import axios from "axios";

const api = axios.create({
  baseURL: "/api",
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && error.response.status === 401) {
      localStorage.removeItem("token");
      localStorage.removeItem("user");
      delete api.defaults.headers.common["Authorization"];
      window.location.href = "/login";
    } else if (error.response) {
      // Store error message for display in ErrorBanner
      window.errorMessage = error.response.data?.message || "Erreur serveur";
    }
    return Promise.reject(error);
  }
);

export default api;
