import { useState } from "react";
import {
    Box, Button, Dialog, DialogActions, DialogContent, DialogTitle,
    IconButton, Stack, TextField, Tooltip, Typography,
} from "@mui/material";
import DeleteIcon from "@mui/icons-material/Delete";
import EditIcon from "@mui/icons-material/Edit";
import { useSnackbar } from "notistack";
import SectionWrapper from "../SectionWrapper";
import { useAdviceMutations } from "../../hooks/usePrescription";
import { useApiError } from "@/hooks/useApiError";
import type { PxAdvice } from "@/types/api";

interface Props { pxId: string; items: PxAdvice[]; readonly?: boolean; }

interface Form {
    adviceText: string;
    nextVisitDate: string;
    fee: string;
    visitNo: string;
    doctorContact: string;
    emergencyContact: string;
}

const EMPTY: Form = {
    adviceText: "", nextVisitDate: "", fee: "", visitNo: "",
    doctorContact: "", emergencyContact: "",
};

export default function AdviceSection({ pxId, items, readonly }: Props) {
    const { enqueueSnackbar } = useSnackbar();
    const { notify } = useApiError();
    const { add, update, remove } = useAdviceMutations(pxId);
    const [open, setOpen] = useState(false);
    const [editing, setEditing] = useState<PxAdvice | null>(null);
    const [form, setForm] = useState<Form>(EMPTY);

    const openAdd = () => { setEditing(null); setForm(EMPTY); setOpen(true); };
    const openEdit = (item: PxAdvice) => {
        setEditing(item);
        setForm({
            adviceText: item.adviceText ?? "",
            nextVisitDate: item.nextVisitDate ? item.nextVisitDate.slice(0, 10) : "",
            fee: item.fee != null ? String(item.fee) : "",
            visitNo: item.visitNo != null ? String(item.visitNo) : "",
            doctorContact: item.doctorContact ?? "",
            emergencyContact: item.emergencyContact ?? "",
        });
        setOpen(true);
    };

    const handleSave = async () => {
        if (!form.adviceText.trim() && !form.nextVisitDate) return;
        const payload = {
            adviceText: form.adviceText.trim() || null,
            nextVisitDate: form.nextVisitDate || null,
            fee: form.fee ? parseFloat(form.fee) : null,
            visitNo: form.visitNo ? parseInt(form.visitNo, 10) : null,
            doctorContact: form.doctorContact.trim() || null,
            emergencyContact: form.emergencyContact.trim() || null,
            sortOrder: editing?.sortOrder ?? items.length,
        };
        try {
            if (editing) { await update.mutateAsync({ id: editing.id, data: payload }); }
            else { await add.mutateAsync(payload); }
            enqueueSnackbar(editing ? "Updated." : "Added.", { variant: "success" });
            setOpen(false);
        } catch (err) { notify(err); }
    };

    const isValid = form.adviceText.trim() || form.nextVisitDate;

    return (
        <>
            <SectionWrapper title="Advice / Follow-up" count={items.length} onAdd={openAdd} addLabel="Add advice" readonly={readonly} defaultExpanded={items.length > 0}>
                {items.length === 0 ? (
                    <Typography variant="body2" color="text.secondary" py={1}>No advice added.</Typography>
                ) : (
                    <Stack spacing={1}>
                        {items.map((item) => (
                            <Stack key={item.id} direction="row" alignItems="flex-start" spacing={1}>
                                <Box flexGrow={1}>
                                    {item.adviceText && (
                                        <Typography variant="body2">{item.adviceText}</Typography>
                                    )}
                                    <Stack direction="row" spacing={1} flexWrap="wrap">
                                        {item.nextVisitDate && (
                                            <Typography variant="caption" color="text.secondary">
                                                Next visit: {item.nextVisitDate.slice(0, 10)}
                                            </Typography>
                                        )}
                                        {item.fee != null && (
                                            <Typography variant="caption" color="text.secondary">
                                                Fee: ৳{item.fee}
                                            </Typography>
                                        )}
                                        {item.visitNo != null && (
                                            <Typography variant="caption" color="text.secondary">
                                                Visit #{item.visitNo}
                                            </Typography>
                                        )}
                                        {item.doctorContact && (
                                            <Typography variant="caption" color="text.secondary">
                                                Dr: {item.doctorContact}
                                            </Typography>
                                        )}
                                        {item.emergencyContact && (
                                            <Typography variant="caption" color="text.secondary">
                                                Emergency: {item.emergencyContact}
                                            </Typography>
                                        )}
                                    </Stack>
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

            <Dialog open={open} onClose={() => setOpen(false)} maxWidth="sm" fullWidth>
                <DialogTitle>{editing ? "Edit Advice" : "Add Advice"}</DialogTitle>
                <DialogContent>
                    <Stack spacing={1.5} pt={0.5}>
                        <TextField
                            label="Advice text"
                            size="small"
                            fullWidth
                            multiline
                            rows={3}
                            placeholder="e.g. Take rest, drink plenty of water…"
                            value={form.adviceText}
                            onChange={(e) => setForm((f) => ({ ...f, adviceText: e.target.value }))}
                        />
                        <Stack direction="row" spacing={1}>
                            <TextField
                                label="Next visit date"
                                type="date"
                                size="small"
                                InputLabelProps={{ shrink: true }}
                                value={form.nextVisitDate}
                                onChange={(e) => setForm((f) => ({ ...f, nextVisitDate: e.target.value }))}
                                sx={{ flex: 1 }}
                            />
                            <TextField
                                label="Fee (৳)"
                                size="small"
                                type="number"
                                inputProps={{ min: 0 }}
                                value={form.fee}
                                onChange={(e) => setForm((f) => ({ ...f, fee: e.target.value }))}
                                sx={{ flex: 1 }}
                            />
                            <TextField
                                label="Visit #"
                                size="small"
                                type="number"
                                inputProps={{ min: 1 }}
                                value={form.visitNo}
                                onChange={(e) => setForm((f) => ({ ...f, visitNo: e.target.value }))}
                                sx={{ flex: 1 }}
                            />
                        </Stack>
                        <Stack direction="row" spacing={1}>
                            <TextField
                                label="Doctor contact"
                                size="small"
                                value={form.doctorContact}
                                onChange={(e) => setForm((f) => ({ ...f, doctorContact: e.target.value }))}
                                sx={{ flex: 1 }}
                            />
                            <TextField
                                label="Emergency contact"
                                size="small"
                                value={form.emergencyContact}
                                onChange={(e) => setForm((f) => ({ ...f, emergencyContact: e.target.value }))}
                                sx={{ flex: 1 }}
                            />
                        </Stack>
                    </Stack>
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setOpen(false)}>Cancel</Button>
                    <Button variant="contained" onClick={handleSave} disabled={!isValid} loading={add.isPending || update.isPending}>
                        {editing ? "Save" : "Add"}
                    </Button>
                </DialogActions>
            </Dialog>
        </>
    );
}
