/**
 * ReferralAgentsPage — manage referral agents (clinic admin).
 * Commission rules: NONE | FLAT (৳) | PERCENTAGE (%). Soft-deactivate.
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
    MenuItem,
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
import { useSnackbar } from "notistack";
import PageHeader from "@/components/PageHeader";
import ConfirmDialog from "@/components/ConfirmDialog";
import { useApiError } from "@/hooks/useApiError";
import { useReferralAgents, useReferralAgentMutations } from "../hooks/useClinic";
import { ReferralAgentType, CommissionType } from "@/types/enums";
import { humaniseEnum } from "@/lib/format";
import type { ReferralAgent } from "@/types/api";
import type { ReferralAgentType as AgentType, CommissionType as CommType } from "@/types/enums";

interface Form {
    name: string;
    phone: string;
    email: string;
    organization: string;
    agentType: AgentType;
    commissionType: CommType;
    commissionValue: string;
    notes: string;
    isActive: boolean;
}

const EMPTY: Form = {
    name: "", phone: "", email: "", organization: "",
    agentType: "OTHER", commissionType: "NONE", commissionValue: "",
    notes: "", isActive: true,
};

export default function ReferralAgentsPage() {
    const { enqueueSnackbar } = useSnackbar();
    const { notify } = useApiError();
    const { data, isLoading, isError } = useReferralAgents({ limit: 100 });
    const { create, update, deactivate } = useReferralAgentMutations();

    const [open, setOpen] = useState(false);
    const [editing, setEditing] = useState<ReferralAgent | null>(null);
    const [form, setForm] = useState<Form>(EMPTY);
    const [confirmId, setConfirmId] = useState<string | null>(null);

    const openAdd = () => { setEditing(null); setForm(EMPTY); setOpen(true); };
    const openEdit = (a: ReferralAgent) => {
        setEditing(a);
        setForm({
            name: a.name,
            phone: a.phone ?? "",
            email: a.email ?? "",
            organization: a.organization ?? "",
            agentType: a.agentType,
            commissionType: a.commissionType,
            commissionValue: a.commissionValue != null ? String(a.commissionValue) : "",
            notes: a.notes ?? "",
            isActive: a.isActive,
        });
        setOpen(true);
    };

    const needsValue = form.commissionType !== "NONE";
    const isValid = !!form.name.trim() && (!needsValue || !!form.commissionValue);

    const handleSave = async () => {
        if (!isValid) return;
        const payload = {
            name: form.name.trim(),
            phone: form.phone.trim() || null,
            email: form.email.trim() || null,
            organization: form.organization.trim() || null,
            agentType: form.agentType,
            commissionType: form.commissionType,
            commissionValue: needsValue ? parseFloat(form.commissionValue) : null,
            notes: form.notes.trim() || null,
            isActive: form.isActive,
        };
        try {
            if (editing) await update.mutateAsync({ id: editing.id, data: payload });
            else await create.mutateAsync(payload);
            enqueueSnackbar(editing ? "Agent updated." : "Agent created.", { variant: "success" });
            setOpen(false);
        } catch (err) { notify(err); }
    };

    const handleDelete = async () => {
        if (!confirmId) return;
        try {
            await deactivate.mutateAsync(confirmId);
            enqueueSnackbar("Agent deactivated.", { variant: "success" });
            setConfirmId(null);
        } catch (err) { notify(err); }
    };

    const commissionLabel = (a: ReferralAgent) => {
        if (a.commissionType === "NONE" || a.commissionValue == null) return "—";
        return a.commissionType === "PERCENTAGE" ? `${a.commissionValue}%` : `৳${a.commissionValue}`;
    };

    return (
        <Box>
            <PageHeader
                title="Referral Agents"
                breadcrumbs={[{ label: "Clinic", to: "/clinic" }, { label: "Referral Agents" }]}
                actions={<Button variant="contained" startIcon={<AddIcon />} onClick={openAdd}>New agent</Button>}
            />

            {isLoading && <Box display="flex" justifyContent="center" py={4}><CircularProgress /></Box>}
            {isError && <Alert severity="error">Failed to load agents.</Alert>}

            {data && (
                <TableContainer sx={{ border: "1px solid", borderColor: "divider", borderRadius: 1 }}>
                    <Table size="small">
                        <TableHead>
                            <TableRow>
                                <TableCell>Name</TableCell>
                                <TableCell>Type</TableCell>
                                <TableCell>Contact</TableCell>
                                <TableCell>Commission</TableCell>
                                <TableCell>Referrals</TableCell>
                                <TableCell align="right">Actions</TableCell>
                            </TableRow>
                        </TableHead>
                        <TableBody>
                            {data.agents.length === 0 && (
                                <TableRow><TableCell colSpan={6} align="center"><Typography color="text.secondary" py={2}>No agents.</Typography></TableCell></TableRow>
                            )}
                            {data.agents.map((a) => (
                                <TableRow key={a.id} hover sx={{ opacity: a.isActive ? 1 : 0.55 }}>
                                    <TableCell>
                                        <Typography variant="body2" fontWeight={600}>{a.name}</Typography>
                                        {a.organization && <Typography variant="caption" color="text.secondary">{a.organization}</Typography>}
                                    </TableCell>
                                    <TableCell><Chip size="small" label={humaniseEnum(a.agentType)} variant="outlined" /></TableCell>
                                    <TableCell><Typography variant="caption">{a.phone ?? a.email ?? "—"}</Typography></TableCell>
                                    <TableCell><Typography variant="body2">{commissionLabel(a)}</Typography></TableCell>
                                    <TableCell><Typography variant="body2">{a._count?.referrals ?? 0}</Typography></TableCell>
                                    <TableCell align="right">
                                        <Tooltip title="Edit"><IconButton size="small" onClick={() => openEdit(a)}><EditIcon fontSize="small" /></IconButton></Tooltip>
                                        <Tooltip title="Deactivate"><IconButton size="small" color="error" onClick={() => setConfirmId(a.id)} disabled={!a.isActive}><DeleteIcon fontSize="small" /></IconButton></Tooltip>
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </TableContainer>
            )}

            <Dialog open={open} onClose={() => setOpen(false)} maxWidth="sm" fullWidth>
                <DialogTitle>{editing ? "Edit Agent" : "New Agent"}</DialogTitle>
                <DialogContent>
                    <Stack spacing={1.5} pt={0.5}>
                        <Stack direction="row" spacing={1}>
                            <TextField label="Name" size="small" value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} sx={{ flex: 2 }} />
                            <TextField select label="Type" size="small" value={form.agentType} onChange={(e) => setForm((f) => ({ ...f, agentType: e.target.value as AgentType }))} sx={{ flex: 1 }}>
                                {ReferralAgentType.map((t) => <MenuItem key={t} value={t}>{humaniseEnum(t)}</MenuItem>)}
                            </TextField>
                        </Stack>
                        <Stack direction="row" spacing={1}>
                            <TextField label="Phone" size="small" placeholder="+8801XXXXXXXXX" value={form.phone} onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))} sx={{ flex: 1 }} />
                            <TextField label="Email" size="small" value={form.email} onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))} sx={{ flex: 1 }} />
                        </Stack>
                        <TextField label="Organization" size="small" value={form.organization} onChange={(e) => setForm((f) => ({ ...f, organization: e.target.value }))} />
                        <Stack direction="row" spacing={1}>
                            <TextField select label="Commission type" size="small" value={form.commissionType} onChange={(e) => setForm((f) => ({ ...f, commissionType: e.target.value as CommType }))} sx={{ flex: 1 }}>
                                {CommissionType.map((c) => <MenuItem key={c} value={c}>{c}</MenuItem>)}
                            </TextField>
                            <TextField
                                label={form.commissionType === "PERCENTAGE" ? "Value (%)" : "Value (৳)"}
                                size="small" type="number"
                                disabled={!needsValue}
                                value={form.commissionValue}
                                onChange={(e) => setForm((f) => ({ ...f, commissionValue: e.target.value }))}
                                sx={{ flex: 1 }}
                            />
                        </Stack>
                        <TextField label="Notes" size="small" multiline rows={2} value={form.notes} onChange={(e) => setForm((f) => ({ ...f, notes: e.target.value }))} />
                    </Stack>
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setOpen(false)}>Cancel</Button>
                    <Button variant="contained" onClick={handleSave} disabled={!isValid} loading={create.isPending || update.isPending}>
                        {editing ? "Save" : "Create"}
                    </Button>
                </DialogActions>
            </Dialog>

            <ConfirmDialog
                open={confirmId !== null}
                title="Deactivate agent"
                message="Agent stays in records but is hidden from new referrals."
                confirmLabel="Deactivate"
                confirmColor="error"
                loading={deactivate.isPending}
                onConfirm={handleDelete}
                onCancel={() => setConfirmId(null)}
            />
        </Box>
    );
}
