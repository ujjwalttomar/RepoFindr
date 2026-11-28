//                RepoFindr/frontend/src/components/Navbar.jsx

import { Link, NavLink, useNavigate } from "react-router-dom";
import { useAuth, useSaved } from "../context/contexts.js";
import { useTheme } from "../lib/hooks.js";
import { SearchIcon, TrendIcon, BookmarkIcon, LogOutIcon, MoonIcon, SunIcon } from "./Icons.jsx";

const navClass = ({ isActive }) =>
    `inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-sm transition-colors ${
        isActive ? "bg-sunken font-medium text-ink" : "text-muted hover:text-ink"
    }`;

export function ThemeToggle() {
    const { theme, toggle } = useTheme();
    const dark = theme === "dark";
    return (
        <button type="button" onClick={toggle} className="btn btn-ghost px-2"
            aria-label={dark ? "Switch to light theme" : "Switch to dark theme"} title={dark ? "Light theme" : "Dark theme"}>
            {dark ? <SunIcon /> : <MoonIcon />}
        </button>
    );
}

export function Wordmark() {
    return (
        <Link to="/" className="font-mono text-[15px] font-medium tracking-tight">
            repo<span className="text-accent">findr</span>
        </Link>
    );
}

function Navbar() {
    const { token, user, logout } = useAuth();
    const { count } = useSaved();
    const navigate = useNavigate();

    function handleLogout() {
        logout();
        navigate("/");
    }

    return (
        <header className="sticky top-0 z-10 border-b border-line bg-bg/85 backdrop-blur">
            <div className="mx-auto flex h-14 max-w-page items-center gap-3 px-4 sm:gap-6">
                <Wordmark />

                <nav className="flex items-center gap-0.5 sm:gap-1">
                    <NavLink to="/" end className={navClass} title="Search">
                        <SearchIcon /> <span className="hidden sm:inline">Search</span>
                    </NavLink>
                    <NavLink to="/trending" className={navClass} title="Trending">
                        <TrendIcon /> <span className="hidden sm:inline">Trending</span>
                    </NavLink>
                    <NavLink to="/saved" className={navClass} title="Saved">
                        <BookmarkIcon /> <span className="hidden sm:inline">Saved</span>
                        {token && count > 0 && <span className="font-mono text-xs text-faint">{count}</span>}
                    </NavLink>
                </nav>

                <div className="ml-auto flex items-center gap-1">
                    {token ? (
                        <>
                            {user && <span className="mr-2 hidden text-sm text-muted md:inline">{user.username}</span>}
                            <ThemeToggle />
                            <button type="button" onClick={handleLogout} className="btn btn-ghost px-2" title="Sign out" aria-label="Sign out">
                                <LogOutIcon />
                            </button>
                        </>
                    ) : (
                        <>
                            <ThemeToggle />
                            <Link to="/login" className="btn btn-ghost">Sign in</Link>
                            <Link to="/register" className="btn btn-secondary hidden sm:inline-flex">Sign up</Link>
                        </>
                    )}
                </div>
            </div>
        </header>
    );
}

export default Navbar;
