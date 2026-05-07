/**
 * DoctorServicesPage — manage doctor services (fees configuration).
 * Add / edit / delete per ServiceType.
 * Client-side duplicate guard: each serviceType may only exist once per doctor.
 */

import { useState } from "react";
import {
    Alert,
    Box,
    Button,
    Chip,
    Dialog,
    DialogActions,
    DialogContent,
    DialogTitle,
    FormControlLabel,
    Grid,
    IconButton,
    Skeleton,
    Stack,
    Switch,
    Tooltip,
    Typography,
} from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useSnackbar } from "notistack";

import PageHeader from "@/components/PageHeader";
import SectionCard from "@/components/SectionCard";
import ConfirmDialog from "@/components/ConfirmDialog";
import { FormTextField, FormSelectField } from "@/components/form";
import { doctorServiceSchema, type DoctorServiceInput } from "@/features/doctor/schemas";
import {
    useDoctorAllServices,
    useCreateService,
    useUpdateService,
    useDeleteService,
} from "@/features/doctor/hooks/useManageServices";
import { useApiError } from "@/hooks/useApiError";
import { formatBDT, formatMinutes } from "@/lib/format";
import { ServiceType } from "@/types/enums";
import type { DoctorService } from "@/types/api";

// ─── Constants ────────────────────────────────────────────────────────────────

const SERVICE_TYPE_LABELS: Record<string, string> = {
    IN_PERSON: "In Person",
    VIDEO_CALL: "Video Call",
    AUDIO_CALL: "Audio Call",
    CHAT: "Chat",
    HOME_VISIT: "Home Visit",
    REPORT_REVIEW: "Report Review",
};

// ─── Add / Edit Dialog ────────────────────────────────────────────────────────

function ServiceDialog({
    open,
    editTarget,
    existingTypes,
    onClose,
}: {
    open: boolean;
    editTarget: DoctorService | null;
    existingTypes: string[];
    onClose: () => void;
}) {
    const { enqueueSnackbar } = useSnackbar();
    const { notify } = useApiError();

    const createMutation = useCreateService();
    const updateMutation = useUpdateService();

    const isEdit = Boolean(editTarget);

    const {
        control,
        handleSubmit,
        reset,
        formState: { isSubmitting },
    } = useForm<DoctorServiceInput>({
        resolver: zodResolver(doctorServiceSchema),
        defaultValues: editTarget
            ? {
                  serviceType: editTarget.serviceType,
                  fee: editTarget.fee,
                  duration: editTarget.duration,
                  description: editTarget.description ?? "",
                  isActive: editTarget.isActive,
              }
            : {
                  serviceType: "" as DoctorServiceInput["serviceType"],
                  fee: "" as unknown as number,
                  duration: "" as unknown as number,
                  isActive: true,
                  description: "",
              },
    });

    // ServiceTypes already in use — excluding the one being edited
    const blockedTypes = existingTypes.filter(
        (t) => !editTarget || t !== editTarget.serviceType,
    );

    const serviceTypeOptions = ServiceType.filter(
        (t) => !blockedTypes.includes(t),
    ).map((t) => ({ value: t, label: SERVICE_TYPE_LABELS[t] ?? t }));

    const onSubmit = async (data: DoctorServiceInput) => {
        try {
            if (isEdit && editTarget) {
                await updateMutation.mutateAsync({
                    serviceType: editTarget.serviceType,
                    data: {
                        fee: data.fee,
                        duration: data.duration,
                        description: data.description || null,
                        isActive: data.isActive,
                    },
                });
                enqueueSnackbar("Service updated.", { variant: "success" });
            } else {
                await createMutation.mutateAsync({
                    serviceType: data.serviceType as typeof ServiceType[number],
                    fee: data.fee,
                    duration: data.duration,
                    description: data.description || undefined,
                    isActive: data.isActive,
                });
                enqueueSnackbar("Service added.", { variant: "success" });
            }
            reset();
            onClose();
        } catch (err) {
            notify(err);
        }
    };

    return (
        <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
            <form onSubmit={handleSubmit(onSubmit)} noValidate>
                <DialogTitle>
                    {isEdit ? "Edit Service" : "Add Service"}
                </DialogTitle>
                <DialogContent dividers>
                    <Grid container spacing={2} pt={0.5}>
                        <Grid item xs={12}>
                            <FormSelectField
                                name="serviceType"
                                label="Service type"
                                control={control}
                                options={serviceTypeOptions}
                                size="small"
                                disabled={isEdit}
                            />
                        </Grid>
                        <Grid item xs={6}>
                            <FormTextField
                                name="fee"
                                label="Fee (BDT)"
                                control={control}
                                type="number"
                                size="small"
                                slotProps={{ htmlInput: { min: 1, step: 1 } }}
                            />
                        </Grid>
                        <Grid item xs={6}>
                            <FormTextField
                                name="duration"
                                label="Duration (min)"
                                control={control}
                                type="number"
                                size="small"
                                slotProps={{ htmlInput: { min: 1, step: 5 } }}
                            />
                        </Grid>
                        <Grid item xs={12}>
                            <FormTextField
                                name="description"
                                label="Description (optional)"
                                control={control}
                                size="small"
                                multiline
                                rows={2}
                            />
                        </Grid>
                        <Grid item xs={12}>
                            <Controller
                                name="isActive"
                                control={control}
                                render={({ field }) => (
                                    <FormControlLabel
                                        control={
                                            <Switch
                                                checked={field.value ?? true}
                                                onChange={(e) =>
                                                    field.onChange(e.target.checked)
                                                }
                                                color="success"
                                            />
                                        }
                                        label="Active (visible to patients)"
                                    />
                                )}
                            />
                        </Grid>
                    </Grid>
                </DialogContent>
                <DialogActions>
                    <Button onClick={onClose}>Cancel</Button>
                    <Button
                        type="submit"
                        variant="contained"
                        loading={isSubmitting || createMutation.isPending || updateMutation.isPending}
                    >
                        {isEdit ? "Save changes" : "Add service"}
                    </Button>
                </DialogActions>
            </form>
        </Dialog>
    );
}

// ─── Main Page ────────────────────────────────────────────────────────────────

export default function DoctorServicesPage() {
    const { notify } = useApiError();
    const { enqueueSnackbar } = useSnackbar();

    const { data: services, isLoading, isError } = useDoctorAllServices();
    const deleteMutation = useDeleteService();

    const [dialogOpen, setDialogOpen] = useState(false);
    const [editTarget, setEditTarget] = useState<DoctorService | null>(null);
    const [deleteTarget, setDeleteTarget] = useState<DoctorService | null>(null);

    const existingTypes = services?.map((s) => s.serviceType) ?? [];

    const openAdd = () => {
        setEditTarget(null);
        setDialogOpen(true);
    };

    const openEdit = (svc: DoctorService) => {
        setEditTarget(svc);
        setDialogOpen(true);
    };

    const handleDelete = async () => {
        if (!deleteTarget) return;
        try {
            await deleteMutation.mutateAsync(deleteTarget.serviceType);
            enqueueSnackbar("Service removed.", { variant: "success" });
        } catch (err) {
            notify(err);
        } finally {
            setDeleteTarget(null);
        }
    };

    return (
        <Box>
            <PageHeader
                title="My Services"
                breadcrumbs={[
                    { label: "Dashboard", to: "/dashboard" },
                    { label: "Services" },
                ]}
                subtitle="Configure the types of consultations you offer and their fees."
                actions={
                    <Button
                        variant="contained"
                        startIcon={<AddIcon />}
                        onClick={openAdd}
                        disabled={
                            existingTypes.length >= ServiceType.length
                        }
                    >
                        Add service
                    </Button>
                }
            />

            {isError && (
                <Alert severity="error" sx={{ mb: 2 }}>
                    Failed to load services. Please refresh.
                </Alert>
            )}

            {isLoading ? (
                <Stack spacing={1.5}>
                    {[1, 2, 3].map((i) => (
                        <Skeleton key={i} height={72} variant="rounded" />
                    ))}
                </Stack>
            ) : services?.length === 0 ? (
                <SectionCard>
                    <Stack alignItems="center" py={4} spacing={1}>
                        <Typography color="text.secondary">
                            No services configured yet.
                        </Typography>
                        <Button
                            variant="contained"
                            startIcon={<AddIcon />}
                            onClick={openAdd}
                        >
                            Add your first service
                        </Button>
                    </Stack>
                </SectionCard>
            ) : (
                <Stack spacing={1.5}>
                    {services?.map((svc) => (
                        <SectionCard key={svc.id}>
                            <Stack
                                direction="row"
                                alignItems="center"
                                justifyContent="space-between"
                                flexWrap="wrap"
                                gap={1}
                            >
                                <Box>
                                    <Stack direction="row" spacing={1} alignItems="center">
                                        <Typography variant="subtitle2" fontWeight={700}>
                                            {SERVICE_TYPE_LABELS[svc.serviceType] ??
                                                svc.serviceType}
                                        </Typography>
                                        <Chip
                                            label={svc.isActive ? "Active" : "Inactive"}
                                            size="small"
                                            color={svc.isActive ? "success" : "default"}
                                            variant="outlined"
                                        />
                                    </Stack>
                                    <Typography
                                        variant="body2"
                                        color="text.secondary"
                                        mt={0.25}
                                    >
                                        {formatMinutes(svc.duration)}
                                        {svc.description ? ` · ${svc.description}` : ""}
                                    </Typography>
                                </Box>

                                <Stack direction="row" spacing={1} alignItems="center">
                                    <Typography
                                        variant="h6"
                                        fontWeight={700}
                                        color="primary"
                                    >
                                        {formatBDT(svc.fee)}
                                    </Typography>
                                    <Tooltip title="Edit">
                                        <IconButton
                                            size="small"
                                            onClick={() => openEdit(svc)}
                                        >
                                            <EditIcon fontSize="small" />
                                        </IconButton>
                                    </Tooltip>
                                    <Tooltip title="Delete">
                                        <IconButton
                                            size="small"
                                            color="error"
                                            onClick={() => setDeleteTarget(svc)}
                                        >
                                            <DeleteIcon fontSize="small" />
                                        </IconButton>
                                    </Tooltip>
                                </Stack>
                            </Stack>
                        </SectionCard>
                    ))}
                </Stack>
            )}

            {/* Add / Edit dialog */}
            <ServiceDialog
                open={dialogOpen}
                editTarget={editTarget}
                existingTypes={existingTypes}
                onClose={() => setDialogOpen(false)}
            />

            {/* Delete confirm */}
            <ConfirmDialog
                open={Boolean(deleteTarget)}
                title="Remove service"
                message={`Remove ${SERVICE_TYPE_LABELS[deleteTarget?.serviceType ?? ""] ?? deleteTarget?.serviceType}? Existing appointments with this service will not be affected.`}
                confirmLabel="Remove"
                confirmColor="error"
                loading={deleteMutation.isPending}
                onConfirm={handleDelete}
                onCancel={() => setDeleteTarget(null)}
            />
        </Box>
    );
}
