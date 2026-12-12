import { Navigate } from "react-router-dom";

import { useAuth } from "../context/AuthContext.jsx";

export default function HomeRedirect() {
  const { user } = useAuth();
  const destination =
    user?.role === "technicien" ? "/technicien/missions" : "/client/sites";

  return <Navigate to={destination} replace />;
}
