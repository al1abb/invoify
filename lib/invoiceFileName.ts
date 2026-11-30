/**
 * Safe download / attachment name from an invoice number.
 *
 * Browsers and mail clients choke on path separators and control characters in
 * Content-Disposition / <a download>, so strip those and collapse whitespace.
 * Falls back to `invoice.pdf` when the number is empty.
 */
export function invoicePdfFileName(
    invoiceNumber: string | undefined | null
): string {
    const cleaned = (invoiceNumber ?? "")
        .trim()
        .replace(/[<>:"/\\|?*\u0000-\u001f]/g, "")
        .replace(/\s+/g, "-");

    if (!cleaned) return "invoice.pdf";
    return `invoice-${cleaned}.pdf`;
}

/**
 * Content-Disposition value that stays ByteString-safe for Next/Response
 * while still offering a UTF-8 `filename*` for clients that support it.
 */
export function invoicePdfContentDisposition(
    invoiceNumber: string | undefined | null,
    disposition: "inline" | "attachment" = "inline"
): string {
    const file = invoicePdfFileName(invoiceNumber);
    const ascii = file.replace(/[^\x20-\x7E]/g, "_").replace(/"/g, "");
    return `${disposition}; filename="${ascii}"; filename*=UTF-8''${encodeURIComponent(file)}`;
}
