/**
 * BmiSection — weight + height inputs, auto-computes BMI / class / ideal weight.
 * Upsert pattern (PUT). Shows computed results inline.
 */

import { useEffect, useState } from "react";
import {
    Box, Button, Chip, Stack, TextField, Typography,
} from "@mui/material";
import { useSnackbar } from "notistack";
import SectionWrapper from "../SectionWrapper";
import { useUpsertBmi } from "../../hooks/usePrescription";
import { calcBmi, bmiClassColor } from "../../lib/bmi";
import { useApiError } from "@/hooks/useApiError";
import type { PxBmiRecord } from "@/types/api";

interface Props { pxId: string; record: PxBmiRecord | null; readonly?: boolean; }

interface Form {
    weightKg: string;
    heightFeet: string;
    heightInches: string;
    insulin: string;
    qScore: string;
    wwi: string;
    bild: string;
}

const toForm = (r: PxBmiRecord | null): Form => ({
    weightKg: r?.weightKg != null ? String(r.weightKg) : "",
    heightFeet: r?.heightFeet != null ? String(r.heightFeet) : "",
    heightInches: r?.heightInches != null ? String(r.heightInches) : "",
    insulin: r?.insulin != null ? String(r.insulin) : "",
    qScore: r?.qScore != null ? String(r.qScore) : "",
    wwi: r?.wwi != null ? String(r.wwi) : "",
    bild: r?.bild != null ? String(r.bild) : "",
});

export default function BmiSection({ pxId, record, readonly }: Props) {
    const { enqueueSnackbar } = useSnackbar();
    const { notify } = useApiError();
    const upsert = useUpsertBmi(pxId);
    const [form, setForm] = useState<Form>(toForm(record));
    const [dirty, setDirty] = useState(false);

    // Sync when record loads
    useEffect(() => { setForm(toForm(record)); }, [record]);

    const set = (field: keyof Form, value: string) => {
        setForm((f) => ({ ...f, [field]: value }));
        setDirty(true);
    };

    // Live BMI calculation
    const w = parseFloat(form.weightKg);
    const ft = parseFloat(form.heightFeet) || 0;
    const inch = parseFloat(form.heightInches) || 0;
    const bmiResult = !isNaN(w) && w > 0 && (ft > 0 || inch > 0) ? calcBmi(w, ft, inch) : null;

    const handleSave = async () => {
        const payload = {
            weightKg: form.weightKg ? parseFloat(form.weightKg) : null,
            heightFeet: form.heightFeet ? parseFloat(form.heightFeet) : null,
            heightInches: form.heightInches ? parseFloat(form.heightInches) : null,
            insulin: form.insulin ? parseFloat(form.insulin) : null,
            qScore: form.qScore ? parseFloat(form.qScore) : null,
            wwi: form.wwi ? parseFloat(form.wwi) : null,
            bild: form.bild ? parseFloat(form.bild) : null,
        };
        try {
            await upsert.mutateAsync(payload);
            enqueueSnackbar("BMI saved.", { variant: "success" });
            setDirty(false);
        } catch (err) { notify(err); }
    };

    const hasData = record?.bmiValue != null || bmiResult;
    const displayBmi = bmiResult ?? (record?.bmiValue != null ? { bmiValue: record.bmiValue, bmiClass: record.bmiClass, idealWeightKg: record.idealWeightKg } : null);

    return (
        <SectionWrapper
            title="BMI Record"
            count={hasData ? 1 : 0}
            readonly={readonly}
            defaultExpanded={!!record}
        >
            <Stack spacing={1.5}>
                <Stack direction="row" spacing={1} flexWrap="wrap">
                    <TextField
                        label="Weight (kg)"
                        size="small"
                        type="number"
                        inputProps={{ min: 0, step: 0.1 }}
                        value={form.weightKg}
                        onChange={(e) => set("weightKg", e.target.value)}
                        disabled={readonly}
                        sx={{ width: 130 }}
                    />
                    <TextField
                        label="Height (ft)"
                        size="small"
                        type="number"
                        inputProps={{ min: 0, max: 9 }}
                        value={form.heightFeet}
                        onChange={(e) => set("heightFeet", e.target.value)}
                        disabled={readonly}
                        sx={{ width: 110 }}
                    />
                    <TextField
                        label="Height (in)"
                        size="small"
                        type="number"
                        inputProps={{ min: 0, max: 11 }}
                        value={form.heightInches}
                        onChange={(e) => set("heightInches", e.target.value)}
                        disabled={readonly}
                        sx={{ width: 110 }}
                    />
                </Stack>

                {/* BMI result display */}
                {displayBmi && (
                    <Stack direction="row" spacing={1.5} alignItems="center" flexWrap="wrap">
                        <Box>
                            <Typography variant="caption" color="text.secondary">BMI</Typography>
                            <Typography variant="body2" fontWeight={700}>{displayBmi.bmiValue}</Typography>
                        </Box>
                        {displayBmi.bmiClass && (
                            <Chip
                                label={displayBmi.bmiClass}
                                size="small"
                                color={bmiClassColor(displayBmi.bmiClass)}
                            />
                        )}
                        {displayBmi.idealWeightKg != null && (
                            <Box>
                                <Typography variant="caption" color="text.secondary">Ideal weight</Typography>
                                <Typography variant="body2">{displayBmi.idealWeightKg} kg</Typography>
                            </Box>
                        )}
                    </Stack>
                )}

                {/* Extra metabolic fields */}
                <Stack direction="row" spacing={1} flexWrap="wrap">
                    {(["insulin", "qScore", "wwi", "bild"] as const).map((field) => (
                        <TextField
                            key={field}
                            label={field === "qScore" ? "Q-Score" : field === "wwi" ? "WWI" : field === "bild" ? "BILD" : "Insulin"}
                            size="small"
                            type="number"
                            inputProps={{ min: 0, step: 0.01 }}
                            value={form[field]}
                            onChange={(e) => set(field, e.target.value)}
                            disabled={readonly}
                            sx={{ width: 110 }}
                        />
                    ))}
                </Stack>

                {!readonly && dirty && (
                    <Box>
                        <Button
                            variant="contained"
                            size="small"
                            loading={upsert.isPending}
                            onClick={handleSave}
                        >
                            Save BMI
                        </Button>
                    </Box>
                )}
            </Stack>
        </SectionWrapper>
    );
}
