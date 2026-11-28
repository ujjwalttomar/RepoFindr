//          RepoFindr/frontend/src/pages/RegisterPage.jsx

import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import AuthLayout, { PasswordInput } from "../components/AuthLayout.jsx";
import { Notice } from "../components/UI.jsx";
import { useAuth } from "../context/contexts.js";
import { api } from "../lib/api.js";
import { useTitle } from "../lib/hooks.js";

function validate({ username, email, password, confirm }) {
    if (!/^[a-zA-Z0-9_-]{3,32}$/.test(username.trim())) return "Username must be 3–32 characters: letters, numbers, _ or -";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) return "Enter a valid email address";
    if (password.length < 6) return "Password must be at least 6 characters";
    if (password !== confirm) return "Passwords don't match";
    return "";
}

function RegisterPage() {
    useTitle("Create account");
    const [form, setForm] = useState({ username: "", email: "", password: "", confirm: "" });
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);
    const { login } = useAuth();
    const navigate = useNavigate();
    const location = useLocation();

    const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

    async function handleSubmit(e) {
        e.preventDefault();
        const problem = validate(form);
        if (problem) {
            setError(problem);
            return;
        }
        setError("");
        setLoading(true);
        try {
            const data = await api("/register", {
                method: "POST",
                body: { username: form.username.trim(), email: form.email.trim(), password: form.password },
            });
            if (data.token) {
                login(data.token, data.user);
                navigate(location.state?.from || "/", { replace: true });
            } else {
                navigate("/login", { state: { ...location.state, registered: true } });
            }
        } catch (err) {
            setError(err.message);
            setLoading(false);
        }
    }

    return (
        <AuthLayout
            title="Create an account"
            subtitle="Only used to keep your saved list."
            footer={<>Already registered? <Link to="/login" state={location.state} className="text-accent hover:underline">Sign in</Link></>}
        >
            <form className="space-y-4" onSubmit={handleSubmit} noValidate>
                {error && <Notice>{error}</Notice>}
                <div>
                    <label htmlFor="username" className="label">Username</label>
                    <input id="username" autoComplete="username" autoFocus required className="input"
                        value={form.username} onChange={set("username")} />
                </div>
                <div>
                    <label htmlFor="email" className="label">Email</label>
                    <input id="email" type="email" autoComplete="email" required className="input"
                        value={form.email} onChange={set("email")} />
                </div>
                <div>
                    <label htmlFor="password" className="label">Password</label>
                    <PasswordInput id="password" autoComplete="new-password" required
                        value={form.password} onChange={set("password")} />
                    <p className="mt-1 text-xs text-faint">At least 6 characters.</p>
                </div>
                <div>
                    <label htmlFor="confirm" className="label">Confirm password</label>
                    <PasswordInput id="confirm" autoComplete="new-password" required
                        value={form.confirm} onChange={set("confirm")} />
                </div>
                <button type="submit" disabled={loading} className="btn btn-primary w-full py-2">
                    {loading ? "Creating account…" : "Create account"}
                </button>
            </form>
        </AuthLayout>
    );
}

export default RegisterPage;
