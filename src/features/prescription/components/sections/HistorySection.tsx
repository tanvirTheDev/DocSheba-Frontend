/**
 * HistorySection — boolean flag chip-grid + otherNotes (upsert).
 */

import { useEffect, useState } from "react";
import {
    Box, Button, Chip, Stack, TextField, Typography,
} from "@mui/material";
import { useSnackbar } from "notistack";
import SectionWrapper from "../SectionWrapper";
import { useUpsertHistory } from "../../hooks/usePrescription";
import { useApiError } from "@/hooks/useApiError";
import type { PxHistory } from "@/types/api";

type HistoryFlag = keyof Omit<PxHistory, "id" | "prescriptionId" | "otherNotes">;

const FLAGS: { key: HistoryFlag; label: string }[] = [
    { key: "htn", label: "HTN" },
    { key: "dm", label: "DM" },
    { key: "ihd", label: "IHD" },
    { key: "ckd", label: "CKD" },
    { key: "cld", label: "CLD" },
    { key: "copd", label: "COPD" },
    { key: "asthma", label: "Asthma" },
    { key: "cvd", label: "CVD" },
    { key: "malignancy", label: "Malignancy" },
    { key: "allergy", label: "Allergy" },
    { key: "smoking", label: "Smoking" },
    { key: "tobaccoChewing", label: "Tobacco" },
    { key: "drugAbuse", label: "Drug Abuse" },
    { key: "depression", label: "Depression" },
    { key: "psychiatricDisorder", label: "Psychiatric" },
];

interface Props {
    pxId: string;
    history: PxHistory | null;
    readonly?: boolean;
}

type FlagState = Record<HistoryFlag, boolean>;

const defaultFlags = (): FlagState =>
    Object.fromEntries(FLAGS.map(({ key }) => [key, false])) as FlagState;

export default function HistorySection({ pxId, history, readonly }: Props) {
    const { enqueueSnackbar } = useSnackbar();
    const { notify } = useApiError();
    const upsert = useUpsertHistory(pxId);

    const [flags, setFlags] = useState<FlagState>(defaultFlags);
    const [otherNotes, setOtherNotes] = useState("");
    const [dirty, setDirty] = useState(false);

    useEffect(() => {
        if (history) {
            const f = {} as FlagState;
            FLAGS.forEach(({ key }) => { f[key] = history[key]; });
            setFlags(f);
            setOtherNotes(history.otherNotes ?? "");
            setDirty(false);
        }
    }, [history]);

    const toggle = (key: HistoryFlag) => {
        if (readonly) return;
        setFlags((f) => ({ ...f, [key]: !f[key] }));
        setDirty(true);
    };

    const handleSave = async () => {
        try {
            await upsert.mutateAsync({ ...flags, otherNotes: otherNotes || null });
            enqueueSnackbar("History saved.", { variant: "success" });
            setDirty(false);
        } catch (err) { notify(err); }
    };

    const activeCount = FLAGS.filter(({ key }) => flags[key]).length;

    return (
        <SectionWrapper title="History (H/O)" count={activeCount} readonly={readonly}>
            <Stack spacing={1.5}>
                <Box sx={{ display: "flex", flexWrap: "wrap", gap: 0.75 }}>
                    {FLAGS.map(({ key, label }) => (
                        <Chip
                            key={key}
                            label={label}
                            size="small"
                            color={flags[key] ? "primary" : "default"}
                            variant={flags[key] ? "filled" : "outlined"}
                            onClick={() => toggle(key)}
                            sx={{ cursor: readonly ? "default" : "pointer" }}
                        />
                    ))}
                </Box>
                <TextField
                    label="Other notes"
                    size="small"
                    fullWidth
                    multiline
                    rows={2}
                    value={otherNotes}
                    onChange={(e) => { setOtherNotes(e.target.value); setDirty(true); }}
                    disabled={readonly}
                    placeholder="Allergies, family history, etc."
                />
                {!readonly && dirty && (
                    <Box>
                        <Button variant="contained" size="small" onClick={handleSave} loading={upsert.isPending}>
                            Save history
                        </Button>
                    </Box>
                )}
                {!history && !dirty && (
                    <Typography variant="caption" color="text.secondary">
                        Select conditions above and save.
                    </Typography>
                )}
            </Stack>
        </SectionWrapper>
    );
}
