/**
 * PatientProfilePage — view + edit the patient's health profile.
 * Fields: DOB, sex, blood group, address, weight, height.
 */

import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
    Alert,
    Box,
    Button,
    Grid,
    Skeleton,
    Stack,
    Typography,
} from "@mui/material";
import SaveIcon from "@mui/icons-material/Save";
import { useSnackbar } from "notistack";

import PageHeader from "@/components/PageHeader";
import SectionCard from "@/components/SectionCard";
import { FormTextField, FormSelectField } from "@/components/form";
import { patientProfileSchema, type PatientProfileInput } from "@/features/appointments/schemas";
import {
    usePatientProfile,
    useUpsertPatientProfile,
} from "@/features/patient/hooks/usePatientProfile";
import { useApiError } from "@/hooks/useApiError";
import { useAuthStore } from "@/auth/store";

const SEX_OPTIONS = [
    { value: "MALE", label: "Male" },
    { value: "FEMALE", label: "Female" },
    { value: "OTHER", label: "Other" },
];

const BLOOD_GROUP_OPTIONS = ["A+", "A-", "B+", "B-", "O+", "O-", "AB+", "AB-"].map(
    (v) => ({ value: v, label: v }),
);

export default function PatientProfilePage() {
    const user = useAuthStore((s) => s.user);
    const { enqueueSnackbar } = useSnackbar();
    const { notify } = useApiError();

    const { data: profile, isLoading, isError } = usePatientProfile(user?.id);
    const upsertMutation = useUpsertPatientProfile(user?.id ?? "");

    const {
        control,
        handleSubmit,
        reset,
        formState: { isDirty, isSubmitting },
    } = useForm<PatientProfileInput>({
        resolver: zodResolver(patientProfileSchema),
    });

    // Populate form when profile loads
    useEffect(() => {
        if (profile) {
            reset({
                dateOfBirth: profile.dateOfBirth
                    ? profile.dateOfBirth.slice(0, 10)
                    : null,
                sex: profile.sex ?? null,
                bloodGroup: profile.bloodGroup ?? null,
                address: profile.address ?? null,
                weightKg: profile.weightKg ?? null,
                heightCm: profile.heightCm ?? null,
            });
        }
    }, [profile, reset]);

    const onSubmit = async (data: PatientProfileInput) => {
        try {
            await upsertMutation.mutateAsync({
                dateOfBirth: data.dateOfBirth ?? null,
                sex: data.sex as "MALE" | "FEMALE" | "OTHER" | null ?? null,
                bloodGroup: data.bloodGroup ?? null,
                address: data.address ?? null,
                weightKg: data.weightKg ?? null,
                heightCm: data.heightCm ?? null,
            });
            enqueueSnackbar("Profile updated successfully.", { variant: "success" });
        } catch (err) {
            notify(err);
        }
    };

    return (
        <Box maxWidth={720}>
            <PageHeader
                title="My Health Profile"
                breadcrumbs={[{ label: "Portal", to: "/portal" }, { label: "Profile" }]}
                subtitle="Keep your health information up to date for better care."
            />

            {isError && (
                <Alert severity="error" sx={{ mb: 2 }}>
                    Failed to load profile. Please refresh.
                </Alert>
            )}

            {/* Patient identity (read-only) */}
            <SectionCard title="Personal Information" sx={{ mb: 2 }}>
                {isLoading ? (
                    <Stack spacing={1}>
                        {[1, 2, 3].map((i) => <Skeleton key={i} height={32} />)}
                    </Stack>
                ) : (
                    <Grid container spacing={2}>
                        <Grid item xs={12} sm={6}>
                            <Typography variant="caption" color="text.secondary">Full name</Typography>
                            <Typography variant="body2" fontWeight={500}>{user?.name}</Typography>
                        </Grid>
                        <Grid item xs={12} sm={6}>
                            <Typography variant="caption" color="text.secondary">Email</Typography>
                            <Typography variant="body2">{user?.email}</Typography>
                        </Grid>
                        <Grid item xs={12} sm={6}>
                            <Typography variant="caption" color="text.secondary">Phone</Typography>
                            <Typography variant="body2">{user?.phone ?? "—"}</Typography>
                        </Grid>
                        {profile?.regNo && (
                            <Grid item xs={12} sm={6}>
                                <Typography variant="caption" color="text.secondary">Registration No.</Typography>
                                <Typography variant="body2">{profile.regNo}</Typography>
                            </Grid>
                        )}
                    </Grid>
                )}
            </SectionCard>

            {/* Editable health info */}
            <form onSubmit={handleSubmit(onSubmit)} noValidate>
                <SectionCard
                    title="Health Details"
                    actions={
                        <Button
                            type="submit"
                            variant="contained"
                            size="small"
                            startIcon={<SaveIcon />}
                            loading={isSubmitting || upsertMutation.isPending}
                            disabled={!isDirty || isSubmitting || upsertMutation.isPending}
                        >
                            Save changes
                        </Button>
                    }
                >
                    <Grid container spacing={2}>
                        <Grid item xs={12} sm={6}>
                            <FormTextField
                                name="dateOfBirth"
                                label="Date of birth"
                                control={control}
                                type="date"
                                size="small"
                                slotProps={{ inputLabel: { shrink: true } }}
                            />
                        </Grid>
                        <Grid item xs={12} sm={6}>
                            <FormSelectField
                                name="sex"
                                label="Sex"
                                control={control}
                                options={SEX_OPTIONS}
                                size="small"
                            />
                        </Grid>
                        <Grid item xs={12} sm={6}>
                            <FormSelectField
                                name="bloodGroup"
                                label="Blood group"
                                control={control}
                                options={BLOOD_GROUP_OPTIONS}
                                size="small"
                            />
                        </Grid>
                        <Grid item xs={12} sm={6}>
                            <FormTextField
                                name="weightKg"
                                label="Weight (kg)"
                                control={control}
                                type="number"
                                size="small"
                                slotProps={{ htmlInput: { min: 1, max: 500, step: 0.1 } }}
                            />
                        </Grid>
                        <Grid item xs={12} sm={6}>
                            <FormTextField
                                name="heightCm"
                                label="Height (cm)"
                                control={control}
                                type="number"
                                size="small"
                                slotProps={{ htmlInput: { min: 1, max: 300, step: 0.1 } }}
                            />
                        </Grid>
                        <Grid item xs={12}>
                            <FormTextField
                                name="address"
                                label="Address"
                                control={control}
                                multiline
                                rows={2}
                                size="small"
                            />
                        </Grid>
                    </Grid>
                </SectionCard>
            </form>
        </Box>
    );
}
