/**
 * Shared formatting helpers used across all features.
 * All monetary values are BDT (Bangladeshi Taka).
 */

// ─── Currency ─────────────────────────────────────────────────────────────────

export function formatBDT(amount: number | string | null | undefined): string {
    if (amount === null || amount === undefined || amount === "") return "—";
    const n = typeof amount === "string" ? parseFloat(amount) : amount;
    if (isNaN(n)) return "—";
    return `৳${n.toLocaleString("en-BD", { minimumFractionDigits: 0, maximumFractionDigits: 2 })}`;
}

export function formatNumber(n: number | null | undefined): string {
    if (n === null || n === undefined) return "—";
    return n.toLocaleString("en-BD");
}

// ─── Date / Time ──────────────────────────────────────────────────────────────

const DATE_FORMAT: Intl.DateTimeFormatOptions = {
    day: "2-digit",
    month: "short",
    year: "numeric",
};

const TIME_FORMAT: Intl.DateTimeFormatOptions = {
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
};

const DATETIME_FORMAT: Intl.DateTimeFormatOptions = {
    ...DATE_FORMAT,
    ...TIME_FORMAT,
};

export function formatDate(iso: string | Date | null | undefined): string {
    if (!iso) return "—";
    try {
        return new Date(iso).toLocaleDateString("en-GB", DATE_FORMAT);
    } catch {
        return "—";
    }
}

export function formatTime(iso: string | Date | null | undefined): string {
    if (!iso) return "—";
    try {
        return new Date(iso).toLocaleTimeString("en-GB", TIME_FORMAT);
    } catch {
        return "—";
    }
}

export function formatDateTime(iso: string | Date | null | undefined): string {
    if (!iso) return "—";
    try {
        return new Date(iso).toLocaleString("en-GB", DATETIME_FORMAT);
    } catch {
        return "—";
    }
}

/** e.g. "2 days ago", "in 3 hours" */
export function formatRelative(iso: string | Date | null | undefined): string {
    if (!iso) return "—";
    try {
        const diff = Date.now() - new Date(iso).getTime();
        const abs = Math.abs(diff);
        const suffix = diff > 0 ? "ago" : "from now";
        if (abs < 60_000) return "just now";
        if (abs < 3_600_000) return `${Math.floor(abs / 60_000)} min ${suffix}`;
        if (abs < 86_400_000) return `${Math.floor(abs / 3_600_000)} hr ${suffix}`;
        return `${Math.floor(abs / 86_400_000)} day${Math.floor(abs / 86_400_000) !== 1 ? "s" : ""} ${suffix}`;
    } catch {
        return "—";
    }
}

// ─── Duration ─────────────────────────────────────────────────────────────────

/** Minutes → "1h 30m" */
export function formatMinutes(minutes: number | null | undefined): string {
    if (minutes === null || minutes === undefined) return "—";
    if (minutes < 60) return `${minutes}m`;
    const h = Math.floor(minutes / 60);
    const m = minutes % 60;
    return m ? `${h}h ${m}m` : `${h}h`;
}

// ─── Text ─────────────────────────────────────────────────────────────────────

/** "DOCTOR_ASSISTANT" → "Doctor Assistant" */
export function humaniseEnum(raw: string | null | undefined): string {
    if (!raw) return "—";
    return raw
        .replace(/_/g, " ")
        .toLowerCase()
        .replace(/\b\w/g, (c) => c.toUpperCase());
}

/** Truncate with ellipsis */
export function truncate(str: string, maxLen: number): string {
    if (str.length <= maxLen) return str;
    return str.slice(0, maxLen - 1) + "…";
}
