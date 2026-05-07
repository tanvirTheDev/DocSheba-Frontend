/**
 * DoctorDashboard — landing page for DOCTOR / DOCTOR_ASSISTANT roles.
 *
 * KPIs computed from today's appointments:
 *   - Total today | In-progress | Completed today | Revenue today
 * Below KPIs: today's queue + recent completed activity.
 */

import { useMemo } from "react";
import { useNavigate } from "react-router-dom";
import {
    Alert,
    Box,
    Button,
    Chip,
    Grid,
    List,
    ListItemButton,
    ListItemSecondaryAction,
    ListItemText,
    Skeleton,
    Stack,
    Typography,
} from "@mui/material";
import CalendarTodayIcon from "@mui/icons-material/CalendarToday";
import PlayCircleOutlineIcon from "@mui/icons-material/PlayCircleOutline";
import CheckCircleOutlineIcon from "@mui/icons-material/CheckCircleOutline";
import AttachMoneyIcon from "@mui/icons-material/AttachMoney";

import PageHeader from "@/components/PageHeader";
import StatCard from "@/components/StatCard";
import SectionCard from "@/components/SectionCard";
import StatusChip from "@/components/StatusChip";
import EmptyState from "@/components/EmptyState";
import { useAppointments } from "@/features/appointments/hooks/useAppointments";
import { useAuthStore } from "@/auth/store";
import { formatTime, formatBDT, formatDate } from "@/lib/format";

// ─── Helpers ──────────────────────────────────────────────────────────────────

function todayString() {
    return new Date().toISOString().slice(0, 10); // YYYY-MM-DD
}

export default function DoctorDashboard() {
    const navigate = useNavigate();
    const user = useAuthStore((s) => s.user);

    // Fetch today's appointments — backend filters by date
    const today = todayString();
    const {
        data: todayData,
        isLoading: loadingToday,
        isError,
    } = useAppointments({ date: today, limit: 100 });

    const todayAppts = todayData?.appointments ?? [];

    const stats = useMemo(() => {
        const total = todayAppts.length;
        const inProgress = todayAppts.filter((a) => a.status === "IN_PROGRESS").length;
        const completed = todayAppts.filter((a) => a.status === "COMPLETED").length;
        const revenue = todayAppts
            .filter((a) => a.status === "COMPLETED")
            .reduce((sum, a) => sum + (a.fee ?? 0), 0);
        return { total, inProgress, completed, revenue };
    }, [todayAppts]);

    // Queue: PENDING + CONFIRMED sorted by appointment time
    const queue = useMemo(
        () =>
            todayAppts
                .filter((a) => a.status === "PENDING" || a.status === "CONFIRMED")
                .sort(
                    (a, b) =>
                        new Date(a.appointmentDate).getTime() -
                        new Date(b.appointmentDate).getTime(),
                ),
        [todayAppts],
    );

    // Recent: last 5 completed today
    const recent = useMemo(
        () =>
            todayAppts
                .filter((a) => a.status === "COMPLETED")
                .sort(
                    (a, b) =>
                        new Date(b.appointmentDate).getTime() -
                        new Date(a.appointmentDate).getTime(),
                )
                .slice(0, 5),
        [todayAppts],
    );

    return (
        <Box>
            <PageHeader
                title={`Good day, Dr. ${user?.name?.split(" ")[0] ?? "Doctor"} 👨‍⚕️`}
                subtitle={`Today is ${formatDate(new Date().toISOString())}. Here's your schedule.`}
                actions={
                    <Button
                        variant="contained"
                        onClick={() => navigate("/dashboard/appointments")}
                    >
                        All appointments
                    </Button>
                }
            />

            {isError && (
                <Alert severity="error" sx={{ mb: 3 }}>
                    Failed to load today's appointments. Please refresh.
                </Alert>
            )}

            {/* ── KPIs ── */}
            <Grid container spacing={2} mb={3}>
                <Grid item xs={6} sm={3}>
                    <StatCard
                        title="Today Total"
                        value={loadingToday ? null : stats.total}
                        icon={<CalendarTodayIcon />}
                        color="primary"
                        loading={loadingToday}
                    />
                </Grid>
                <Grid item xs={6} sm={3}>
                    <StatCard
                        title="In Progress"
                        value={loadingToday ? null : stats.inProgress}
                        icon={<PlayCircleOutlineIcon />}
                        color="warning"
                        loading={loadingToday}
                    />
                </Grid>
                <Grid item xs={6} sm={3}>
                    <StatCard
                        title="Completed"
                        value={loadingToday ? null : stats.completed}
                        icon={<CheckCircleOutlineIcon />}
                        color="success"
                        loading={loadingToday}
                    />
                </Grid>
                <Grid item xs={6} sm={3}>
                    <StatCard
                        title="Revenue Today"
                        value={loadingToday ? null : formatBDT(stats.revenue)}
                        icon={<AttachMoneyIcon />}
                        color="info"
                        loading={loadingToday}
                    />
                </Grid>
            </Grid>

            <Grid container spacing={2}>
                {/* ── Today's Queue ── */}
                <Grid item xs={12} md={7}>
                    <SectionCard
                        title="Today's Queue"
                        actions={
                            <Chip
                                label={`${queue.length} waiting`}
                                size="small"
                                color={queue.length > 0 ? "warning" : "default"}
                                variant="outlined"
                            />
                        }
                        noPadding
                        sx={{ height: "100%" }}
                    >
                        {loadingToday ? (
                            <Stack spacing={1} p={2}>
                                {[1, 2, 3].map((i) => (
                                    <Skeleton key={i} height={56} variant="rounded" />
                                ))}
                            </Stack>
                        ) : queue.length === 0 ? (
                            <EmptyState
                                title="Queue is clear"
                                description="No pending or confirmed appointments for today."
                            />
                        ) : (
                            <List disablePadding>
                                {queue.map((appt, idx) => (
                                    <ListItemButton
                                        key={appt.id}
                                        divider={idx < queue.length - 1}
                                        onClick={() =>
                                            navigate(
                                                `/dashboard/appointments/${appt.id}`,
                                            )
                                        }
                                    >
                                        <ListItemText
                                            primary={
                                                <Stack
                                                    direction="row"
                                                    spacing={1}
                                                    alignItems="center"
                                                >
                                                    <Typography
                                                        variant="body2"
                                                        fontWeight={600}
                                                    >
                                                        #{appt.serialNo} —{" "}
                                                        {appt.patient.name}
                                                    </Typography>
                                                </Stack>
                                            }
                                            secondary={`${formatTime(appt.appointmentDate)} · ${appt.serviceType.replace("_", " ")}`}
                                        />
                                        <ListItemSecondaryAction>
                                            <StatusChip value={appt.status} size="small" />
                                        </ListItemSecondaryAction>
                                    </ListItemButton>
                                ))}
                            </List>
                        )}
                    </SectionCard>
                </Grid>

                {/* ── Recent Activity ── */}
                <Grid item xs={12} md={5}>
                    <SectionCard
                        title="Recent Completed"
                        noPadding
                        sx={{ height: "100%" }}
                    >
                        {loadingToday ? (
                            <Stack spacing={1} p={2}>
                                {[1, 2].map((i) => (
                                    <Skeleton key={i} height={48} variant="rounded" />
                                ))}
                            </Stack>
                        ) : recent.length === 0 ? (
                            <EmptyState
                                title="No completed appointments yet"
                                description="Completed appointments will appear here."
                            />
                        ) : (
                            <List disablePadding>
                                {recent.map((appt, idx) => (
                                    <ListItemButton
                                        key={appt.id}
                                        divider={idx < recent.length - 1}
                                        onClick={() =>
                                            navigate(
                                                `/dashboard/appointments/${appt.id}`,
                                            )
                                        }
                                    >
                                        <ListItemText
                                            primary={appt.patient.name}
                                            secondary={`${formatTime(appt.appointmentDate)} · ${formatBDT(appt.fee)}`}
                                        />
                                    </ListItemButton>
                                ))}
                            </List>
                        )}
                    </SectionCard>
                </Grid>
            </Grid>
        </Box>
    );
}
