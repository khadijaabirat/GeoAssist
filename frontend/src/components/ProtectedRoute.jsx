import React, { useState } from "react";
import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import ErrorBanner from "./ErrorBanner";

export default function ProtectedRoute({\n  allowedRoles = ["client", "technicien"]\n}) {\n  const { user, loading, isAuthenticated } = useAuth();\n  const [error, setError] = useState("");\n\n  if (loading) return <div>Chargement...</div>;\n  if (!isAuthenticated) return <Navigate to=\"/login\" replace />;\n  if (!allowedRoles.includes(user.role)) return <Navigate to=\"/login\" replace />;\n\n  return (\n    <>\n      {error && <ErrorBanner error={error} onClose={() => setError("")} />}\n      <Outlet />\n    </>\n);","success":true}