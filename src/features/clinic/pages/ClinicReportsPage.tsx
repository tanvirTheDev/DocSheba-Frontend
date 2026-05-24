/**
 * ClinicReportsPage — basic revenue reports from appointment data (no new backend).
 * Revenue by doctor + by service type. Computed client-side from a recent window.
 */

import { useState } from "react";
import {
    Alert,
    Box,
    CircularProgress,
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
import { useQuery } from "@tanstack/react-query";
import PageHeader from "@/components/PageHeader";
import SectionCard from "@/components/SectionCard";
import { appointmentsApi } from "@/api/appointments";
import { formatBDT, humaniseEnum } from "@/lib/format";
import type { Appointment } from "@/types/api";

type Mode = "all" | "paid";

function aggregate<T extends string>(
    items: Appointment[],
    keyFn: (a: Appointment) => { key: T; label: string },
) {
    const map = new Map<T, { label: string; count: number; revenue: number }>();
    for (const a of items) {
        const { key, label } = keyFn(a);
        const cur = map.get(key) ?? { label, count: 0, revenue: 0 };
        cur.count += 1;
        cur.revenue += Number(a.fee);
        map.set(key, cur);
    }
    return [...map.values()].sort((x, y) => y.revenue - x.revenue);
}

export default function ClinicReportsPage() {
    const [mode, setMode] = useState<Mode>("paid");

    const { data, isLoading, isError } = useQuery({
        queryKey: ["appointments", "clinic", "reports"],
        queryFn: () => appointmentsApi.list({ limit: 100 }),
        staleTime: 60_000,
    });

    const appts = (data?.appointments ?? []).filter((a) => (mode === "paid" ? a.paymentStatus : true));
    const byDoctor = aggregate(appts, (a) => ({ key: a.doctor.id, label: a.doctor.name }));
    const byService = aggregate(appts, (a) => ({ key: a.serviceType, label: humaniseEnum(a.serviceType) }));
    const totalRevenue = appts.reduce((s, a) => s + Number(a.fee), 0);

    return (
        <Box>
            <PageHeader title="Reports" breadcrumbs={[{ label: "Clinic", to: "/clinic" }, { label: "Reports" }]} />

            <Stack direction="row" spacing={2} mb={2} alignItems="center">
                <TextField select size="small" label="Basis" value={mode} onChange={(e) => setMode(e.target.value as Mode)} sx={{ width: 180 }}>
                    <MenuItem value="paid">Paid only</MenuItem>
                    <MenuItem value="all">All appointments</MenuItem>
                </TextField>
                <Typography variant="body2" color="text.secondary">
                    Total: <strong>{formatBDT(totalRevenue)}</strong> · {appts.length} appointments
                </Typography>
            </Stack>

            <Alert severity="info" variant="outlined" sx={{ mb: 2 }}>
                Computed from the most recent 100 appointments (no dedicated reporting endpoint yet).
            </Alert>

            {isLoading && <Box display="flex" justifyContent="center" py={4}><CircularProgress /></Box>}
            {isError && <Alert severity="error">Failed to load report data.</Alert>}

            {data && (
                <Stack spacing={2}>
                    <SectionCard title="Revenue by doctor">
                        <TableContainer>
                            <Table size="small">
                                <TableHead>
                                    <TableRow><TableCell>Doctor</TableCell><TableCell align="right">Appointments</TableCell><TableCell align="right">Revenue</TableCell></TableRow>
                                </TableHead>
                                <TableBody>
                                    {byDoctor.length === 0 && <TableRow><TableCell colSpan={3} align="center"><Typography color="text.secondary" py={1}>No data.</Typography></TableCell></TableRow>}
                                    {byDoctor.map((r) => (
                                        <TableRow key={r.label}><TableCell>{r.label}</TableCell><TableCell align="right">{r.count}</TableCell><TableCell align="right">{formatBDT(r.revenue)}</TableCell></TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                        </TableContainer>
                    </SectionCard>

                    <SectionCard title="Revenue by service type">
                        <TableContainer>
                            <Table size="small">
                                <TableHead>
                                    <TableRow><TableCell>Service</TableCell><TableCell align="right">Appointments</TableCell><TableCell align="right">Revenue</TableCell></TableRow>
                                </TableHead>
                                <TableBody>
                                    {byService.length === 0 && <TableRow><TableCell colSpan={3} align="center"><Typography color="text.secondary" py={1}>No data.</Typography></TableCell></TableRow>}
                                    {byService.map((r) => (
                                        <TableRow key={r.label}><TableCell>{r.label}</TableCell><TableCell align="right">{r.count}</TableCell><TableCell align="right">{formatBDT(r.revenue)}</TableCell></TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                        </TableContainer>
                    </SectionCard>
                </Stack>
            )}
        </Box>
    );
}
