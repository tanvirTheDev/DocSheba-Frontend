/**
 * PortalDashboard — landing page for PATIENT role.
 * Shows appointment KPIs + upcoming appointments quick-list + quick actions.
 */

import { useMemo } from "react";
import { useNavigate } from "react-router-dom";
import {
    Alert,
    Box,
    Button,
    Grid,
    List,
    ListItemButton,
    ListItemText,
    Skeleton,
    Stack,
    Typography,
} from "@mui/material";
import CalendarMonthIcon from "@mui/icons-material/CalendarMonth";
import CheckCircleOutlineIcon from "@mui/icons-material/CheckCircleOutline";
import HourglassEmptyIcon from "@mui/icons-material/HourglassEmpty";
import AddIcon from "@mui/icons-material/Add";

import PageHeader from "@/components/PageHeader";
import StatCard from "@/components/StatCard";
import SectionCard from "@/components/SectionCard";
import StatusChip from "@/components/StatusChip";
import EmptyState from "@/components/EmptyState";
import { useAppointments } from "@/features/appointments/hooks/useAppointments";
import { useAuthStore } from "@/auth/store";
import { formatDate, formatTime, formatBDT } from "@/lib/format";

export default function PortalDashboard() {
    const navigate = useNavigate();
    const user = useAuthStore((s) => s.user);

    const { data, isLoading, isError } = useAppointments({ limit: 50 });
    const appointments = data?.appointments ?? [];

    const stats = useMemo(() => {
        const total = appointments.length;
        const upcoming = appointments.filter(
            (a) => a.status === "PENDING" || a.status === "CONFIRMED",
        ).length;
        const completed = appointments.filter((a) => a.status === "COMPLETED").length;
        return { total, upcoming, completed };
    }, [appointments]);

    const upcomingList = useMemo(
        () =>
            appointments
                .filter((a) => a.status === "PENDING" || a.status === "CONFIRMED")
                .sort(
                    (a, b) =>
                        new Date(a.appointmentDate).getTime() -
                        new Date(b.appointmentDate).getTime(),
                )
                .slice(0, 5),
        [appointments],
    );

    return (
        <Box>
            <PageHeader
                title={`Welcome back, ${user?.name?.split(" ")[0] ?? "there"} 👋`}
                subtitle="Here's a summary of your healthcare activity."
                actions={
                    <Button
                        variant="contained"
                        startIcon={<AddIcon />}
                        onClick={() => navigate("/portal/book")}
                    >
                        Book appointment
                    </Button>
                }
            />

            {isError && (
                <Alert severity="error" sx={{ mb: 3 }}>
                    Failed to load appointments. Please refresh.
                </Alert>
            )}

            {/* ── KPIs ── */}
            <Grid container spacing={2} mb={3}>
                <Grid item xs={12} sm={4}>
                    <StatCard
                        title="Total Appointments"
                        value={isLoading ? null : stats.total}
                        icon={<CalendarMonthIcon />}
                        color="primary"
                        loading={isLoading}
                    />
                </Grid>
                <Grid item xs={12} sm={4}>
                    <StatCard
                        title="Upcoming"
                        value={isLoading ? null : stats.upcoming}
                        icon={<HourglassEmptyIcon />}
                        color="warning"
                        loading={isLoading}
                    />
                </Grid>
                <Grid item xs={12} sm={4}>
                    <StatCard
                        title="Completed"
                        value={isLoading ? null : stats.completed}
                        icon={<CheckCircleOutlineIcon />}
                        color="success"
                        loading={isLoading}
                    />
                </Grid>
            </Grid>

            {/* ── Upcoming appointments ── */}
            <SectionCard
                title="Upcoming Appointments"
                actions={
                    <Button size="small" onClick={() => navigate("/portal/appointments")}>
                        View all
                    </Button>
                }
                noPadding
            >
                {isLoading ? (
                    <Stack spacing={1} p={2}>
                        {[1, 2, 3].map((i) => (
                            <Skeleton key={i} height={56} variant="rounded" />
                        ))}
                    </Stack>
                ) : upcomingList.length === 0 ? (
                    <EmptyState
                        title="No upcoming appointments"
                        description="Book your first appointment to get started."
                        action={
                            <Button
                                variant="contained"
                                size="small"
                                onClick={() => navigate("/portal/book")}
                            >
                                Book now
                            </Button>
                        }
                    />
                ) : (
                    <List disablePadding>
                        {upcomingList.map((appt) => (
                            <ListItemButton
                                key={appt.id}
                                divider
                                onClick={() =>
                                    navigate(`/portal/appointments/${appt.id}`)
                                }
                            >
                                <ListItemText
                                    primary={
                                        <Stack
                                            direction="row"
                                            spacing={1}
                                            alignItems="center"
                                        >
                                            <Typography variant="body2" fontWeight={600}>
                                                Dr. {appt.doctor.name}
                                            </Typography>
                                            <Typography
                                                variant="caption"
                                                color="text.secondary"
                                            >
                                                {appt.doctor.doctorProfile?.specialties?.join(", ")}
                                            </Typography>
                                        </Stack>
                                    }
                                    secondary={`${formatDate(appt.appointmentDate)} at ${formatTime(appt.appointmentDate)} · ${formatBDT(appt.fee)} · Serial #${appt.serialNo}`}
                                />
                                <StatusChip value={appt.status} />
                            </ListItemButton>
                        ))}
                    </List>
                )}
            </SectionCard>
        </Box>
    );
}
