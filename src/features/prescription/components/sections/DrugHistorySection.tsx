import { useState } from "react";
import {
    Box, Button, Dialog, DialogActions, DialogContent, DialogTitle,
    IconButton, Stack, TextField, Tooltip, Typography,
} from "@mui/material";
import DeleteIcon from "@mui/icons-material/Delete";
import EditIcon from "@mui/icons-material/Edit";
import { useSnackbar } from "notistack";
import SectionWrapper from "../SectionWrapper";
import { useDrugHistoryMutations } from "../../hooks/usePrescription";
import { useApiError } from "@/hooks/useApiError";
import type { PxDrugHistory } from "@/types/api";

interface Props { pxId: string; items: PxDrugHistory[]; readonly?: boolean; }
interface Form { drugName: string; details: string; }
const EMPTY: Form = { drugName: "", details: "" };

export default function DrugHistorySection({ pxId, items, readonly }: Props) {
    const { enqueueSnackbar } = useSnackbar();
    const { notify } = useApiError();
    const { add, update, remove } = useDrugHistoryMutations(pxId);
    const [open, setOpen] = useState(false);
    const [editing, setEditing] = useState<PxDrugHistory | null>(null);
    const [form, setForm] = useState<Form>(EMPTY);

    const openAdd = () => { setEditing(null); setForm(EMPTY); setOpen(true); };
    const openEdit = (item: PxDrugHistory) => { setEditing(item); setForm({ drugName: item.drugName, details: item.details ?? "" }); setOpen(true); };

    const handleSave = async () => {
        if (!form.drugName.trim()) return;
        const payload = { drugName: form.drugName.trim(), details: form.details || null, sortOrder: editing?.sortOrder ?? items.length };
        try {
            if (editing) { await update.mutateAsync({ id: editing.id, data: payload }); }
            else { await add.mutateAsync(payload); }
            enqueueSnackbar(editing ? "Updated." : "Added.", { variant: "success" });
            setOpen(false);
        } catch (err) { notify(err); }
    };

    return (
        <>
            <SectionWrapper title="Drug History (D/H)" count={items.length} onAdd={openAdd} readonly={readonly}>
                {items.length === 0 ? (
                    <Typography variant="body2" color="text.secondary" py={1}>No drug history added.</Typography>
                ) : (
                    <Stack spacing={0.5}>
                        {items.map((item) => (
                            <Stack key={item.id} direction="row" alignItems="center" spacing={1}>
                                <Box flexGrow={1}>
                                    <Typography variant="body2" fontWeight={500}>{item.drugName}</Typography>
                                    {item.details && <Typography variant="caption" color="text.secondary">{item.details}</Typography>}
                                </Box>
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
                <DialogTitle>{editing ? "Edit Drug History" : "Add Drug History"}</DialogTitle>
                <DialogContent>
                    <Stack spacing={1.5} pt={0.5}>
                        <TextField autoFocus label="Drug name" size="small" fullWidth value={form.drugName} onChange={(e) => setForm((f) => ({ ...f, drugName: e.target.value }))} />
                        <TextField label="Details (dose, duration, reason)" size="small" fullWidth value={form.details} onChange={(e) => setForm((f) => ({ ...f, details: e.target.value }))} />
                    </Stack>
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setOpen(false)}>Cancel</Button>
                    <Button variant="contained" onClick={handleSave} disabled={!form.drugName.trim()} loading={add.isPending || update.isPending}>{editing ? "Save" : "Add"}</Button>
                </DialogActions>
            </Dialog>
        </>
    );
}
