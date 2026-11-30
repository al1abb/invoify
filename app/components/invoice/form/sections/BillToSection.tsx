"use client";

// RHF
import { useFieldArray, useFormContext, useWatch } from "react-hook-form";

// Components
import {
    BaseButton,
    PartyPicker,
    FormCustomInput,
    FormInput,
    Subheading,
} from "@/app/components";

// ShadCn
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";

// Contexts
import { useTranslationContext } from "@/contexts/TranslationContext";

// Icons
import { Plus } from "lucide-react";

import type { InvoiceType } from "@/types";

const BillToSection = () => {
    const { control, setValue } = useFormContext<InvoiceType>();

    const { _t } = useTranslationContext();

    const CUSTOM_INPUT_NAME = "receiver.customInputs";

    const { fields, append, remove } = useFieldArray({
        control: control,
        name: CUSTOM_INPUT_NAME,
    });

    const useSimpleAddress = useWatch({
        control,
        name: "receiver.useSimpleAddress",
    });

    const addNewCustomInput = () => {
        append({
            key: "",
            value: "",
        });
    };

    const removeCustomInput = (index: number) => {
        remove(index);
    };

    return (
        <section className="flex flex-col gap-3">
            <Subheading>{_t("form.steps.fromAndTo.billTo")}:</Subheading>

            {/* Save this client, or fill the fields from one saved before. */}
            <PartyPicker kind="receiver" />

            <FormInput
                name="receiver.name"
                label={_t("form.steps.fromAndTo.name")}
                placeholder="Receiver name"
            />
            <FormInput
                name="receiver.address"
                label={_t("form.steps.fromAndTo.address")}
                placeholder={
                    useSimpleAddress
                        ? _t("form.steps.fromAndTo.addressFullPlaceholder")
                        : "Receiver address"
                }
            />

            <div className="flex items-center gap-2">
                <Switch
                    id="receiver-simple-address"
                    checked={Boolean(useSimpleAddress)}
                    onCheckedChange={(checked) => {
                        setValue("receiver.useSimpleAddress", checked, {
                            shouldDirty: true,
                        });
                        if (checked) {
                            setValue("receiver.zipCode", "", {
                                shouldDirty: true,
                            });
                            setValue("receiver.city", "", {
                                shouldDirty: true,
                            });
                            setValue("receiver.country", "", {
                                shouldDirty: true,
                            });
                        }
                    }}
                />
                <Label htmlFor="receiver-simple-address">
                    {_t("form.steps.fromAndTo.simpleAddress")}
                </Label>
            </div>

            {!useSimpleAddress && (
                <>
                    <FormInput
                        name="receiver.zipCode"
                        label={_t("form.steps.fromAndTo.zipCode")}
                        placeholder="Receiver zip code"
                    />
                    <FormInput
                        name="receiver.city"
                        label={_t("form.steps.fromAndTo.city")}
                        placeholder="Receiver city"
                    />
                    <FormInput
                        name="receiver.country"
                        label={_t("form.steps.fromAndTo.country")}
                        placeholder="Receiver country"
                    />
                </>
            )}

            <FormInput
                name="receiver.companyCode"
                label={_t("form.steps.fromAndTo.companyCode")}
                placeholder={_t("form.steps.fromAndTo.companyCodePlaceholder")}
            />
            <FormInput
                name="receiver.vatCode"
                label={_t("form.steps.fromAndTo.vatCode")}
                placeholder={_t("form.steps.fromAndTo.vatCodePlaceholder")}
            />
            <FormInput
                name="receiver.email"
                label={`${_t("form.steps.fromAndTo.email")} (${_t("form.steps.fromAndTo.optional")})`}
                placeholder="Receiver email"
            />
            <FormInput
                name="receiver.phone"
                label={`${_t("form.steps.fromAndTo.phone")} (${_t("form.steps.fromAndTo.optional")})`}
                placeholder="Receiver phone number"
                type="text"
                inputMode="tel"
                pattern="[0-9+\-\(\)\s]*"
                aria-describedby="phone-format"
                onInput={(e) => {
                    const target = e.target as HTMLInputElement;
                    target.value = target.value.replace(/[^\d\+\-\(\)\s]/g, "");
                }}
            />
            {/* //? key = field.id fixes a bug where wrong field gets deleted  */}
            {fields?.map((field, index) => (
                <FormCustomInput
                    key={field.id}
                    index={index}
                    location={CUSTOM_INPUT_NAME}
                    removeField={removeCustomInput}
                />
            ))}
            <BaseButton
                tooltipLabel="Add custom input to receiver"
                size="sm"
                variant="link"
                className="w-fit"
                onClick={addNewCustomInput}
            >
                <Plus />
                {_t("form.steps.fromAndTo.addCustomInput")}
            </BaseButton>
        </section>
    );
};

export default BillToSection;
