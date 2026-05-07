/**
 * SimpleListSection — reusable single-text-field section.
 * Used by: Diagnoses, Investigations, Plans, Notes.
 */

import { useState } from "react";
import {
    Box, Button, Dialog, DialogActions, DialogContent, DialogTitle,
    IconButton, Stack, TextField, Tooltip, Typography,
} from "@mui/material";
import DeleteIcon from "@mui/icons-material/Delete";
import EditIcon from "@mui/icons-material/Edit";
import { useSnackbar } from "notistack";
import SectionWrapper from "../SectionWrapper";
import { useApiError } from "@/hooks/useApiError";

interface SortableItem { id: string; sortOrder: number; }
interface Mutations {
    add: { mutateAsync: (d: { text: string; sortOrder: number }) => Promise<unknown>; isPending: boolean };
    update: { mutateAsync: (d: { id: string; data: { text: string } }) => Promise<unknown>; isPending: boolean };
    remove: { mutateAsync: (id: string) => Promise<unknown>; isPending: boolean };
}

interface Props<T extends SortableItem> {
    title: string;
    items: T[];
    getLabel: (item: T) => string;
    fieldLabel: string;
    mutations: Mutations;
    readonly?: boolean;
}

export default function SimpleListSection<T extends SortableItem>({
    title, items, getLabel, fieldLabel, mutations, readonly,
}: Props<T>) {
    const { enqueueSnackbar } = useSnackbar();
    const { notify } = useApiError();
    const [open, setOpen] = useState(false);
    const [editing, setEditing] = useState<T | null>(null);
    const [text, setText] = useState("");

    const openAdd = () => { setEditing(null); setText(""); setOpen(true); };
    const openEdit = (item: T) => { setEditing(item); setText(getLabel(item)); setOpen(true); };

    const handleSave = async () => {
        if (!text.trim()) return;
        try {
            if (editing) { await mutations.update.mutateAsync({ id: editing.id, data: { text: text.trim() } }); }
            else { await mutations.add.mutateAsync({ text: text.trim(), sortOrder: items.length }); }
            enqueueSnackbar(editing ? "Updated." : "Added.", { variant: "success" });
            setOpen(false);
        } catch (err) { notify(err); }
    };

    return (
        <>
            <SectionWrapper title={title} count={items.length} onAdd={openAdd} readonly={readonly}>
                {items.length === 0 ? (
                    <Typography variant="body2" color="text.secondary" py={1}>None added.</Typography>
                ) : (
                    <Stack spacing={0.5}>
                        {items.map((item, idx) => (
                            <Stack key={item.id} direction="row" alignItems="center" spacing={1}>
                                <Typography variant="body2" color="text.secondary" sx={{ minWidth: 20 }}>{idx + 1}.</Typography>
                                <Typography variant="body2" flexGrow={1}>{getLabel(item)}</Typography>
                                {!readonly && (
                                    <Box>
                                        <Tooltip title="Edit"><IconButton size="small" onClick={() => openEdit(item)}><EditIcon fontSize="small" /></IconButton></Tooltip>
                                        <Tooltip title="Delete"><IconButton size="small" color="error" onClick={() => mutations.remove.mutateAsync(item.id).catch(notify)}><DeleteIcon fontSize="small" /></IconButton></Tooltip>
                                    </Box>
                                )}
                            </Stack>
                        ))}
                    </Stack>
                )}
            </SectionWrapper>
            <Dialog open={open} onClose={() => setOpen(false)} maxWidth="xs" fullWidth>
                <DialogTitle>{editing ? `Edit ${fieldLabel}` : `Add ${fieldLabel}`}</DialogTitle>
                <DialogContent>
                    <TextField
                        autoFocus label={fieldLabel} size="small" fullWidth sx={{ mt: 0.5 }}
                        value={text} onChange={(e) => setText(e.target.value)}
                        onKeyDown={(e) => { if (e.key === "Enter") handleSave(); }}
                    />
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setOpen(false)}>Cancel</Button>
                    <Button variant="contained" onClick={handleSave} disabled={!text.trim()} loading={mutations.add.isPending || mutations.update.isPending}>{editing ? "Save" : "Add"}</Button>
                </DialogActions>
            </Dialog>
        </>
    );
}
