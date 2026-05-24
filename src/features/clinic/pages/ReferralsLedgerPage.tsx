/**
 * ReferralsLedgerPage — referral commission ledger.
 * Filter by agent / paid status. Mark commission paid. Header shows unpaid total.
 */

import { useState } from "react";
import {
    Alert,
    Box,
    Button,
    Chip,
    CircularProgress,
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
    Typography,
} from "@mui/material";
import { useSnackbar } from "notistack";
import PageHeader from "@/components/PageHeader";
import StatCard from "@/components/StatCard";
import PaidIcon from "@mui/icons-material/Paid";
import { useApiError } from "@/hooks/useApiError";
import { useReferrals, useReferralAgents, useReferralMutations } from "../hooks/useClinic";
import { formatBDT, formatDate, humaniseEnum } from "@/lib/format";

type PaidFilter = "" | "true" | "false";

export default function ReferralsLedgerPage() {
    const { enqueueSnackbar } = useSnackbar();
    const { notify } = useApiError();
    const [agentId, setAgentId] = useState("");
    const [paid, setPaid] = useState<PaidFilter>("");
    const [page, setPage] = useState(1);

    const { data, isLoading, isError } = useReferrals({
        agentId: agentId || undefined,
        isPaid: paid === "" ? undefined : paid === "true",
        page,
        limit: 20,
    });
    const { data: agentsData } = useReferralAgents({ limit: 100 });
    const { markPaid } = useReferralMutations();

    const handlePay = async (id: string) => {
        try {
            await markPaid.mutateAsync(id);
            enqueueSnackbar("Commission marked paid.", { variant: "success" });
        } catch (err) { notify(err); }
    };

    return (
        <Box>
            <PageHeader title="Referrals Ledger" breadcrumbs={[{ label: "Clinic", to: "/clinic" }, { label: "Referrals" }]} />

            <Stack direction="row" spacing={2} mb={2} alignItems="center" flexWrap="wrap" useFlexGap>
                <Box sx={{ minWidth: 220 }}>
                    <StatCard
                        title="Unpaid commission"
                        value={formatBDT(data?.meta.unpaidCommission ?? 0)}
                        icon={<PaidIcon />}
                        color="warning"
                        loading={isLoading}
                    />
                </Box>
                <TextField select size="small" label="Agent" value={agentId} onChange={(e) => { setAgentId(e.target.value); setPage(1); }} sx={{ width: 200 }}>
                    <MenuItem value="">All agents</MenuItem>
                    {agentsData?.agents.map((a) => <MenuItem key={a.id} value={a.id}>{a.name}</MenuItem>)}
                </TextField>
                <TextField select size="small" label="Payment" value={paid} onChange={(e) => { setPaid(e.target.value as PaidFilter); setPage(1); }} sx={{ width: 150 }}>
                    <MenuItem value="">All</MenuItem>
                    <MenuItem value="false">Unpaid</MenuItem>
                    <MenuItem value="true">Paid</MenuItem>
                </TextField>
            </Stack>

            {isLoading && <Box display="flex" justifyContent="center" py={4}><CircularProgress /></Box>}
            {isError && <Alert severity="error">Failed to load referrals.</Alert>}

            {data && (
                <>
                    <TableContainer sx={{ border: "1px solid", borderColor: "divider", borderRadius: 1 }}>
                        <Table size="small">
                            <TableHead>
                                <TableRow>
                                    <TableCell>Date</TableCell>
                                    <TableCell>Agent</TableCell>
                                    <TableCell>Doctor</TableCell>
                                    <TableCell>Patient</TableCell>
                                    <TableCell>Fee</TableCell>
                                    <TableCell>Commission</TableCell>
                                    <TableCell>Status</TableCell>
                                    <TableCell align="right">Actions</TableCell>
                                </TableRow>
                            </TableHead>
                            <TableBody>
                                {data.referrals.length === 0 && (
                                    <TableRow><TableCell colSpan={8} align="center"><Typography color="text.secondary" py={2}>No referrals.</Typography></TableCell></TableRow>
                                )}
                                {data.referrals.map((r) => (
                                    <TableRow key={r.id} hover>
                                        <TableCell><Typography variant="caption">{formatDate(r.createdAt)}</Typography></TableCell>
                                        <TableCell>
                                            <Typography variant="body2" fontWeight={600}>{r.agent.name}</Typography>
                                            <Typography variant="caption" color="text.secondary">{humaniseEnum(r.agent.agentType)}</Typography>
                                        </TableCell>
                                        <TableCell><Typography variant="body2">{r.appointment.doctor.name}</Typography></TableCell>
                                        <TableCell><Typography variant="body2">{r.appointment.patient.name}</Typography></TableCell>
                                        <TableCell><Typography variant="body2">{formatBDT(r.appointment.fee)}</Typography></TableCell>
                                        <TableCell><Typography variant="body2" fontWeight={600}>{r.commissionEarned != null ? formatBDT(r.commissionEarned) : "—"}</Typography></TableCell>
                                        <TableCell>
                                            <Chip size="small" label={r.isPaid ? "Paid" : "Unpaid"} color={r.isPaid ? "success" : "warning"} variant="outlined" />
                                        </TableCell>
                                        <TableCell align="right">
                                            {!r.isPaid ? (
                                                <Button size="small" variant="outlined" onClick={() => handlePay(r.id)} loading={markPaid.isPending}>Mark paid</Button>
                                            ) : (
                                                <Typography variant="caption" color="text.secondary">{r.paidAt ? formatDate(r.paidAt) : ""}</Typography>
                                            )}
                                        </TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    </TableContainer>

                    {data.meta.totalPages > 1 && (
                        <Box display="flex" justifyContent="center" mt={2}>
                            <Pagination count={data.meta.totalPages} page={page} onChange={(_, p) => setPage(p)} size="small" />
                        </Box>
                    )}
                    <Typography variant="caption" color="text.secondary" display="block" mt={1}>{data.meta.total} referrals</Typography>
                </>
            )}
        </Box>
    );
}
