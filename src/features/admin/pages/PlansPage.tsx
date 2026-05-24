/**
 * PlansPage — SaaS plan management (Super Admin).
 * CRUD on SaasPlan with a feature-flag toggle grid.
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
    FormControlLabel,
    Grid,
    IconButton,
    MenuItem,
    Stack,
    Switch,
    TextField,
    Tooltip,
    Typography,
} from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";
import { useSnackbar } from "notistack";
import PageHeader from "@/components/PageHeader";
import SectionCard from "@/components/SectionCard";
import ConfirmDialog from "@/components/ConfirmDialog";
import { useApiError } from "@/hooks/useApiError";
import { useSaasPlans, useSaasPlanMutations } from "../hooks/useAdmin";
import { PlanTier } from "@/types/enums";
import { formatBDT } from "@/lib/format";
import type { SaasPlan, PlanFeatures } from "@/types/api";

const FEATURE_KEYS: { key: keyof PlanFeatures; label: string }[] = [
    { key: "videoCall", label: "Video call" },
    { key: "audioCall", label: "Audio call" },
    { key: "homeVisit", label: "Home visit" },
    { key: "reportReview", label: "Report review" },
    { key: "customBranding", label: "Custom branding" },
    { key: "apiAccess", label: "API access" },
];

interface Form {
    name: string;
    tier: (typeof PlanTier)[number];
    monthlyPrice: string;
    yearlyPrice: string;
    maxDoctors: string;
    maxPatients: string;
    maxStorageGb: string;
    maxAppointments: string;
    features: PlanFeatures;
    isActive: boolean;
}

const EMPTY_FEATURES: PlanFeatures = {
    videoCall: false, audioCall: false, homeVisit: false,
    reportReview: false, customBranding: false, apiAccess: false,
};

const EMPTY_FORM: Form = {
    name: "", tier: "BASIC",
    monthlyPrice: "", yearlyPrice: "",
    maxDoctors: "1", maxPatients: "500", maxStorageGb: "1", maxAppointments: "200",
    features: { ...EMPTY_FEATURES }, isActive: true,
};

export default function PlansPage() {
    const { enqueueSnackbar } = useSnackbar();
    const { notify } = useApiError();
    const { data, isLoading, isError } = useSaasPlans();
    const { create, update, deactivate } = useSaasPlanMutations();

    const [open, setOpen] = useState(false);
    const [editing, setEditing] = useState<SaasPlan | null>(null);
    const [form, setForm] = useState<Form>(EMPTY_FORM);
    const [confirmId, setConfirmId] = useState<string | null>(null);

    const openAdd = () => { setEditing(null); setForm({ ...EMPTY_FORM, features: { ...EMPTY_FEATURES } }); setOpen(true); };
    const openEdit = (p: SaasPlan) => {
        setEditing(p);
        setForm({
            name: p.name,
            tier: p.tier,
            monthlyPrice: String(p.monthlyPrice),
            yearlyPrice: String(p.yearlyPrice),
            maxDoctors: String(p.maxDoctors),
            maxPatients: String(p.maxPatients),
            maxStorageGb: String(p.maxStorageGb),
            maxAppointments: String(p.maxAppointments),
            features: { ...EMPTY_FEATURES, ...p.features },
            isActive: p.isActive,
        });
        setOpen(true);
    };

    const handleSave = async () => {
        if (!form.name.trim()) return;
        const payload = {
            name: form.name.trim(),
            tier: form.tier,
            monthlyPrice: parseFloat(form.monthlyPrice) || 0,
            yearlyPrice: parseFloat(form.yearlyPrice) || 0,
            maxDoctors: parseInt(form.maxDoctors, 10) || 1,
            maxPatients: parseInt(form.maxPatients, 10) || 1,
            maxStorageGb: parseInt(form.maxStorageGb, 10) || 1,
            maxAppointments: parseInt(form.maxAppointments, 10),
            features: form.features,
            isActive: form.isActive,
        };
        try {
            if (editing) await update.mutateAsync({ id: editing.id, data: payload });
            else await create.mutateAsync(payload);
            enqueueSnackbar(editing ? "Plan updated." : "Plan created.", { variant: "success" });
            setOpen(false);
        } catch (err) { notify(err); }
    };

    const handleDelete = async () => {
        if (!confirmId) return;
        try {
            await deactivate.mutateAsync(confirmId);
            enqueueSnackbar("Plan deactivated.", { variant: "success" });
            setConfirmId(null);
        } catch (err) { notify(err); }
    };

    return (
        <Box>
            <PageHeader
                title="SaaS Plans"
                breadcrumbs={[{ label: "Admin", to: "/admin" }, { label: "SaaS Plans" }]}
                actions={<Button variant="contained" startIcon={<AddIcon />} onClick={openAdd}>New plan</Button>}
            />

            {isLoading && <Box display="flex" justifyContent="center" py={4}><CircularProgress /></Box>}
            {isError && <Alert severity="error">Failed to load plans.</Alert>}

            <Grid container spacing={2}>
                {data?.map((p) => (
                    <Grid item xs={12} sm={6} md={3} key={p.id}>
                        <SectionCard
                            title={p.name}
                            actions={
                                <Box>
                                    <Tooltip title="Edit"><IconButton size="small" onClick={() => openEdit(p)}><EditIcon fontSize="small" /></IconButton></Tooltip>
                                    <Tooltip title="Deactivate"><IconButton size="small" color="error" onClick={() => setConfirmId(p.id)}><DeleteIcon fontSize="small" /></IconButton></Tooltip>
                                </Box>
                            }
                        >
                            <Stack spacing={0.75}>
                                <Stack direction="row" spacing={1} alignItems="center">
                                    <Chip size="small" label={p.tier} color="primary" variant="outlined" />
                                    {!p.isActive && <Chip size="small" label="Inactive" color="default" />}
                                </Stack>
                                <Typography variant="h6">{formatBDT(p.monthlyPrice)}<Typography component="span" variant="caption" color="text.secondary">/mo</Typography></Typography>
                                <Typography variant="caption" color="text.secondary">{formatBDT(p.yearlyPrice)}/yr</Typography>
                                <Typography variant="caption" color="text.secondary">
                                    {p.maxDoctors === -1 ? "∞" : p.maxDoctors} doctors · {p.maxPatients === -1 ? "∞" : p.maxPatients} patients
                                </Typography>
                                <Typography variant="caption" color="text.secondary">
                                    {p.maxAppointments === -1 ? "Unlimited" : p.maxAppointments} appts/mo · {p.maxStorageGb}GB
                                </Typography>
                                <Stack direction="row" spacing={0.5} flexWrap="wrap" useFlexGap>
                                    {FEATURE_KEYS.filter((f) => p.features?.[f.key]).map((f) => (
                                        <Chip key={f.key} size="small" label={f.label} sx={{ height: 20, fontSize: 11 }} />
                                    ))}
                                </Stack>
                                {p._count && (
                                    <Typography variant="caption" color="text.secondary">
                                        {p._count.subscriptions} subscriber{p._count.subscriptions !== 1 ? "s" : ""}
                                    </Typography>
                                )}
                            </Stack>
                        </SectionCard>
                    </Grid>
                ))}
            </Grid>

            <Dialog open={open} onClose={() => setOpen(false)} maxWidth="sm" fullWidth>
                <DialogTitle>{editing ? "Edit Plan" : "New Plan"}</DialogTitle>
                <DialogContent>
                    <Stack spacing={1.5} pt={0.5}>
                        <Stack direction="row" spacing={1}>
                            <TextField label="Name" size="small" value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} sx={{ flex: 2 }} />
                            <TextField select label="Tier" size="small" value={form.tier} onChange={(e) => setForm((f) => ({ ...f, tier: e.target.value as Form["tier"] }))} sx={{ flex: 1 }}>
                                {PlanTier.map((t) => <MenuItem key={t} value={t}>{t}</MenuItem>)}
                            </TextField>
                        </Stack>
                        <Stack direction="row" spacing={1}>
                            <TextField label="Monthly price (৳)" size="small" type="number" value={form.monthlyPrice} onChange={(e) => setForm((f) => ({ ...f, monthlyPrice: e.target.value }))} sx={{ flex: 1 }} />
                            <TextField label="Yearly price (৳)" size="small" type="number" value={form.yearlyPrice} onChange={(e) => setForm((f) => ({ ...f, yearlyPrice: e.target.value }))} sx={{ flex: 1 }} />
                        </Stack>
                        <Stack direction="row" spacing={1}>
                            <TextField label="Max doctors" size="small" type="number" value={form.maxDoctors} onChange={(e) => setForm((f) => ({ ...f, maxDoctors: e.target.value }))} sx={{ flex: 1 }} />
                            <TextField label="Max patients" size="small" type="number" value={form.maxPatients} onChange={(e) => setForm((f) => ({ ...f, maxPatients: e.target.value }))} sx={{ flex: 1 }} />
                        </Stack>
                        <Stack direction="row" spacing={1}>
                            <TextField label="Max appts/mo (-1 = ∞)" size="small" type="number" value={form.maxAppointments} onChange={(e) => setForm((f) => ({ ...f, maxAppointments: e.target.value }))} sx={{ flex: 1 }} />
                            <TextField label="Storage (GB)" size="small" type="number" value={form.maxStorageGb} onChange={(e) => setForm((f) => ({ ...f, maxStorageGb: e.target.value }))} sx={{ flex: 1 }} />
                        </Stack>

                        <Typography variant="caption" color="text.secondary" fontWeight={600}>Features</Typography>
                        <Grid container>
                            {FEATURE_KEYS.map((f) => (
                                <Grid item xs={6} key={f.key}>
                                    <FormControlLabel
                                        control={
                                            <Switch
                                                size="small"
                                                checked={!!form.features[f.key]}
                                                onChange={(_, v) => setForm((s) => ({ ...s, features: { ...s.features, [f.key]: v } }))}
                                            />
                                        }
                                        label={<Typography variant="body2">{f.label}</Typography>}
                                    />
                                </Grid>
                            ))}
                        </Grid>

                        <FormControlLabel
                            control={<Switch checked={form.isActive} onChange={(_, v) => setForm((f) => ({ ...f, isActive: v }))} />}
                            label="Active"
                        />
                    </Stack>
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setOpen(false)}>Cancel</Button>
                    <Button variant="contained" onClick={handleSave} disabled={!form.name.trim()} loading={create.isPending || update.isPending}>
                        {editing ? "Save" : "Create"}
                    </Button>
                </DialogActions>
            </Dialog>

            <ConfirmDialog
                open={confirmId !== null}
                title="Deactivate plan"
                message="This plan will be marked inactive and hidden from new subscriptions."
                confirmLabel="Deactivate"
                confirmColor="error"
                loading={deactivate.isPending}
                onConfirm={handleDelete}
                onCancel={() => setConfirmId(null)}
            />
        </Box>
    );
}
