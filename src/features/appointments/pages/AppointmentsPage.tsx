/**
 * AppointmentsPage — paginated list of appointments for the current patient.
 * Filters: status, date.
 * Actions: book new, view detail, cancel.
 */

import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
    Box,
    Button,
    MenuItem,
    TextField,
} from "@mui/material";
import AddIcon from "@mui/icons-material/Add";

import PageHeader from "@/components/PageHeader";
import DataTable, { type Column } from "@/components/DataTable";
import FilterBar from "@/components/FilterBar";
import StatusChip from "@/components/StatusChip";
import ConfirmDialog from "@/components/ConfirmDialog";
import { useAppointments } from "@/features/appointments/hooks/useAppointments";
import {
    useCancelAppointment,
    isCancelDisabled,
} from "@/features/appointments/hooks/useCancelAppointment";
import { useApiError } from "@/hooks/useApiError";
import { formatDate, formatTime, formatBDT } from "@/lib/format";
import type { Appointment } from "@/types/api";
import type { AppointmentStatus } from "@/types/enums";
import { AppointmentStatus as ApptStatusValues } from "@/types/enums";

// ─── Table columns ────────────────────────────────────────────────────────────

const buildColumns = (
    onCancel: (appt: Appointment) => void,
): Column<Appointment & Record<string, unknown>>[] => [
    {
        id: "serialNo",
        label: "Serial #",
        minWidth: 80,
        render: (r) => `#${r.serialNo}`,
    },
    {
        id: "appointmentDate",
        label: "Date & Time",
        sortable: true,
        minWidth: 160,
        render: (r) => `${formatDate(r.appointmentDate)} ${formatTime(r.appointmentDate)}`,
    },
    {
        id: "doctor",
        label: "Doctor",
        render: (r) => `Dr. ${r.doctor.name}`,
    },
    {
        id: "serviceType",
        label: "Service",
        render: (r) => <StatusChip value={r.serviceType} size="small" />,
    },
    {
        id: "fee",
        label: "Fee",
        align: "right",
        render: (r) => formatBDT(r.fee),
    },
    {
        id: "status",
        label: "Status",
        render: (r) => <StatusChip value={r.status} />,
    },
    {
        id: "_actions",
        label: "",
        align: "right",
        render: (r) => (
            <Button
                size="small"
                color="error"
                variant="outlined"
                disabled={isCancelDisabled(r.status)}
                onClick={(e) => {
                    e.stopPropagation();
                    onCancel(r as Appointment);
                }}
            >
                Cancel
            </Button>
        ),
    },
];

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function AppointmentsPage() {
    const navigate = useNavigate();
    const { notify } = useApiError();

    const [page, setPage] = useState(0);
    const [pageSize, setPageSize] = useState(10);
    const [statusFilter, setStatusFilter] = useState<AppointmentStatus | "">("");
    const [dateFilter, setDateFilter] = useState("");
    const [cancelTarget, setCancelTarget] = useState<Appointment | null>(null);

    const { data, isLoading } = useAppointments({
        page: page + 1,
        limit: pageSize,
        status: statusFilter || undefined,
        date: dateFilter || undefined,
    });

    const cancelMutation = useCancelAppointment();

    const handleConfirmCancel = async () => {
        if (!cancelTarget) return;
        try {
            await cancelMutation.mutateAsync(cancelTarget.id);
            setCancelTarget(null);
        } catch (err) {
            notify(err);
        }
    };

    const columns = buildColumns((appt) => setCancelTarget(appt));

    return (
        <Box>
            <PageHeader
                title="My Appointments"
                breadcrumbs={[{ label: "Portal", to: "/portal" }, { label: "Appointments" }]}
                actions={
                    <Button
                        variant="contained"
                        startIcon={<AddIcon />}
                        onClick={() => navigate("/portal/book")}
                    >
                        Book new
                    </Button>
                }
            />

            <FilterBar
                placeholder="Filter by date (YYYY-MM-DD)…"
                search={dateFilter}
                onSearchChange={setDateFilter}
                filters={[
                    <TextField
                        key="status"
                        select
                        size="small"
                        label="Status"
                        value={statusFilter}
                        onChange={(e) => {
                            setStatusFilter(e.target.value as AppointmentStatus | "");
                            setPage(0);
                        }}
                        sx={{ minWidth: 140 }}
                    >
                        <MenuItem value="">All statuses</MenuItem>
                        {ApptStatusValues.map((s) => (
                            <MenuItem key={s} value={s}>
                                {s.replace(/_/g, " ")}
                            </MenuItem>
                        ))}
                    </TextField>,
                ]}
            />

            <DataTable
                columns={columns as Column<Record<string, unknown>>[]}
                rows={(data?.appointments ?? []) as (Appointment & Record<string, unknown>)[]}
                totalCount={data?.meta.total ?? 0}
                page={page}
                pageSize={pageSize}
                onPageChange={setPage}
                onPageSizeChange={(s) => { setPageSize(s); setPage(0); }}
                loading={isLoading}
                onRowClick={(row) =>
                    navigate(`/portal/appointments/${(row as Appointment).id}`)
                }
                emptyTitle="No appointments found"
                emptyDescription="Book your first appointment to see it here."
                emptyAction={
                    <Button variant="contained" onClick={() => navigate("/portal/book")}>
                        Book now
                    </Button>
                }
            />

            <ConfirmDialog
                open={Boolean(cancelTarget)}
                title="Cancel appointment?"
                message={`Cancel appointment #${cancelTarget?.serialNo} with Dr. ${cancelTarget?.doctor.name}? This cannot be undone.`}
                confirmLabel="Cancel appointment"
                confirmColor="error"
                cancelLabel="Keep it"
                onConfirm={handleConfirmCancel}
                onCancel={() => setCancelTarget(null)}
                loading={cancelMutation.isPending}
            />
        </Box>
    );
}
