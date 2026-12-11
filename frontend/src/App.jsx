import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";

import LoginPage from "./pages/LoginPage";
import ProtectedRoute from "./components/ProtectedRoute";
import Layout from "./components/Layout";

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
           <Route path="/login" element={<LoginPage />} />

           <Route element={<ProtectedRoute allowedRoles={["client"]} />}>
            <Route element={<Layout />}>
              </Route>
          </Route>

           <Route element={<ProtectedRoute allowedRoles={["technicien"]} />}>
            <Route element={<Layout />}>
              </Route>
          </Route>
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;