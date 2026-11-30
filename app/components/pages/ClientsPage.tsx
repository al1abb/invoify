"use client";

import { useCallback, useEffect, useMemo, useState } from "react";

import { Link, useRouter } from "@/i18n/navigation";
import { useFormContext } from "react-hook-form";

import { BaseButton } from "@/app/components";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";

import { useTranslationContext } from "@/contexts/TranslationContext";
import { useInvoiceContext } from "@/contexts/InvoiceContext";
import useToasts from "@/hooks/useToasts";

import { applyClientDefaults } from "@/lib/applyClientDefaults";
import {
    defaultDueDate,
    defaultIssueDate,
    invoicePrefixFromName,
    nextInvoiceNumberForClient,
    resolveDueDay,
} from "@/lib/invoiceDefaults";
import { aggregateInvoicesForClient } from "@/lib/invoiceStore";
import {
    deleteParty,
    readParties,
    type SavedParty,
} from "@/lib/partyStore";
import { readPreferences } from "@/lib/preferencesStore";
import { formatNumberWithCommas } from "@/lib/helpers";
import { removeSecure } from "@/lib/secureStore";
import {
    FORM_DEFAULT_VALUES,
    LOCAL_STORAGE_INVOICE_DRAFT_KEY,
} from "@/lib/variables";

import type { InvoiceType } from "@/types";
import { Trash2, FilePlus } from "lucide-react";

const ClientsPage = () => {
    const { _t } = useTranslationContext();
    const { savedInvoices, removeFinalPdf } = useInvoiceContext();
    const { reset, setValue, getValues } = useFormContext<InvoiceType>();
    const { partyRemoved } = useToasts();
    const router = useRouter();

    const [clients, setClients] = useState<SavedParty[]>([]);

    const refresh = useCallback(async () => {
        setClients(await readParties("receiver"));
    }, []);

    useEffect(() => {
        void refresh();
    }, [refresh]);

    const rows = useMemo(
        () =>
            clients.map((client) => ({
                client,
                stats: aggregateInvoicesForClient(client.name, savedInvoices),
            })),
        [clients, savedInvoices]
    );

    const handleDelete = async (client: SavedParty) => {
        setClients(await deleteParty("receiver", client.id));
        partyRemoved("receiver", client.name);
    };

    const handleNewInvoice = async (client: SavedParty) => {
        const preferences = await readPreferences();
        const issue = defaultIssueDate();
        const dueDay = resolveDueDay(
            client.defaultDueDay,
            preferences.defaultDueDay
        );

        removeFinalPdf();
        // Start from a blank invoice so previous draft contents cannot leak in.
        reset({
            ...FORM_DEFAULT_VALUES,
            details: {
                ...FORM_DEFAULT_VALUES.details,
                invoiceDate: issue as unknown as string,
                dueDate: defaultDueDate(issue, dueDay) as unknown as string,
                invoiceNumber: nextInvoiceNumberForClient(
                    invoicePrefixFromName(client.name),
                    savedInvoices
                ),
                rounding:
                    preferences.defaultRounding ??
                    FORM_DEFAULT_VALUES.details.rounding,
            },
        });
        await removeSecure(LOCAL_STORAGE_INVOICE_DRAFT_KEY);

        applyClientDefaults({
            party: client,
            savedInvoices,
            preferences,
            setValue,
            forceInvoiceNumber: true,
            issueDate: issue,
            getInvoiceNumber: () => getValues("details.invoiceNumber"),
        });

        router.push("/");
    };

    return (
        <main className="container py-8">
            <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
                <h1 className="text-2xl font-semibold tracking-tight">
                    {_t("pages.clients.title")}
                </h1>
                <Link
                    href="/"
                    className="text-sm text-muted-foreground underline-offset-4 hover:underline"
                >
                    {_t("navbar.invoice")}
                </Link>
            </div>

            {rows.length === 0 ? (
                <p className="text-muted-foreground">
                    {_t("pages.clients.empty")}
                </p>
            ) : (
                <div className="overflow-x-auto rounded-lg border">
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>
                                    {_t("pages.clients.name")}
                                </TableHead>
                                <TableHead>
                                    {_t("pages.clients.invoices")}
                                </TableHead>
                                <TableHead>
                                    {_t("pages.clients.total")}
                                </TableHead>
                                <TableHead>
                                    {_t("pages.clients.currency")}
                                </TableHead>
                                <TableHead>
                                    {_t("pages.clients.dueDay")}
                                </TableHead>
                                <TableHead className="text-end">
                                    {_t("pages.clients.actions")}
                                </TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {rows.map(({ client, stats }) => (
                                <TableRow key={client.id}>
                                    <TableCell className="font-medium">
                                        <div>{client.name}</div>
                                        {(client.companyCode ||
                                            client.vatCode) && (
                                            <div className="text-xs text-muted-foreground">
                                                {[
                                                    client.companyCode,
                                                    client.vatCode,
                                                ]
                                                    .filter(Boolean)
                                                    .join(" · ")}
                                            </div>
                                        )}
                                    </TableCell>
                                    <TableCell>{stats.invoiceCount}</TableCell>
                                    <TableCell>
                                        {stats.currencies.length === 0
                                            ? "—"
                                            : stats.currencies
                                                  .map((currency) => {
                                                      const total =
                                                          stats
                                                              .totalsByCurrency[
                                                              currency
                                                          ] ?? 0;
                                                      return `${formatNumberWithCommas(
                                                          Number(
                                                              total.toFixed(2)
                                                          )
                                                      )} ${currency}`;
                                                  })
                                                  .join(" · ")}
                                    </TableCell>
                                    <TableCell>
                                        {client.defaultCurrency ||
                                            stats.currencies.join(", ") ||
                                            "—"}
                                    </TableCell>
                                    <TableCell>
                                        {client.defaultDueDay ?? "—"}
                                    </TableCell>
                                    <TableCell className="text-end">
                                        <div className="flex justify-end gap-1">
                                            <BaseButton
                                                size="sm"
                                                variant="outline"
                                                onClick={() =>
                                                    void handleNewInvoice(
                                                        client
                                                    )
                                                }
                                            >
                                                <FilePlus className="h-4 w-4" />
                                                {_t(
                                                    "pages.clients.newInvoice"
                                                )}
                                            </BaseButton>
                                            <BaseButton
                                                size="icon"
                                                variant="ghost"
                                                aria-label={_t(
                                                    "pages.clients.delete"
                                                )}
                                                onClick={() =>
                                                    void handleDelete(client)
                                                }
                                            >
                                                <Trash2 className="h-4 w-4 text-destructive" />
                                            </BaseButton>
                                        </div>
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </div>
            )}
        </main>
    );
};

export default ClientsPage;
