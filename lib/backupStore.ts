import { readParties } from "@/lib/partyStore";
import { readPreferences } from "@/lib/preferencesStore";
import { readSavedInvoices } from "@/lib/invoiceStore";

export type BackupPayload = {
    version: 1;
    exportedAt: string;
    clients: Awaited<ReturnType<typeof readParties>>;
    senders: Awaited<ReturnType<typeof readParties>>;
    savedInvoices: Awaited<ReturnType<typeof readSavedInvoices>>;
    preferences: Awaited<ReturnType<typeof readPreferences>>;
};

/** Bundle everything the app keeps locally for download as JSON. */
export async function buildBackupPayload(): Promise<BackupPayload> {
    const [clients, senders, savedInvoices, preferences] = await Promise.all([
        readParties("receiver"),
        readParties("sender"),
        readSavedInvoices(),
        readPreferences(),
    ]);

    return {
        version: 1,
        exportedAt: new Date().toISOString(),
        clients,
        senders,
        savedInvoices,
        preferences,
    };
}

export function downloadBackupJson(payload: BackupPayload): void {
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
        type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = `invoify-backup-${payload.exportedAt.slice(0, 10)}.json`;
    anchor.click();
    URL.revokeObjectURL(url);
}
