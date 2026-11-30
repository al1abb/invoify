"use client";

import { useFormContext, useWatch } from "react-hook-form";

import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { Label } from "@/components/ui/label";

import { useTranslationContext } from "@/contexts/TranslationContext";

import type { InvoiceType } from "@/types";
import type { RoundingConfig } from "@/lib/schemas";

const RoundingSelect = () => {
    const { setValue, control } = useFormContext<InvoiceType>();
    const { _t } = useTranslationContext();

    const rounding = useWatch({
        control,
        name: "details.rounding",
    }) as RoundingConfig | undefined;

    const mode = rounding?.mode ?? "none";
    const target = rounding?.target ?? "line";

    const setRounding = (next: Partial<RoundingConfig>) => {
        setValue(
            "details.rounding",
            {
                target: next.target ?? target,
                mode: next.mode ?? mode,
            },
            { shouldDirty: true }
        );
    };

    return (
        <div className="flex flex-wrap items-end gap-3">
            <div className="flex min-w-[10rem] flex-col gap-1.5">
                <Label>{_t("form.steps.lineItems.roundingMode")}</Label>
                <Select
                    value={mode}
                    onValueChange={(value) =>
                        setRounding({
                            mode: value as RoundingConfig["mode"],
                        })
                    }
                >
                    <SelectTrigger
                        className="h-9"
                        data-testid="rounding-mode"
                    >
                        <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value="none">
                            {_t("form.steps.lineItems.roundingNone")}
                        </SelectItem>
                        <SelectItem value="nearest">
                            {_t("form.steps.lineItems.roundingNearest")}
                        </SelectItem>
                        <SelectItem value="ceil">
                            {_t("form.steps.lineItems.roundingCeil")}
                        </SelectItem>
                        <SelectItem value="floor">
                            {_t("form.steps.lineItems.roundingFloor")}
                        </SelectItem>
                    </SelectContent>
                </Select>
            </div>

            {mode !== "none" && (
                <div className="flex min-w-[10rem] flex-col gap-1.5">
                    <Label>{_t("form.steps.lineItems.roundingTarget")}</Label>
                    <Select
                        value={target}
                        onValueChange={(value) =>
                            setRounding({
                                target: value as RoundingConfig["target"],
                            })
                        }
                    >
                        <SelectTrigger
                            className="h-9"
                            data-testid="rounding-target"
                        >
                            <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="line">
                                {_t("form.steps.lineItems.roundingLine")}
                            </SelectItem>
                            <SelectItem value="invoice">
                                {_t("form.steps.lineItems.roundingInvoice")}
                            </SelectItem>
                        </SelectContent>
                    </Select>
                </div>
            )}
        </div>
    );
};

export default RoundingSelect;
