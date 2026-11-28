import { useState } from "react";
import { ThemeToggle, Wordmark } from "./Navbar.jsx";
import { EyeIcon } from "./Icons.jsx";

export default function AuthLayout({ title, subtitle, children, footer }) {
    return (
        <div className="flex min-h-screen flex-col">
            <div className="mx-auto flex w-full max-w-page items-center justify-between px-4 py-4">
                <Wordmark />
                <ThemeToggle />
            </div>
            <div className="flex flex-1 items-start justify-center px-4 pb-16 pt-8 sm:pt-20">
                <div className="w-full max-w-sm">
                    <h1 className="text-xl font-semibold">{title}</h1>
                    {subtitle && <p className="mt-1 text-sm text-muted">{subtitle}</p>}
                    <div className="panel mt-6 p-5">{children}</div>
                    {footer && <p className="mt-4 text-center text-sm text-muted">{footer}</p>}
                </div>
            </div>
        </div>
    );
}

export function PasswordInput(props) {
    const [show, setShow] = useState(false);
    return (
        <div className="relative">
            <input {...props} type={show ? "text" : "password"} className="input pr-9" />
            <button type="button" onClick={() => setShow((s) => !s)} tabIndex={-1}
                className="absolute inset-y-0 right-0 flex items-center px-2.5 text-faint hover:text-ink"
                aria-label={show ? "Hide password" : "Show password"}>
                <EyeIcon off={show} />
            </button>
        </div>
    );
}
