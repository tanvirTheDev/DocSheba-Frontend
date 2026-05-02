import { Link as RouterLink, useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import { useSnackbar } from "notistack";
import { Button, Link, Stack, TextField, Typography } from "@mui/material";
import { authApi } from "@/api/auth";
import { registerSchema, type RegisterInput } from "../schemas";
import { ApiError } from "@/types/api";

export default function RegisterPage() {
    const navigate = useNavigate();
    const { enqueueSnackbar } = useSnackbar();

    const {
        register,
        handleSubmit,
        formState: { errors, isSubmitting },
    } = useForm<RegisterInput>({
        resolver: zodResolver(registerSchema),
        defaultValues: {
            name: "",
            email: "",
            phone: "",
            password: "",
            confirmPassword: "",
        },
    });

    const mutation = useMutation({
        mutationFn: ({ confirmPassword: _c, ...rest }: RegisterInput) =>
            authApi.register({
                ...rest,
                phone: rest.phone || undefined,
                role: "PATIENT",
            }),
        onSuccess: (data) => {
            enqueueSnackbar("Account created — check your email for the verification code.", {
                variant: "success",
            });
            navigate(`/verify-email?email=${encodeURIComponent(data.email)}`);
        },
        onError: (err: ApiError) => {
            enqueueSnackbar(err.message || "Could not create account", { variant: "error" });
        },
    });

    return (
        <Stack spacing={3} component="form" onSubmit={handleSubmit((d) => mutation.mutate(d))} noValidate>
            <Stack spacing={0.5}>
                <Typography variant="h3" component="h1">
                    Create an account
                </Typography>
                <Typography color="text.secondary">Patients sign up here. Doctors are invited by their clinic admin.</Typography>
            </Stack>

            <TextField
                label="Full name"
                autoComplete="name"
                autoFocus
                error={Boolean(errors.name)}
                helperText={errors.name?.message}
                {...register("name")}
            />
            <TextField
                label="Email"
                type="email"
                autoComplete="email"
                error={Boolean(errors.email)}
                helperText={errors.email?.message}
                {...register("email")}
            />
            <TextField
                label="Phone (optional)"
                type="tel"
                autoComplete="tel"
                error={Boolean(errors.phone)}
                helperText={errors.phone?.message}
                {...register("phone")}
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
                disabled={isSubmitting || mutation.isPending}
                sx={{ minHeight: 48 }}
            >
                {mutation.isPending ? "Creating…" : "Create account"}
            </Button>

            <Typography variant="body2" color="text.secondary">
                Already have an account?{" "}
                <Link component={RouterLink} to="/login" underline="hover">
                    Sign in
                </Link>
            </Typography>
        </Stack>
    );
}
