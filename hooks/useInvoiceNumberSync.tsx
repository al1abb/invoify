"use client";

import { useEffect, useRef } from "react";

import { useFormContext, useWatch } from "react-hook-form";

import {
    invoiceNumberAlreadySaved,
    invoicePrefixFromName,
    isAutoInvoiceNumber,
    nextInvoiceNumberForClient,
} from "@/lib/invoiceDefaults";
import { useInvoiceContext } from "@/contexts/InvoiceContext";

import type { InvoiceType } from "@/types";

/**
 * When the receiver name changes (or saved invoices finish loading), refresh
 * the suggested invoice number if the current value still looks
 * auto-generated (PREFIX#### or empty). Manual edits and numbers that already
 * exist in the saved list are left alone.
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

        // Draft/import/load of an already-saved invoice must keep its number.
        if (invoiceNumberAlreadySaved(current, savedInvoices)) return;

        if (current && !isAutoInvoiceNumber(current)) return;

        const next = nextInvoiceNumberForClient(
            invoicePrefixFromName(name),
            savedInvoices
        );

        // Only skip when the form already shows the suggestion — a cleared
        // field must be refilled even if we suggested the same value earlier.
        if (current === next) {
            lastSuggested.current = next;
            return;
        }

        lastSuggested.current = next;
        setValue("details.invoiceNumber", next, {
            shouldDirty: Boolean(current),
        });
    }, [receiverName, savedInvoices, setValue, getValues]);
}
