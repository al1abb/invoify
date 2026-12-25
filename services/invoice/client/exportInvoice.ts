// Variables
import { DATE_OPTIONS, EXPORT_INVOICE_API } from "@/lib/variables";

// Types
import { ExportTypes, InvoiceType } from "@/types";

/**
 * The form holds Dates at local midnight, and JSON turns those into UTC. East of
 * the server's time zone that is the day before, so format the day here, where
 * it was picked. The PDF request already sends dates in this shape.
 */
const toCalendarDay = (date: string) =>
    date && new Date(date).toLocaleDateString("en-US", DATE_OPTIONS);

/**
 * Export an invoice by sending a POST request to the server and initiating the download.
 *
 * @param {ExportTypes} exportAs - The format in which to export the invoice (e.g., JSON, CSV).
 * @param {InvoiceType} formValues - The invoice form data to be exported.
 * @throws {Error} If there is an error during the export process.
 * @returns {Promise<void>} A promise that resolves when the export is completed.
 */
export const exportInvoice = async (
    exportAs: ExportTypes,
    formValues: InvoiceType
) => {
    const { details } = formValues;

    const response = await fetch(`${EXPORT_INVOICE_API}?format=${exportAs}`, {
        method: "POST",
        body: JSON.stringify({
            ...formValues,
            details: {
                ...details,
                invoiceDate: toCalendarDay(details.invoiceDate),
                dueDate: toCalendarDay(details.dueDate),
            },
        }),
        headers: {
            "Content-Type": "application/json",
        },
    });

    /*
     * Without this check an error response was still passed to `.blob()` and
     * downloaded as `invoice.<format>`, so the user got a file containing the
     * server's error text instead of being told the export failed.
     */
    if (!response.ok) {
        throw new Error(`Export failed with status ${response.status}`);
    }

    const blob = await response.blob();
    const url = window.URL.createObjectURL(blob);

    try {
        const a = document.createElement("a");
        a.href = url;
        a.download = `invoice.${exportAs.toLowerCase()}`;
        a.click();
    } finally {
        window.URL.revokeObjectURL(url);
    }
};
