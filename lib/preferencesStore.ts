import { readSecure, writeSecure } from "@/lib/secureStore";

import type { RoundingConfig } from "@/lib/schemas";

/**
 * App-wide defaults that are not tied to a specific client.
 *
 * Per-receiver overrides (due day, currency, rate, …) live on SavedParty in
 * partyStore. This store is the fallback when no client is selected.
 */

const STORAGE_KEY = "invoify:preferences";

export const DEFAULT_DUE_DAY = 15;

export type AppPreferences = {
    /** Day of month for due dates when the client has no override. 1–31. */
    defaultDueDay: number;
    /** Optional default for the rounding dropdown on new invoices. */
    defaultRounding?: RoundingConfig;
};

export const DEFAULT_PREFERENCES: AppPreferences = {
    defaultDueDay: DEFAULT_DUE_DAY,
    defaultRounding: { target: "line", mode: "none" },
};

const isRecord = (value: unknown): value is Record<string, unknown> =>
    typeof value === "object" && value !== null;

function clampDueDay(value: unknown): number {
    const n = typeof value === "number" ? value : Number(value);
    if (!Number.isFinite(n)) return DEFAULT_DUE_DAY;
    return Math.min(31, Math.max(1, Math.round(n)));
}

function normaliseRounding(value: unknown): RoundingConfig | undefined {
    if (!isRecord(value)) return undefined;
    const target = value.target;
    const mode = value.mode;
    if (
        (target === "line" || target === "invoice") &&
        (mode === "none" ||
            mode === "nearest" ||
            mode === "floor" ||
            mode === "ceil")
    ) {
        return { target, mode };
    }
    return undefined;
}

export function normalisePreferences(raw: unknown): AppPreferences {
    if (!isRecord(raw)) return { ...DEFAULT_PREFERENCES };
    return {
        defaultDueDay: clampDueDay(raw.defaultDueDay),
        defaultRounding:
            normaliseRounding(raw.defaultRounding) ??
            DEFAULT_PREFERENCES.defaultRounding,
    };
}

export async function readPreferences(): Promise<AppPreferences> {
    const parsed = await readSecure<unknown>(STORAGE_KEY);
    return normalisePreferences(parsed);
}

export async function writePreferences(
    prefs: Partial<AppPreferences>
): Promise<AppPreferences> {
    const current = await readPreferences();
    const next = normalisePreferences({ ...current, ...prefs });
    await writeSecure(STORAGE_KEY, next);
    return next;
}
