//          RepoFindr/frontend/src/pages/LoginPage.jsx

import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import AuthLayout, { PasswordInput } from "../components/AuthLayout.jsx";
import { Notice } from "../components/UI.jsx";
import { useAuth } from "../context/contexts.js";
import { api } from "../lib/api.js";
import { useTitle } from "../lib/hooks.js";

function LoginPage() {
    useTitle("Sign in");
    const [identifier, setIdentifier] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);
    const { login } = useAuth();
    const navigate = useNavigate();
    const location = useLocation();

    async function handleSubmit(e) {
        e.preventDefault();
        setError("");
        setLoading(true);
        try {
            const data = await api("/login", { method: "POST", body: { identifier: identifier.trim(), password } });
            login(data.token, data.user);
            navigate(location.state?.from || "/", { replace: true });
        } catch (err) {
            setError(err.message);
            setLoading(false);
        }
    }

    return (
        <AuthLayout
            title="Sign in"
            subtitle="Welcome back to RepoFindr."
            footer={<>No account? <Link to="/register" state={location.state} className="text-accent hover:underline">Create one</Link></>}
        >
            <form className="space-y-4" onSubmit={handleSubmit} noValidate>
                {location.state?.registered && !error && (
                    <Notice tone="info">Account created. Sign in to continue.</Notice>
                )}
                {error && <Notice>{error}</Notice>}
                <div>
                    <label htmlFor="identifier" className="label">Email or username</label>
                    <input id="identifier" name="identifier" autoComplete="username" autoFocus required
                        className="input" value={identifier} onChange={(e) => setIdentifier(e.target.value)} />
                </div>
                <div>
                    <label htmlFor="password" className="label">Password</label>
                    <PasswordInput id="password" name="password" autoComplete="current-password" required
                        value={password} onChange={(e) => setPassword(e.target.value)} />
                </div>
                <button type="submit" disabled={loading || !identifier.trim() || !password} className="btn btn-primary w-full py-2">
                    {loading ? "Signing in…" : "Sign in"}
                </button>
            </form>
        </AuthLayout>
    );
}

export default LoginPage;
