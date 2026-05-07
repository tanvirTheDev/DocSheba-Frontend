import { useState } from "react";
import {
    Box, Button, Dialog, DialogActions, DialogContent, DialogTitle,
    IconButton, Stack, TextField, Tooltip, Typography,
} from "@mui/material";
import DeleteIcon from "@mui/icons-material/Delete";
import EditIcon from "@mui/icons-material/Edit";
import { useSnackbar } from "notistack";
import SectionWrapper from "../SectionWrapper";
import { useReportMutations } from "../../hooks/usePrescription";
import { useApiError } from "@/hooks/useApiError";
import type { PxReportEntry } from "@/types/api";

interface Props { pxId: string; items: PxReportEntry[]; readonly?: boolean; }

interface Form {
    reportName: string;
    reportDate: string;
    resultValue: string;
    unit: string;
}

const EMPTY: Form = { reportName: "", reportDate: "", resultValue: "", unit: "" };

export default function ReportsSection({ pxId, items, readonly }: Props) {
    const { enqueueSnackbar } = useSnackbar();
    const { notify } = useApiError();
    const { add, update, remove } = useReportMutations(pxId);
    const [open, setOpen] = useState(false);
    const [editing, setEditing] = useState<PxReportEntry | null>(null);
    const [form, setForm] = useState<Form>(EMPTY);

    const openAdd = () => { setEditing(null); setForm(EMPTY); setOpen(true); };
    const openEdit = (item: PxReportEntry) => {
        setEditing(item);
        setForm({
            reportName: item.reportName,
            reportDate: item.reportDate ? item.reportDate.slice(0, 10) : "",
            resultValue: item.resultValue ?? "",
            unit: item.unit ?? "",
        });
        setOpen(true);
    };

    const handleSave = async () => {
        if (!form.reportName.trim()) return;
        const payload = {
            reportName: form.reportName.trim(),
            reportDate: form.reportDate || null,
            resultValue: form.resultValue.trim() || null,
            unit: form.unit.trim() || null,
        };
        try {
            if (editing) { await update.mutateAsync({ id: editing.id, data: payload }); }
            else { await add.mutateAsync(payload); }
            enqueueSnackbar(editing ? "Updated." : "Added.", { variant: "success" });
            setOpen(false);
        } catch (err) { notify(err); }
    };

    return (
        <>
            <SectionWrapper title="Reports (R/E)" count={items.length} onAdd={openAdd} addLabel="Add report" readonly={readonly} defaultExpanded={items.length > 0}>
                {items.length === 0 ? (
                    <Typography variant="body2" color="text.secondary" py={1}>No reports added.</Typography>
                ) : (
                    <Stack spacing={0.75}>
                        {items.map((item) => (
                            <Stack key={item.id} direction="row" alignItems="center" spacing={1}>
                                <Box flexGrow={1}>
                                    <Typography variant="body2" fontWeight={500}>{item.reportName}</Typography>
                                    <Typography variant="caption" color="text.secondary">
                                        {[
                                            item.reportDate ? item.reportDate.slice(0, 10) : null,
                                            item.resultValue ? `Result: ${item.resultValue}${item.unit ? ` ${item.unit}` : ""}` : null,
                                        ].filter(Boolean).join(" · ")}
                                    </Typography>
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
                <DialogTitle>{editing ? "Edit Report" : "Add Report"}</DialogTitle>
                <DialogContent>
                    <Stack spacing={1.5} pt={0.5}>
                        <TextField
                            autoFocus
                            label="Report name"
                            size="small"
                            fullWidth
                            placeholder="e.g. CBC, Chest X-ray, ECG"
                            value={form.reportName}
                            onChange={(e) => setForm((f) => ({ ...f, reportName: e.target.value }))}
                        />
                        <Stack direction="row" spacing={1}>
                            <TextField
                                label="Report date"
                                type="date"
                                size="small"
                                InputLabelProps={{ shrink: true }}
                                value={form.reportDate}
                                onChange={(e) => setForm((f) => ({ ...f, reportDate: e.target.value }))}
                                sx={{ flex: 1 }}
                            />
                            <TextField
                                label="Result value"
                                size="small"
                                placeholder="e.g. 12.5"
                                value={form.resultValue}
                                onChange={(e) => setForm((f) => ({ ...f, resultValue: e.target.value }))}
                                sx={{ flex: 1 }}
                            />
                            <TextField
                                label="Unit"
                                size="small"
                                placeholder="e.g. g/dL"
                                value={form.unit}
                                onChange={(e) => setForm((f) => ({ ...f, unit: e.target.value }))}
                                sx={{ flex: 1 }}
                            />
                        </Stack>
                    </Stack>
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setOpen(false)}>Cancel</Button>
                    <Button variant="contained" onClick={handleSave} disabled={!form.reportName.trim()} loading={add.isPending || update.isPending}>
                        {editing ? "Save" : "Add"}
                    </Button>
                </DialogActions>
            </Dialog>
        </>
    );
}
