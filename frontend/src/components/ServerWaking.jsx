import { useEffect, useState } from "react";
import { onSlowChange } from "../lib/api.js";

// Render's free tier sleeps after inactivity; the first request can take ~30-50s.
export default function ServerWaking() {
    const [slow, setSlow] = useState(false);
    useEffect(() => onSlowChange(setSlow), []);
    if (!slow) return null;
    return (
        <div className="fixed inset-x-4 bottom-4 z-20 mx-auto max-w-md rounded-md border border-line bg-surface px-4 py-3 text-sm text-muted shadow-sm" role="status">
            <span className="mr-2 inline-block h-2 w-2 animate-pulse rounded-full bg-accent align-middle" />
            The server is waking up after being idle. This can take up to a minute the first time.
        </div>
    );
}
