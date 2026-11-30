import type { UseFormSetValue } from "react-hook-form";

import {
    defaultDueDate,
    defaultIssueDate,
    invoicePrefixFromName,
    isAutoInvoiceNumber,
    nextInvoiceNumberForClient,
    resolveDueDay,
} from "@/lib/invoiceDefaults";
import type { AppPreferences } from "@/lib/preferencesStore";
import {
    partyToFormFields,
    type SavedParty,
} from "@/lib/partyStore";

import type { InvoiceType } from "@/types";

type ApplyArgs = {
    party: SavedParty;
    savedInvoices: InvoiceType[];
    preferences: AppPreferences;
    setValue: UseFormSetValue<InvoiceType>;
    /** Current issue date from the form, if any. */
    issueDate?: Date | string | null;
    /** Whether to overwrite the invoice number even when it looks custom. */
    forceInvoiceNumber?: boolean;
    getInvoiceNumber?: () => string | undefined;
};

/**
 * After picking a saved receiver: fill party fields and apply client-specific
 * defaults (currency, due day, invoice number, quantity unit, default rate).
 */
export function applyClientDefaults({
    party,
    savedInvoices,
    preferences,
    setValue,
    issueDate,
    forceInvoiceNumber = false,
    getInvoiceNumber,
}: ApplyArgs): void {
    const fields = partyToFormFields(party);
    setValue("receiver", fields, {
        shouldDirty: true,
        shouldValidate: true,
    });

    if (party.defaultCurrency) {
        setValue("details.currency", party.defaultCurrency, {
            shouldDirty: true,
        });
    }

    if (party.quantityUnit) {
        setValue("details.quantityUnit", party.quantityUnit, {
            shouldDirty: true,
        });
    }

    const issue =
        issueDate instanceof Date
            ? issueDate
            : issueDate
              ? new Date(issueDate)
              : defaultIssueDate();

    if (!(issueDate instanceof Date) && !issueDate) {
        setValue(
            "details.invoiceDate",
            issue as unknown as InvoiceType["details"]["invoiceDate"],
            { shouldDirty: true }
        );
    }

    const dueDay = resolveDueDay(party.defaultDueDay, preferences.defaultDueDay);
    setValue(
        "details.dueDate",
        defaultDueDate(issue, dueDay) as unknown as InvoiceType["details"]["dueDate"],
        {
            shouldDirty: true,
        }
    );

    const currentNumber = getInvoiceNumber?.() ?? "";
    if (
        forceInvoiceNumber ||
        isAutoInvoiceNumber(currentNumber, party.name)
    ) {
        const prefix = invoicePrefixFromName(party.name);
        setValue(
            "details.invoiceNumber",
            nextInvoiceNumberForClient(prefix, savedInvoices),
            { shouldDirty: true }
        );
    }

    if (
        typeof party.defaultUnitPrice === "number" &&
        Number.isFinite(party.defaultUnitPrice)
    ) {
        setValue("details.items.0.unitPrice", party.defaultUnitPrice, {
            shouldDirty: true,
        });
        setValue("details.items.0.quantity", 1, { shouldDirty: true });
    }
}

/**
 * Build the extras payload when saving the current form as a client.
 *
 * `previous` keeps a configured due day when the current due date was only
 * clamped by a short month (e.g. preference 31 → Feb 28 must not overwrite 31).
 */
export function clientExtrasFromForm(
    values: InvoiceType,
    previous?: { defaultDueDay?: number }
): {
    defaultCurrency?: string;
    defaultDueDay?: number;
    defaultUnitPrice?: number | undefined;
    quantityUnit?: string;
} {
    const due = values.details?.dueDate as unknown;
    let defaultDueDay: number | undefined;
    if (due) {
        const d = due instanceof Date ? due : new Date(String(due));
        if (!Number.isNaN(d.getTime())) {
            defaultDueDay = d.getDate();
        }
    }

    const previousDay = previous?.defaultDueDay;
    if (
        typeof previousDay === "number" &&
        typeof defaultDueDay === "number" &&
        defaultDueDay < previousDay
    ) {
        defaultDueDay = previousDay;
    }

    const firstRate = Number(values.details?.items?.[0]?.unitPrice);
    // Zero is a valid saved rate; only omit when the value is not a number.
    const defaultUnitPrice = Number.isFinite(firstRate)
        ? firstRate
        : undefined;

    return {
        defaultCurrency: values.details?.currency || undefined,
        defaultDueDay,
        defaultUnitPrice,
        quantityUnit: values.details?.quantityUnit || undefined,
    };
}
