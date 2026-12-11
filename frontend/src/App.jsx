import { Navigate, Route, Routes } from "react-router-dom";

import Layout from "./components/Layout.jsx";
import ProtectedRoute from "./components/ProtectedRoute.jsx";
import HomeRedirect from "./pages/HomeRedirect.jsx";
import LoginPage from "./pages/LoginPage.jsx";
import NotFoundPage from "./pages/NotFoundPage.jsx";

import ClientSitesPage from "./pages/client/ClientSitesPage.jsx";
import ClientInterventionsPage from "./pages/client/ClientInterventionsPage.jsx";
import ClientInterventionDetailPage from "./pages/client/ClientInterventionDetailPage.jsx";
import ClientStatsPage from "./pages/client/ClientStatsPage.jsx";

import TechnicienPositionPage from "./pages/technicien/TechnicienPositionPage.jsx";
import TechnicienProximityPage from "./pages/technicien/TechnicienProximityPage.jsx";
import TechnicienMissionsPage from "./pages/technicien/TechnicienMissionsPage.jsx";
import TechnicienMissionDetailPage from "./pages/technicien/TechnicienMissionDetailPage.jsx";

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />

      <Route element={<ProtectedRoute />}>
        <Route element={<Layout />}>
          <Route index element={<HomeRedirect />} />

          <Route
            path="client"
            element={<ProtectedRoute allowedRoles={["client"]} />}
          >
            <Route index element={<Navigate to="sites" replace />} />
            <Route path="sites" element={<ClientSitesPage />} />
            <Route path="interventions" element={<ClientInterventionsPage />} />
            <Route
              path="interventions/:id"
              element={<ClientInterventionDetailPage />}
            />
            <Route path="statistiques" element={<ClientStatsPage />} />
          </Route>

          <Route
            path="technicien"
            element={<ProtectedRoute allowedRoles={["technicien"]} />}
          >
            <Route index element={<Navigate to="missions" replace />} />
            <Route path="position" element={<TechnicienPositionPage />} />
            <Route path="proximite" element={<TechnicienProximityPage />} />
            <Route path="missions" element={<TechnicienMissionsPage />} />
            <Route
              path="missions/:id"
              element={<TechnicienMissionDetailPage />}
            />
          </Route>
        </Route>
      </Route>

      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
}
