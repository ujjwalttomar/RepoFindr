//               RepoFindr/frontend/src/components/ProtectedRoute.jsx

import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/contexts.js";

function ProtectedRoute({ children }) {
    const { token } = useAuth();
    const location = useLocation();
    if (!token) {
        return <Navigate to="/login" replace state={{ from: location.pathname + location.search }} />;
    }
    return children;
}

export default ProtectedRoute;
