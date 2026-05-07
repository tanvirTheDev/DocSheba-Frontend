/**
 * DoctorAppointmentsPage — paginated list of appointments for the logged-in doctor.
 * Filters: status, date. Clicking a row navigates to the detail workspace.
 */

import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
    Alert,
    Box,
    MenuItem,
    Stack,
    TextField,
    Typography,
} from "@mui/material";

import PageHeader from "@/components/PageHeader";
import DataTable, { type Column } from "@/components/DataTable";
import StatusChip from "@/components/StatusChip";
import { useAppointments } from "@/features/appointments/hooks/useAppointments";
import { formatDateTime, formatBDT } from "@/lib/format";
import { AppointmentStatus } from "@/types/enums";
import type { Appointment } from "@/types/api";

// ─── Types ───────────────────────────────────────────────────────────────────

type ApptRow = Appointment & Record<string, unknown>;

// ─── Columns ─────────────────────────────────────────────────────────────────

const COLUMNS: Column<ApptRow>[] = [
    {
        id: "serialNo",
        label: "Serial #",
        render: (r) => (
            <Typography variant="body2" fontWeight={600}>
                #{r.serialNo}
            </Typography>
        ),
    },
    {
        id: "appointmentDate",
        label: "Date & Time",
        sortable: true,
        render: (r) => formatDateTime(r.appointmentDate),
    },
    {
        id: "patient",
        label: "Patient",
        render: (r) => r.patient.name,
    },
    {
        id: "serviceType",
        label: "Service",
        render: (r) => r.serviceType.replace(/_/g, " "),
    },
    {
        id: "fee",
        label: "Fee",
        render: (r) => formatBDT(r.fee),
    },
    {
        id: "status",
        label: "Status",
        render: (r) => <StatusChip value={r.status} size="small" />,
    },
];

// ─── Main Page ────────────────────────────────────────────────────────────────

export default function DoctorAppointmentsPage() {
    const navigate = useNavigate();

    const [page, setPage] = useState(0);
    const [pageSize, setPageSize] = useState(20);
    const [statusFilter, setStatusFilter] = useState<string>("");
    const [dateFilter, setDateFilter] = useState<string>("");

    const { data, isLoading, isError } = useAppointments({
        page: page + 1,
        limit: pageSize,
        status: (statusFilter as typeof AppointmentStatus[number]) || undefined,
        date: dateFilter || undefined,
    });

    const appointments = (data?.appointments ?? []) as ApptRow[];

    return (
        <Box>
            <PageHeader
                title="Appointments"
                breadcrumbs={[
                    { label: "Dashboard", to: "/dashboard" },
                    { label: "Appointments" },
                ]}
                subtitle="Click a row to open the appointment workspace."
            />

            {isError && (
                <Alert severity="error" sx={{ mb: 2 }}>
                    Failed to load appointments. Please refresh.
                </Alert>
            )}

            {/* Filters */}
            <Stack direction={{ xs: "column", sm: "row" }} spacing={2} mb={2}>
                <TextField
                    select
                    label="Status"
                    value={statusFilter}
                    onChange={(e) => {
                        setStatusFilter(e.target.value);
                        setPage(0);
                    }}
                    size="small"
                    sx={{ minWidth: 160 }}
                >
                    <MenuItem value="">All statuses</MenuItem>
                    {AppointmentStatus.map((s) => (
                        <MenuItem key={s} value={s}>
                            {s.replace(/_/g, " ")}
                        </MenuItem>
                    ))}
                </TextField>

                <TextField
                    label="Date"
                    type="date"
                    value={dateFilter}
                    onChange={(e) => {
                        setDateFilter(e.target.value);
                        setPage(0);
                    }}
                    size="small"
                    slotProps={{ inputLabel: { shrink: true } }}
                    sx={{ minWidth: 160 }}
                />
            </Stack>

            <DataTable
                columns={COLUMNS}
                rows={appointments}
                totalCount={data?.meta.total ?? 0}
                page={page}
                pageSize={pageSize}
                onPageChange={setPage}
                onPageSizeChange={(s) => {
                    setPageSize(s);
                    setPage(0);
                }}
                loading={isLoading}
                onRowClick={(row) =>
                    navigate(`/dashboard/appointments/${row.id}`)
                }
                emptyTitle="No appointments found"
                emptyDescription="Appointments assigned to you will appear here."
            />
        </Box>
    );
}
