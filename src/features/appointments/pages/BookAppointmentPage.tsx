/**
 * BookAppointmentPage — 4-step wizard for patients to book an appointment.
 *
 * Step 1 — Pick a doctor
 * Step 2 — Pick a service
 * Step 3 — Choose date (calendar) + time slot + chief complaint
 * Step 4 — Payment method + confirm → success screen with serial no.
 */

import { useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import {
    useForm,
    type UseFormRegister,
    type UseFormSetValue,
    type UseFormWatch,
} from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
    Alert,
    Avatar,
    Box,
    Button,
    ButtonBase,
    Card,
    CardActionArea,
    CardContent,
    Chip,
    CircularProgress,
    Divider,
    Grid,
    IconButton,
    MenuItem,
    MobileStepper,
    Skeleton,
    Stack,
    TextField,
    Tooltip,
    Typography,
} from "@mui/material";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import PersonIcon from "@mui/icons-material/Person";
import KeyboardArrowLeftIcon from "@mui/icons-material/KeyboardArrowLeft";
import KeyboardArrowRightIcon from "@mui/icons-material/KeyboardArrowRight";
import ChevronLeftIcon from "@mui/icons-material/ChevronLeft";
import ChevronRightIcon from "@mui/icons-material/ChevronRight";
import AccessTimeIcon from "@mui/icons-material/AccessTime";
import CalendarTodayIcon from "@mui/icons-material/CalendarToday";

import PageHeader from "@/components/PageHeader";
import {
    bookAppointmentSchema,
    type BookAppointmentInput,
} from "@/features/appointments/schemas";
import { useDoctorServices } from "@/features/appointments/hooks/useDoctorServices";
import { useDoctors } from "@/features/appointments/hooks/useDoctors";
import { useBookAppointment } from "@/features/appointments/hooks/useBookAppointment";
import { usePublicSchedule } from "@/features/doctor/hooks/useSchedule";
import { useApiError } from "@/hooks/useApiError";
import { useAuthStore } from "@/auth/store";
import { formatBDT, formatMinutes } from "@/lib/format";
import { PaymentMethod } from "@/types/enums";
import type { DoctorService, ConsultationSlot } from "@/types/api";
import type { UserListItem } from "@/api/users";

// ─── Constants ────────────────────────────────────────────────────────────────

const STEPS = ["Pick a doctor", "Pick a service", "Date & time", "Confirm & pay"];

const SERVICE_TYPE_LABELS: Record<string, string> = {
    IN_PERSON: "In Person",
    VIDEO_CALL: "Video Call",
    AUDIO_CALL: "Audio Call",
    CHAT: "Chat",
    HOME_VISIT: "Home Visit",
    REPORT_REVIEW: "Report Review",
};

const WEEK_DAYS_SHORT = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"];
const WEEK_DAYS_FULL  = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

// ─── Helpers ──────────────────────────────────────────────────────────────────

/** Format a "YYYY-MM-DD" string as "Mon, 5 May 2025" */
function formatDateLabel(dateStr: string): string {
    const d = new Date(dateStr + "T00:00:00");
    return d.toLocaleDateString("en-GB", {
        weekday: "short",
        day: "numeric",
        month: "short",
        year: "numeric",
    });
}

/** Format a "YYYY-MM-DD" string as "YYYY-MM-DD" (identity) — used as form key */
function toDateStr(d: Date): string {
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, "0");
    const dd = String(d.getDate()).padStart(2, "0");
    return `${y}-${m}-${dd}`;
}

// ─── Step 1 — Doctor picker ───────────────────────────────────────────────────

function DoctorCard({
    doctor,
    selected,
    onSelect,
}: {
    doctor: UserListItem;
    selected: boolean;
    onSelect: () => void;
}) {
    return (
        <Card
            variant="outlined"
            sx={{
                borderColor: selected ? "primary.main" : "divider",
                borderWidth: selected ? 2 : 1,
                position: "relative",
            }}
        >
            <CardActionArea onClick={onSelect} sx={{ p: 2 }}>
                <Stack direction="row" spacing={1.5} alignItems="center">
                    <Avatar sx={{ bgcolor: "primary.light", width: 40, height: 40 }}>
                        <PersonIcon />
                    </Avatar>
                    <Box>
                        <Typography variant="subtitle2" fontWeight={700}>
                            Dr. {doctor.name}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                            {doctor.email}
                        </Typography>
                    </Box>
                </Stack>
                {selected && (
                    <CheckCircleIcon
                        color="primary"
                        sx={{ position: "absolute", top: 8, right: 8, fontSize: 18 }}
                    />
                )}
            </CardActionArea>
        </Card>
    );
}

function StepDoctor({
    selectedDoctorId,
    onSelect,
}: {
    selectedDoctorId: string;
    onSelect: (doctorId: string, doctorName: string) => void;
}) {
    const { data, isLoading, isError } = useDoctors();
    const doctors = data?.users ?? [];

    if (isLoading) {
        return (
            <Stack spacing={1.5}>
                {[1, 2, 3].map((i) => (
                    <Skeleton key={i} height={72} variant="rounded" />
                ))}
            </Stack>
        );
    }

    if (isError) {
        return (
            <Alert severity="error">Failed to load doctors. Please refresh.</Alert>
        );
    }

    if (!doctors.length) {
        return (
            <Alert severity="info">
                No doctors are currently available. Please try again later.
            </Alert>
        );
    }

    return (
        <Box>
            <Typography variant="body2" color="text.secondary" mb={2}>
                Select the doctor you'd like to consult.
            </Typography>
            <Grid container spacing={2}>
                {doctors.map((doc) => (
                    <Grid item xs={12} sm={6} key={doc.id}>
                        <DoctorCard
                            doctor={doc}
                            selected={selectedDoctorId === doc.id}
                            onSelect={() => onSelect(doc.id, doc.name)}
                        />
                    </Grid>
                ))}
            </Grid>
            {!selectedDoctorId && (
                <Typography
                    variant="caption"
                    color="error"
                    mt={1}
                    display="block"
                >
                    Please select a doctor to continue.
                </Typography>
            )}
        </Box>
    );
}

// ─── Step 2 — Service picker ──────────────────────────────────────────────────

function ServiceCard({
    service,
    selected,
    onSelect,
}: {
    service: DoctorService;
    selected: boolean;
    onSelect: () => void;
}) {
    return (
        <Card
            variant="outlined"
            sx={{
                borderColor: selected ? "primary.main" : "divider",
                borderWidth: selected ? 2 : 1,
                position: "relative",
            }}
        >
            <CardActionArea onClick={onSelect} sx={{ p: 2 }}>
                <Stack
                    direction="row"
                    justifyContent="space-between"
                    alignItems="flex-start"
                >
                    <Box>
                        <Typography variant="subtitle2" fontWeight={700}>
                            {SERVICE_TYPE_LABELS[service.serviceType] ??
                                service.serviceType}
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                            {formatMinutes(service.duration)}
                        </Typography>
                        {service.description && (
                            <Typography variant="caption" color="text.secondary">
                                {service.description}
                            </Typography>
                        )}
                    </Box>
                    <Typography variant="h6" fontWeight={700} color="primary">
                        {formatBDT(service.fee)}
                    </Typography>
                </Stack>
                {selected && (
                    <CheckCircleIcon
                        color="primary"
                        sx={{ position: "absolute", top: 8, right: 8, fontSize: 18 }}
                    />
                )}
            </CardActionArea>
        </Card>
    );
}

function StepService({
    doctorId,
    setValue,
    watch,
    errors,
}: {
    doctorId: string;
    setValue: UseFormSetValue<BookAppointmentInput>;
    watch: UseFormWatch<BookAppointmentInput>;
    errors: Record<string, { message?: string }>;
}) {
    const { data: services, isLoading } = useDoctorServices(doctorId);
    const selectedId = watch("serviceId");

    if (isLoading) {
        return (
            <Stack alignItems="center" py={4}>
                <CircularProgress size={28} />
            </Stack>
        );
    }

    if (!services?.length) {
        return (
            <Alert severity="info">
                This doctor has no active services at the moment.
            </Alert>
        );
    }

    return (
        <Box>
            <Typography variant="body2" color="text.secondary" mb={2}>
                Select the type of consultation.
            </Typography>
            <Grid container spacing={2}>
                {services.map((svc) => (
                    <Grid item xs={12} sm={6} key={svc.id}>
                        <ServiceCard
                            service={svc}
                            selected={selectedId === svc.id}
                            onSelect={() => {
                                setValue("serviceId", svc.id);
                                setValue("serviceType", svc.serviceType);
                                // Prisma Decimal comes as a string — coerce to number
                                setValue("fee", Number(svc.fee));
                            }}
                        />
                    </Grid>
                ))}
            </Grid>
            {errors.serviceId && (
                <Typography
                    variant="caption"
                    color="error"
                    mt={1}
                    display="block"
                >
                    {errors.serviceId.message}
                </Typography>
            )}
        </Box>
    );
}

// ─── Step 3 — Calendar ────────────────────────────────────────────────────────

interface CalendarPickerProps {
    availableDows: Set<number>;
    selectedDate: string; // "YYYY-MM-DD"
    onDateSelect: (date: string) => void;
}

function CalendarPicker({
    availableDows,
    selectedDate,
    onDateSelect,
}: CalendarPickerProps) {
    const today = useMemo(() => {
        const d = new Date();
        d.setHours(0, 0, 0, 0);
        return d;
    }, []);

    // Allow booking up to 90 days ahead
    const maxDate = useMemo(() => {
        const d = new Date(today);
        d.setDate(d.getDate() + 90);
        return d;
    }, [today]);

    const [viewYear, setViewYear] = useState(() => new Date().getFullYear());
    const [viewMonth, setViewMonth] = useState(() => new Date().getMonth());

    const cells = useMemo((): (Date | null)[] => {
        const firstDay = new Date(viewYear, viewMonth, 1);
        const lastDay = new Date(viewYear, viewMonth + 1, 0);
        const startPad = firstDay.getDay();
        const arr: (Date | null)[] = [];
        for (let i = 0; i < startPad; i++) arr.push(null);
        for (let d = 1; d <= lastDay.getDate(); d++) {
            arr.push(new Date(viewYear, viewMonth, d));
        }
        while (arr.length % 7 !== 0) arr.push(null);
        return arr;
    }, [viewYear, viewMonth]);

    const isAvailable = (date: Date) =>
        date > today && date <= maxDate && availableDows.has(date.getDay());

    const canGoPrev = () => {
        const prev = new Date(viewYear, viewMonth - 1, 1);
        return prev >= new Date(today.getFullYear(), today.getMonth(), 1);
    };

    const canGoNext = () => {
        const next = new Date(viewYear, viewMonth + 1, 1);
        return next <= new Date(maxDate.getFullYear(), maxDate.getMonth(), 1);
    };

    const prevMonth = () => {
        if (viewMonth === 0) { setViewYear((y) => y - 1); setViewMonth(11); }
        else setViewMonth((m) => m - 1);
    };

    const nextMonth = () => {
        if (viewMonth === 11) { setViewYear((y) => y + 1); setViewMonth(0); }
        else setViewMonth((m) => m + 1);
    };

    const monthLabel = new Date(viewYear, viewMonth, 1).toLocaleString(
        "en-US",
        { month: "long", year: "numeric" },
    );

    return (
        <Box>
            {/* Month navigation */}
            <Stack
                direction="row"
                alignItems="center"
                justifyContent="space-between"
                mb={1.5}
            >
                <IconButton
                    size="small"
                    onClick={prevMonth}
                    disabled={!canGoPrev()}
                >
                    <ChevronLeftIcon fontSize="small" />
                </IconButton>
                <Typography variant="subtitle2" fontWeight={700}>
                    {monthLabel}
                </Typography>
                <IconButton
                    size="small"
                    onClick={nextMonth}
                    disabled={!canGoNext()}
                >
                    <ChevronRightIcon fontSize="small" />
                </IconButton>
            </Stack>

            {/* Day-of-week headers */}
            <Box
                display="grid"
                gridTemplateColumns="repeat(7, 1fr)"
                mb={0.5}
            >
                {WEEK_DAYS_SHORT.map((d) => (
                    <Typography
                        key={d}
                        variant="caption"
                        color="text.disabled"
                        textAlign="center"
                        py={0.5}
                        fontWeight={600}
                    >
                        {d}
                    </Typography>
                ))}
            </Box>

            {/* Date cells */}
            <Box display="grid" gridTemplateColumns="repeat(7, 1fr)" gap={0.25}>
                {cells.map((date, i) => {
                    if (!date) return <Box key={i} />;

                    const dateStr = toDateStr(date);
                    const available = isAvailable(date);
                    const selected = selectedDate === dateStr;
                    const isToday = toDateStr(today) === dateStr;

                    return (
                        <Tooltip
                            key={i}
                            title={
                                available
                                    ? WEEK_DAYS_FULL[date.getDay()]
                                    : date <= today
                                    ? "Past date"
                                    : "Not available"
                            }
                            placement="top"
                            arrow
                        >
                            <span>
                                <ButtonBase
                                    disabled={!available}
                                    onClick={() => onDateSelect(dateStr)}
                                    sx={{
                                        width: "100%",
                                        aspectRatio: "1",
                                        borderRadius: "50%",
                                        display: "flex",
                                        alignItems: "center",
                                        justifyContent: "center",
                                        flexDirection: "column",
                                        fontSize: "0.8125rem",
                                        fontWeight: selected ? 700 : 400,
                                        position: "relative",
                                        bgcolor: selected
                                            ? "primary.main"
                                            : "transparent",
                                        color: selected
                                            ? "primary.contrastText"
                                            : available
                                            ? "text.primary"
                                            : "text.disabled",
                                        border: isToday && !selected
                                            ? "2px solid"
                                            : "2px solid transparent",
                                        borderColor:
                                            isToday && !selected
                                                ? "primary.light"
                                                : "transparent",
                                        transition:
                                            "background-color 0.15s, color 0.15s",
                                        "&:hover": available
                                            ? {
                                                  bgcolor: selected
                                                      ? "primary.dark"
                                                      : "action.hover",
                                              }
                                            : {},
                                        "&::after": available && !selected
                                            ? {
                                                  content: '""',
                                                  position: "absolute",
                                                  bottom: "4px",
                                                  left: "50%",
                                                  transform: "translateX(-50%)",
                                                  width: 4,
                                                  height: 4,
                                                  borderRadius: "50%",
                                                  bgcolor: "primary.main",
                                              }
                                            : {},
                                    }}
                                >
                                    {date.getDate()}
                                </ButtonBase>
                            </span>
                        </Tooltip>
                    );
                })}
            </Box>

            {/* Legend */}
            <Stack direction="row" spacing={2} mt={1.5} flexWrap="wrap">
                <Stack direction="row" spacing={0.75} alignItems="center">
                    <Box
                        width={10}
                        height={10}
                        borderRadius="50%"
                        bgcolor="primary.main"
                    />
                    <Typography variant="caption" color="text.secondary">
                        Available
                    </Typography>
                </Stack>
                <Stack direction="row" spacing={0.75} alignItems="center">
                    <Box
                        width={10}
                        height={10}
                        borderRadius="50%"
                        sx={{ bgcolor: "text.disabled" }}
                    />
                    <Typography variant="caption" color="text.secondary">
                        Unavailable
                    </Typography>
                </Stack>
            </Stack>
        </Box>
    );
}

// ─── Step 3 — Date + Slot + Complaint ─────────────────────────────────────────

function StepDateTime({
    register,
    errors,
    doctorId,
    selectedServiceType,
    setValue,
    watch,
}: {
    register: UseFormRegister<BookAppointmentInput>;
    errors: Record<string, { message?: string }>;
    doctorId: string;
    selectedServiceType: string;
    setValue: UseFormSetValue<BookAppointmentInput>;
    watch: UseFormWatch<BookAppointmentInput>;
}) {
    const [selectedDate, setSelectedDate] = useState<string>("");

    const {
        data: schedule,
        isLoading: scheduleLoading,
    } = usePublicSchedule(doctorId);

    // Days that have open hours AND at least one slot matching the service type
    const availableDows = useMemo(() => {
        if (!schedule) return new Set<number>();
        return new Set(
            schedule
                .filter(
                    (h) =>
                        h.isOpen &&
                        h.slots.some(
                            (s) =>
                                !selectedServiceType ||
                                s.serviceType === selectedServiceType,
                        ),
                )
                .map((h) => h.dayOfWeek),
        );
    }, [schedule, selectedServiceType]);

    // Slots for the chosen date (filtered by service type)
    const slotsForDay = useMemo((): ConsultationSlot[] => {
        if (!selectedDate || !schedule) return [];
        const dow = new Date(selectedDate + "T00:00:00").getDay();
        const hour = schedule.find(
            (h) => h.dayOfWeek === dow && h.isOpen,
        );
        if (!hour) return [];
        return hour.slots.filter(
            (s) => !selectedServiceType || s.serviceType === selectedServiceType,
        );
    }, [selectedDate, schedule, selectedServiceType]);

    // Which slot is currently selected (read from form state)
    const appointmentDate = watch("appointmentDate") as string;
    const selectedTimeStr = appointmentDate?.slice(11, 16) ?? "";

    const handleDateSelect = (date: string) => {
        setSelectedDate(date);
        setValue("appointmentDate", ""); // clear time when date changes
    };

    const handleSlotClick = (startTime: string) => {
        setValue("appointmentDate", `${selectedDate}T${startTime}`);
    };

    // No schedule at all
    const noSchedule =
        !scheduleLoading && schedule !== null && schedule !== undefined && schedule.length === 0;
    const noMatchingSlots =
        !scheduleLoading && schedule && schedule.length > 0 && availableDows.size === 0;

    return (
        <Stack spacing={3}>
            {scheduleLoading ? (
                <Box>
                    <Skeleton height={32} width="50%" sx={{ mb: 1.5 }} />
                    <Skeleton height={240} variant="rounded" />
                </Box>
            ) : noSchedule || noMatchingSlots ? (
                <Alert severity="warning" icon={<CalendarTodayIcon />}>
                    {noMatchingSlots
                        ? `No schedule slots are available for "${SERVICE_TYPE_LABELS[selectedServiceType] ?? selectedServiceType}". Please go back and choose a different service.`
                        : "This doctor hasn't published a schedule yet. Please try again later."}
                </Alert>
            ) : (
                <>
                    {/* ── Calendar ────────────────────────────────────── */}
                    <Box>
                        <Typography
                            variant="subtitle2"
                            fontWeight={700}
                            mb={1.5}
                            display="flex"
                            alignItems="center"
                            gap={0.75}
                        >
                            <CalendarTodayIcon sx={{ fontSize: 16 }} />
                            Select a date
                        </Typography>
                        <CalendarPicker
                            availableDows={availableDows}
                            selectedDate={selectedDate}
                            onDateSelect={handleDateSelect}
                        />
                    </Box>

                    {/* ── Slot picker ──────────────────────────────────── */}
                    {selectedDate && (
                        <Box>
                            <Typography
                                variant="subtitle2"
                                fontWeight={700}
                                mb={1.5}
                                display="flex"
                                alignItems="center"
                                gap={0.75}
                            >
                                <AccessTimeIcon sx={{ fontSize: 16 }} />
                                Available slots for {formatDateLabel(selectedDate)}
                            </Typography>

                            {slotsForDay.length === 0 ? (
                                <Alert severity="info" sx={{ py: 0.5 }}>
                                    No slots match your selected service on this
                                    day. Pick another available date.
                                </Alert>
                            ) : (
                                <Stack
                                    direction="row"
                                    flexWrap="wrap"
                                    gap={1}
                                >
                                    {slotsForDay.map((slot) => {
                                        const active =
                                            selectedTimeStr === slot.startTime;
                                        return (
                                            <Chip
                                                key={slot.id}
                                                label={
                                                    slot.label
                                                        ? `${slot.startTime} – ${slot.endTime} · ${slot.label}`
                                                        : `${slot.startTime} – ${slot.endTime}`
                                                }
                                                color={
                                                    active
                                                        ? "primary"
                                                        : "default"
                                                }
                                                variant={
                                                    active ? "filled" : "outlined"
                                                }
                                                onClick={() =>
                                                    handleSlotClick(
                                                        slot.startTime,
                                                    )
                                                }
                                                clickable
                                                icon={
                                                    <AccessTimeIcon
                                                        sx={{ fontSize: 14 }}
                                                    />
                                                }
                                                sx={{ fontVariantNumeric: "tabular-nums" }}
                                            />
                                        );
                                    })}
                                </Stack>
                            )}

                            {/* Show selected date + time badge */}
                            {appointmentDate && selectedTimeStr && (
                                <Stack
                                    direction="row"
                                    alignItems="center"
                                    spacing={1}
                                    mt={1.5}
                                    px={1.5}
                                    py={0.75}
                                    sx={{
                                        bgcolor: "success.light",
                                        borderRadius: 1,
                                        border: "1px solid",
                                        borderColor: "success.main",
                                        display: "inline-flex",
                                    }}
                                >
                                    <CheckCircleIcon
                                        sx={{
                                            fontSize: 16,
                                            color: "success.dark",
                                        }}
                                    />
                                    <Typography
                                        variant="body2"
                                        fontWeight={600}
                                        color="success.dark"
                                    >
                                        {formatDateLabel(selectedDate)} at{" "}
                                        {selectedTimeStr}
                                    </Typography>
                                </Stack>
                            )}
                        </Box>
                    )}

                    {/* Appointment date validation error */}
                    {errors.appointmentDate && (
                        <Typography variant="caption" color="error">
                            {errors.appointmentDate.message}
                        </Typography>
                    )}
                </>
            )}

            <Divider />

            {/* ── Chief complaint ──────────────────────────────────── */}
            <TextField
                {...register("chiefComplaint")}
                label="Chief complaint (reason for visit)"
                multiline
                rows={3}
                fullWidth
                size="small"
                placeholder="Describe your symptoms or reason for the visit…"
                error={Boolean(errors.chiefComplaint)}
                helperText={
                    errors.chiefComplaint?.message ??
                    "Optional but helps the doctor prepare."
                }
            />
            <TextField
                {...register("notes")}
                label="Additional notes"
                multiline
                rows={2}
                fullWidth
                size="small"
                placeholder="Any allergies, special requests, etc."
            />
        </Stack>
    );
}

// ─── Step 4 — Payment + confirm ───────────────────────────────────────────────

function StepConfirm({
    register,
    errors,
    watch,
    selectedDoctorName,
}: {
    register: UseFormRegister<BookAppointmentInput>;
    errors: Record<string, { message?: string }>;
    watch: UseFormWatch<BookAppointmentInput>;
    selectedDoctorName: string;
}) {
    const fee = watch("fee") as number;
    const serviceType = watch("serviceType") as string;
    const date = watch("appointmentDate") as string;
    const complaint = watch("chiefComplaint") as string;

    return (
        <Stack spacing={2.5}>
            <Card variant="outlined">
                <CardContent>
                    <Typography variant="subtitle2" fontWeight={700} mb={1.5}>
                        Booking Summary
                    </Typography>
                    <Stack spacing={0.75}>
                        <Stack
                            direction="row"
                            justifyContent="space-between"
                        >
                            <Typography variant="body2" color="text.secondary">
                                Doctor
                            </Typography>
                            <Typography variant="body2">
                                Dr. {selectedDoctorName}
                            </Typography>
                        </Stack>
                        <Stack
                            direction="row"
                            justifyContent="space-between"
                        >
                            <Typography variant="body2" color="text.secondary">
                                Service
                            </Typography>
                            <Typography variant="body2">
                                {SERVICE_TYPE_LABELS[serviceType] ?? serviceType}
                            </Typography>
                        </Stack>
                        <Stack
                            direction="row"
                            justifyContent="space-between"
                        >
                            <Typography variant="body2" color="text.secondary">
                                Date & Time
                            </Typography>
                            <Typography variant="body2">
                                {date
                                    ? new Date(date).toLocaleString("en-BD", {
                                          weekday: "short",
                                          day: "numeric",
                                          month: "short",
                                          year: "numeric",
                                          hour: "2-digit",
                                          minute: "2-digit",
                                          hour12: true,
                                      })
                                    : "—"}
                            </Typography>
                        </Stack>
                        {complaint && (
                            <Stack
                                direction="row"
                                justifyContent="space-between"
                                alignItems="flex-start"
                            >
                                <Typography
                                    variant="body2"
                                    color="text.secondary"
                                    flexShrink={0}
                                >
                                    Complaint
                                </Typography>
                                <Typography
                                    variant="body2"
                                    maxWidth={240}
                                    textAlign="right"
                                >
                                    {complaint}
                                </Typography>
                            </Stack>
                        )}
                        <Divider sx={{ my: 0.5 }} />
                        <Stack
                            direction="row"
                            justifyContent="space-between"
                        >
                            <Typography variant="body2" fontWeight={700}>
                                Total
                            </Typography>
                            <Typography
                                variant="body2"
                                fontWeight={700}
                                color="primary"
                            >
                                {formatBDT(fee)}
                            </Typography>
                        </Stack>
                    </Stack>
                </CardContent>
            </Card>

            <TextField
                {...register("paymentMethod")}
                select
                label="Payment method"
                required
                fullWidth
                size="small"
                defaultValue="CASH"
                error={Boolean(errors.paymentMethod)}
                helperText={errors.paymentMethod?.message}
            >
                {PaymentMethod.map((m) => (
                    <MenuItem key={m} value={m}>
                        {m === "BKASH"
                            ? "bKash"
                            : m === "NAGAD"
                            ? "Nagad"
                            : m}
                    </MenuItem>
                ))}
            </TextField>
        </Stack>
    );
}

// ─── Success screen ────────────────────────────────────────────────────────────

function SuccessScreen({
    serialNo,
    onDone,
}: {
    serialNo: number;
    onDone: () => void;
}) {
    return (
        <Stack alignItems="center" spacing={3} py={4}>
            <CheckCircleIcon sx={{ fontSize: 72, color: "success.main" }} />
            <Box textAlign="center">
                <Typography variant="h5" fontWeight={700}>
                    Appointment booked!
                </Typography>
                <Typography variant="body1" color="text.secondary" mt={1}>
                    Your serial number is
                </Typography>
                <Typography
                    variant="h3"
                    fontWeight={800}
                    color="primary"
                    mt={0.5}
                >
                    #{serialNo}
                </Typography>
                <Typography variant="body2" color="text.secondary" mt={1}>
                    You'll find this appointment in your appointments list.
                </Typography>
            </Box>
            <Button variant="contained" size="large" onClick={onDone}>
                View my appointments
            </Button>
        </Stack>
    );
}

// ─── Main page ────────────────────────────────────────────────────────────────

export default function BookAppointmentPage() {
    const navigate = useNavigate();
    const { notify } = useApiError();
    const user = useAuthStore((s) => s.user);

    const [step, setStep] = useState(0);
    const [bookedSerial, setBookedSerial] = useState<number | null>(null);
    const [selectedDoctorId, setSelectedDoctorId] = useState("");
    const [selectedDoctorName, setSelectedDoctorName] = useState("");

    const {
        register,
        handleSubmit,
        setValue,
        watch,
        trigger,
        formState: { errors },
    } = useForm<BookAppointmentInput>({
        resolver: zodResolver(bookAppointmentSchema),
        defaultValues: { paymentMethod: "CASH", isFollowUp: false },
    });

    const bookMutation = useBookAppointment();

    // Fields to validate per step (step 0 is handled separately via selectedDoctorId)
    const stepFields: (keyof BookAppointmentInput)[][] = [
        [],                                   // step 0: doctor
        ["serviceId", "serviceType", "fee"],  // step 1: service
        ["appointmentDate"],                  // step 2: date + slot
        ["paymentMethod"],                    // step 3: payment
    ];

    const handleNext = async () => {
        if (step === 0) {
            if (!selectedDoctorId) return;
            setStep(1);
            return;
        }
        const valid = await trigger(stepFields[step]);
        if (valid) setStep((s) => s + 1);
    };

    const onSubmit = async (data: BookAppointmentInput) => {
        if (!user?.id) return;
        try {
            const appt = await bookMutation.mutateAsync({
                patientId: user.id,
                doctorId: selectedDoctorId,
                serviceId: data.serviceId,
                serviceType: data.serviceType as never,
                fee: data.fee,
                paymentMethod: data.paymentMethod,
                appointmentDate: new Date(data.appointmentDate).toISOString(),
                chiefComplaint: data.chiefComplaint ?? null,
                notes: data.notes ?? null,
                location: data.location ?? null,
                isFollowUp: false,
            });
            setBookedSerial(appt.serialNo);
        } catch (err) {
            notify(err);
        }
    };

    if (bookedSerial !== null) {
        return (
            <Box maxWidth={560} mx="auto">
                <SuccessScreen
                    serialNo={bookedSerial}
                    onDone={() => navigate("/portal/appointments")}
                />
            </Box>
        );
    }

    return (
        <Box maxWidth={680} mx="auto">
            <PageHeader
                title="Book Appointment"
                breadcrumbs={[
                    { label: "Portal", to: "/portal" },
                    { label: "Book Appointment" },
                ]}
            />

            {/* Step dots */}
            <MobileStepper
                variant="dots"
                steps={STEPS.length}
                position="static"
                activeStep={step}
                sx={{ bgcolor: "transparent", mb: 3, px: 0 }}
                nextButton={<Box />}
                backButton={<Box />}
            />

            <Typography variant="subtitle1" fontWeight={700} mb={2.5}>
                Step {step + 1} of {STEPS.length} — {STEPS[step]}
            </Typography>

            <form onSubmit={handleSubmit(onSubmit)} noValidate>
                {step === 0 && (
                    <StepDoctor
                        selectedDoctorId={selectedDoctorId}
                        onSelect={(id, name) => {
                            if (id !== selectedDoctorId) {
                                setValue("serviceId", "");
                                setValue("serviceType", "" as never);
                                setValue("fee", 0);
                                setValue("appointmentDate", "");
                            }
                            setValue("doctorId", id);
                            setSelectedDoctorId(id);
                            setSelectedDoctorName(name);
                        }}
                    />
                )}

                {step === 1 && (
                    <StepService
                        doctorId={selectedDoctorId}
                        setValue={setValue}
                        watch={watch}
                        errors={errors as Record<string, { message?: string }>}
                    />
                )}

                {step === 2 && (
                    <StepDateTime
                        register={register}
                        errors={errors as Record<string, { message?: string }>}
                        doctorId={selectedDoctorId}
                        selectedServiceType={
                            (watch("serviceType") as string) ?? ""
                        }
                        setValue={setValue}
                        watch={watch}
                    />
                )}

                {step === 3 && (
                    <StepConfirm
                        register={register}
                        errors={errors as Record<string, { message?: string }>}
                        watch={watch}
                        selectedDoctorName={selectedDoctorName}
                    />
                )}

                <Stack
                    direction="row"
                    justifyContent="space-between"
                    mt={4}
                >
                    <Button
                        startIcon={<KeyboardArrowLeftIcon />}
                        onClick={() =>
                            step === 0
                                ? navigate(-1)
                                : setStep((s) => s - 1)
                        }
                        disabled={bookMutation.isPending}
                    >
                        {step === 0 ? "Cancel" : "Back"}
                    </Button>

                    {step < STEPS.length - 1 ? (
                        <Button
                            variant="contained"
                            endIcon={<KeyboardArrowRightIcon />}
                            onClick={handleNext}
                            disabled={step === 0 && !selectedDoctorId}
                        >
                            Next
                        </Button>
                    ) : (
                        <Button
                            type="submit"
                            variant="contained"
                            loading={bookMutation.isPending}
                            disabled={bookMutation.isPending}
                        >
                            Confirm booking
                        </Button>
                    )}
                </Stack>
            </form>
        </Box>
    );
}
