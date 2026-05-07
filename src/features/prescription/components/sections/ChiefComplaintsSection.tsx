import { useState } from "react";
import {
    Box, Button, Dialog, DialogActions, DialogContent, DialogTitle,
    IconButton, MenuItem, Stack, TextField, Tooltip, Typography,
} from "@mui/material";
import DeleteIcon from "@mui/icons-material/Delete";
import EditIcon from "@mui/icons-material/Edit";
import { useSnackbar } from "notistack";
import SectionWrapper from "../SectionWrapper";
import { useChiefComplaintMutations } from "../../hooks/usePrescription";
import { useApiError } from "@/hooks/useApiError";
import type { PxChiefComplaint } from "@/types/api";
import { DurationUnit } from "@/types/enums";

interface Props {
    pxId: string;
    items: PxChiefComplaint[];
    readonly?: boolean;
}

interface FormState {
    complaint: string;
    duration: string;
    durationUnit: string;
}

const EMPTY: FormState = { complaint: "", duration: "", durationUnit: "" };

export default function ChiefComplaintsSection({ pxId, items, readonly }: Props) {
    const { enqueueSnackbar } = useSnackbar();
    const { notify } = useApiError();
    const { add, update, remove } = useChiefComplaintMutations(pxId);

    const [open, setOpen] = useState(false);
    const [editing, setEditing] = useState<PxChiefComplaint | null>(null);
    const [form, setForm] = useState<FormState>(EMPTY);

    const openAdd = () => { setEditing(null); setForm(EMPTY); setOpen(true); };
    const openEdit = (item: PxChiefComplaint) => {
        setEditing(item);
        setForm({ complaint: item.complaint, duration: item.duration ?? "", durationUnit: item.durationUnit ?? "" });
        setOpen(true);
    };

    const handleSave = async () => {
        if (!form.complaint.trim()) return;
        const payload = {
            complaint: form.complaint.trim(),
            duration: form.duration || null,
            durationUnit: (form.durationUnit as typeof DurationUnit[number]) || null,
            sortOrder: editing ? editing.sortOrder : items.length,
        };
        try {
            if (editing) {
                await update.mutateAsync({ id: editing.id, data: payload });
                enqueueSnackbar("Updated.", { variant: "success" });
            } else {
                await add.mutateAsync(payload);
                enqueueSnackbar("Added.", { variant: "success" });
            }
            setOpen(false);
        } catch (err) { notify(err); }
    };

    const handleDelete = async (id: string) => {
        try { await remove.mutateAsync(id); enqueueSnackbar("Removed.", { variant: "success" }); }
        catch (err) { notify(err); }
    };

    return (
        <>
            <SectionWrapper title="Chief Complaints" count={items.length} onAdd={openAdd} readonly={readonly}>
                {items.length === 0 ? (
                    <Typography variant="body2" color="text.secondary" py={1}>No complaints added.</Typography>
                ) : (
                    <Stack spacing={0.5}>
                        {items.map((item) => (
                            <Stack key={item.id} direction="row" alignItems="center" spacing={1}>
                                <Typography variant="body2" flexGrow={1}>
                                    {item.complaint}
                                    {item.duration && (
                                        <Typography component="span" variant="caption" color="text.secondary" ml={1}>
                                            × {item.duration}{item.durationUnit ? ` ${item.durationUnit.toLowerCase()}` : ""}
                                        </Typography>
                                    )}
                                </Typography>
                                {!readonly && (
                                    <Box>
                                        <Tooltip title="Edit"><IconButton size="small" onClick={() => openEdit(item)}><EditIcon fontSize="small" /></IconButton></Tooltip>
                                        <Tooltip title="Delete"><IconButton size="small" color="error" onClick={() => handleDelete(item.id)}><DeleteIcon fontSize="small" /></IconButton></Tooltip>
                                    </Box>
                                )}
                            </Stack>
                        ))}
                    </Stack>
                )}
            </SectionWrapper>

            <Dialog open={open} onClose={() => setOpen(false)} maxWidth="xs" fullWidth>
                <DialogTitle>{editing ? "Edit Complaint" : "Add Complaint"}</DialogTitle>
                <DialogContent>
                    <Stack spacing={1.5} pt={0.5}>
                        <TextField label="Complaint" size="small" fullWidth value={form.complaint}
                            onChange={(e) => setForm((f) => ({ ...f, complaint: e.target.value }))} autoFocus />
                        <Stack direction="row" spacing={1}>
                            <TextField label="Duration" size="small" value={form.duration}
                                onChange={(e) => setForm((f) => ({ ...f, duration: e.target.value }))} sx={{ flex: 1 }} />
                            <TextField select label="Unit" size="small" value={form.durationUnit}
                                onChange={(e) => setForm((f) => ({ ...f, durationUnit: e.target.value }))} sx={{ flex: 1 }}>
                                <MenuItem value="">—</MenuItem>
                                {DurationUnit.map((u) => <MenuItem key={u} value={u}>{u.charAt(0) + u.slice(1).toLowerCase()}</MenuItem>)}
                            </TextField>
                        </Stack>
                    </Stack>
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setOpen(false)}>Cancel</Button>
                    <Button variant="contained" onClick={handleSave}
                        disabled={!form.complaint.trim()}
                        loading={add.isPending || update.isPending}>
                        {editing ? "Save" : "Add"}
                    </Button>
                </DialogActions>
            </Dialog>
        </>
    );
}
