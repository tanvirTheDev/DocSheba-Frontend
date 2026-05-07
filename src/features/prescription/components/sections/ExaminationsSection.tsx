import { useState } from "react";
import {
    Box, Button, Dialog, DialogActions, DialogContent, DialogTitle,
    IconButton, Stack, TextField, Tooltip, Typography,
} from "@mui/material";
import DeleteIcon from "@mui/icons-material/Delete";
import EditIcon from "@mui/icons-material/Edit";
import { useSnackbar } from "notistack";
import SectionWrapper from "../SectionWrapper";
import { useExaminationMutations } from "../../hooks/usePrescription";
import { useApiError } from "@/hooks/useApiError";
import type { PxExamination } from "@/types/api";

interface Props { pxId: string; items: PxExamination[]; readonly?: boolean; }
interface Form { parameter: string; value: string; unit: string; }
const EMPTY: Form = { parameter: "", value: "", unit: "" };

export default function ExaminationsSection({ pxId, items, readonly }: Props) {
    const { enqueueSnackbar } = useSnackbar();
    const { notify } = useApiError();
    const { add, update, remove } = useExaminationMutations(pxId);
    const [open, setOpen] = useState(false);
    const [editing, setEditing] = useState<PxExamination | null>(null);
    const [form, setForm] = useState<Form>(EMPTY);

    const openAdd = () => { setEditing(null); setForm(EMPTY); setOpen(true); };
    const openEdit = (item: PxExamination) => {
        setEditing(item);
        setForm({ parameter: item.parameter, value: item.value ?? "", unit: item.unit ?? "" });
        setOpen(true);
    };

    const handleSave = async () => {
        if (!form.parameter.trim()) return;
        const payload = { parameter: form.parameter.trim(), value: form.value || null, unit: form.unit || null, sortOrder: editing?.sortOrder ?? items.length };
        try {
            if (editing) { await update.mutateAsync({ id: editing.id, data: payload }); }
            else { await add.mutateAsync(payload); }
            enqueueSnackbar(editing ? "Updated." : "Added.", { variant: "success" });
            setOpen(false);
        } catch (err) { notify(err); }
    };

    return (
        <>
            <SectionWrapper title="Examinations (O/E)" count={items.length} onAdd={openAdd} readonly={readonly}>
                {items.length === 0 ? (
                    <Typography variant="body2" color="text.secondary" py={1}>No examinations added.</Typography>
                ) : (
                    <Stack spacing={0.5}>
                        {items.map((item) => (
                            <Stack key={item.id} direction="row" alignItems="center" spacing={1}>
                                <Typography variant="body2" sx={{ minWidth: 140, fontWeight: 500 }}>{item.parameter}</Typography>
                                <Typography variant="body2" flexGrow={1} color="text.secondary">
                                    {item.value ?? "—"}{item.unit ? ` ${item.unit}` : ""}
                                </Typography>
                                {!readonly && (
                                    <Box>
                                        <Tooltip title="Edit"><IconButton size="small" onClick={() => openEdit(item)}><EditIcon fontSize="small" /></IconButton></Tooltip>
                                        <Tooltip title="Delete"><IconButton size="small" color="error" onClick={() => remove.mutateAsync(item.id).catch(notify)}><DeleteIcon fontSize="small" /></IconButton></Tooltip>
                                    </Box>
                                )}
                            </Stack>
                        ))}
                    </Stack>
                )}
            </SectionWrapper>
            <Dialog open={open} onClose={() => setOpen(false)} maxWidth="xs" fullWidth>
                <DialogTitle>{editing ? "Edit Examination" : "Add Examination"}</DialogTitle>
                <DialogContent>
                    <Stack spacing={1.5} pt={0.5}>
                        <TextField label="Parameter" size="small" fullWidth autoFocus value={form.parameter} onChange={(e) => setForm((f) => ({ ...f, parameter: e.target.value }))} />
                        <Stack direction="row" spacing={1}>
                            <TextField label="Value" size="small" value={form.value} onChange={(e) => setForm((f) => ({ ...f, value: e.target.value }))} sx={{ flex: 2 }} />
                            <TextField label="Unit" size="small" value={form.unit} onChange={(e) => setForm((f) => ({ ...f, unit: e.target.value }))} sx={{ flex: 1 }} />
                        </Stack>
                    </Stack>
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setOpen(false)}>Cancel</Button>
                    <Button variant="contained" onClick={handleSave} disabled={!form.parameter.trim()} loading={add.isPending || update.isPending}>{editing ? "Save" : "Add"}</Button>
                </DialogActions>
            </Dialog>
        </>
    );
}
