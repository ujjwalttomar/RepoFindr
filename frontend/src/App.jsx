import { Routes, Route, Navigate, useLocation } from "react-router-dom";
import LoginPage from "./pages/LoginPage.jsx";
import RegisterPage from "./pages/RegisterPage.jsx";
import TrendingPage from "./pages/TrendingPage.jsx";
import SavedRepos from "./pages/SavedRepos.jsx";
import SearchPage from "./pages/SearchPage.jsx";
import Navbar from "./components/Navbar.jsx";
import ProtectedRoute from "./components/ProtectedRoute.jsx";
import ServerWaking from "./components/ServerWaking.jsx";
import { Notice } from "./components/UI.jsx";
import { useAuth, useSaved } from "./context/contexts.js";

function GuestOnly({ children }) {
    const { token } = useAuth();
    return token ? <Navigate to="/" replace /> : children;
}

function SavedErrorToast() {
    const { error, dismissError } = useSaved();
    if (!error) return null;
    return (
        <div className="fixed inset-x-4 bottom-4 z-30 mx-auto max-w-md">
            <Notice onDismiss={dismissError}>{error}</Notice>
        </div>
    );
}

function App() {
    const { pathname } = useLocation();
    const authPage = pathname === "/login" || pathname === "/register";

    return (
        <div className="min-h-screen">
            {!authPage && <Navbar />}
            <main>
                <Routes>
                    <Route path="/" element={<SearchPage />} />
                    <Route path="/trending" element={<TrendingPage />} />
                    <Route path="/saved" element={<ProtectedRoute><SavedRepos /></ProtectedRoute>} />
                    <Route path="/login" element={<GuestOnly><LoginPage /></GuestOnly>} />
                    <Route path="/register" element={<GuestOnly><RegisterPage /></GuestOnly>} />
                    <Route path="*" element={<Navigate to="/" replace />} />
                </Routes>
            </main>
            <SavedErrorToast />
            <ServerWaking />
        </div>
    );
}

export default App;
