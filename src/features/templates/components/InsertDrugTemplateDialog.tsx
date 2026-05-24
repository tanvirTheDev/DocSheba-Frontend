/**
 * InsertDrugTemplateDialog — picks a drug template and bulk-creates RxItems
 * in the open prescription.
 */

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
    List,
    ListItemButton,
    ListItemText,
    Stack,
    Typography,
} from "@mui/material";
import { useSnackbar } from "notistack";
import { useDrugTemplates } from "../hooks/useTemplates";
import { useRxItemMutations } from "@/features/prescription/hooks/usePrescription";
import { useApiError } from "@/hooks/useApiError";
import type { DrugTemplate } from "@/types/api";

interface Props {
    pxId: string;
    /** Current rxItems count — used to set itemNo and sortOrder for inserts */
    existingCount: number;
    open: boolean;
    onClose: () => void;
}

export default function InsertDrugTemplateDialog({
    pxId,
    existingCount,
    open,
    onClose,
}: Props) {
    const { enqueueSnackbar } = useSnackbar();
    const { notify } = useApiError();
    const { data, isLoading, isError } = useDrugTemplates();
    const { add } = useRxItemMutations(pxId);
    const [selectedId, setSelectedId] = useState<string | null>(null);
    const [busy, setBusy] = useState(false);

    const handleInsert = async () => {
        const template = data?.find((t) => t.id === selectedId);
        if (!template) return;
        setBusy(true);
        try {
            // Insert items sequentially to preserve order
            for (let i = 0; i < template.items.length; i++) {
                const item = template.items[i];
                if (!item) continue;
                await add.mutateAsync({
                    drugId: item.drugId,
                    customBrand: item.customBrand,
                    itemNo: existingCount + i + 1,
                    dose: item.dose,
                    instruction: item.instruction,
                    mealTime: item.mealTime,
                    duration: item.duration,
                    sortOrder: existingCount + i,
                });
            }
            enqueueSnackbar(
                `${template.items.length} drug${template.items.length !== 1 ? "s" : ""} added.`,
                { variant: "success" },
            );
            onClose();
            setSelectedId(null);
        } catch (err) {
            notify(err);
        } finally {
            setBusy(false);
        }
    };

    const drugName = (item: DrugTemplate["items"][number]) =>
        item.customBrand ??
        (item.drug ? `${item.drug.brandName}${item.drug.strength ? ` ${item.drug.strength}` : ""}` : "Unknown");

    const selected = data?.find((t) => t.id === selectedId);

    return (
        <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
            <DialogTitle>Insert from drug template</DialogTitle>
            <DialogContent>
                {isLoading && <Box display="flex" justifyContent="center" py={3}><CircularProgress /></Box>}
                {isError && <Alert severity="error">Failed to load templates.</Alert>}
                {data && data.length === 0 && (
                    <Typography color="text.secondary" py={2} textAlign="center">
                        No drug templates available. Create one in Templates page.
                    </Typography>
                )}
                {data && data.length > 0 && (
                    <Stack spacing={1.5}>
                        <List dense sx={{ border: "1px solid", borderColor: "divider", borderRadius: 1, maxHeight: 240, overflow: "auto" }}>
                            {data.map((t) => (
                                <ListItemButton
                                    key={t.id}
                                    selected={selectedId === t.id}
                                    onClick={() => setSelectedId(t.id)}
                                >
                                    <ListItemText
                                        primary={t.templateName}
                                        secondary={`${t.items.length} drug${t.items.length !== 1 ? "s" : ""}${t.isShared ? " · shared" : ""}`}
                                    />
                                </ListItemButton>
                            ))}
                        </List>

                        {selected && (
                            <Box sx={{ border: "1px dashed", borderColor: "divider", p: 1.25, borderRadius: 1 }}>
                                <Typography variant="caption" color="text.secondary" display="block" mb={0.5}>
                                    Preview — will be appended after existing drugs:
                                </Typography>
                                <Stack spacing={0.25}>
                                    {selected.items.map((item, idx) => (
                                        <Typography key={item.id} variant="caption">
                                            {existingCount + idx + 1}. {drugName(item)}
                                            {item.dose ? ` — ${item.dose}` : ""}
                                            {item.duration ? ` · ${item.duration}` : ""}
                                        </Typography>
                                    ))}
                                </Stack>
                            </Box>
                        )}
                    </Stack>
                )}
            </DialogContent>
            <DialogActions>
                <Button onClick={onClose}>Cancel</Button>
                <Button
                    variant="contained"
                    onClick={handleInsert}
                    disabled={!selected || busy}
                    loading={busy}
                >
                    Insert {selected ? `${selected.items.length} drug${selected.items.length !== 1 ? "s" : ""}` : ""}
                </Button>
            </DialogActions>
        </Dialog>
    );
}
