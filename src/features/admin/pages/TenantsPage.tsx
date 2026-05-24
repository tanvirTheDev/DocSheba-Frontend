/**
 * TenantsPage — subscriptions across the platform (Super Admin).
 * View subscribers (name/email), upgrade/downgrade plan, cancel with note.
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
    MenuItem,
    Stack,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    TextField,
    Typography,
} from "@mui/material";
import { useSnackbar } from "notistack";
import PageHeader from "@/components/PageHeader";
import StatusChip from "@/components/StatusChip";
import { useApiError } from "@/hooks/useApiError";
import {
    useSubscriptions,
    useSaasPlans,
    useSubscriptionMutations,
} from "../hooks/useAdmin";
import { formatDate } from "@/lib/format";
import type { Subscription } from "@/types/api";

export default function TenantsPage() {
    const { enqueueSnackbar } = useSnackbar();
    const { notify } = useApiError();
    const { data: subs, isLoading, isError } = useSubscriptions();
    const { data: plans } = useSaasPlans();
    const { update, cancel } = useSubscriptionMutations();

    const [editSub, setEditSub] = useState<Subscription | null>(null);
    const [planId, setPlanId] = useState("");
    const [cancelSub, setCancelSub] = useState<Subscription | null>(null);
    const [cancelNote, setCancelNote] = useState("");

    const openEdit = (s: Subscription) => { setEditSub(s); setPlanId(s.plan.id); };

    const handleUpgrade = async () => {
        if (!editSub) return;
        try {
            await update.mutateAsync({ id: editSub.id, data: { planId } });
            enqueueSnackbar("Subscription plan updated.", { variant: "success" });
            setEditSub(null);
        } catch (err) { notify(err); }
    };

    const handleCancel = async () => {
        if (!cancelSub) return;
        try {
            await cancel.mutateAsync({ id: cancelSub.id, note: cancelNote || undefined });
            enqueueSnackbar("Subscription cancelled.", { variant: "success" });
            setCancelSub(null);
            setCancelNote("");
        } catch (err) { notify(err); }
    };

    return (
        <Box>
            <PageHeader
                title="Tenants & Subscriptions"
                breadcrumbs={[{ label: "Admin", to: "/admin" }, { label: "Tenants" }]}
            />

            {isLoading && <Box display="flex" justifyContent="center" py={4}><CircularProgress /></Box>}
            {isError && <Alert severity="error">Failed to load subscriptions.</Alert>}

            {subs && (
                <TableContainer sx={{ border: "1px solid", borderColor: "divider", borderRadius: 1 }}>
                    <Table size="small">
                        <TableHead>
                            <TableRow>
                                <TableCell>Subscriber</TableCell>
                                <TableCell>Plan</TableCell>
                                <TableCell>Status</TableCell>
                                <TableCell>Cycle</TableCell>
                                <TableCell>Renews</TableCell>
                                <TableCell align="right">Actions</TableCell>
                            </TableRow>
                        </TableHead>
                        <TableBody>
                            {subs.length === 0 && (
                                <TableRow><TableCell colSpan={6} align="center"><Typography color="text.secondary" py={2}>No subscriptions.</Typography></TableCell></TableRow>
                            )}
                            {subs.map((s) => (
                                <TableRow key={s.id} hover>
                                    <TableCell>
                                        <Typography variant="body2" fontWeight={600}>{s.user?.name ?? s.userId.slice(-10)}</Typography>
                                        <Typography variant="caption" color="text.secondary">
                                            {s.user?.email ?? s.user?.phone ?? ""}
                                        </Typography>
                                    </TableCell>
                                    <TableCell>
                                        <Stack direction="row" spacing={0.5} alignItems="center">
                                            <Typography variant="body2" fontWeight={600}>{s.plan.name}</Typography>
                                            <Chip size="small" label={s.plan.tier} variant="outlined" sx={{ height: 18, fontSize: 10 }} />
                                        </Stack>
                                    </TableCell>
                                    <TableCell><StatusChip value={s.status} /></TableCell>
                                    <TableCell><Typography variant="body2">{s.billingCycle}</Typography></TableCell>
                                    <TableCell><Typography variant="body2">{formatDate(s.endDate)}</Typography></TableCell>
                                    <TableCell align="right">
                                        <Button size="small" onClick={() => openEdit(s)} disabled={s.status === "CANCELLED"}>Change plan</Button>
                                        <Button size="small" color="error" onClick={() => setCancelSub(s)} disabled={s.status === "CANCELLED"}>Cancel</Button>
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </TableContainer>
            )}

            {/* Change plan dialog */}
            <Dialog open={editSub !== null} onClose={() => setEditSub(null)} maxWidth="xs" fullWidth>
                <DialogTitle>Change subscription plan</DialogTitle>
                <DialogContent>
                    <TextField
                        select
                        label="Plan"
                        size="small"
                        fullWidth
                        value={planId}
                        onChange={(e) => setPlanId(e.target.value)}
                        sx={{ mt: 0.5 }}
                    >
                        {plans?.filter((p) => p.isActive).map((p) => (
                            <MenuItem key={p.id} value={p.id}>{p.name} ({p.tier})</MenuItem>
                        ))}
                    </TextField>
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setEditSub(null)}>Cancel</Button>
                    <Button variant="contained" onClick={handleUpgrade} loading={update.isPending} disabled={!planId}>Save</Button>
                </DialogActions>
            </Dialog>

            {/* Cancel dialog */}
            <Dialog open={cancelSub !== null} onClose={() => setCancelSub(null)} maxWidth="xs" fullWidth>
                <DialogTitle>Cancel subscription</DialogTitle>
                <DialogContent>
                    <Typography variant="body2" color="text.secondary" mb={1.5}>
                        This marks the subscription cancelled. Optionally record a reason.
                    </Typography>
                    <TextField
                        label="Cancellation note"
                        size="small"
                        fullWidth
                        multiline
                        rows={3}
                        value={cancelNote}
                        onChange={(e) => setCancelNote(e.target.value)}
                    />
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setCancelSub(null)}>Back</Button>
                    <Button variant="contained" color="error" onClick={handleCancel} loading={cancel.isPending}>Cancel subscription</Button>
                </DialogActions>
            </Dialog>
        </Box>
    );
}
