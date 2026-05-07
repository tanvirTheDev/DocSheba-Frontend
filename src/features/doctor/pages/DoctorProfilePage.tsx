/**
 * DoctorProfilePage — view + edit the doctor's professional profile.
 * Fields: specialty, qualifications, licenseNo, clinicName, clinicAddress, isAvailable.
 * Signature image upload is deferred to Phase 6 (requires multipart/form-data).
 */

import { useEffect } from "react";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
    Alert,
    Box,
    Button,
    Grid,
    Skeleton,
    Stack,
    Switch,
    FormControlLabel,
    Typography,
} from "@mui/material";
import SaveIcon from "@mui/icons-material/Save";
import { useSnackbar } from "notistack";

import PageHeader from "@/components/PageHeader";
import SectionCard from "@/components/SectionCard";
import { FormTextField } from "@/components/form";
import { doctorProfileSchema, type DoctorProfileInput } from "@/features/doctor/schemas";
import {
    useDoctorProfile,
    useUpdateDoctorProfile,
} from "@/features/doctor/hooks/useDoctorProfile";
import { useApiError } from "@/hooks/useApiError";
import { useAuthStore } from "@/auth/store";

export default function DoctorProfilePage() {
    const user = useAuthStore((s) => s.user);
    const { enqueueSnackbar } = useSnackbar();
    const { notify } = useApiError();

    const { data: profile, isLoading, isError } = useDoctorProfile(user?.id);
    const updateMutation = useUpdateDoctorProfile(user?.id ?? "");

    const {
        control,
        handleSubmit,
        reset,
        formState: { isDirty, isSubmitting },
    } = useForm<DoctorProfileInput>({
        resolver: zodResolver(doctorProfileSchema),
        defaultValues: { isAvailable: true },
    });

    useEffect(() => {
        if (profile) {
            reset({
                specialty: profile.specialty ?? "",
                qualifications: profile.qualifications ?? "",
                licenseNo: profile.licenseNo ?? "",
                clinicName: profile.clinicName ?? "",
                clinicAddress: profile.clinicAddress ?? "",
                isAvailable: profile.isAvailable,
            });
        }
    }, [profile, reset]);

    const onSubmit = async (data: DoctorProfileInput) => {
        // Strip empty strings — backend min(2) would reject them
        const payload = Object.fromEntries(
            Object.entries(data).filter(([, v]) => v !== "" && v !== undefined),
        ) as DoctorProfileInput;

        try {
            await updateMutation.mutateAsync(payload);
            enqueueSnackbar("Profile updated successfully.", { variant: "success" });
            reset(data); // clear dirty state
        } catch (err) {
            notify(err);
        }
    };

    return (
        <Box maxWidth={720}>
            <PageHeader
                title="My Profile"
                breadcrumbs={[
                    { label: "Dashboard", to: "/dashboard" },
                    { label: "Profile" },
                ]}
                subtitle="Keep your professional information up to date."
            />

            {isError && (
                <Alert severity="error" sx={{ mb: 2 }}>
                    Failed to load profile. Please refresh.
                </Alert>
            )}

            {/* Read-only identity */}
            <SectionCard title="Personal Information" sx={{ mb: 2 }}>
                {isLoading ? (
                    <Stack spacing={1}>
                        {[1, 2, 3].map((i) => (
                            <Skeleton key={i} height={32} />
                        ))}
                    </Stack>
                ) : (
                    <Grid container spacing={2}>
                        <Grid item xs={12} sm={6}>
                            <Typography variant="caption" color="text.secondary">
                                Full name
                            </Typography>
                            <Typography variant="body2" fontWeight={500}>
                                Dr. {user?.name}
                            </Typography>
                        </Grid>
                        <Grid item xs={12} sm={6}>
                            <Typography variant="caption" color="text.secondary">
                                Email
                            </Typography>
                            <Typography variant="body2">{user?.email}</Typography>
                        </Grid>
                        <Grid item xs={12} sm={6}>
                            <Typography variant="caption" color="text.secondary">
                                Phone
                            </Typography>
                            <Typography variant="body2">
                                {user?.phone ?? "—"}
                            </Typography>
                        </Grid>
                        {profile?.licenseNo && (
                            <Grid item xs={12} sm={6}>
                                <Typography variant="caption" color="text.secondary">
                                    License No.
                                </Typography>
                                <Typography variant="body2">
                                    {profile.licenseNo}
                                </Typography>
                            </Grid>
                        )}
                    </Grid>
                )}
            </SectionCard>

            {/* Editable professional info */}
            <form onSubmit={handleSubmit(onSubmit)} noValidate>
                <SectionCard
                    title="Professional Details"
                    actions={
                        <Button
                            type="submit"
                            variant="contained"
                            size="small"
                            startIcon={<SaveIcon />}
                            loading={isSubmitting || updateMutation.isPending}
                            disabled={
                                !isDirty || isSubmitting || updateMutation.isPending
                            }
                        >
                            Save changes
                        </Button>
                    }
                >
                    <Grid container spacing={2}>
                        <Grid item xs={12} sm={6}>
                            <FormTextField
                                name="specialty"
                                label="Specialty"
                                control={control}
                                size="small"
                                placeholder="e.g. Cardiology"
                            />
                        </Grid>
                        <Grid item xs={12} sm={6}>
                            <FormTextField
                                name="licenseNo"
                                label="License number"
                                control={control}
                                size="small"
                            />
                        </Grid>
                        <Grid item xs={12}>
                            <FormTextField
                                name="qualifications"
                                label="Qualifications"
                                control={control}
                                size="small"
                                multiline
                                rows={2}
                                placeholder="MBBS, MD (Cardiology)…"
                            />
                        </Grid>
                        <Grid item xs={12} sm={6}>
                            <FormTextField
                                name="clinicName"
                                label="Clinic name"
                                control={control}
                                size="small"
                            />
                        </Grid>
                        <Grid item xs={12} sm={6}>
                            <Controller
                                name="isAvailable"
                                control={control}
                                render={({ field }) => (
                                    <FormControlLabel
                                        control={
                                            <Switch
                                                checked={field.value ?? false}
                                                onChange={(e) =>
                                                    field.onChange(e.target.checked)
                                                }
                                                color="success"
                                            />
                                        }
                                        label={
                                            field.value
                                                ? "Available for appointments"
                                                : "Not available"
                                        }
                                        sx={{ mt: 1 }}
                                    />
                                )}
                            />
                        </Grid>
                        <Grid item xs={12}>
                            <FormTextField
                                name="clinicAddress"
                                label="Clinic address"
                                control={control}
                                size="small"
                                multiline
                                rows={2}
                            />
                        </Grid>
                    </Grid>
                </SectionCard>
            </form>
        </Box>
    );
}
