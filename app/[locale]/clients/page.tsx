import type { Metadata } from "next";

import ClientsPage from "@/app/components/pages/ClientsPage";
import { getMessages } from "@/i18n/messages";

export async function generateMetadata(props: {
    params: Promise<{ locale: string }>;
}): Promise<Metadata> {
    const { locale } = await props.params;
    const messages = await getMessages(locale);
    const pages = messages?.pages as
        | { clients?: { title?: string } }
        | undefined;

    return {
        title: `${pages?.clients?.title ?? "Clients"} — Invoify`,
    };
}

export default function ClientsRoute() {
    return <ClientsPage />;
}
