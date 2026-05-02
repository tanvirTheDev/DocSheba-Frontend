import { Link as RouterLink, useNavigate, useSearchParams } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import { useSnackbar } from "notistack";
import { Button, Link, Stack, TextField, Typography } from "@mui/material";
import { authApi } from "@/api/auth";
import { resetPasswordSchema, type ResetPasswordInput } from "../schemas";
import { ApiError } from "@/types/api";

export default function ResetPasswordPage() {
    const [params] = useSearchParams();
    const navigate = useNavigate();
    const { enqueueSnackbar } = useSnackbar();

    const {
        register,
        handleSubmit,
        formState: { errors, isSubmitting },
    } = useForm<ResetPasswordInput>({
        resolver: zodResolver(resetPasswordSchema),
        defaultValues: {
            email: params.get("email") ?? "",
            code: "",
            newPassword: "",
            confirmPassword: "",
        },
    });

    const mutation = useMutation({
        mutationFn: ({ confirmPassword: _c, ...rest }: ResetPasswordInput) =>
            authApi.resetPassword(rest),
        onSuccess: () => {
            enqueueSnackbar("Password reset — please sign in.", { variant: "success" });
            navigate("/login", { replace: true });
        },
        onError: (err: ApiError) => {
            enqueueSnackbar(err.message || "Could not reset password", { variant: "error" });
        },
    });

    return (
        <Stack spacing={3} component="form" onSubmit={handleSubmit((d) => mutation.mutate(d))} noValidate>
            <Stack spacing={0.5}>
                <Typography variant="h3" component="h1">
                    Reset password
                </Typography>
                <Typography color="text.secondary">Enter the code we emailed you and pick a new password.</Typography>
            </Stack>

            <TextField
                label="Email"
                type="email"
                autoComplete="email"
                error={Boolean(errors.email)}
                helperText={errors.email?.message}
                {...register("email")}
            />
            <TextField
                label="Verification code"
                inputMode="numeric"
                error={Boolean(errors.code)}
                helperText={errors.code?.message}
                {...register("code")}
            />
            <TextField
                label="New password"
                type="password"
                autoComplete="new-password"
                error={Boolean(errors.newPassword)}
                helperText={errors.newPassword?.message}
                {...register("newPassword")}
            />
            <TextField
                label="Confirm new password"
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
                {mutation.isPending ? "Resetting…" : "Reset password"}
            </Button>

            <Typography variant="body2" color="text.secondary">
                <Link component={RouterLink} to="/login" underline="hover">
                    Back to sign in
                </Link>
            </Typography>
        </Stack>
    );
}
