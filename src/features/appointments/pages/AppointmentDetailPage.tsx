/**
 * AppointmentDetailPage — read-only detail view for a single appointment.
 * Patient sees their own; guards on backend too.
 */

import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
    Alert,
    Box,
    Button,
    Chip,
    Grid,
    Skeleton,
    Stack,
    Typography,
} from "@mui/material";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import CancelIcon from "@mui/icons-material/Cancel";
import ReceiptLongIcon from "@mui/icons-material/ReceiptLong";

import PageHeader from "@/components/PageHeader";
import SectionCard from "@/components/SectionCard";
import StatusChip from "@/components/StatusChip";
import ConfirmDialog from "@/components/ConfirmDialog";
import { useAppointment } from "@/features/appointments/hooks/useAppointments";
import {
    useCancelAppointment,
    isCancelDisabled,
} from "@/features/appointments/hooks/useCancelAppointment";
import { useApiError } from "@/hooks/useApiError";
import { formatDate, formatTime, formatBDT, formatDateTime } from "@/lib/format";
import { t } from "@/lib/i18n/en";

// ─── Detail row ────────────────────────────────────────────────────────────────

function DetailRow({ label, value }: { label: string; value: React.ReactNode }) {
    return (
        <Stack direction="row" spacing={2} py={1.25} sx={{ borderBottom: "1px solid", borderColor: "divider" }}>
            <Typography variant="body2" color="text.secondary" sx={{ minWidth: 160, flexShrink: 0 }}>
                {label}
            </Typography>
            <Box sx={{ flex: 1 }}>{typeof value === "string" ? (
                <Typography variant="body2">{value || "—"}</Typography>
            ) : value}</Box>
        </Stack>
    );
}

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function AppointmentDetailPage() {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();
    const { notify } = useApiError();
    const [confirmOpen, setConfirmOpen] = useState(false);

    const { data: appt, isLoading, isError } = useAppointment(id);
    const cancelMutation = useCancelAppointment();

    const handleCancel = async () => {
        if (!appt) return;
        try {
            await cancelMutation.mutateAsync(appt.id);
            setConfirmOpen(false);
        } catch (err) {
            notify(err);
        }
    };

    if (isLoading) {
        return (
            <Box>
                <Skeleton height={40} width={300} sx={{ mb: 3 }} />
                <Skeleton height={200} variant="rounded" />
            </Box>
        );
    }

    if (isError || !appt) {
        return (
            <Alert severity="error" action={
                <Button onClick={() => navigate(-1)}>Back</Button>
            }>
                {t.errors.notFound}
            </Alert>
        );
    }

    const canCancel = !isCancelDisabled(appt.status);

    return (
        <Box>
            <PageHeader
                title={`Appointment #${appt.serialNo}`}
                breadcrumbs={[
                    { label: "Appointments", to: "/portal/appointments" },
                    { label: `#${appt.serialNo}` },
                ]}
                actions={
                    <Stack direction="row" spacing={1}>
                        <Button
                            variant="outlined"
                            startIcon={<ArrowBackIcon />}
                            onClick={() => navigate(-1)}
                        >
                            Back
                        </Button>
                        {canCancel && (
                            <Button
                                variant="outlined"
                                color="error"
                                startIcon={<CancelIcon />}
                                onClick={() => setConfirmOpen(true)}
                            >
                                Cancel
                            </Button>
                        )}
                    </Stack>
                }
            />

            <Grid container spacing={2}>
                {/* ── Appointment info ── */}
                <Grid item xs={12} md={8}>
                    <SectionCard title="Appointment Details">
                        <DetailRow label="Serial No." value={`#${appt.serialNo}`} />
                        <DetailRow label="Status" value={<StatusChip value={appt.status} />} />
                        <DetailRow label="Date" value={formatDate(appt.appointmentDate)} />
                        <DetailRow label="Time" value={formatTime(appt.appointmentDate)} />
                        <DetailRow label="Service" value={<StatusChip value={appt.serviceType} />} />
                        <DetailRow label="Fee" value={formatBDT(appt.fee)} />
                        <DetailRow label="Payment method" value={appt.paymentMethod} />
                        <DetailRow label="Payment status" value={
                            <Chip
                                label={appt.paymentStatus ? "Paid" : "Unpaid"}
                                color={appt.paymentStatus ? "success" : "warning"}
                                size="small"
                            />
                        } />
                        <DetailRow label="Chief complaint" value={appt.chiefComplaint ?? "—"} />
                        <DetailRow label="Notes" value={appt.notes ?? "—"} />
                        <DetailRow label="Location" value={appt.location ?? "—"} />
                        <DetailRow label="Booked" value={formatDateTime(appt.createdAt)} />
                    </SectionCard>
                </Grid>

                {/* ── Doctor info ── */}
                <Grid item xs={12} md={4}>
                    <SectionCard title="Doctor" sx={{ mb: 2 }}>
                        <Typography variant="subtitle2" fontWeight={700}>
                            Dr. {appt.doctor.name}
                        </Typography>
                        {(appt.doctor.doctorProfile?.specialties?.length ?? 0) > 0 && (
                            <Typography variant="body2" color="text.secondary">
                                {appt.doctor.doctorProfile!.specialties.join(", ")}
                            </Typography>
                        )}
                        {appt.doctor.doctorProfile?.clinicName && (
                            <Typography variant="body2" color="text.secondary" mt={0.5}>
                                {appt.doctor.doctorProfile.clinicName}
                            </Typography>
                        )}
                    </SectionCard>

                    {/* Prescription link if available */}
                    <Button
                        fullWidth
                        variant="outlined"
                        startIcon={<ReceiptLongIcon />}
                        onClick={() => navigate("/portal/prescriptions")}
                    >
                        My Prescriptions
                    </Button>
                </Grid>
            </Grid>

            <ConfirmDialog
                open={confirmOpen}
                title="Cancel this appointment?"
                message={`Cancel appointment #${appt.serialNo} with Dr. ${appt.doctor.name}? This cannot be undone.`}
                confirmLabel="Cancel appointment"
                confirmColor="error"
                cancelLabel="Keep it"
                onConfirm={handleCancel}
                onCancel={() => setConfirmOpen(false)}
                loading={cancelMutation.isPending}
            />
        </Box>
    );
}
