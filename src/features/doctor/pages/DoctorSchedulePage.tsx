/**
 * DoctorSchedulePage — weekly schedule editor.
 *
 * Doctors define which days they're open and the time slots available
 * for each day. Patients see this schedule during booking.
 *
 * API:
 *   GET /doctor/schedule      — load existing schedule
 *   PUT /doctor/schedule      — save all days that have slots
 *   DELETE /doctor/schedule/hours/:id — clear a day that had slots but now has none
 */

import { useCallback, useEffect, useRef, useState } from "react";
import {
    Alert,
    Box,
    Button,
    Card,
    CardContent,
    CardHeader,
    Chip,
    CircularProgress,
    Dialog,
    DialogActions,
    DialogContent,
    DialogTitle,
    FormControl,
    FormHelperText,
    Grid,
    IconButton,
    InputLabel,
    MenuItem,
    Select,
    Skeleton,
    Stack,
    Switch,
    TextField,
    Tooltip,
    Typography,
} from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import DeleteOutlineIcon from "@mui/icons-material/DeleteOutline";
import EditIcon from "@mui/icons-material/Edit";
import SaveIcon from "@mui/icons-material/Save";
import AccessTimeIcon from "@mui/icons-material/AccessTime";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useSnackbar } from "notistack";

import PageHeader from "@/components/PageHeader";
import { scheduleSlotSchema, type ScheduleSlotInput } from "@/features/doctor/schemas";
import {
    useMySchedule,
    useUpsertSchedule,
    useDeleteHour,
} from "@/features/doctor/hooks/useSchedule";
import { useApiError } from "@/hooks/useApiError";
import { ServiceType } from "@/types/enums";
import type { ConsultationHour } from "@/types/api";

// ─── Constants ────────────────────────────────────────────────────────────────

const DAYS = [
    "Sunday",
    "Monday",
    "Tuesday",
    "Wednesday",
    "Thursday",
    "Friday",
    "Saturday",
] as const;

const DAY_SHORT = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"] as const;

const SERVICE_TYPE_LABELS: Record<string, string> = {
    IN_PERSON: "In Person",
    VIDEO_CALL: "Video Call",
    AUDIO_CALL: "Audio Call",
    CHAT: "Chat",
    HOME_VISIT: "Home Visit",
    REPORT_REVIEW: "Report Review",
};

// ─── Local state types ────────────────────────────────────────────────────────

interface SlotDraft {
    _key: string;
    id?: string; // undefined = unsaved
    label: string;
    startTime: string; // "HH:MM"
    endTime: string;   // "HH:MM"
    serviceType: string;
    maxPatients: number | null;
}

interface DayDraft {
    hourId?: string; // undefined = no server record yet
    dayOfWeek: number;
    isOpen: boolean;
    slots: SlotDraft[];
}

let _keyCounter = 0;
function nextKey() {
    return String(++_keyCounter);
}

function apiToState(apiData: ConsultationHour[]): DayDraft[] {
    return Array.from({ length: 7 }, (_, i) => {
        const hour = apiData.find((h) => h.dayOfWeek === i);
        if (!hour) return { dayOfWeek: i, isOpen: false, slots: [] };
        return {
            hourId: hour.id,
            dayOfWeek: i,
            isOpen: hour.isOpen,
            slots: hour.slots.map((s) => ({
                _key: nextKey(),
                id: s.id,
                label: s.label ?? "",
                startTime: s.startTime,
                endTime: s.endTime,
                serviceType: s.serviceType,
                maxPatients: s.maxPatients,
            })),
        };
    });
}

// ─── Slot Add / Edit Dialog ───────────────────────────────────────────────────

const DEFAULT_SLOT: ScheduleSlotInput = {
    label: "",
    startTime: "09:00",
    endTime: "10:00",
    serviceType: "IN_PERSON",
    maxPatients: null,
};

function SlotDialog({
    open,
    editSlot,
    onClose,
    onSave,
}: {
    open: boolean;
    editSlot: SlotDraft | null;
    onClose: () => void;
    onSave: (data: ScheduleSlotInput) => void;
}) {
    const {
        register,
        handleSubmit,
        reset,
        control,
        formState: { errors },
    } = useForm<ScheduleSlotInput>({
        resolver: zodResolver(scheduleSlotSchema),
        defaultValues: DEFAULT_SLOT,
    });

    // Reset form whenever dialog opens / switches between add vs edit
    const prevOpenRef = useRef(false);
    useEffect(() => {
        if (open && !prevOpenRef.current) {
            reset(
                editSlot
                    ? {
                          label: editSlot.label,
                          startTime: editSlot.startTime,
                          endTime: editSlot.endTime,
                          serviceType: editSlot.serviceType,
                          maxPatients: editSlot.maxPatients,
                      }
                    : DEFAULT_SLOT,
            );
        }
        prevOpenRef.current = open;
    }, [open, editSlot, reset]);

    const onSubmit = (data: ScheduleSlotInput) => {
        onSave(data);
        onClose();
    };

    return (
        <Dialog open={open} onClose={onClose} fullWidth maxWidth="xs">
            <DialogTitle>{editSlot ? "Edit time slot" : "Add time slot"}</DialogTitle>
            <DialogContent>
                <Stack spacing={2.5} pt={1}>
                    <Stack direction="row" spacing={2}>
                        <TextField
                            {...register("startTime")}
                            label="Start time"
                            type="time"
                            required
                            fullWidth
                            size="small"
                            slotProps={{ inputLabel: { shrink: true } }}
                            error={Boolean(errors.startTime)}
                            helperText={errors.startTime?.message}
                        />
                        <TextField
                            {...register("endTime")}
                            label="End time"
                            type="time"
                            required
                            fullWidth
                            size="small"
                            slotProps={{ inputLabel: { shrink: true } }}
                            error={Boolean(errors.endTime)}
                            helperText={errors.endTime?.message}
                        />
                    </Stack>

                    <Controller
                        name="serviceType"
                        control={control}
                        render={({ field }) => (
                            <FormControl size="small" fullWidth error={Boolean(errors.serviceType)}>
                                <InputLabel>Service type *</InputLabel>
                                <Select {...field} label="Service type *">
                                    {ServiceType.map((t) => (
                                        <MenuItem key={t} value={t}>
                                            {SERVICE_TYPE_LABELS[t] ?? t}
                                        </MenuItem>
                                    ))}
                                </Select>
                                {errors.serviceType && (
                                    <FormHelperText>{errors.serviceType.message}</FormHelperText>
                                )}
                            </FormControl>
                        )}
                    />

                    <TextField
                        {...register("label")}
                        label="Label (optional)"
                        placeholder="e.g. Morning, Afternoon"
                        fullWidth
                        size="small"
                        error={Boolean(errors.label)}
                        helperText={errors.label?.message ?? "Short name shown to patients"}
                    />

                    <TextField
                        {...register("maxPatients")}
                        label="Max patients (optional)"
                        type="number"
                        fullWidth
                        size="small"
                        slotProps={{ htmlInput: { min: 1, step: 1 } }}
                        error={Boolean(errors.maxPatients)}
                        helperText={errors.maxPatients?.message ?? "Leave blank for unlimited"}
                    />
                </Stack>
            </DialogContent>
            <DialogActions>
                <Button onClick={onClose}>Cancel</Button>
                <Button variant="contained" onClick={handleSubmit(onSubmit)}>
                    {editSlot ? "Update" : "Add slot"}
                </Button>
            </DialogActions>
        </Dialog>
    );
}

// ─── Single Slot Row ──────────────────────────────────────────────────────────

function SlotRow({
    slot,
    onEdit,
    onDelete,
}: {
    slot: SlotDraft;
    onEdit: () => void;
    onDelete: () => void;
}) {
    return (
        <Stack
            direction="row"
            alignItems="center"
            spacing={1}
            sx={{
                px: 1.5,
                py: 0.75,
                borderRadius: 1,
                bgcolor: "action.hover",
            }}
        >
            <AccessTimeIcon sx={{ fontSize: 16, color: "text.secondary" }} />
            <Typography variant="body2" fontWeight={600} minWidth={95}>
                {slot.startTime} – {slot.endTime}
            </Typography>

            <Chip
                label={SERVICE_TYPE_LABELS[slot.serviceType] ?? slot.serviceType}
                size="small"
                color="primary"
                variant="outlined"
                sx={{ fontSize: 11 }}
            />

            {slot.label && (
                <Typography variant="caption" color="text.secondary" flex={1} noWrap>
                    {slot.label}
                </Typography>
            )}

            {slot.maxPatients != null && (
                <Typography variant="caption" color="text.secondary">
                    max&nbsp;{slot.maxPatients}
                </Typography>
            )}

            <Box flex={1} />

            <Tooltip title="Edit slot">
                <IconButton size="small" onClick={onEdit}>
                    <EditIcon sx={{ fontSize: 15 }} />
                </IconButton>
            </Tooltip>
            <Tooltip title="Remove slot">
                <IconButton size="small" color="error" onClick={onDelete}>
                    <DeleteOutlineIcon sx={{ fontSize: 15 }} />
                </IconButton>
            </Tooltip>
        </Stack>
    );
}

// ─── Day Card ─────────────────────────────────────────────────────────────────

function DayCard({
    day,
    onToggle,
    onAddSlot,
    onEditSlot,
    onDeleteSlot,
}: {
    day: DayDraft;
    onToggle: (isOpen: boolean) => void;
    onAddSlot: () => void;
    onEditSlot: (slot: SlotDraft) => void;
    onDeleteSlot: (key: string) => void;
}) {
    const dayName = DAYS[day.dayOfWeek];
    const dayShort = DAY_SHORT[day.dayOfWeek];

    return (
        <Card
            variant="outlined"
            sx={{
                height: "100%",
                borderColor: day.isOpen ? "primary.main" : "divider",
                borderWidth: day.isOpen ? 1.5 : 1,
                opacity: day.isOpen ? 1 : 0.75,
                transition: "border-color 0.2s, opacity 0.2s",
            }}
        >
            <CardHeader
                title={
                    <Stack direction="row" alignItems="center" spacing={1}>
                        <Box
                            sx={{
                                width: 32,
                                height: 32,
                                borderRadius: "50%",
                                bgcolor: day.isOpen ? "primary.main" : "action.disabledBackground",
                                color: day.isOpen ? "primary.contrastText" : "text.disabled",
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "center",
                                fontWeight: 700,
                                fontSize: 12,
                                flexShrink: 0,
                            }}
                        >
                            {dayShort}
                        </Box>
                        <Typography variant="subtitle2" fontWeight={700}>
                            {dayName}
                        </Typography>
                    </Stack>
                }
                action={
                    <Tooltip title={day.isOpen ? "Close this day" : "Open this day"}>
                        <Switch
                            checked={day.isOpen}
                            onChange={(e) => onToggle(e.target.checked)}
                            size="small"
                            color="primary"
                        />
                    </Tooltip>
                }
                sx={{ pb: 0.5, pt: 1.5, px: 2 }}
            />

            <CardContent sx={{ pt: 0.5, pb: "12px !important", px: 2 }}>
                {day.slots.length === 0 ? (
                    <Typography variant="caption" color="text.disabled" display="block" py={1}>
                        No time slots — add one to open this day.
                    </Typography>
                ) : (
                    <Stack spacing={0.75} mb={1}>
                        {day.slots.map((slot) => (
                            <SlotRow
                                key={slot._key}
                                slot={slot}
                                onEdit={() => onEditSlot(slot)}
                                onDelete={() => onDeleteSlot(slot._key)}
                            />
                        ))}
                    </Stack>
                )}

                <Button
                    size="small"
                    startIcon={<AddIcon />}
                    onClick={onAddSlot}
                    sx={{ mt: 0.5 }}
                >
                    Add slot
                </Button>
            </CardContent>
        </Card>
    );
}

// ─── Main Page ────────────────────────────────────────────────────────────────

export default function DoctorSchedulePage() {
    const { enqueueSnackbar } = useSnackbar();
    const { notify } = useApiError();

    const { data: apiData, isLoading, isError, refetch } = useMySchedule();
    const upsertMutation = useUpsertSchedule();
    const deleteHourMutation = useDeleteHour();

    // Local draft state — initialised from server data
    const [days, setDays] = useState<DayDraft[]>(() =>
        Array.from({ length: 7 }, (_, i) => ({
            dayOfWeek: i,
            isOpen: false,
            slots: [],
        })),
    );
    const [dirty, setDirty] = useState(false);

    // Sync server → local whenever query data arrives
    useEffect(() => {
        if (apiData) {
            setDays(apiToState(apiData));
            setDirty(false);
        }
    }, [apiData]);

    // ── Dialog state ──────────────────────────────────────────────────────────
    const [dialogOpen, setDialogOpen] = useState(false);
    const [dialogTargetDay, setDialogTargetDay] = useState<number | null>(null);
    const [editingSlot, setEditingSlot] = useState<SlotDraft | null>(null);

    const openAddDialog = useCallback((dayOfWeek: number) => {
        setDialogTargetDay(dayOfWeek);
        setEditingSlot(null);
        setDialogOpen(true);
    }, []);

    const openEditDialog = useCallback((dayOfWeek: number, slot: SlotDraft) => {
        setDialogTargetDay(dayOfWeek);
        setEditingSlot(slot);
        setDialogOpen(true);
    }, []);

    const handleDialogSave = useCallback(
        (data: ScheduleSlotInput) => {
            if (dialogTargetDay === null) return;
            setDays((prev) =>
                prev.map((d) => {
                    if (d.dayOfWeek !== dialogTargetDay) return d;
                    if (editingSlot) {
                        // Edit existing
                        return {
                            ...d,
                            slots: d.slots.map((s) =>
                                s._key === editingSlot._key
                                    ? {
                                          ...s,
                                          label: data.label ?? "",
                                          startTime: data.startTime,
                                          endTime: data.endTime,
                                          serviceType: data.serviceType,
                                          maxPatients: data.maxPatients ?? null,
                                      }
                                    : s,
                            ),
                        };
                    }
                    // Add new
                    const newSlot: SlotDraft = {
                        _key: nextKey(),
                        label: data.label ?? "",
                        startTime: data.startTime,
                        endTime: data.endTime,
                        serviceType: data.serviceType,
                        maxPatients: data.maxPatients ?? null,
                    };
                    return { ...d, isOpen: true, slots: [...d.slots, newSlot] };
                }),
            );
            setDirty(true);
        },
        [dialogTargetDay, editingSlot],
    );

    const handleDeleteSlot = useCallback((dayOfWeek: number, key: string) => {
        setDays((prev) =>
            prev.map((d) =>
                d.dayOfWeek !== dayOfWeek
                    ? d
                    : { ...d, slots: d.slots.filter((s) => s._key !== key) },
            ),
        );
        setDirty(true);
    }, []);

    const handleToggle = useCallback((dayOfWeek: number, isOpen: boolean) => {
        setDays((prev) =>
            prev.map((d) => (d.dayOfWeek !== dayOfWeek ? d : { ...d, isOpen })),
        );
        setDirty(true);
    }, []);

    // ── Save ──────────────────────────────────────────────────────────────────

    const isSaving =
        upsertMutation.isPending || deleteHourMutation.isPending;

    const handleSave = async () => {
        try {
            // Days that were in DB but user removed all their slots → DELETE
            const toDelete = days.filter(
                (d) => d.hourId && d.slots.length === 0,
            );
            // Days with at least 1 slot → PUT
            const toUpsert = days.filter((d) => d.slots.length > 0);

            if (toDelete.length === 0 && toUpsert.length === 0) {
                enqueueSnackbar("Nothing to save.", { variant: "info" });
                return;
            }

            // 1. Delete cleared days sequentially (rare edge-case)
            for (const day of toDelete) {
                await deleteHourMutation.mutateAsync(day.hourId!);
            }

            // 2. Upsert remaining days
            if (toUpsert.length > 0) {
                await upsertMutation.mutateAsync({
                    schedule: toUpsert.map((d) => ({
                        dayOfWeek: d.dayOfWeek,
                        isOpen: d.isOpen,
                        slots: d.slots.map((s) => ({
                            label: s.label || undefined,
                            startTime: s.startTime,
                            endTime: s.endTime,
                            serviceType: s.serviceType,
                            maxPatients: s.maxPatients ?? undefined,
                        })),
                    })),
                });
            }

            enqueueSnackbar("Schedule saved successfully!", { variant: "success" });
            setDirty(false);
            await refetch();
        } catch (err) {
            notify(err);
        }
    };

    // ── Render ────────────────────────────────────────────────────────────────

    if (isLoading) {
        return (
            <Box>
                <PageHeader
                    title="My Schedule"
                    breadcrumbs={[
                        { label: "Dashboard", to: "/dashboard" },
                        { label: "Schedule" },
                    ]}
                />
                <Grid container spacing={2}>
                    {Array.from({ length: 7 }).map((_, i) => (
                        <Grid item xs={12} sm={6} md={4} key={i}>
                            <Skeleton height={160} variant="rounded" />
                        </Grid>
                    ))}
                </Grid>
            </Box>
        );
    }

    if (isError) {
        return (
            <Box>
                <PageHeader title="My Schedule" />
                <Alert severity="error">
                    Failed to load schedule. Please refresh.
                </Alert>
            </Box>
        );
    }

    const openDaysCount = days.filter((d) => d.isOpen && d.slots.length > 0).length;

    return (
        <Box>
            <PageHeader
                title="My Schedule"
                breadcrumbs={[
                    { label: "Dashboard", to: "/dashboard" },
                    { label: "Schedule" },
                ]}
                actions={
                    <Stack direction="row" spacing={2} alignItems="center">
                        {openDaysCount > 0 && (
                            <Typography variant="body2" color="text.secondary">
                                {openDaysCount} day{openDaysCount !== 1 ? "s" : ""} open
                            </Typography>
                        )}
                        <Button
                            variant="contained"
                            startIcon={
                                isSaving ? (
                                    <CircularProgress size={16} color="inherit" />
                                ) : (
                                    <SaveIcon />
                                )
                            }
                            onClick={handleSave}
                            disabled={isSaving || !dirty}
                        >
                            Save schedule
                        </Button>
                    </Stack>
                }
            />

            {dirty && (
                <Alert severity="warning" sx={{ mb: 2 }}>
                    You have unsaved changes. Click <strong>Save schedule</strong> to apply them.
                </Alert>
            )}

            <Grid container spacing={2}>
                {days.map((day) => (
                    <Grid item xs={12} sm={6} md={4} key={day.dayOfWeek}>
                        <DayCard
                            day={day}
                            onToggle={(isOpen) => handleToggle(day.dayOfWeek, isOpen)}
                            onAddSlot={() => openAddDialog(day.dayOfWeek)}
                            onEditSlot={(slot) => openEditDialog(day.dayOfWeek, slot)}
                            onDeleteSlot={(key) => handleDeleteSlot(day.dayOfWeek, key)}
                        />
                    </Grid>
                ))}
            </Grid>

            {/* Slot dialog */}
            <SlotDialog
                open={dialogOpen}
                editSlot={editingSlot}
                onClose={() => setDialogOpen(false)}
                onSave={handleDialogSave}
            />
        </Box>
    );
}
