import axios from "axios";

import { definirFlash } from "../utils/flash.js";

const api = axios.create({
  baseURL: "/api",
});

function messageDErreur(error) {
  const payload = error.response?.data;
  return payload?.error?.message || payload?.message || "Erreur serveur";
}

function signalerErreur(message) {
  window.dispatchEvent(
    new CustomEvent("geoassist:error", { detail: message })
  );
}
 
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");

  if (token) {
    config.headers = config.headers || {};
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem("token");
      localStorage.removeItem("user");

      if (!window.location.pathname.startsWith("/login")) {
        definirFlash(
          "Votre session a expiré, merci de vous reconnecter.",
          "info"
        );
 
        window.dispatchEvent(new CustomEvent("geoassist:unauthorized"));
      }
    } else if (error.response) { 
      if (!error.config?.skipGlobalError) {
        signalerErreur(messageDErreur(error));
      }
    }

    return Promise.reject(error);
  }
);

export default api;
