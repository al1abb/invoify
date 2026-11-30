"use client";

import { useEffect, useRef } from "react";

// RHF
import { useFormContext, useWatch } from "react-hook-form";

// Components
import { FormInput, Subheading } from "@/app/components";

// Contexts
import { useTranslationContext } from "@/contexts/TranslationContext";

import type { InvoiceType } from "@/types";

const PaymentInformation = () => {
    const { _t } = useTranslationContext();
    const { setValue, control } = useFormContext<InvoiceType>();

    const senderName = useWatch({ control, name: "sender.name" });
    const accountName = useWatch({
        control,
        name: "details.paymentInformation.accountName",
    });
    const invoiceNumber = useWatch({
        control,
        name: "details.invoiceNumber",
    });

    /*
     * Default account name to the sender, but only while we still "own" the
     * field. Loaded/imported values are never treated as auto-filled. Clearing
     * the field releases ownership so the sender is not forced back in.
     */
    const owned = useRef(false);
    const lastAutoName = useRef("");
    const bootstrapped = useRef(false);

    // New / loaded / imported invoice — drop ownership of the previous fill.
    useEffect(() => {
        owned.current = false;
        lastAutoName.current = "";
        bootstrapped.current = false;
    }, [invoiceNumber]);

    useEffect(() => {
        const name = (senderName ?? "").trim();
        const current = (accountName ?? "").trim();

        if (!bootstrapped.current) {
            bootstrapped.current = true;
            if (current) {
                // Draft or loaded invoice already has a value — leave it alone.
                owned.current = false;
                return;
            }
        }

        if (owned.current) {
            if (current === "") {
                // User cleared the auto-fill — stop following the sender.
                owned.current = false;
                lastAutoName.current = "";
                return;
            }
            if (current !== lastAutoName.current) {
                // User typed something else.
                owned.current = false;
                return;
            }
            if (!name) return;
            setValue("details.paymentInformation.accountName", name, {
                shouldDirty: false,
            });
            lastAutoName.current = name;
            return;
        }

        // Not owned: fill only an empty field.
        if (!current && name) {
            setValue("details.paymentInformation.accountName", name, {
                shouldDirty: false,
            });
            lastAutoName.current = name;
            owned.current = true;
        }
    }, [senderName, accountName, setValue]);

    return (
        <section>
            <Subheading>{_t("form.steps.paymentInfo.heading")}:</Subheading>
            <div className="mt-5 grid grid-cols-1 gap-5 @xl:grid-cols-2">
                <FormInput
                    name="details.paymentInformation.bankName"
                    label={_t("form.steps.paymentInfo.bankName")}
                    placeholder={_t("form.steps.paymentInfo.bankName")}
                    vertical
                />
                <FormInput
                    name="details.paymentInformation.accountName"
                    label={_t("form.steps.paymentInfo.accountName")}
                    placeholder={_t("form.steps.paymentInfo.accountName")}
                    vertical
                />
                <FormInput
                    name="details.paymentInformation.accountNumber"
                    label={_t("form.steps.paymentInfo.accountNumber")}
                    placeholder={_t("form.steps.paymentInfo.accountNumber")}
                    vertical
                />
            </div>
        </section>
    );
};

export default PaymentInformation;
