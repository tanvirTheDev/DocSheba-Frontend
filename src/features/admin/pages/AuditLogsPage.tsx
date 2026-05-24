/**
 * AuditLogsPage — platform audit trail (Super Admin).
 * Filter by action / table / date range. JSON changes viewer in a dialog.
 */

import { useState } from "react";
import {
    Alert,
    Box,
    Button,
    Chip,
    CircularProgress,
    Dialog,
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
import PageHeader from "@/components/PageHeader";
import { useAuditLogs } from "../hooks/useAdmin";
import { AuditAction } from "@/types/enums";
import { formatDateTime } from "@/lib/format";
import type { AuditLog } from "@/types/api";
import type { AuditAction as AuditActionType } from "@/types/enums";

const ACTION_COLOR: Record<string, "success" | "info" | "error" | "warning" | "default"> = {
    CREATE: "success",
    UPDATE: "info",
    DELETE: "error",
    LOGIN: "default",
    PRINT: "warning",
};

export default function AuditLogsPage() {
    const [action, setAction] = useState<AuditActionType | "">("");
    const [tableName, setTableName] = useState("");
    const [page, setPage] = useState(1);
    const [viewing, setViewing] = useState<AuditLog | null>(null);

    const { data, isLoading, isError } = useAuditLogs({
        action: action || undefined,
        tableName: tableName || undefined,
        page,
        limit: 25,
    });

    return (
        <Box>
            <PageHeader
                title="Audit Logs"
                breadcrumbs={[{ label: "Admin", to: "/admin" }, { label: "Audit Logs" }]}
            />

            <Stack direction="row" spacing={1} mb={2}>
                <TextField
                    select size="small" label="Action" value={action}
                    onChange={(e) => { setAction(e.target.value as AuditActionType | ""); setPage(1); }}
                    sx={{ width: 150 }}
                >
                    <MenuItem value="">All</MenuItem>
                    {AuditAction.map((a) => <MenuItem key={a} value={a}>{a}</MenuItem>)}
                </TextField>
                <TextField
                    size="small" label="Table name" value={tableName}
                    onChange={(e) => { setTableName(e.target.value); setPage(1); }}
                    placeholder="e.g. Prescription"
                    sx={{ width: 200 }}
                />
            </Stack>

            {isLoading && <Box display="flex" justifyContent="center" py={4}><CircularProgress /></Box>}
            {isError && <Alert severity="error">Failed to load audit logs.</Alert>}

            {data && (
                <>
                    <TableContainer sx={{ border: "1px solid", borderColor: "divider", borderRadius: 1 }}>
                        <Table size="small">
                            <TableHead>
                                <TableRow>
                                    <TableCell>When</TableCell>
                                    <TableCell>Action</TableCell>
                                    <TableCell>Table</TableCell>
                                    <TableCell>Record</TableCell>
                                    <TableCell>User</TableCell>
                                    <TableCell align="right">Changes</TableCell>
                                </TableRow>
                            </TableHead>
                            <TableBody>
                                {data.logs.length === 0 && (
                                    <TableRow><TableCell colSpan={6} align="center"><Typography color="text.secondary" py={2}>No audit logs.</Typography></TableCell></TableRow>
                                )}
                                {data.logs.map((log) => (
                                    <TableRow key={log.id} hover>
                                        <TableCell><Typography variant="caption">{formatDateTime(log.createdAt)}</Typography></TableCell>
                                        <TableCell><Chip size="small" label={log.action} color={ACTION_COLOR[log.action] ?? "default"} variant="outlined" /></TableCell>
                                        <TableCell><Typography variant="body2">{log.tableName}</Typography></TableCell>
                                        <TableCell><Typography variant="caption" fontFamily="monospace">{log.recordId?.slice(-8) ?? "—"}</Typography></TableCell>
                                        <TableCell><Typography variant="body2">{log.user?.name ?? log.userId.slice(-8)}</Typography></TableCell>
                                        <TableCell align="right">
                                            {log.changes ? (
                                                <Button size="small" onClick={() => setViewing(log)}>View</Button>
                                            ) : <Typography variant="caption" color="text.disabled">—</Typography>}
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
                        {data.meta.total} log entries
                    </Typography>
                </>
            )}

            {/* JSON changes viewer */}
            <Dialog open={viewing !== null} onClose={() => setViewing(null)} maxWidth="sm" fullWidth>
                <DialogTitle>
                    {viewing?.action} · {viewing?.tableName}
                </DialogTitle>
                <DialogContent>
                    <Box
                        component="pre"
                        sx={{
                            bgcolor: "grey.50",
                            border: "1px solid",
                            borderColor: "divider",
                            borderRadius: 1,
                            p: 1.5,
                            fontSize: 12,
                            overflow: "auto",
                            maxHeight: 400,
                            m: 0,
                        }}
                    >
                        {JSON.stringify(viewing?.changes, null, 2)}
                    </Box>
                </DialogContent>
            </Dialog>
        </Box>
    );
}
