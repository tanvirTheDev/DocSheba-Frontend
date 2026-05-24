import { useState } from "react";
import {
    Alert,
    Box,
    Button,
    CircularProgress,
    Dialog,
    DialogActions,
    DialogContent,
    DialogTitle,
    Divider,
    FormControlLabel,
    IconButton,
    MenuItem,
    Stack,
    Switch,
    TextField,
    TextField as MuiTextField,
    Tooltip,
    Typography,
} from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import DeleteIcon from "@mui/icons-material/Delete";
import { useSnackbar } from "notistack";
import { useAuthStore } from "@/auth/store";
import { useApiError } from "@/hooks/useApiError";
import {
    usePrescriptionTemplates,
    usePrescriptionTemplateMutations,
} from "../hooks/useTemplates";
import type { PrescriptionTemplate } from "@/types/api";
import TemplateCard from "./TemplateCard";
import DrugPicker from "@/features/prescription/components/DrugPicker";
import ConfirmDialog from "@/components/ConfirmDialog";

type ItemKind = "DRUG" | "DIAGNOSIS" | "ADVICE";

interface ItemForm {
    kind: ItemKind;
    drugId: string | null;
    customBrand: string | null;
    displayName: string;
    dose: string;
    instruction: string;
    mealTime: string;
    duration: string;
    diagnosisText: string;
    adviceText: string;
}

const EMPTY_ITEM: ItemForm = {
    kind: "DRUG",
    drugId: null, customBrand: null, displayName: "",
    dose: "", instruction: "", mealTime: "", duration: "",
    diagnosisText: "", adviceText: "",
};

interface Form {
    templateName: string;
    isShared: boolean;
    items: ItemForm[];
}

const EMPTY_FORM: Form = { templateName: "", isShared: false, items: [] };

function detectKind(item: PrescriptionTemplate["items"][number]): ItemKind {
    if (item.drugId || item.customBrand) return "DRUG";
    if (item.diagnosisText) return "DIAGNOSIS";
    return "ADVICE";
}

export default function PrescriptionTemplateTab() {
    const userId = useAuthStore((s) => s.user?.id);
    const { enqueueSnackbar } = useSnackbar();
    const { notify } = useApiError();
    const { data, isLoading, isError } = usePrescriptionTemplates();
    const { create, update, remove } = usePrescriptionTemplateMutations();

    const [open, setOpen] = useState(false);
    const [editing, setEditing] = useState<PrescriptionTemplate | null>(null);
    const [form, setForm] = useState<Form>(EMPTY_FORM);
    const [confirmId, setConfirmId] = useState<string | null>(null);

    const openAdd = () => { setEditing(null); setForm(EMPTY_FORM); setOpen(true); };
    const openEdit = (t: PrescriptionTemplate) => {
        setEditing(t);
        setForm({
            templateName: t.templateName,
            isShared: t.isShared,
            items: t.items.map((i) => ({
                kind: detectKind(i),
                drugId: i.drugId,
                customBrand: i.customBrand,
                displayName:
                    i.customBrand ??
                    (i.drug ? `${i.drug.brandName}${i.drug.strength ? ` ${i.drug.strength}` : ""}` : ""),
                dose: i.dose ?? "",
                instruction: i.instruction ?? "",
                mealTime: i.mealTime ?? "",
                duration: i.duration ?? "",
                diagnosisText: i.diagnosisText ?? "",
                adviceText: i.adviceText ?? "",
            })),
        });
        setOpen(true);
    };

    const addItem = (kind: ItemKind) =>
        setForm((f) => ({ ...f, items: [...f.items, { ...EMPTY_ITEM, kind }] }));
    const removeItem = (idx: number) =>
        setForm((f) => ({ ...f, items: f.items.filter((_, i) => i !== idx) }));
    const updateItem = (idx: number, patch: Partial<ItemForm>) =>
        setForm((f) => ({
            ...f,
            items: f.items.map((it, i) => (i === idx ? { ...it, ...patch } : it)),
        }));

    const isValid = !!form.templateName.trim();

    const handleSave = async () => {
        if (!isValid) return;
        const payload = {
            templateName: form.templateName.trim(),
            isShared: form.isShared,
            items: form.items.map((it, idx) => ({
                drugId: it.kind === "DRUG" ? it.drugId : null,
                customBrand: it.kind === "DRUG" ? it.customBrand : null,
                dose: it.kind === "DRUG" && it.dose ? it.dose : null,
                instruction: it.kind === "DRUG" && it.instruction ? it.instruction : null,
                mealTime: it.kind === "DRUG" && it.mealTime ? it.mealTime : null,
                duration: it.kind === "DRUG" && it.duration ? it.duration : null,
                diagnosisText: it.kind === "DIAGNOSIS" ? it.diagnosisText : null,
                adviceText: it.kind === "ADVICE" ? it.adviceText : null,
                sortOrder: idx,
            })),
        };
        try {
            if (editing) await update.mutateAsync({ id: editing.id, data: payload });
            else await create.mutateAsync(payload);
            enqueueSnackbar(editing ? "Updated." : "Created.", { variant: "success" });
            setOpen(false);
        } catch (err) { notify(err); }
    };

    const handleDelete = async () => {
        if (!confirmId) return;
        try {
            await remove.mutateAsync(confirmId);
            enqueueSnackbar("Deleted.", { variant: "success" });
            setConfirmId(null);
        } catch (err) { notify(err); }
    };

    if (isLoading) return <CircularProgress />;
    if (isError) return <Alert severity="error">Failed to load prescription templates.</Alert>;

    const renderItemPreview = (item: PrescriptionTemplate["items"][number]) => {
        const kind = detectKind(item);
        if (kind === "DRUG") {
            const name = item.customBrand ?? item.drug?.brandName ?? "Drug";
            return `💊 ${name}${item.dose ? ` — ${item.dose}` : ""}`;
        }
        if (kind === "DIAGNOSIS") return `🩺 ${item.diagnosisText}`;
        return `📝 ${item.adviceText}`;
    };

    return (
        <>
            <Stack direction="row" justifyContent="space-between" mb={2}>
                <Typography variant="body2" color="text.secondary">
                    {data?.length ?? 0} template{(data?.length ?? 0) !== 1 ? "s" : ""}
                </Typography>
                <Button size="small" variant="contained" startIcon={<AddIcon />} onClick={openAdd}>
                    New template
                </Button>
            </Stack>

            {!data || data.length === 0 ? (
                <Typography color="text.secondary" py={3} textAlign="center">
                    No prescription templates yet.
                </Typography>
            ) : (
                <Stack spacing={1}>
                    {data.map((t) => {
                        const isOwn = t.doctorId === userId;
                        return (
                            <TemplateCard
                                key={t.id}
                                templateName={t.templateName}
                                isShared={t.isShared}
                                isOwn={isOwn}
                                onEdit={() => openEdit(t)}
                                onDelete={() => setConfirmId(t.id)}
                            >
                                <Stack spacing={0.25}>
                                    {t.items.length === 0 && (
                                        <Typography variant="caption" color="text.disabled">
                                            (Empty template)
                                        </Typography>
                                    )}
                                    {t.items.slice(0, 5).map((item) => (
                                        <Typography key={item.id} variant="caption" color="text.secondary">
                                            {renderItemPreview(item)}
                                        </Typography>
                                    ))}
                                    {t.items.length > 5 && (
                                        <Typography variant="caption" color="text.disabled">
                                            + {t.items.length - 5} more
                                        </Typography>
                                    )}
                                </Stack>
                            </TemplateCard>
                        );
                    })}
                </Stack>
            )}

            <Dialog open={open} onClose={() => setOpen(false)} maxWidth="md" fullWidth>
                <DialogTitle>
                    {editing ? "Edit Prescription Template" : "New Prescription Template"}
                </DialogTitle>
                <DialogContent>
                    <Stack spacing={1.5} pt={0.5}>
                        <TextField
                            autoFocus
                            label="Template name"
                            size="small"
                            fullWidth
                            value={form.templateName}
                            onChange={(e) => setForm((f) => ({ ...f, templateName: e.target.value }))}
                        />

                        <Divider>Items (drugs, diagnoses, advice)</Divider>

                        {form.items.map((it, idx) => (
                            <Box key={idx} sx={{ border: "1px solid", borderColor: "divider", p: 1.25, borderRadius: 1 }}>
                                <Stack direction="row" alignItems="center" mb={1}>
                                    <MuiTextField
                                        select
                                        size="small"
                                        value={it.kind}
                                        onChange={(e) => updateItem(idx, { kind: e.target.value as ItemKind })}
                                        sx={{ width: 140 }}
                                    >
                                        <MenuItem value="DRUG">Drug</MenuItem>
                                        <MenuItem value="DIAGNOSIS">Diagnosis</MenuItem>
                                        <MenuItem value="ADVICE">Advice</MenuItem>
                                    </MuiTextField>
                                    <Box flexGrow={1} />
                                    <Tooltip title="Remove">
                                        <IconButton size="small" color="error" onClick={() => removeItem(idx)}>
                                            <DeleteIcon fontSize="small" />
                                        </IconButton>
                                    </Tooltip>
                                </Stack>

                                {it.kind === "DRUG" && (
                                    <Stack spacing={1}>
                                        <DrugPicker
                                            value={{
                                                drugId: it.drugId,
                                                customBrand: it.customBrand,
                                                displayName: it.displayName,
                                            }}
                                            onChange={(v) => updateItem(idx, v)}
                                            label="Drug name"
                                        />
                                        <Stack direction="row" spacing={1}>
                                            <TextField
                                                label="Dose"
                                                size="small"
                                                value={it.dose}
                                                onChange={(e) => updateItem(idx, { dose: e.target.value })}
                                                sx={{ flex: 1 }}
                                            />
                                            <TextField
                                                label="Duration"
                                                size="small"
                                                value={it.duration}
                                                onChange={(e) => updateItem(idx, { duration: e.target.value })}
                                                sx={{ flex: 1 }}
                                            />
                                        </Stack>
                                        <Stack direction="row" spacing={1}>
                                            <TextField
                                                label="Meal time"
                                                size="small"
                                                placeholder="After meal"
                                                value={it.mealTime}
                                                onChange={(e) => updateItem(idx, { mealTime: e.target.value })}
                                                sx={{ flex: 1 }}
                                            />
                                            <TextField
                                                label="Instruction"
                                                size="small"
                                                placeholder="1+0+1"
                                                value={it.instruction}
                                                onChange={(e) => updateItem(idx, { instruction: e.target.value })}
                                                sx={{ flex: 1 }}
                                            />
                                        </Stack>
                                    </Stack>
                                )}

                                {it.kind === "DIAGNOSIS" && (
                                    <TextField
                                        label="Diagnosis"
                                        size="small"
                                        fullWidth
                                        value={it.diagnosisText}
                                        onChange={(e) => updateItem(idx, { diagnosisText: e.target.value })}
                                    />
                                )}

                                {it.kind === "ADVICE" && (
                                    <TextField
                                        label="Advice"
                                        size="small"
                                        fullWidth
                                        multiline
                                        rows={2}
                                        value={it.adviceText}
                                        onChange={(e) => updateItem(idx, { adviceText: e.target.value })}
                                    />
                                )}
                            </Box>
                        ))}

                        <Stack direction="row" spacing={1}>
                            <Button size="small" startIcon={<AddIcon />} onClick={() => addItem("DRUG")}>
                                Add drug
                            </Button>
                            <Button size="small" startIcon={<AddIcon />} onClick={() => addItem("DIAGNOSIS")}>
                                Add diagnosis
                            </Button>
                            <Button size="small" startIcon={<AddIcon />} onClick={() => addItem("ADVICE")}>
                                Add advice
                            </Button>
                        </Stack>

                        <FormControlLabel
                            control={
                                <Switch
                                    checked={form.isShared}
                                    onChange={(_, v) => setForm((f) => ({ ...f, isShared: v }))}
                                />
                            }
                            label="Share with other doctors"
                        />
                    </Stack>
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setOpen(false)}>Cancel</Button>
                    <Button
                        variant="contained"
                        onClick={handleSave}
                        disabled={!isValid}
                        loading={create.isPending || update.isPending}
                    >
                        {editing ? "Save" : "Create"}
                    </Button>
                </DialogActions>
            </Dialog>

            <ConfirmDialog
                open={confirmId !== null}
                title="Delete template"
                message="This template will be permanently removed."
                confirmLabel="Delete"
                confirmColor="error"
                loading={remove.isPending}
                onConfirm={handleDelete}
                onCancel={() => setConfirmId(null)}
            />
        </>
    );
}
