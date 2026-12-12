import { createContext, useContext, useEffect, useState } from "react";

import api from "../api/client";

const AuthContext = createContext(null);

function lireUtilisateurStocke() {
  try {
    return JSON.parse(localStorage.getItem("user")) || null;
  } catch {
    return null;
  }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(lireUtilisateurStocke);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const verifierSession = async () => {
      const token = localStorage.getItem("token");

      if (!token) {
        setLoading(false);
        return;
      }

      try {
        const response = await api.get("/auth/me");

        // GET /auth/me renvoie directement le profil (sans enveloppe `user`).
        setUser(response.data);
        localStorage.setItem("user", JSON.stringify(response.data));
      } catch {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        setUser(null);
      } finally {
        setLoading(false);
      }
    };

    verifierSession();
  }, []);

  useEffect(() => {
    function handleUnauthorized() {
      setUser(null);
      setLoading(false);
    }

    window.addEventListener("geoassist:unauthorized", handleUnauthorized);
    return () =>
      window.removeEventListener("geoassist:unauthorized", handleUnauthorized);
  }, []);

  const login = async (email, password) => {
    const response = await api.post("/auth/login", { email, password });
    const { token, user: userData } = response.data;

    localStorage.setItem("token", token);
    localStorage.setItem("user", JSON.stringify(userData));
    setUser(userData);

    return userData;
  };

  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    setUser(null);
  };

  // Recharge le profil courant (position, disponibilité, etc.) après une
  // mise à jour côté API, sans attendre un rechargement de la page.
  const refreshUser = async () => {
    const response = await api.get("/auth/me");
    setUser(response.data);
    localStorage.setItem("user", JSON.stringify(response.data));
    return response.data;
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        login,
        logout,
        loading,
        refreshUser,
        isAuthenticated: Boolean(user),
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth doit être utilisé dans <AuthProvider>.");
  }

  return context;
}
