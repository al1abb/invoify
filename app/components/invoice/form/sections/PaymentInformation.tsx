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

    /*
     * Default account name to the sender once, and keep following the sender
     * while the account name is still empty or still matches the previous
     * sender name (so we never clobber a manual edit).
     */
    const lastAutoName = useRef<string>("");

    useEffect(() => {
        const name = (senderName ?? "").trim();
        if (!name) return;

        const current = (accountName ?? "").trim();
        const shouldFill =
            !current || current === lastAutoName.current;

        if (shouldFill) {
            setValue("details.paymentInformation.accountName", name, {
                shouldDirty: false,
            });
            lastAutoName.current = name;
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
