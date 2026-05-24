/**
 * DrugCataloguePage — admin-only drug master CRUD.
 * Add/edit drugs; soft-delete via `isActive=false`.
 */

import { useState } from "react";
import {
    Alert,
    Box,
    Button,
    Chip,
    CircularProgress,
    Dialog,
    DialogActions,
    DialogContent,
    DialogTitle,
    IconButton,
    InputAdornment,
    MenuItem,
    Pagination,
    Stack,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    TextField,
    Tooltip,
    Typography,
} from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";
import SearchIcon from "@mui/icons-material/Search";
import { useSnackbar } from "notistack";
import PageHeader from "@/components/PageHeader";
import ConfirmDialog from "@/components/ConfirmDialog";
import { useApiError } from "@/hooks/useApiError";
import { useDrugList, useDrugMutations } from "../hooks/useDrugCatalogue";
import { DrugForm } from "@/types/enums";
import type { Drug } from "@/types/api";
import type { DrugForm as DrugFormType } from "@/types/enums";

interface Form {
    brandName: string;
    genericName: string;
    drugClass: string;
    strength: string;
    form: DrugFormType;
}

const EMPTY: Form = {
    brandName: "", genericName: "", drugClass: "", strength: "", form: "TABLET",
};

export default function DrugCataloguePage() {
    const { enqueueSnackbar } = useSnackbar();
    const { notify } = useApiError();
    const [search, setSearch] = useState("");
    const [page, setPage] = useState(1);
    const [formFilter, setFormFilter] = useState<DrugFormType | "">("");

    const { data, isLoading, isError } = useDrugList({
        search: search || undefined,
        page,
        limit: 20,
        form: formFilter || undefined,
    });
    const { create, update, deactivate } = useDrugMutations();

    const [open, setOpen] = useState(false);
    const [editing, setEditing] = useState<Drug | null>(null);
    const [form, setForm] = useState<Form>(EMPTY);
    const [confirmId, setConfirmId] = useState<string | null>(null);

    const openAdd = () => { setEditing(null); setForm(EMPTY); setOpen(true); };
    const openEdit = (d: Drug) => {
        setEditing(d);
        setForm({
            brandName: d.brandName,
            genericName: d.genericName ?? "",
            drugClass: d.drugClass ?? "",
            strength: d.strength ?? "",
            form: d.form,
        });
        setOpen(true);
    };

    const handleSave = async () => {
        if (!form.brandName.trim()) return;
        const payload = {
            brandName: form.brandName.trim(),
            genericName: form.genericName.trim() || null,
            drugClass: form.drugClass.trim() || null,
            strength: form.strength.trim() || null,
            form: form.form,
        };
        try {
            if (editing) await update.mutateAsync({ id: editing.id, data: payload });
            else await create.mutateAsync(payload);
            enqueueSnackbar(editing ? "Updated." : "Added.", { variant: "success" });
            setOpen(false);
        } catch (err) { notify(err); }
    };

    const handleDelete = async () => {
        if (!confirmId) return;
        try {
            await deactivate.mutateAsync(confirmId);
            enqueueSnackbar("Drug deactivated.", { variant: "success" });
            setConfirmId(null);
        } catch (err) { notify(err); }
    };

    return (
        <Box>
            <PageHeader
                title="Drug Catalogue"
                breadcrumbs={[{ label: "Drug Catalogue" }]}
                actions={
                    <Button variant="contained" startIcon={<AddIcon />} onClick={openAdd}>
                        Add drug
                    </Button>
                }
            />

            <Stack direction="row" spacing={1} mb={2}>
                <TextField
                    size="small"
                    placeholder="Search brand / generic / class…"
                    value={search}
                    onChange={(e) => { setSearch(e.target.value); setPage(1); }}
                    InputProps={{ startAdornment: <InputAdornment position="start"><SearchIcon fontSize="small" /></InputAdornment> }}
                    sx={{ flex: 1, maxWidth: 360 }}
                />
                <TextField
                    select
                    size="small"
                    label="Form"
                    value={formFilter}
                    onChange={(e) => { setFormFilter(e.target.value as DrugFormType | ""); setPage(1); }}
                    sx={{ width: 160 }}
                >
                    <MenuItem value="">All</MenuItem>
                    {DrugForm.map((f) => (
                        <MenuItem key={f} value={f}>{f}</MenuItem>
                    ))}
                </TextField>
            </Stack>

            {isLoading && <Box display="flex" justifyContent="center" py={4}><CircularProgress /></Box>}
            {isError && <Alert severity="error">Failed to load drugs.</Alert>}

            {data && (
                <>
                    <TableContainer sx={{ border: "1px solid", borderColor: "divider", borderRadius: 1 }}>
                        <Table size="small">
                            <TableHead>
                                <TableRow>
                                    <TableCell>Brand</TableCell>
                                    <TableCell>Generic</TableCell>
                                    <TableCell>Class</TableCell>
                                    <TableCell>Strength</TableCell>
                                    <TableCell>Form</TableCell>
                                    <TableCell align="right">Actions</TableCell>
                                </TableRow>
                            </TableHead>
                            <TableBody>
                                {data.drugs.length === 0 && (
                                    <TableRow>
                                        <TableCell colSpan={6} align="center">
                                            <Typography color="text.secondary" py={2}>
                                                No drugs found.
                                            </Typography>
                                        </TableCell>
                                    </TableRow>
                                )}
                                {data.drugs.map((d) => (
                                    <TableRow key={d.id} hover>
                                        <TableCell>
                                            <Typography variant="body2" fontWeight={600}>
                                                {d.brandName}
                                            </Typography>
                                        </TableCell>
                                        <TableCell><Typography variant="body2">{d.genericName ?? "—"}</Typography></TableCell>
                                        <TableCell><Typography variant="body2">{d.drugClass ?? "—"}</Typography></TableCell>
                                        <TableCell><Typography variant="body2">{d.strength ?? "—"}</Typography></TableCell>
                                        <TableCell><Chip size="small" label={d.form} variant="outlined" /></TableCell>
                                        <TableCell align="right">
                                            <Tooltip title="Edit">
                                                <IconButton size="small" onClick={() => openEdit(d)}>
                                                    <EditIcon fontSize="small" />
                                                </IconButton>
                                            </Tooltip>
                                            <Tooltip title="Deactivate (soft delete)">
                                                <IconButton size="small" color="error" onClick={() => setConfirmId(d.id)}>
                                                    <DeleteIcon fontSize="small" />
                                                </IconButton>
                                            </Tooltip>
                                        </TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    </TableContainer>

                    {data.meta.totalPages > 1 && (
                        <Box display="flex" justifyContent="center" mt={2}>
                            <Pagination
                                count={data.meta.totalPages}
                                page={page}
                                onChange={(_, p) => setPage(p)}
                                size="small"
                            />
                        </Box>
                    )}

                    <Typography variant="caption" color="text.secondary" display="block" mt={1}>
                        {data.meta.total} drugs · page {data.meta.page} of {data.meta.totalPages}
                    </Typography>
                </>
            )}

            <Dialog open={open} onClose={() => setOpen(false)} maxWidth="sm" fullWidth>
                <DialogTitle>{editing ? "Edit Drug" : "Add Drug"}</DialogTitle>
                <DialogContent>
                    <Stack spacing={1.5} pt={0.5}>
                        <TextField
                            autoFocus
                            label="Brand name"
                            size="small"
                            fullWidth
                            value={form.brandName}
                            onChange={(e) => setForm((f) => ({ ...f, brandName: e.target.value }))}
                        />
                        <TextField
                            label="Generic name"
                            size="small"
                            fullWidth
                            value={form.genericName}
                            onChange={(e) => setForm((f) => ({ ...f, genericName: e.target.value }))}
                        />
                        <Stack direction="row" spacing={1}>
                            <TextField
                                label="Drug class"
                                size="small"
                                value={form.drugClass}
                                onChange={(e) => setForm((f) => ({ ...f, drugClass: e.target.value }))}
                                sx={{ flex: 1 }}
                            />
                            <TextField
                                label="Strength"
                                size="small"
                                placeholder="e.g. 500mg"
                                value={form.strength}
                                onChange={(e) => setForm((f) => ({ ...f, strength: e.target.value }))}
                                sx={{ flex: 1 }}
                            />
                        </Stack>
                        <TextField
                            select
                            label="Form"
                            size="small"
                            fullWidth
                            value={form.form}
                            onChange={(e) => setForm((f) => ({ ...f, form: e.target.value as DrugFormType }))}
                        >
                            {DrugForm.map((f) => (
                                <MenuItem key={f} value={f}>{f}</MenuItem>
                            ))}
                        </TextField>
                    </Stack>
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setOpen(false)}>Cancel</Button>
                    <Button
                        variant="contained"
                        onClick={handleSave}
                        disabled={!form.brandName.trim()}
                        loading={create.isPending || update.isPending}
                    >
                        {editing ? "Save" : "Add"}
                    </Button>
                </DialogActions>
            </Dialog>

            <ConfirmDialog
                open={confirmId !== null}
                title="Deactivate drug"
                message="This drug will be hidden from new prescriptions. Existing Rx items keep their reference."
                confirmLabel="Deactivate"
                confirmColor="error"
                loading={deactivate.isPending}
                onConfirm={handleDelete}
                onCancel={() => setConfirmId(null)}
            />
        </Box>
    );
}
