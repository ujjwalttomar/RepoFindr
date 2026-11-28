import { useEffect, useRef, useState, useCallback } from "react";

export function useTitle(title) {
    useEffect(() => {
        document.title = title ? `${title} · RepoFindr` : "RepoFindr";
    }, [title]);
}

export function useTheme() {
    const [theme, setTheme] = useState(() =>
        document.documentElement.classList.contains("dark") ? "dark" : "light");

    useEffect(() => {
        document.documentElement.classList.toggle("dark", theme === "dark");
    }, [theme]);

    const toggle = useCallback(() => {
        setTheme((t) => {
            const next = t === "dark" ? "light" : "dark";
            try {
                localStorage.setItem("theme", next);
            } catch {
                /* storage blocked: theme just won't persist */
            }
            return next;
        });
    }, []);

    return { theme, toggle };
}

// Calls onReach when the returned ref's element scrolls into view.
export function useInfiniteScroll(onReach, enabled) {
    const ref = useRef(null);
    const callback = useRef(onReach);

    useEffect(() => {
        callback.current = onReach;
    });

    useEffect(() => {
        const el = ref.current;
        if (!el || !enabled) return undefined;
        const observer = new IntersectionObserver(
            (entries) => {
                if (entries[0].isIntersecting) callback.current();
            },
            { rootMargin: "400px 0px" },
        );
        observer.observe(el);
        return () => observer.disconnect();
    }, [enabled]);

    return ref;
}

// "/" focuses the given input, like GitHub
export function useSlashFocus(inputRef) {
    useEffect(() => {
        const onKey = (e) => {
            if (e.key !== "/" || e.metaKey || e.ctrlKey || e.altKey) return;
            const el = document.activeElement;
            if (["INPUT", "TEXTAREA", "SELECT"].includes(el?.tagName) || el?.isContentEditable) return;
            e.preventDefault();
            inputRef.current?.focus();
            inputRef.current?.select();
        };
        window.addEventListener("keydown", onKey);
        return () => window.removeEventListener("keydown", onKey);
    }, [inputRef]);
}
