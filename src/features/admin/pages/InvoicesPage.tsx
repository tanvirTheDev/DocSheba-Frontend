/**
 * InvoicesPage — billing invoices (Super Admin).
 * Filter by status, paginate, mark-paid (transactionId + method + paidAt).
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
import StatusChip from "@/components/StatusChip";
import { useApiError } from "@/hooks/useApiError";
import { useInvoices, useInvoiceMutations } from "../hooks/useAdmin";
import { PaymentStatus, PaymentMethod } from "@/types/enums";
import { formatBDT, formatDate } from "@/lib/format";
import type { Invoice } from "@/types/api";
import type { PaymentStatus as PaymentStatusType, PaymentMethod as PaymentMethodType } from "@/types/enums";

export default function InvoicesPage() {
    const { enqueueSnackbar } = useSnackbar();
    const { notify } = useApiError();
    const [status, setStatus] = useState<PaymentStatusType | "">("");
    const [page, setPage] = useState(1);

    const { data, isLoading, isError } = useInvoices({
        status: status || undefined,
        page,
        limit: 20,
    });
    const { update } = useInvoiceMutations();

    const [payInvoice, setPayInvoice] = useState<Invoice | null>(null);
    const [txnId, setTxnId] = useState("");
    const [method, setMethod] = useState<PaymentMethodType>("BKASH");

    const openPay = (inv: Invoice) => {
        setPayInvoice(inv);
        setTxnId("");
        setMethod("BKASH");
    };

    const handleMarkPaid = async () => {
        if (!payInvoice || !txnId.trim()) return;
        try {
            await update.mutateAsync({
                id: payInvoice.id,
                data: {
                    status: "PAID",
                    transactionId: txnId.trim(),
                    method,
                    paidAt: new Date().toISOString(),
                },
            });
            enqueueSnackbar("Invoice marked paid.", { variant: "success" });
            setPayInvoice(null);
        } catch (err) { notify(err); }
    };

    return (
        <Box>
            <PageHeader
                title="Invoices"
                breadcrumbs={[{ label: "Admin", to: "/admin" }, { label: "Invoices" }]}
            />

            <TextField
                select
                size="small"
                label="Status"
                value={status}
                onChange={(e) => { setStatus(e.target.value as PaymentStatusType | ""); setPage(1); }}
                sx={{ width: 180, mb: 2 }}
            >
                <MenuItem value="">All</MenuItem>
                {PaymentStatus.map((s) => <MenuItem key={s} value={s}>{s}</MenuItem>)}
            </TextField>

            {isLoading && <Box display="flex" justifyContent="center" py={4}><CircularProgress /></Box>}
            {isError && <Alert severity="error">Failed to load invoices.</Alert>}

            {data && (
                <>
                    <TableContainer sx={{ border: "1px solid", borderColor: "divider", borderRadius: 1 }}>
                        <Table size="small">
                            <TableHead>
                                <TableRow>
                                    <TableCell>Receipt</TableCell>
                                    <TableCell>Amount</TableCell>
                                    <TableCell>Status</TableCell>
                                    <TableCell>Period</TableCell>
                                    <TableCell>Issued</TableCell>
                                    <TableCell>Method</TableCell>
                                    <TableCell align="right">Actions</TableCell>
                                </TableRow>
                            </TableHead>
                            <TableBody>
                                {data.invoices.length === 0 && (
                                    <TableRow><TableCell colSpan={7} align="center"><Typography color="text.secondary" py={2}>No invoices.</Typography></TableCell></TableRow>
                                )}
                                {data.invoices.map((inv) => (
                                    <TableRow key={inv.id} hover>
                                        <TableCell>
                                            <Typography variant="body2" fontFamily="monospace" fontSize={12}>
                                                {inv.receiptNo ?? inv.id.slice(-8)}
                                            </Typography>
                                        </TableCell>
                                        <TableCell><Typography variant="body2" fontWeight={600}>{formatBDT(inv.amount)}</Typography></TableCell>
                                        <TableCell><StatusChip value={inv.status} /></TableCell>
                                        <TableCell><Typography variant="caption">{formatDate(inv.periodStart)} – {formatDate(inv.periodEnd)}</Typography></TableCell>
                                        <TableCell><Typography variant="caption">{formatDate(inv.issuedAt)}</Typography></TableCell>
                                        <TableCell><Typography variant="body2">{inv.method ?? "—"}</Typography></TableCell>
                                        <TableCell align="right">
                                            {inv.status !== "PAID" ? (
                                                <Button size="small" variant="outlined" onClick={() => openPay(inv)}>Mark paid</Button>
                                            ) : (
                                                <Typography variant="caption" color="success.main">Paid {inv.paidAt ? formatDate(inv.paidAt) : ""}</Typography>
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
                    <Typography variant="caption" color="text.secondary" display="block" mt={1}>
                        {data.meta.total} invoices
                    </Typography>
                </>
            )}

            {/* Mark paid dialog */}
            <Dialog open={payInvoice !== null} onClose={() => setPayInvoice(null)} maxWidth="xs" fullWidth>
                <DialogTitle>Mark invoice paid</DialogTitle>
                <DialogContent>
                    <Stack spacing={1.5} pt={0.5}>
                        {payInvoice && (
                            <Typography variant="body2" color="text.secondary">
                                Amount: <strong>{formatBDT(payInvoice.amount)}</strong>
                            </Typography>
                        )}
                        <TextField
                            label="Transaction ID"
                            size="small"
                            fullWidth
                            value={txnId}
                            onChange={(e) => setTxnId(e.target.value)}
                        />
                        <TextField
                            select
                            label="Method"
                            size="small"
                            fullWidth
                            value={method}
                            onChange={(e) => setMethod(e.target.value as PaymentMethodType)}
                        >
                            {PaymentMethod.map((m) => <MenuItem key={m} value={m}>{m}</MenuItem>)}
                        </TextField>
                    </Stack>
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setPayInvoice(null)}>Cancel</Button>
                    <Button variant="contained" onClick={handleMarkPaid} disabled={!txnId.trim()} loading={update.isPending}>Mark paid</Button>
                </DialogActions>
            </Dialog>
        </Box>
    );
}
