/**
 * RxSection — drug prescription items with DrugPicker.
 * Ensures drugId is used when a catalogue match is found;
 * falls back to customBrand for off-catalogue drugs.
 */

import { useState } from "react";
import {
    Box, Button, Dialog, DialogActions, DialogContent, DialogTitle,
    IconButton, Stack, TextField, Tooltip, Typography,
} from "@mui/material";
import DeleteIcon from "@mui/icons-material/Delete";
import EditIcon from "@mui/icons-material/Edit";
import LibraryBooksIcon from "@mui/icons-material/LibraryBooks";
import { useSnackbar } from "notistack";
import SectionWrapper from "../SectionWrapper";
import DrugPicker from "../DrugPicker";
import { useRxItemMutations } from "../../hooks/usePrescription";
import { useApiError } from "@/hooks/useApiError";
import type { PxRxItem } from "@/types/api";
import InsertDrugTemplateDialog from "@/features/templates/components/InsertDrugTemplateDialog";

interface Props { pxId: string; items: PxRxItem[]; readonly?: boolean; }

interface Form {
    drug: { drugId: string | null; customBrand: string | null; displayName: string };
    dose: string;
    instruction: string;
    mealTime: string;
    duration: string;
}

const EMPTY_FORM = (): Form => ({
    drug: { drugId: null, customBrand: null, displayName: "" },
    dose: "", instruction: "", mealTime: "", duration: "",
});

export default function RxSection({ pxId, items, readonly }: Props) {
    const { enqueueSnackbar } = useSnackbar();
    const { notify } = useApiError();
    const { add, update, remove } = useRxItemMutations(pxId);
    const [open, setOpen] = useState(false);
    const [editing, setEditing] = useState<PxRxItem | null>(null);
    const [form, setForm] = useState<Form>(EMPTY_FORM);
    const [templateOpen, setTemplateOpen] = useState(false);

    const openAdd = () => { setEditing(null); setForm(EMPTY_FORM()); setOpen(true); };
    const openEdit = (item: PxRxItem) => {
        setEditing(item);
        setForm({
            drug: {
                drugId: item.drugId,
                customBrand: item.customBrand,
                displayName: item.customBrand ?? (item.drug ? `${item.drug.brandName}${item.drug.strength ? ` ${item.drug.strength}` : ""}` : ""),
            },
            dose: item.dose ?? "",
            instruction: item.instruction ?? "",
            mealTime: item.mealTime ?? "",
            duration: item.duration ?? "",
        });
        setOpen(true);
    };

    const handleSave = async () => {
        if (!form.drug.drugId && !form.drug.customBrand) return;
        const payload = {
            drugId: form.drug.drugId,
            customBrand: form.drug.customBrand,
            itemNo: editing?.itemNo ?? items.length + 1,
            dose: form.dose || null,
            instruction: form.instruction || null,
            mealTime: form.mealTime || null,
            duration: form.duration || null,
            sortOrder: editing?.sortOrder ?? items.length,
        };
        try {
            if (editing) { await update.mutateAsync({ id: editing.id, data: payload }); }
            else { await add.mutateAsync(payload); }
            enqueueSnackbar(editing ? "Updated." : "Added.", { variant: "success" });
            setOpen(false);
        } catch (err) { notify(err); }
    };

    const drugName = (item: PxRxItem) =>
        item.customBrand ?? (item.drug ? `${item.drug.brandName}${item.drug.strength ? ` ${item.drug.strength}` : ""}` : "Unknown");

    return (
        <>
            <SectionWrapper title="Prescription (Rx)" count={items.length} onAdd={openAdd} addLabel="Add drug" readonly={readonly} defaultExpanded={items.length > 0}>
                {!readonly && (
                    <Box mb={1}>
                        <Button
                            size="small"
                            variant="outlined"
                            startIcon={<LibraryBooksIcon />}
                            onClick={() => setTemplateOpen(true)}
                        >
                            Insert from template
                        </Button>
                    </Box>
                )}
                {items.length === 0 ? (
                    <Typography variant="body2" color="text.secondary" py={1}>No drugs added.</Typography>
                ) : (
                    <Stack spacing={1}>
                        {items.map((item, idx) => (
                            <Stack key={item.id} direction="row" alignItems="flex-start" spacing={1}>
                                <Typography variant="body2" color="text.secondary" sx={{ minWidth: 20, pt: 0.25 }}>{idx + 1}.</Typography>
                                <Box flexGrow={1}>
                                    <Typography variant="body2" fontWeight={600}>{drugName(item)}</Typography>
                                    <Typography variant="caption" color="text.secondary">
                                        {[item.dose, item.instruction, item.mealTime, item.duration].filter(Boolean).join(" · ")}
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
                <DialogTitle>{editing ? "Edit Drug" : "Add Drug"}</DialogTitle>
                <DialogContent>
                    <Stack spacing={1.5} pt={0.5}>
                        <DrugPicker
                            value={form.drug}
                            onChange={(v) => setForm((f) => ({ ...f, drug: v }))}
                            label="Drug name / brand"
                            disabled={readonly}
                            error={!form.drug.drugId && !form.drug.customBrand}
                            helperText={!form.drug.drugId && !form.drug.customBrand ? "Required" : undefined}
                        />
                        <Stack direction="row" spacing={1}>
                            <TextField label="Dose" size="small" placeholder="e.g. 1+0+1" value={form.dose} onChange={(e) => setForm((f) => ({ ...f, dose: e.target.value }))} sx={{ flex: 1 }} />
                            <TextField label="Duration" size="small" placeholder="e.g. 7 days" value={form.duration} onChange={(e) => setForm((f) => ({ ...f, duration: e.target.value }))} sx={{ flex: 1 }} />
                        </Stack>
                        <Stack direction="row" spacing={1}>
                            <TextField label="Meal time" size="small" placeholder="e.g. After meal / খাবারের ৩০ মিনিট আগে" value={form.mealTime} onChange={(e) => setForm((f) => ({ ...f, mealTime: e.target.value }))} sx={{ flex: 1 }} />
                            <TextField label="Instruction" size="small" placeholder="e.g. 1+0+1" value={form.instruction} onChange={(e) => setForm((f) => ({ ...f, instruction: e.target.value }))} sx={{ flex: 1 }} />
                        </Stack>
                    </Stack>
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setOpen(false)}>Cancel</Button>
                    <Button variant="contained" onClick={handleSave} disabled={!form.drug.drugId && !form.drug.customBrand} loading={add.isPending || update.isPending}>
                        {editing ? "Save" : "Add drug"}
                    </Button>
                </DialogActions>
            </Dialog>

            <InsertDrugTemplateDialog
                pxId={pxId}
                existingCount={items.length}
                open={templateOpen}
                onClose={() => setTemplateOpen(false)}
            />
        </>
    );
}
