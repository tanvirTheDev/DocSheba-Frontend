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
    Stack,
    Switch,
    TextField,
    Tooltip,
    Typography,
} from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import DeleteIcon from "@mui/icons-material/Delete";
import { useSnackbar } from "notistack";
import { useAuthStore } from "@/auth/store";
import { useApiError } from "@/hooks/useApiError";
import {
    useDrugTemplates,
    useDrugTemplateMutations,
} from "../hooks/useTemplates";
import type { DrugTemplate } from "@/types/api";
import TemplateCard from "./TemplateCard";
import DrugPicker from "@/features/prescription/components/DrugPicker";
import ConfirmDialog from "@/components/ConfirmDialog";

interface ItemForm {
    drugId: string | null;
    customBrand: string | null;
    displayName: string;
    dose: string;
    instruction: string;
    mealTime: string;
    duration: string;
}

const EMPTY_ITEM: ItemForm = {
    drugId: null, customBrand: null, displayName: "",
    dose: "", instruction: "", mealTime: "", duration: "",
};

interface Form {
    templateName: string;
    isShared: boolean;
    items: ItemForm[];
}

const EMPTY_FORM: Form = { templateName: "", isShared: false, items: [{ ...EMPTY_ITEM }] };

export default function DrugTemplateTab() {
    const userId = useAuthStore((s) => s.user?.id);
    const { enqueueSnackbar } = useSnackbar();
    const { notify } = useApiError();
    const { data, isLoading, isError } = useDrugTemplates();
    const { create, update, remove } = useDrugTemplateMutations();

    const [open, setOpen] = useState(false);
    const [editing, setEditing] = useState<DrugTemplate | null>(null);
    const [form, setForm] = useState<Form>(EMPTY_FORM);
    const [confirmId, setConfirmId] = useState<string | null>(null);

    const openAdd = () => {
        setEditing(null);
        setForm({ ...EMPTY_FORM, items: [{ ...EMPTY_ITEM }] });
        setOpen(true);
    };

    const openEdit = (t: DrugTemplate) => {
        setEditing(t);
        setForm({
            templateName: t.templateName,
            isShared: t.isShared,
            items: t.items.map((i) => ({
                drugId: i.drugId,
                customBrand: i.customBrand,
                displayName:
                    i.customBrand ??
                    (i.drug ? `${i.drug.brandName}${i.drug.strength ? ` ${i.drug.strength}` : ""}` : ""),
                dose: i.dose ?? "",
                instruction: i.instruction ?? "",
                mealTime: i.mealTime ?? "",
                duration: i.duration ?? "",
            })),
        });
        setOpen(true);
    };

    const addItem = () => setForm((f) => ({ ...f, items: [...f.items, { ...EMPTY_ITEM }] }));
    const removeItem = (idx: number) =>
        setForm((f) => ({ ...f, items: f.items.filter((_, i) => i !== idx) }));
    const updateItem = (idx: number, patch: Partial<ItemForm>) =>
        setForm((f) => ({
            ...f,
            items: f.items.map((it, i) => (i === idx ? { ...it, ...patch } : it)),
        }));

    const isValid =
        !!form.templateName.trim() &&
        form.items.length > 0 &&
        form.items.every((it) => it.drugId || it.customBrand);

    const handleSave = async () => {
        if (!isValid) return;
        const payload = {
            templateName: form.templateName.trim(),
            isShared: form.isShared,
            items: form.items.map((it, idx) => ({
                drugId: it.drugId,
                customBrand: it.customBrand,
                dose: it.dose || null,
                instruction: it.instruction || null,
                mealTime: it.mealTime || null,
                duration: it.duration || null,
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
    if (isError) return <Alert severity="error">Failed to load drug templates.</Alert>;

    const drugName = (item: DrugTemplate["items"][number]) =>
        item.customBrand ??
        (item.drug ? `${item.drug.brandName}${item.drug.strength ? ` ${item.drug.strength}` : ""}` : "Unknown");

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
                    No drug templates yet.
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
                                    {t.items.map((item, idx) => (
                                        <Typography key={item.id} variant="caption" color="text.secondary">
                                            {idx + 1}. {drugName(item)}
                                            {item.dose ? ` — ${item.dose}` : ""}
                                            {item.mealTime ? ` · ${item.mealTime}` : ""}
                                            {item.duration ? ` · ${item.duration}` : ""}
                                            {item.instruction ? ` (${item.instruction})` : ""}
                                        </Typography>
                                    ))}
                                </Stack>
                            </TemplateCard>
                        );
                    })}
                </Stack>
            )}

            <Dialog open={open} onClose={() => setOpen(false)} maxWidth="md" fullWidth>
                <DialogTitle>{editing ? "Edit Drug Template" : "New Drug Template"}</DialogTitle>
                <DialogContent>
                    <Stack spacing={1.5} pt={0.5}>
                        <TextField
                            autoFocus
                            label="Template name"
                            size="small"
                            fullWidth
                            placeholder="e.g. Common cold protocol"
                            value={form.templateName}
                            onChange={(e) => setForm((f) => ({ ...f, templateName: e.target.value }))}
                        />

                        <Divider>Drug items</Divider>

                        {form.items.map((it, idx) => (
                            <Box key={idx} sx={{ border: "1px solid", borderColor: "divider", p: 1.25, borderRadius: 1 }}>
                                <Stack direction="row" alignItems="center" mb={1}>
                                    <Typography variant="caption" color="text.secondary" flexGrow={1}>
                                        Item #{idx + 1}
                                    </Typography>
                                    {form.items.length > 1 && (
                                        <Tooltip title="Remove">
                                            <IconButton size="small" color="error" onClick={() => removeItem(idx)}>
                                                <DeleteIcon fontSize="small" />
                                            </IconButton>
                                        </Tooltip>
                                    )}
                                </Stack>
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
                                            placeholder="1+0+1"
                                            value={it.dose}
                                            onChange={(e) => updateItem(idx, { dose: e.target.value })}
                                            sx={{ flex: 1 }}
                                        />
                                        <TextField
                                            label="Duration"
                                            size="small"
                                            placeholder="7 days"
                                            value={it.duration}
                                            onChange={(e) => updateItem(idx, { duration: e.target.value })}
                                            sx={{ flex: 1 }}
                                        />
                                    </Stack>
                                    <Stack direction="row" spacing={1}>
                                        <TextField
                                            label="Meal time"
                                            size="small"
                                            placeholder="After meal / খাবারের ৩০ মিনিট আগে"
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
                            </Box>
                        ))}

                        <Button size="small" startIcon={<AddIcon />} onClick={addItem}>
                            Add another drug
                        </Button>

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
