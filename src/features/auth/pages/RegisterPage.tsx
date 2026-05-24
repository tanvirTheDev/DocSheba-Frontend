/* eslint-disable @typescript-eslint/consistent-type-imports */
import { authApi } from "@/api/auth";
import { palette } from "@/theme/tokens";
import { ApiError } from "@/types/api";
import { zodResolver } from "@hookform/resolvers/zod";
import InfoOutlinedIcon from "@mui/icons-material/InfoOutlined";
import LocalHospitalOutlinedIcon from "@mui/icons-material/LocalHospitalOutlined";
import PersonOutlineIcon from "@mui/icons-material/PersonOutline";
import { Alert, Box, Button, Link, Stack, Tab, Tabs, TextField, Typography } from "@mui/material";
import { useMutation } from "@tanstack/react-query";
import { useSnackbar } from "notistack";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { Link as RouterLink, useNavigate } from "react-router-dom";
import { registerSchema, type RegisterInput } from "../schemas";

// ─── Role tab config ──────────────────────────────────────────────────────────

type RoleTab = "PATIENT" | "DOCTOR";

interface RoleConfig {
    label: string;
    icon: React.ReactElement;
    heading: string;
    subheading: string;
    notice: string | null;
}

const ROLE_CONFIG: Record<RoleTab, RoleConfig> = {
    PATIENT: {
        label: "Patient",
        icon: <PersonOutlineIcon fontSize="small" />,
        heading: "Create a patient account",
        subheading: "Book appointments, view prescriptions, and manage your health records.",
        notice: null,
    },
    DOCTOR: {
        label: "Doctor",
        icon: <LocalHospitalOutlinedIcon fontSize="small" />,
        heading: "Create a doctor account",
        subheading: "Manage your practice, write prescriptions, and accept appointments.",
        notice: "After verifying your phone, you'll be able to complete your doctor profile — specialty, qualifications, clinic details and services.",
    },
};

// ─── Component ────────────────────────────────────────────────────────────────

export default function RegisterPage() {
    const navigate = useNavigate();
    const { enqueueSnackbar } = useSnackbar();
    const [activeRole, setActiveRole] = useState<RoleTab>("PATIENT");

    const config = ROLE_CONFIG[activeRole];

    const {
        register,
        handleSubmit,
        reset,
        formState: { errors },
    } = useForm<RegisterInput>({
        resolver: zodResolver(registerSchema),
        defaultValues: { name: "", email: "", phone: "", password: "", confirmPassword: "" },
    });

    // Reset form + clear mutation when switching tabs
    const handleRoleChange = (_: React.SyntheticEvent, value: RoleTab) => {
        setActiveRole(value);
        reset();
        mutation.reset();
    };

    const mutation = useMutation({
        mutationFn: ({ confirmPassword: _c, email, ...rest }: RegisterInput) =>
            authApi.register({
                ...rest,
                email: email || undefined,
                role: activeRole,
            }),
        onSuccess: (data) => {
            enqueueSnackbar(`Account created — check your phone for the verification code.`, {
                variant: "success",
            });
            navigate(`/verify-phone?phone=${encodeURIComponent(data.phone)}`);
        },
        onError: (err: ApiError) => {
            enqueueSnackbar(err.message || "Could not create account", { variant: "error" });
        },
    });

    return (
        <Stack spacing={3}>
            {/* ── Heading ────────────────────────────────────────────────── */}
            <Stack spacing={0.5}>
                <Typography variant="h3" component="h1">
                    Create an account
                </Typography>
                <Typography color="text.secondary">Choose your role to get started.</Typography>
            </Stack>

            {/* ── Role tabs ──────────────────────────────────────────────── */}
            <Box
                sx={{
                    border: `1px solid ${palette.grey[200]}`,
                    borderRadius: 2,
                    overflow: "hidden",
                    bgcolor: palette.grey[50],
                }}
            >
                <Tabs
                    value={activeRole}
                    onChange={handleRoleChange}
                    variant="fullWidth"
                    aria-label="Account type"
                    sx={{
                        minHeight: 48,
                        "& .MuiTabs-indicator": {
                            height: 3,
                            borderRadius: "3px 3px 0 0",
                        },
                        "& .MuiTab-root": {
                            minHeight: 48,
                            fontWeight: 600,
                            fontSize: "0.875rem",
                            gap: 0.75,
                            letterSpacing: 0,
                            color: "text.secondary",
                            "&.Mui-selected": { color: "primary.main" },
                        },
                    }}
                >
                    {(Object.keys(ROLE_CONFIG) as RoleTab[]).map((role) => (
                        <Tab
                            key={role}
                            value={role}
                            label={ROLE_CONFIG[role].label}
                            icon={ROLE_CONFIG[role].icon}
                            iconPosition="start"
                            id={`reg-tab-${role}`}
                            aria-controls={`reg-panel-${role}`}
                        />
                    ))}
                </Tabs>
            </Box>

            {/* ── Role description ───────────────────────────────────────── */}
            <Box
                role="tabpanel"
                id={`reg-panel-${activeRole}`}
                aria-labelledby={`reg-tab-${activeRole}`}
            >
                <Stack spacing={2.5}>
                    <Stack spacing={0.5}>
                        <Typography variant="h5" component="h2">
                            {config.heading}
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                            {config.subheading}
                        </Typography>
                    </Stack>

                    {config.notice && (
                        <Alert
                            severity="info"
                            variant="outlined"
                            icon={<InfoOutlinedIcon fontSize="small" />}
                            sx={{
                                borderRadius: 2,
                                "& .MuiAlert-message": { fontSize: "0.8125rem" },
                            }}
                        >
                            {config.notice}
                        </Alert>
                    )}

                    {/* ── Form ───────────────────────────────────────────── */}
                    <Stack
                        spacing={2}
                        component="form"
                        onSubmit={handleSubmit((d) => mutation.mutate(d))}
                        noValidate
                    >
                        <TextField
                            label="Full name"
                            autoComplete="name"
                            autoFocus
                            error={Boolean(errors.name)}
                            helperText={errors.name?.message}
                            {...register("name")}
                        />
                        <TextField
                            label="Phone"
                            type="tel"
                            autoComplete="tel"
                            placeholder="+8801XXXXXXXXX"
                            error={Boolean(errors.phone)}
                            helperText={errors.phone?.message ?? "We'll send a verification code by SMS."}
                            {...register("phone")}
                        />
                        <TextField
                            label="Email (optional)"
                            type="email"
                            autoComplete="email"
                            error={Boolean(errors.email)}
                            helperText={errors.email?.message}
                            {...register("email")}
                        />
                        <TextField
                            label="Password"
                            type="password"
                            autoComplete="new-password"
                            error={Boolean(errors.password)}
                            helperText={errors.password?.message}
                            {...register("password")}
                        />
                        <TextField
                            label="Confirm password"
                            type="password"
                            autoComplete="new-password"
                            error={Boolean(errors.confirmPassword)}
                            helperText={errors.confirmPassword?.message}
                            {...register("confirmPassword")}
                        />

                        <Button
                            type="submit"
                            variant="contained"
                            size="large"
                            disabled={mutation.isPending}
                            sx={{ minHeight: 48, mt: 0.5 }}
                        >
                            {mutation.isPending
                                ? "Creating account…"
                                : `Create ${config.label.toLowerCase()} account`}
                        </Button>
                    </Stack>
                </Stack>
            </Box>

            {/* ── Footer ─────────────────────────────────────────────────── */}
            <Typography variant="body2" color="text.secondary">
                Already have an account?{" "}
                <Link component={RouterLink} to="/login" underline="hover">
                    Sign in
                </Link>
            </Typography>
        </Stack>
    );
}
