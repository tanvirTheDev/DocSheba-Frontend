/**
 * ClinicAppointmentsPage — clinic-wide appointments overview.
 * Backend scopes /appointments by role; ADMIN sees all. Filter by status.
 */

import { useState } from "react";
import {
    Alert,
    Box,
    CircularProgress,
    MenuItem,
    Pagination,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    TextField,
    Typography,
} from "@mui/material";
import { useQuery } from "@tanstack/react-query";
import PageHeader from "@/components/PageHeader";
import StatusChip from "@/components/StatusChip";
import { appointmentsApi } from "@/api/appointments";
import { AppointmentStatus } from "@/types/enums";
import { formatDateTime, formatBDT, humaniseEnum } from "@/lib/format";
import type { AppointmentStatus as ApptStatus } from "@/types/enums";

export default function ClinicAppointmentsPage() {
    const [status, setStatus] = useState<ApptStatus | "">("");
    const [page, setPage] = useState(1);

    const { data, isLoading, isError } = useQuery({
        queryKey: ["appointments", "clinic", status, page],
        queryFn: () => appointmentsApi.list({ status: status || undefined, page, limit: 20 }),
        staleTime: 30_000,
    });

    return (
        <Box>
            <PageHeader title="Appointments" breadcrumbs={[{ label: "Clinic", to: "/clinic" }, { label: "Appointments" }]} />

            <TextField
                select size="small" label="Status" value={status}
                onChange={(e) => { setStatus(e.target.value as ApptStatus | ""); setPage(1); }}
                sx={{ width: 180, mb: 2 }}
            >
                <MenuItem value="">All</MenuItem>
                {AppointmentStatus.map((s) => <MenuItem key={s} value={s}>{humaniseEnum(s)}</MenuItem>)}
            </TextField>

            {isLoading && <Box display="flex" justifyContent="center" py={4}><CircularProgress /></Box>}
            {isError && <Alert severity="error">Failed to load appointments.</Alert>}

            {data && (
                <>
                    <TableContainer sx={{ border: "1px solid", borderColor: "divider", borderRadius: 1 }}>
                        <Table size="small">
                            <TableHead>
                                <TableRow>
                                    <TableCell>#</TableCell>
                                    <TableCell>Date</TableCell>
                                    <TableCell>Patient</TableCell>
                                    <TableCell>Doctor</TableCell>
                                    <TableCell>Service</TableCell>
                                    <TableCell>Fee</TableCell>
                                    <TableCell>Payment</TableCell>
                                    <TableCell>Status</TableCell>
                                </TableRow>
                            </TableHead>
                            <TableBody>
                                {data.appointments.length === 0 && (
                                    <TableRow><TableCell colSpan={8} align="center"><Typography color="text.secondary" py={2}>No appointments.</Typography></TableCell></TableRow>
                                )}
                                {data.appointments.map((a) => (
                                    <TableRow key={a.id} hover>
                                        <TableCell><Typography variant="body2">{a.serialNo}</Typography></TableCell>
                                        <TableCell><Typography variant="caption">{formatDateTime(a.appointmentDate)}</Typography></TableCell>
                                        <TableCell><Typography variant="body2">{a.patient.name}</Typography></TableCell>
                                        <TableCell><Typography variant="body2">{a.doctor.name}</Typography></TableCell>
                                        <TableCell><Typography variant="caption">{humaniseEnum(a.serviceType)}</Typography></TableCell>
                                        <TableCell><Typography variant="body2">{formatBDT(a.fee)}</Typography></TableCell>
                                        <TableCell><StatusChip value={a.paymentStatus ? "PAID" : "PENDING"} /></TableCell>
                                        <TableCell><StatusChip value={a.status} /></TableCell>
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
                    <Typography variant="caption" color="text.secondary" display="block" mt={1}>{data.meta.total} appointments</Typography>
                </>
            )}
        </Box>
    );
}
