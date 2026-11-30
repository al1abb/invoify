"use client";

import { useEffect, useRef } from "react";

import { useFormContext, useWatch } from "react-hook-form";

import {
    invoicePrefixFromName,
    isAutoInvoiceNumber,
    nextInvoiceNumberForClient,
} from "@/lib/invoiceDefaults";
import { useInvoiceContext } from "@/contexts/InvoiceContext";

import type { InvoiceType } from "@/types";

/**
 * When the receiver name changes (or saved invoices finish loading), refresh
 * the suggested invoice number if the current value still looks
 * auto-generated (PREFIX###### or empty). Manual edits are left alone.
 */
export function useInvoiceNumberSync() {
    const { setValue, getValues } = useFormContext<InvoiceType>();
    const { savedInvoices } = useInvoiceContext();
    const receiverName = useWatch({ name: "receiver.name" });
    const lastSuggested = useRef<string>("");

    useEffect(() => {
        const name = (receiverName ?? "").trim();
        if (!name) return;

        const current = (getValues("details.invoiceNumber") ?? "").trim();
        if (current && !isAutoInvoiceNumber(current)) return;

        const next = nextInvoiceNumberForClient(
            invoicePrefixFromName(name),
            savedInvoices
        );

        // Avoid churning setValue when nothing changed.
        if (current === next || lastSuggested.current === next) {
            lastSuggested.current = next;
            return;
        }

        lastSuggested.current = next;
        setValue("details.invoiceNumber", next, {
            shouldDirty: Boolean(current),
        });
    }, [receiverName, savedInvoices, setValue, getValues]);
}
