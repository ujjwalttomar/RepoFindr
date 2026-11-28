import { AlertIcon, XIcon } from "./Icons.jsx";

export function Notice({ children, onDismiss, tone = "danger" }) {
    const styles = tone === "danger"
        ? "border-danger/30 bg-danger-soft text-danger"
        : "border-line bg-sunken text-muted";
    return (
        <div role="alert" className={`flex items-start gap-2 rounded-md border px-3 py-2 text-sm ${styles}`}>
            <AlertIcon className="mt-0.5 h-4 w-4 shrink-0" />
            <div className="flex-1">{children}</div>
            {onDismiss && (
                <button type="button" onClick={onDismiss} className="shrink-0 opacity-70 hover:opacity-100" aria-label="Dismiss">
                    <XIcon />
                </button>
            )}
        </div>
    );
}

export function EmptyState({ icon: Icon, title, children, action }) {
    return (
        <div className="panel px-6 py-14 text-center">
            {Icon && <Icon className="mx-auto mb-3 h-6 w-6 text-faint" />}
            <p className="font-medium">{title}</p>
            {children && <p className="mx-auto mt-1 max-w-sm text-sm text-muted">{children}</p>}
            {action && <div className="mt-5">{action}</div>}
        </div>
    );
}

export function Page({ children }) {
    return <div className="mx-auto max-w-page px-4 py-8">{children}</div>;
}
