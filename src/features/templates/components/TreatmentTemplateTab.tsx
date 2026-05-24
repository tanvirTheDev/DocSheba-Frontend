import { useState } from "react";
import {
    Alert,
    Button,
    CircularProgress,
    Dialog,
    DialogActions,
    DialogContent,
    DialogTitle,
    FormControlLabel,
    Stack,
    Switch,
    TextField,
    Typography,
} from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import { useSnackbar } from "notistack";
import { useAuthStore } from "@/auth/store";
import { useApiError } from "@/hooks/useApiError";
import {
    useTreatmentTemplates,
    useTreatmentTemplateMutations,
} from "../hooks/useTemplates";
import type { TreatmentTemplate } from "@/types/api";
import TemplateCard from "./TemplateCard";
import ConfirmDialog from "@/components/ConfirmDialog";

interface Form {
    templateName: string;
    treatmentNotes: string;
    isShared: boolean;
}

const EMPTY: Form = { templateName: "", treatmentNotes: "", isShared: false };

export default function TreatmentTemplateTab() {
    const userId = useAuthStore((s) => s.user?.id);
    const { enqueueSnackbar } = useSnackbar();
    const { notify } = useApiError();
    const { data, isLoading, isError } = useTreatmentTemplates();
    const { create, update, remove } = useTreatmentTemplateMutations();

    const [open, setOpen] = useState(false);
    const [editing, setEditing] = useState<TreatmentTemplate | null>(null);
    const [form, setForm] = useState<Form>(EMPTY);
    const [confirmId, setConfirmId] = useState<string | null>(null);

    const openAdd = () => { setEditing(null); setForm(EMPTY); setOpen(true); };
    const openEdit = (t: TreatmentTemplate) => {
        setEditing(t);
        setForm({ templateName: t.templateName, treatmentNotes: t.treatmentNotes, isShared: t.isShared });
        setOpen(true);
    };

    const handleSave = async () => {
        if (!form.templateName.trim() || !form.treatmentNotes.trim()) return;
        const payload = {
            templateName: form.templateName.trim(),
            treatmentNotes: form.treatmentNotes.trim(),
            isShared: form.isShared,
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
    if (isError) return <Alert severity="error">Failed to load treatment templates.</Alert>;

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
                    No treatment templates yet.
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
                                <Typography variant="body2" color="text.secondary" sx={{ whiteSpace: "pre-wrap" }}>
                                    {t.treatmentNotes}
                                </Typography>
                            </TemplateCard>
                        );
                    })}
                </Stack>
            )}

            <Dialog open={open} onClose={() => setOpen(false)} maxWidth="sm" fullWidth>
                <DialogTitle>{editing ? "Edit Treatment Template" : "New Treatment Template"}</DialogTitle>
                <DialogContent>
                    <Stack spacing={1.5} pt={0.5}>
                        <TextField
                            autoFocus
                            label="Template name"
                            size="small"
                            fullWidth
                            placeholder="e.g. Hypertension stage 1 protocol"
                            value={form.templateName}
                            onChange={(e) => setForm((f) => ({ ...f, templateName: e.target.value }))}
                        />
                        <TextField
                            label="Treatment notes"
                            size="small"
                            fullWidth
                            multiline
                            rows={6}
                            value={form.treatmentNotes}
                            onChange={(e) => setForm((f) => ({ ...f, treatmentNotes: e.target.value }))}
                        />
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
                        disabled={!form.templateName.trim() || !form.treatmentNotes.trim()}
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
