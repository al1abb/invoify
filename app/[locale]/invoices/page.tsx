import type { Metadata } from "next";

import InvoicesPage from "@/app/components/pages/InvoicesPage";
import { getMessages } from "@/i18n/messages";

export async function generateMetadata(props: {
    params: Promise<{ locale: string }>;
}): Promise<Metadata> {
    const { locale } = await props.params;
    const messages = await getMessages(locale);
    const pages = messages?.pages as
        | { invoices?: { title?: string } }
        | undefined;

    return {
        title: `${pages?.invoices?.title ?? "Invoices"} — Invoify`,
    };
}

export default function InvoicesRoute() {
    return <InvoicesPage />;
}
