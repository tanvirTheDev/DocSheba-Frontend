/**
 * PatientPrescriptionsPage — read-only list of prescriptions for the patient.
 * Prescriptions are linked to completed appointments.
 * Patients can view the prescription detail (Phase 6 will add the full builder).
 */

import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
    Alert,
    Box,
    Button,
} from "@mui/material";
import DescriptionOutlinedIcon from "@mui/icons-material/DescriptionOutlined";

import PageHeader from "@/components/PageHeader";
import DataTable, { type Column } from "@/components/DataTable";
import StatusChip from "@/components/StatusChip";
import { useAppointments } from "@/features/appointments/hooks/useAppointments";
import { formatDate } from "@/lib/format";
import type { Appointment } from "@/types/api";

// ─── Note ─────────────────────────────────────────────────────────────────────
// In Phase 4, the backend doesn't expose a list-prescriptions-by-patient endpoint.
// We derive the list from completed appointments that *may* have a prescription.
// Phase 6 will add GET /prescriptions with proper server-side filtering.
// ─────────────────────────────────────────────────────────────────────────────

type CompletedAppt = Appointment & Record<string, unknown>;

const COLUMNS: Column<CompletedAppt>[] = [
    {
        id: "appointmentDate",
        label: "Appointment Date",
        sortable: true,
        render: (r) => formatDate(r.appointmentDate),
    },
    {
        id: "doctor",
        label: "Doctor",
        render: (r) => `Dr. ${r.doctor.name}`,
    },
    {
        id: "chiefComplaint",
        label: "Chief Complaint",
        render: (r) => (r.chiefComplaint as string) || "—",
    },
    {
        id: "status",
        label: "Appointment Status",
        render: (r) => <StatusChip value={r.status} size="small" />,
    },
];

export default function PatientPrescriptionsPage() {
    const navigate = useNavigate();
    const [page, setPage] = useState(0);
    const [pageSize, setPageSize] = useState(10);

    const { data, isLoading, isError } = useAppointments({
        page: page + 1,
        limit: pageSize,
        status: "COMPLETED",
    });

    const completedAppts = (data?.appointments ?? []) as CompletedAppt[];

    return (
        <Box>
            <PageHeader
                title="My Prescriptions"
                breadcrumbs={[{ label: "Portal", to: "/portal" }, { label: "Prescriptions" }]}
                subtitle="Prescriptions are available after your appointment is completed."
            />

            {isError && (
                <Alert severity="error" sx={{ mb: 2 }}>
                    Failed to load prescriptions.
                </Alert>
            )}

            <DataTable
                columns={COLUMNS}
                rows={completedAppts}
                totalCount={data?.meta.total ?? 0}
                page={page}
                pageSize={pageSize}
                onPageChange={setPage}
                onPageSizeChange={(s) => { setPageSize(s); setPage(0); }}
                loading={isLoading}
                onRowClick={(row) =>
                    navigate(`/portal/appointments/${(row as Appointment).id}`)
                }
                emptyTitle="No completed appointments yet"
                emptyDescription="Prescriptions will appear here once your appointment is completed by the doctor."
                emptyAction={
                    <Button
                        variant="contained"
                        startIcon={<DescriptionOutlinedIcon />}
                        onClick={() => navigate("/portal/appointments")}
                    >
                        View appointments
                    </Button>
                }
            />
        </Box>
    );
}
