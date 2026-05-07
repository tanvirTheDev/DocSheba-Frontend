/**
 * DoctorAppointmentDetailPage — full workspace for a single appointment.
 *
 * Status machine (doctor actions):
 *   PENDING     → [Confirm]
 *   CONFIRMED   → [Start / Start Call]  (call only for VIDEO/AUDIO)
 *   IN_PROGRESS → [Complete / End Call] (call only for VIDEO/AUDIO)
 *
 * Inline editing of chiefComplaint and notes.
 */

import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
    Alert,
    Box,
    Button,
    Card,
    CardContent,
    Chip,
    Grid,
    Skeleton,
    Stack,
    TextField,
    Typography,
} from "@mui/material";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import PhoneIcon from "@mui/icons-material/Phone";
import VideoCallIcon from "@mui/icons-material/VideoCall";
import DescriptionIcon from "@mui/icons-material/Description";
import { useSnackbar } from "notistack";
import { useCreatePrescription } from "@/features/prescription/hooks/usePrescription";

import PageHeader from "@/components/PageHeader";
import SectionCard from "@/components/SectionCard";
import StatusChip from "@/components/StatusChip";
import ConfirmDialog from "@/components/ConfirmDialog";
import { useAppointment } from "@/features/appointments/hooks/useAppointments";
import {
    useUpdateAppointment,
    useStartCall,
    useEndCall,
    isCallAllowed,
    isEndCallAllowed,
} from "@/features/doctor/hooks/useUpdateAppointment";
import { isCancelDisabled } from "@/features/appointments/hooks/useCancelAppointment";
import { useCancelAppointment } from "@/features/appointments/hooks/useCancelAppointment";
import { useApiError } from "@/hooks/useApiError";
import { formatDateTime, formatBDT, formatMinutes } from "@/lib/format";

// ─── DetailRow ─────────────────────────────────────────────────────────────────

function DetailRow({
    label,
    value,
}: {
    label: string;
    value: React.ReactNode;
}) {
    return (
        <Stack direction="row" spacing={1} alignItems="flex-start">
            <Typography
                variant="caption"
                color="text.secondary"
                sx={{ minWidth: 120, pt: 0.25 }}
            >
                {label}
            </Typography>
            <Typography variant="body2">{value ?? "—"}</Typography>
        </Stack>
    );
}

// ─── Main Page ────────────────────────────────────────────────────────────────

export default function DoctorAppointmentDetailPage() {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();
    const { enqueueSnackbar } = useSnackbar();
    const { notify } = useApiError();

    const { data: appt, isLoading, isError } = useAppointment(id);

    const updateMutation = useUpdateAppointment(id ?? "");
    const startCallMutation = useStartCall(id ?? "");
    const endCallMutation = useEndCall(id ?? "");
    const cancelMutation = useCancelAppointment();
    const createPrescription = useCreatePrescription();

    const [complaint, setComplaint] = useState("");
    const [notes, setNotes] = useState("");
    const [notesEdited, setNotesEdited] = useState(false);
    const [cancelOpen, setCancelOpen] = useState(false);

    // Seed local state once appointment loads
    const [seeded, setSeeded] = useState(false);
    if (appt && !seeded) {
        setComplaint(appt.chiefComplaint ?? "");
        setNotes(appt.notes ?? "");
        setSeeded(true);
    }

    if (isLoading) {
        return (
            <Box>
                <Skeleton height={60} sx={{ mb: 2 }} />
                <Skeleton height={200} variant="rounded" />
            </Box>
        );
    }

    if (isError || !appt) {
        return (
            <Alert severity="error">
                Failed to load appointment. Please go back and try again.
            </Alert>
        );
    }

    // ── Status action handlers ──

    const handleConfirm = async () => {
        try {
            await updateMutation.mutateAsync({ status: "CONFIRMED" });
            enqueueSnackbar("Appointment confirmed.", { variant: "success" });
        } catch (err) {
            notify(err);
        }
    };

    const handleStartInProgress = async () => {
        try {
            await updateMutation.mutateAsync({ status: "IN_PROGRESS" });
            enqueueSnackbar("Appointment started.", { variant: "success" });
        } catch (err) {
            notify(err);
        }
    };

    const handleComplete = async () => {
        try {
            await updateMutation.mutateAsync({ status: "COMPLETED" });
            enqueueSnackbar("Appointment completed.", { variant: "success" });
        } catch (err) {
            notify(err);
        }
    };

    const handleStartCall = async () => {
        try {
            await startCallMutation.mutateAsync();
            enqueueSnackbar("Call started.", { variant: "success" });
        } catch (err) {
            notify(err);
        }
    };

    const handleEndCall = async () => {
        try {
            await endCallMutation.mutateAsync();
            enqueueSnackbar("Call ended. Appointment completed.", { variant: "success" });
        } catch (err) {
            notify(err);
        }
    };

    const handleSaveNotes = async () => {
        try {
            await updateMutation.mutateAsync({
                chiefComplaint: complaint || null,
                notes: notes || null,
            });
            enqueueSnackbar("Notes saved.", { variant: "success" });
            setNotesEdited(false);
        } catch (err) {
            notify(err);
        }
    };

    const handleCancel = async () => {
        try {
            await cancelMutation.mutateAsync(appt.id);
            enqueueSnackbar("Appointment cancelled.", { variant: "success" });
            navigate("/dashboard/appointments");
        } catch (err) {
            notify(err);
        }
    };

    const handleWritePrescription = async () => {
        try {
            const px = await createPrescription.mutateAsync({ appointmentId: appt.id });
            navigate(`/dashboard/prescriptions/${px.id}`);
        } catch (err) {
            notify(err);
        }
    };

    const isTerminal =
        appt.status === "COMPLETED" || appt.status === "CANCELLED";

    return (
        <Box maxWidth={800}>
            <PageHeader
                title={`Appointment #${appt.serialNo}`}
                breadcrumbs={[
                    { label: "Dashboard", to: "/dashboard" },
                    { label: "Appointments", to: "/dashboard/appointments" },
                    { label: `#${appt.serialNo}` },
                ]}
                actions={
                    <Button
                        startIcon={<ArrowBackIcon />}
                        onClick={() => navigate("/dashboard/appointments")}
                    >
                        Back
                    </Button>
                }
            />

            {/* ── Status action bar ── */}
            <Card variant="outlined" sx={{ mb: 2 }}>
                <CardContent>
                    <Stack
                        direction="row"
                        spacing={1.5}
                        alignItems="center"
                        flexWrap="wrap"
                    >
                        <StatusChip value={appt.status} />

                        {appt.status === "PENDING" && (
                            <Button
                                variant="contained"
                                color="primary"
                                size="small"
                                loading={updateMutation.isPending}
                                onClick={handleConfirm}
                            >
                                Confirm appointment
                            </Button>
                        )}

                        {appt.status === "CONFIRMED" && (
                            <>
                                {isCallAllowed(appt) ? (
                                    <Button
                                        variant="contained"
                                        color="success"
                                        size="small"
                                        startIcon={
                                            appt.serviceType === "VIDEO_CALL" ? (
                                                <VideoCallIcon />
                                            ) : (
                                                <PhoneIcon />
                                            )
                                        }
                                        loading={startCallMutation.isPending}
                                        onClick={handleStartCall}
                                    >
                                        Start call
                                    </Button>
                                ) : (
                                    <Button
                                        variant="contained"
                                        color="success"
                                        size="small"
                                        loading={updateMutation.isPending}
                                        onClick={handleStartInProgress}
                                    >
                                        Start appointment
                                    </Button>
                                )}
                            </>
                        )}

                        {appt.status === "IN_PROGRESS" && (
                            <>
                                {isEndCallAllowed(appt) ? (
                                    <Button
                                        variant="contained"
                                        color="warning"
                                        size="small"
                                        loading={endCallMutation.isPending}
                                        onClick={handleEndCall}
                                    >
                                        End call
                                    </Button>
                                ) : (
                                    <Button
                                        variant="contained"
                                        color="warning"
                                        size="small"
                                        loading={updateMutation.isPending}
                                        onClick={handleComplete}
                                    >
                                        Complete appointment
                                    </Button>
                                )}
                            </>
                        )}

                        {!isTerminal && (
                            <Button
                                variant="outlined"
                                color="error"
                                size="small"
                                disabled={isCancelDisabled(appt.status)}
                                onClick={() => setCancelOpen(true)}
                            >
                                Cancel
                            </Button>
                        )}

                        {/* Write / Open prescription — visible for IN_PROGRESS and COMPLETED */}
                        {(appt.status === "IN_PROGRESS" || appt.status === "COMPLETED") && (
                            <Button
                                variant="outlined"
                                size="small"
                                startIcon={<DescriptionIcon />}
                                loading={createPrescription.isPending}
                                onClick={handleWritePrescription}
                            >
                                Write Prescription
                            </Button>
                        )}
                    </Stack>
                </CardContent>
            </Card>

            <Grid container spacing={2}>
                {/* ── Appointment Info ── */}
                <Grid item xs={12} md={6}>
                    <SectionCard title="Appointment Details">
                        <Stack spacing={0.75}>
                            <DetailRow
                                label="Date & Time"
                                value={formatDateTime(appt.appointmentDate)}
                            />
                            <DetailRow
                                label="Service"
                                value={appt.serviceType.replace(/_/g, " ")}
                            />
                            <DetailRow label="Fee" value={formatBDT(appt.fee)} />
                            <DetailRow
                                label="Payment"
                                value={
                                    <Stack direction="row" spacing={0.5} alignItems="center">
                                        <span>{appt.paymentMethod}</span>
                                        <Chip
                                            label={appt.paymentStatus ? "Paid" : "Unpaid"}
                                            size="small"
                                            color={appt.paymentStatus ? "success" : "warning"}
                                            variant="outlined"
                                        />
                                    </Stack>
                                }
                            />
                            {appt.service && (
                                <DetailRow
                                    label="Duration"
                                    value={formatMinutes(appt.service.duration)}
                                />
                            )}
                            {appt.location && (
                                <DetailRow label="Location" value={appt.location} />
                            )}
                            {appt.isFollowUp && (
                                <DetailRow
                                    label="Follow-up"
                                    value={
                                        <Chip
                                            label="Follow-up"
                                            size="small"
                                            color="info"
                                            variant="outlined"
                                        />
                                    }
                                />
                            )}
                        </Stack>
                    </SectionCard>
                </Grid>

                {/* ── Patient Info ── */}
                <Grid item xs={12} md={6}>
                    <SectionCard title="Patient">
                        <Stack spacing={0.75}>
                            <DetailRow label="Name" value={appt.patient.name} />
                            <DetailRow label="Email" value={appt.patient.email} />
                            <DetailRow label="Phone" value={appt.patient.phone} />
                        </Stack>
                    </SectionCard>
                </Grid>

                {/* ── Call Info (shown when call has occurred) ── */}
                {appt.callRoomId && (
                    <Grid item xs={12}>
                        <SectionCard title="Call Details">
                            <Stack spacing={0.75}>
                                <DetailRow label="Room ID" value={appt.callRoomId} />
                                {appt.callStartedAt && (
                                    <DetailRow
                                        label="Started"
                                        value={formatDateTime(appt.callStartedAt)}
                                    />
                                )}
                                {appt.callEndedAt && (
                                    <DetailRow
                                        label="Ended"
                                        value={formatDateTime(appt.callEndedAt)}
                                    />
                                )}
                                {appt.callDurationMin != null && (
                                    <DetailRow
                                        label="Duration"
                                        value={formatMinutes(appt.callDurationMin)}
                                    />
                                )}
                            </Stack>
                        </SectionCard>
                    </Grid>
                )}

                {/* ── Notes (editable unless terminal) ── */}
                <Grid item xs={12}>
                    <SectionCard
                        title="Clinical Notes"
                        actions={
                            !isTerminal && notesEdited ? (
                                <Button
                                    size="small"
                                    variant="contained"
                                    loading={updateMutation.isPending}
                                    onClick={handleSaveNotes}
                                >
                                    Save notes
                                </Button>
                            ) : undefined
                        }
                    >
                        <Stack spacing={1.5}>
                            <TextField
                                label="Chief complaint"
                                value={complaint}
                                onChange={(e) => {
                                    setComplaint(e.target.value);
                                    setNotesEdited(true);
                                }}
                                multiline
                                rows={2}
                                size="small"
                                fullWidth
                                disabled={isTerminal}
                                placeholder="Patient's chief complaint…"
                            />
                            <TextField
                                label="Notes"
                                value={notes}
                                onChange={(e) => {
                                    setNotes(e.target.value);
                                    setNotesEdited(true);
                                }}
                                multiline
                                rows={3}
                                size="small"
                                fullWidth
                                disabled={isTerminal}
                                placeholder="Clinical notes, observations…"
                            />
                        </Stack>
                    </SectionCard>
                </Grid>
            </Grid>

            {/* Cancel confirm dialog */}
            <ConfirmDialog
                open={cancelOpen}
                title="Cancel appointment"
                message="Are you sure you want to cancel this appointment? This action cannot be undone."
                confirmLabel="Cancel appointment"
                confirmColor="error"
                loading={cancelMutation.isPending}
                onConfirm={handleCancel}
                onCancel={() => setCancelOpen(false)}
            />
        </Box>
    );
}
