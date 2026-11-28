export const compactNumber = (n) => {
    if (n == null) return "0";
    if (n < 1000) return String(n);
    return new Intl.NumberFormat("en", { notation: "compact", maximumFractionDigits: 1 }).format(n);
};

const UNITS = [
    ["year", 365 * 86400],
    ["month", 30 * 86400],
    ["week", 7 * 86400],
    ["day", 86400],
    ["hour", 3600],
    ["minute", 60],
];
const rtf = new Intl.RelativeTimeFormat("en", { numeric: "auto" });

export const timeAgo = (date) => {
    if (!date) return "";
    const seconds = (new Date(date).getTime() - Date.now()) / 1000;
    if (Number.isNaN(seconds)) return "";
    for (const [unit, size] of UNITS) {
        if (Math.abs(seconds) >= size) return rtf.format(Math.round(seconds / size), unit);
    }
    return "just now";
};

// GitHub descriptions often contain :emoji_codes: that the API doesn't render
export const cleanDescription = (text) => text?.replace(/:[a-z0-9_+-]+:\s?/gi, "").trim();

export const hostOf = (url) => {
    try {
        return new URL(url).host.replace(/^www\./, "");
    } catch {
        return null;
    }
};
