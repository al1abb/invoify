import type { InvoiceType } from "@/types";
import { DEFAULT_DUE_DAY } from "@/lib/preferencesStore";

/** Minimum digits after the 3-letter client prefix: ONU0001. */
export const INVOICE_NUMBER_DIGITS = 4;

/**
 * Defaults that are derived rather than static form values: issue/due dates
 * and client-prefixed invoice numbers (ONU0001).
 */

export function defaultIssueDate(now: Date = new Date()): Date {
    return new Date(now.getFullYear(), now.getMonth(), now.getDate());
}

/**
 * First calendar date on/after `issue` whose day-of-month is `dueDay`.
 * Short months clamp (31 in April → 30). If that day already passed this
 * month relative to the issue date, the next month is used.
 */
export function defaultDueDate(
    issue: Date,
    dueDay: number = DEFAULT_DUE_DAY
): Date {
    const day = Math.min(31, Math.max(1, Math.round(dueDay)));
    const issueDay = startOfDay(issue);

    let year = issueDay.getFullYear();
    let month = issueDay.getMonth();

    let candidate = clampDay(year, month, day);
    if (candidate.getTime() >= issueDay.getTime()) {
        return candidate;
    }

    month += 1;
    if (month > 11) {
        month = 0;
        year += 1;
    }
    return clampDay(year, month, day);
}

function startOfDay(date: Date): Date {
    return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

function clampDay(year: number, month: number, day: number): Date {
    const lastDay = new Date(year, month + 1, 0).getDate();
    return new Date(year, month, Math.min(day, lastDay));
}

/**
 * First three letters of the receiver name, uppercased.
 * "Onuia LLC" → "ONU". Non-letters are skipped. Pads with X if fewer than 3;
 * falls back to INV when there are no letters at all.
 */
export function invoicePrefixFromName(name: string): string {
    const letters = (name || "").replace(/[^a-zA-Z]/g, "").toUpperCase();
    if (!letters) return "INV";
    if (letters.length >= 3) return letters.slice(0, 3);
    return letters.padEnd(3, "X");
}

/** PREFIX + at least four digits (ONU0001, ONU10000, …). */
const CLIENT_NUMBER = /^([A-Za-z]{3})(\d{4,})$/;

/**
 * Next PREFIX#### for this client, scanning saved invoices.
 * First invoice for Onuia → ONU0001. Sequence may grow past 4 digits.
 */
export function nextInvoiceNumberForClient(
    prefix: string,
    saved: InvoiceType[]
): string {
    const normalized = (prefix || "INV")
        .toUpperCase()
        .slice(0, 3)
        .padEnd(3, "X");
    let max = 0;

    for (const invoice of saved) {
        const number = invoice?.details?.invoiceNumber?.trim() ?? "";
        const match = number.match(CLIENT_NUMBER);
        if (!match) continue;
        if (match[1].toUpperCase() !== normalized) continue;
        max = Math.max(max, Number(match[2]));
    }

    return `${normalized}${String(max + 1).padStart(INVOICE_NUMBER_DIGITS, "0")}`;
}

/**
 * True when the current invoice number is empty or still looks like an
 * auto-generated PREFIX#### (so renaming the client can refresh it).
 */
export function isAutoInvoiceNumber(
    invoiceNumber: string | undefined,
    receiverName?: string
): boolean {
    const value = (invoiceNumber ?? "").trim();
    if (!value) return true;
    if (!CLIENT_NUMBER.test(value)) return false;
    if (!receiverName?.trim()) return true;
    const prefix = invoicePrefixFromName(receiverName);
    const match = value.match(CLIENT_NUMBER);
    return Boolean(match && match[1].toUpperCase() === prefix);
}

export function invoiceNumberAlreadySaved(
    invoiceNumber: string | undefined,
    saved: InvoiceType[]
): boolean {
    const value = (invoiceNumber ?? "").trim();
    if (!value) return false;
    return saved.some(
        (invoice) => invoice?.details?.invoiceNumber?.trim() === value
    );
}

export function resolveDueDay(
    clientDueDay: number | undefined | null,
    preferencesDueDay: number | undefined | null
): number {
    if (
        typeof clientDueDay === "number" &&
        Number.isFinite(clientDueDay) &&
        clientDueDay >= 1 &&
        clientDueDay <= 31
    ) {
        return Math.round(clientDueDay);
    }
    if (
        typeof preferencesDueDay === "number" &&
        Number.isFinite(preferencesDueDay) &&
        preferencesDueDay >= 1 &&
        preferencesDueDay <= 31
    ) {
        return Math.round(preferencesDueDay);
    }
    return DEFAULT_DUE_DAY;
}

export type RoundingMode = "none" | "nearest" | "floor" | "ceil";

/** Round a money amount to a whole unit using the selected mode. */
export function applyRounding(value: number, mode: RoundingMode): number {
    if (!Number.isFinite(value) || mode === "none") return value;
    if (mode === "nearest") return Math.round(value);
    if (mode === "floor") return Math.floor(value);
    if (mode === "ceil") return Math.ceil(value);
    return value;
}
