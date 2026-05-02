import { Link as RouterLink, useNavigate, useSearchParams } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import { useSnackbar } from "notistack";
import { Button, Link, Stack, TextField, Typography } from "@mui/material";
import { authApi } from "@/api/auth";
import { verifyEmailSchema, type VerifyEmailInput } from "../schemas";
import { ApiError } from "@/types/api";

export default function VerifyEmailPage() {
    const [params] = useSearchParams();
    const navigate = useNavigate();
    const { enqueueSnackbar } = useSnackbar();

    const {
        register,
        handleSubmit,
        formState: { errors, isSubmitting },
    } = useForm<VerifyEmailInput>({
        resolver: zodResolver(verifyEmailSchema),
        defaultValues: {
            email: params.get("email") ?? "",
            code: "",
        },
    });

    const mutation = useMutation({
        mutationFn: authApi.verifyEmail,
        onSuccess: () => {
            enqueueSnackbar("Email verified — please sign in.", { variant: "success" });
            navigate("/login", { replace: true });
        },
        onError: (err: ApiError) => {
            enqueueSnackbar(err.message || "Verification failed", { variant: "error" });
        },
    });

    return (
        <Stack spacing={3} component="form" onSubmit={handleSubmit((d) => mutation.mutate(d))} noValidate>
            <Stack spacing={0.5}>
                <Typography variant="h3" component="h1">
                    Verify your email
                </Typography>
                <Typography color="text.secondary">Enter the code we just sent you.</Typography>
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

            <Button
                type="submit"
                variant="contained"
                size="large"
                disabled={isSubmitting || mutation.isPending}
                sx={{ minHeight: 48 }}
            >
                {mutation.isPending ? "Verifying…" : "Verify email"}
            </Button>

            <Typography variant="body2" color="text.secondary">
                <Link component={RouterLink} to="/login" underline="hover">
                    Back to sign in
                </Link>
            </Typography>
        </Stack>
    );
}
