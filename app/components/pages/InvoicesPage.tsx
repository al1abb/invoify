"use client";

import { useMemo } from "react";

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

import { useLocale } from "next-intl";

import { useInvoiceContext } from "@/contexts/InvoiceContext";
import { useTranslationContext } from "@/contexts/TranslationContext";
import { toast } from "@/components/ui/use-toast";

import { buildBackupPayload, downloadBackupJson } from "@/lib/backupStore";
import { formatNumberWithCommas } from "@/lib/helpers";
import { DATE_OPTIONS } from "@/lib/variables";

import type { InvoiceType } from "@/types";
import { Download, Trash2, FolderOpen } from "lucide-react";

const InvoicesPage = () => {
    const { _t } = useTranslationContext();
    const locale = useLocale();
    const { savedInvoices, deleteInvoice, removeFinalPdf } =
        useInvoiceContext();
    const { reset } = useFormContext<InvoiceType>();
    const router = useRouter();

    const rows = useMemo(
        () =>
            [...savedInvoices].map((invoice, index) => ({
                invoice,
                // Original index for deleteInvoice
                index,
            })).reverse(),
        [savedInvoices]
    );

    const load = (invoice: InvoiceType) => {
        const selected = structuredClone(invoice);
        selected.details.dueDate = new Date(
            selected.details.dueDate
        ) as unknown as string;
        selected.details.invoiceDate = new Date(
            selected.details.invoiceDate
        ) as unknown as string;
        selected.details.invoiceLogo = "";
        selected.details.signature = { data: "" };
        // reset() does not emit a watch "change", so clear the previous PDF.
        removeFinalPdf();
        reset(selected);
        router.push("/");
    };

    const handleExport = async () => {
        const payload = await buildBackupPayload();
        downloadBackupJson(payload);
        toast({
            title: _t("pages.invoices.exportSuccess"),
        });
    };

    const formatDate = (value: unknown) => {
        try {
            return new Date(value as string).toLocaleDateString(
                locale,
                DATE_OPTIONS
            );
        } catch {
            return String(value ?? "");
        }
    };

    return (
        <main className="container py-8">
            <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
                <h1 className="text-2xl font-semibold tracking-tight">
                    {_t("pages.invoices.title")}
                </h1>
                <div className="flex flex-wrap items-center gap-2">
                    <BaseButton
                        variant="outline"
                        size="sm"
                        onClick={() => void handleExport()}
                    >
                        <Download className="h-4 w-4" />
                        {_t("pages.invoices.exportAll")}
                    </BaseButton>
                    <Link
                        href="/"
                        className="text-sm text-muted-foreground underline-offset-4 hover:underline"
                    >
                        {_t("navbar.invoice")}
                    </Link>
                </div>
            </div>

            {rows.length === 0 ? (
                <p className="text-muted-foreground">
                    {_t("pages.invoices.empty")}
                </p>
            ) : (
                <div className="overflow-x-auto rounded-lg border">
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>
                                    {_t("pages.invoices.number")}
                                </TableHead>
                                <TableHead>
                                    {_t("pages.invoices.client")}
                                </TableHead>
                                <TableHead>
                                    {_t("pages.invoices.date")}
                                </TableHead>
                                <TableHead>
                                    {_t("pages.invoices.due")}
                                </TableHead>
                                <TableHead>
                                    {_t("pages.invoices.total")}
                                </TableHead>
                                <TableHead className="text-end">
                                    {_t("pages.invoices.actions")}
                                </TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {rows.map(({ invoice, index }) => (
                                <TableRow key={`${invoice.details.invoiceNumber}-${index}`}>
                                    <TableCell className="font-medium">
                                        {invoice.details.invoiceNumber}
                                    </TableCell>
                                    <TableCell>
                                        {invoice.receiver?.name || "—"}
                                    </TableCell>
                                    <TableCell>
                                        {formatDate(invoice.details.invoiceDate)}
                                    </TableCell>
                                    <TableCell>
                                        {formatDate(invoice.details.dueDate)}
                                    </TableCell>
                                    <TableCell>
                                        {formatNumberWithCommas(
                                            Number(invoice.details.totalAmount)
                                        )}{" "}
                                        {invoice.details.currency}
                                    </TableCell>
                                    <TableCell className="text-end">
                                        <div className="flex justify-end gap-1">
                                            <BaseButton
                                                size="sm"
                                                variant="outline"
                                                onClick={() => load(invoice)}
                                            >
                                                <FolderOpen className="h-4 w-4" />
                                                {_t("pages.invoices.load")}
                                            </BaseButton>
                                            <BaseButton
                                                size="icon"
                                                variant="ghost"
                                                aria-label={_t(
                                                    "pages.invoices.delete"
                                                )}
                                                onClick={() =>
                                                    deleteInvoice(index)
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

export default InvoicesPage;
