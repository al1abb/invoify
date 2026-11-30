import { readSecure, writeSecure } from "@/lib/secureStore";

import type { InvoiceType } from "@/types";

/**
 * Unprefixed, unlike the newer invoify: keys — this one predates that
 * namespace and renaming it would orphan every invoice anyone has saved.
 */
export const SAVED_INVOICES_KEY = "savedInvoices";

export async function readSavedInvoices(): Promise<InvoiceType[]> {
    const saved = await readSecure<InvoiceType[]>(SAVED_INVOICES_KEY);
    return Array.isArray(saved) ? saved : [];
}

export async function writeSavedInvoices(
    invoices: InvoiceType[]
): Promise<boolean> {
    return writeSecure(SAVED_INVOICES_KEY, invoices);
}

export type ClientAggregate = {
    name: string;
    invoiceCount: number;
    /** Totals keyed by currency code — never summed across currencies. */
    totalsByCurrency: Record<string, number>;
    currencies: string[];
};

/** Join saved invoices onto a client name (case-insensitive). */
export function aggregateInvoicesForClient(
    clientName: string,
    invoices: InvoiceType[]
): ClientAggregate {
    const needle = clientName.trim().toLowerCase();
    let invoiceCount = 0;
    const totalsByCurrency: Record<string, number> = {};

    for (const invoice of invoices) {
        const name = invoice.receiver?.name?.trim().toLowerCase() ?? "";
        if (name !== needle) continue;
        invoiceCount += 1;
        const currency = invoice.details?.currency?.trim() || "—";
        const amount = Number(invoice.details?.totalAmount) || 0;
        totalsByCurrency[currency] =
            (totalsByCurrency[currency] ?? 0) + amount;
    }

    return {
        name: clientName,
        invoiceCount,
        totalsByCurrency,
        currencies: Object.keys(totalsByCurrency),
    };
}
