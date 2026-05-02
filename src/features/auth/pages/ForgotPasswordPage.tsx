import { Link as RouterLink, useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import { useSnackbar } from "notistack";
import { Button, Link, Stack, TextField, Typography } from "@mui/material";
import { authApi } from "@/api/auth";
import { forgotPasswordSchema, type ForgotPasswordInput } from "../schemas";
import { ApiError } from "@/types/api";

export default function ForgotPasswordPage() {
    const navigate = useNavigate();
    const { enqueueSnackbar } = useSnackbar();
    const {
        register,
        handleSubmit,
        formState: { errors, isSubmitting },
        getValues,
    } = useForm<ForgotPasswordInput>({
        resolver: zodResolver(forgotPasswordSchema),
        defaultValues: { email: "" },
    });

    const mutation = useMutation({
        mutationFn: authApi.forgotPassword,
        onSuccess: () => {
            enqueueSnackbar("If an account exists, a reset code has been sent.", {
                variant: "success",
            });
            navigate(`/reset-password?email=${encodeURIComponent(getValues("email"))}`);
        },
        onError: (err: ApiError) => {
            enqueueSnackbar(err.message || "Request failed", { variant: "error" });
        },
    });

    return (
        <Stack spacing={3} component="form" onSubmit={handleSubmit((d) => mutation.mutate(d))} noValidate>
            <Stack spacing={0.5}>
                <Typography variant="h3" component="h1">
                    Forgot password
                </Typography>
                <Typography color="text.secondary">
                    Enter your email and we'll send a reset code.
                </Typography>
            </Stack>

            <TextField
                label="Email"
                type="email"
                autoComplete="email"
                autoFocus
                error={Boolean(errors.email)}
                helperText={errors.email?.message}
                {...register("email")}
            />

            <Button
                type="submit"
                variant="contained"
                size="large"
                disabled={isSubmitting || mutation.isPending}
                sx={{ minHeight: 48 }}
            >
                {mutation.isPending ? "Sending…" : "Send reset code"}
            </Button>

            <Typography variant="body2" color="text.secondary">
                Remembered it?{" "}
                <Link component={RouterLink} to="/login" underline="hover">
                    Back to sign in
                </Link>
            </Typography>
        </Stack>
    );
}
