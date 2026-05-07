/**
 * DoctorProfilePage — view + edit the doctor's professional profile.
 * Uses GET /doctor/profile (authenticated) so we get the full record.
 * Fields: bio, specialties, experienceYears, qualifications, licenseNo,
 *         clinicName, clinicAddress, clinicPhone, clinicWebsite,
 *         followUpFee, isAvailable.
 */

import { useEffect } from "react";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
    Alert,
    Autocomplete,
    Box,
    Button,
    Chip,
    Grid,
    InputAdornment,
    Skeleton,
    Stack,
    Switch,
    FormControlLabel,
    TextField,
    Typography,
} from "@mui/material";
import SaveIcon from "@mui/icons-material/Save";
import { useSnackbar } from "notistack";

import PageHeader from "@/components/PageHeader";
import SectionCard from "@/components/SectionCard";
import { FormTextField } from "@/components/form";
import { doctorProfileSchema, type DoctorProfileInput } from "@/features/doctor/schemas";
import {
    useMyDoctorProfile,
    useUpdateDoctorProfile,
} from "@/features/doctor/hooks/useDoctorProfile";
import { useApiError } from "@/hooks/useApiError";
import { useAuthStore } from "@/auth/store";

export default function DoctorProfilePage() {
    const user = useAuthStore((s) => s.user);
    const { enqueueSnackbar } = useSnackbar();
    const { notify } = useApiError();

    const { data: profile, isLoading, isError } = useMyDoctorProfile();
    const updateMutation = useUpdateDoctorProfile();

    const {
        control,
        handleSubmit,
        reset,
        formState: { isDirty, isSubmitting },
    } = useForm<DoctorProfileInput>({
        resolver: zodResolver(doctorProfileSchema),
        defaultValues: {
            bio: "",
            specialties: [],
            experienceYears: "" as unknown as number,
            qualifications: "",
            licenseNo: "",
            clinicName: "",
            clinicAddress: "",
            clinicPhone: "",
            clinicWebsite: "",
            followUpFee: "" as unknown as number,
            isAvailable: true,
        },
    });

    useEffect(() => {
        if (profile) {
            reset({
                bio: profile.bio ?? "",
                specialties: profile.specialties ?? [],
                experienceYears: profile.experienceYears ?? ("" as unknown as number),
                qualifications: profile.qualifications ?? "",
                licenseNo: profile.licenseNo ?? "",
                clinicName: profile.clinicName ?? "",
                clinicAddress: profile.clinicAddress ?? "",
                clinicPhone: profile.clinicPhone ?? "",
                clinicWebsite: profile.clinicWebsite ?? "",
                followUpFee: profile.followUpFee ?? ("" as unknown as number),
                isAvailable: profile.isAvailable,
            });
        }
    }, [profile, reset]);

    const onSubmit = async (data: DoctorProfileInput) => {
        // Strip empty strings and empty arrays — omit from payload
        const payload = Object.fromEntries(
            Object.entries(data).filter(([, v]) => {
                if (v === "" || v === undefined) return false;
                if (Array.isArray(v) && v.length === 0) return false;
                return true;
            }),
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
                        {profile?.isBmdcVerified && (
                            <Grid item xs={12} sm={6}>
                                <Chip
                                    label="BMDC Verified"
                                    size="small"
                                    color="success"
                                    variant="outlined"
                                />
                            </Grid>
                        )}
                    </Grid>
                )}
            </SectionCard>

            {/* Editable professional info */}
            <form onSubmit={handleSubmit(onSubmit)} noValidate>
                <Stack spacing={2}>
                    {/* ── Professional Details ─────────────────────────────── */}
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
                            {/* Specialties — multi-value chip input */}
                            <Grid item xs={12}>
                                <Controller
                                    name="specialties"
                                    control={control}
                                    render={({ field, fieldState }) => (
                                        <Autocomplete
                                            multiple
                                            freeSolo
                                            options={[]}
                                            value={field.value ?? []}
                                            onChange={(_, newValue) =>
                                                field.onChange(newValue)
                                            }
                                            renderTags={(value, getTagProps) =>
                                                value.map((option, index) => {
                                                    const { key, ...tagProps } = getTagProps({ index });
                                                    return (
                                                        <Chip
                                                            key={key}
                                                            label={option}
                                                            size="small"
                                                            {...tagProps}
                                                        />
                                                    );
                                                })
                                            }
                                            renderInput={(params) => (
                                                <TextField
                                                    {...params}
                                                    label="Specialties"
                                                    size="small"
                                                    placeholder={
                                                        (field.value?.length ?? 0) === 0
                                                            ? "Type and press Enter…"
                                                            : ""
                                                    }
                                                    error={Boolean(fieldState.error)}
                                                    helperText={
                                                        fieldState.error?.message ??
                                                        "Type a specialty and press Enter to add"
                                                    }
                                                />
                                            )}
                                        />
                                    )}
                                />
                            </Grid>

                            <Grid item xs={12} sm={6}>
                                <FormTextField
                                    name="experienceYears"
                                    label="Years of experience"
                                    control={control}
                                    type="number"
                                    size="small"
                                    slotProps={{ htmlInput: { min: 0, max: 80, step: 1 } }}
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
                                    name="bio"
                                    label="Bio"
                                    control={control}
                                    size="small"
                                    multiline
                                    rows={3}
                                    placeholder="Brief professional introduction…"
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
                        </Grid>
                    </SectionCard>

                    {/* ── Clinic Info ──────────────────────────────────────── */}
                    <SectionCard title="Clinic Information">
                        <Grid container spacing={2}>
                            <Grid item xs={12} sm={6}>
                                <FormTextField
                                    name="clinicName"
                                    label="Clinic name"
                                    control={control}
                                    size="small"
                                />
                            </Grid>
                            <Grid item xs={12} sm={6}>
                                <FormTextField
                                    name="clinicPhone"
                                    label="Clinic phone"
                                    control={control}
                                    size="small"
                                    placeholder="01XXXXXXXXX"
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
                            <Grid item xs={12}>
                                <FormTextField
                                    name="clinicWebsite"
                                    label="Clinic website"
                                    control={control}
                                    size="small"
                                    placeholder="https://example.com"
                                />
                            </Grid>
                        </Grid>
                    </SectionCard>

                    {/* ── Fees & Availability ──────────────────────────────── */}
                    <SectionCard title="Fees & Availability">
                        <Grid container spacing={2} alignItems="center">
                            <Grid item xs={12} sm={6}>
                                <FormTextField
                                    name="followUpFee"
                                    label="Follow-up fee"
                                    control={control}
                                    type="number"
                                    size="small"
                                    slotProps={{
                                        htmlInput: { min: 0, step: 1 },
                                        input: {
                                            startAdornment: (
                                                <InputAdornment position="start">
                                                    ৳
                                                </InputAdornment>
                                            ),
                                        },
                                    }}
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
                                        />
                                    )}
                                />
                            </Grid>
                        </Grid>
                    </SectionCard>
                </Stack>
            </form>
        </Box>
    );
}
