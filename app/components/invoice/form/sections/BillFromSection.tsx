"use client";

// RHF
import { useFieldArray, useFormContext, useWatch } from "react-hook-form";

// Components
import {
    BaseButton,
    FormCustomInput,
    FormInput,
    PartyPicker,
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

const BillFromSection = () => {
    const { control, setValue } = useFormContext<InvoiceType>();

    const { _t } = useTranslationContext();

    const CUSTOM_INPUT_NAME = "sender.customInputs";
    const { fields, append, remove } = useFieldArray({
        control: control,
        name: CUSTOM_INPUT_NAME,
    });

    const useSimpleAddress = useWatch({
        control,
        name: "sender.useSimpleAddress",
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
            <Subheading>{_t("form.steps.fromAndTo.billFrom")}:</Subheading>

            {/*
             * Your own details are the ones retyped on every invoice, not just
             * on repeat ones, so this side wants the address book at least as
             * much as the other. It also squares the two columns up: with a
             * picker on one side only, Bill To's first field sat ~84px below
             * Bill From's.
             */}
            <PartyPicker kind="sender" />

            <FormInput
                name="sender.name"
                label={_t("form.steps.fromAndTo.name")}
                placeholder="Your name"
            />
            <FormInput
                name="sender.address"
                label={_t("form.steps.fromAndTo.address")}
                placeholder={
                    useSimpleAddress
                        ? _t("form.steps.fromAndTo.addressFullPlaceholder")
                        : "Your address"
                }
            />

            <div className="flex items-center gap-2">
                <Switch
                    id="sender-simple-address"
                    checked={Boolean(useSimpleAddress)}
                    onCheckedChange={(checked) => {
                        setValue("sender.useSimpleAddress", checked, {
                            shouldDirty: true,
                        });
                        if (checked) {
                            setValue("sender.zipCode", "", {
                                shouldDirty: true,
                            });
                            setValue("sender.city", "", {
                                shouldDirty: true,
                            });
                            setValue("sender.country", "", {
                                shouldDirty: true,
                            });
                        }
                    }}
                />
                <Label htmlFor="sender-simple-address">
                    {_t("form.steps.fromAndTo.simpleAddress")}
                </Label>
            </div>

            {!useSimpleAddress && (
                <>
                    <FormInput
                        name="sender.zipCode"
                        label={_t("form.steps.fromAndTo.zipCode")}
                        placeholder="Your zip code"
                    />
                    <FormInput
                        name="sender.city"
                        label={_t("form.steps.fromAndTo.city")}
                        placeholder="Your city"
                    />
                    <FormInput
                        name="sender.country"
                        label={_t("form.steps.fromAndTo.country")}
                        placeholder="Your country"
                    />
                </>
            )}

            <FormInput
                name="sender.companyCode"
                label={_t("form.steps.fromAndTo.companyCode")}
                placeholder={_t("form.steps.fromAndTo.companyCodePlaceholder")}
            />
            <FormInput
                name="sender.vatCode"
                label={_t("form.steps.fromAndTo.vatCode")}
                placeholder={_t("form.steps.fromAndTo.vatCodePlaceholder")}
            />
            <FormInput
                name="sender.email"
                label={`${_t("form.steps.fromAndTo.email")} (${_t("form.steps.fromAndTo.optional")})`}
                placeholder="Your email"
            />
            <FormInput
                name="sender.phone"
                label={`${_t("form.steps.fromAndTo.phone")} (${_t("form.steps.fromAndTo.optional")})`}
                placeholder="Your phone number"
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
                tooltipLabel="Add custom input to sender"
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

export default BillFromSection;
