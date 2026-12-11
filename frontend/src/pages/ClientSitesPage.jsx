import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { getSites } from "../services/site.service";
import { Toast } from "../components/Toast";
import { ErrorBanner } from "../components/ErrorBanner";

export default function ClientSitesPage() {
  const { user } = useAuth();
  const [sites, setSites] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const loadSites = async () => {
    setLoading(true);
    setError("");
    try {
      const response = await api.get("/api/sites");
      setSites(response.data);
    } catch (err) {
      setError("Impossible de charger les sites");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadSites();
  }, []);

  return (
    <div style={{ padding: "2rem", maxWidth: "800px", margin: "0 auto" }}>
      <ErrorBanner error={window.errorMessage} />
      <Toast />
      <h2>Mes Sites</h2>
      
      {loading ? (
        <div style={{ textAlign: "center", padding: "2rem" }}>
          <div style={{ width: "50px", height: "50px", margin: "0 auto" }}>
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="50"
              height="50"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
            >
              <circle cx="12" cy="12" r="10" />
              <path
                d="M4 12a16 16 0 0116-16H16"
                strokeWidth="1.5"
                strokeLinecap="round"
              />
            </svg>
          </div>
          <span>Chargement des sites...</span>
        </div>
      ) : (
        <div>
          {sites.length === 0
            ? <p>Aucun site trouvé. <a href="/client/creer">Créer votre premier site</a></p>
            : sites.map((site) => (
              <div key={site._id} style={{ marginBottom: "1rem", padding: "0.5rem", borderRadius: "4px" }}>
                <h4>{site.nom}</h4>
                <p>{site.adresse}</p>
                <small>Secteur: {site.secteur?.libelle}</small>
              </div>
            )}
        )}
      </div>
    </div>
  );
}
EOF
EOF