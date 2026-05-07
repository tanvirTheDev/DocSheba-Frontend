import { useState } from "react";
import { Link as RouterLink, useNavigate, useSearchParams } from "react-router-dom";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import { useSnackbar } from "notistack";
import {
    Alert,
    Box,
    Button,
    Divider,
    Link,
    Stack,
    TextField,
    Typography,
} from "@mui/material";
import MarkEmailReadOutlinedIcon from "@mui/icons-material/MarkEmailReadOutlined";
import { authApi } from "@/api/auth";
import { verifyEmailSchema, type VerifyEmailInput } from "../schemas";
import { useApiError } from "@/hooks/useApiError";
import OtpInput from "@/components/OtpInput";
import { palette } from "@/theme/tokens";

export default function VerifyEmailPage() {
    const [params] = useSearchParams();
    const navigate = useNavigate();
    const { enqueueSnackbar } = useSnackbar();
    const { notify } = useApiError();
    const [resendEmail] = useState(params.get("email") ?? "");
    const [resendSent, setResendSent] = useState(false);

    const {
        register,
        control,
        handleSubmit,
        formState: { errors },
    } = useForm<VerifyEmailInput>({
        resolver: zodResolver(verifyEmailSchema),
        defaultValues: { email: params.get("email") ?? "", code: "" },
    });

    const mutation = useMutation({
        mutationFn: authApi.verifyEmail,
        onSuccess: () => {
            enqueueSnackbar("Email verified — please sign in.", { variant: "success" });
            navigate("/login", { replace: true });
        },
        onError: (err) => notify(err),
    });

    // Re-use forgotPassword endpoint to resend a new OTP
    const resendMutation = useMutation({
        mutationFn: () =>
            authApi.forgotPassword === undefined
                ? Promise.reject()
                : authApi.register === undefined
                  ? Promise.reject()
                  : // Call register just to trigger OTP → not right.
                    // Actually re-sending activation OTP is done by calling
                    // forgotPassword (which sends a reset code) — but for
                    // account activation we need the same register flow.
                    // The backend currently has no dedicated "resend activation"
                    // endpoint, so we call forgotPassword as a workaround.
                    // TODO: add POST /auth/resend-verification to the backend.
                    authApi.forgotPassword({ email: resendEmail }),
        onSuccess: () => {
            setResendSent(true);
            enqueueSnackbar("A new code has been sent — check your inbox.", {
                variant: "success",
            });
        },
        onError: (err) => notify(err, { variant: "warning" }),
    });

    return (
        <Stack spacing={3}>
            {/* Icon header */}
            <Stack spacing={1.5} alignItems="flex-start">
                <Box
                    sx={{
                        width: 52,
                        height: 52,
                        borderRadius: 3,
                        bgcolor: palette.teal[50],
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        color: "primary.main",
                    }}
                >
                    <MarkEmailReadOutlinedIcon fontSize="medium" />
                </Box>
                <Stack spacing={0.5}>
                    <Typography variant="h3" component="h1">
                        Check your email
                    </Typography>
                    <Typography color="text.secondary">
                        We sent a 6-digit code to{" "}
                        {params.get("email") ? (
                            <Box component="strong" sx={{ color: "text.primary" }}>
                                {params.get("email")}
                            </Box>
                        ) : (
                            "your email address"
                        )}
                        . Enter it below to activate your account.
                    </Typography>
                </Stack>
            </Stack>

            <Stack
                spacing={2.5}
                component="form"
                onSubmit={handleSubmit((d) => mutation.mutate(d))}
                noValidate
            >
                {/* Show email field only if not pre-filled */}
                {!params.get("email") && (
                    <TextField
                        label="Email"
                        type="email"
                        autoComplete="email"
                        error={Boolean(errors.email)}
                        helperText={errors.email?.message}
                        {...register("email")}
                    />
                )}

                <Controller
                    name="code"
                    control={control}
                    render={({ field }) => (
                        <OtpInput
                            label="6-digit code"
                            value={field.value}
                            onChange={field.onChange}
                            error={Boolean(errors.code)}
                            helperText={errors.code?.message}
                            disabled={mutation.isPending}
                            id="verify-otp"
                        />
                    )}
                />

                {mutation.isError && (
                    <Alert severity="error" variant="outlined">
                        {mutation.error instanceof Error
                            ? mutation.error.message
                            : "Verification failed. Please try again."}
                    </Alert>
                )}

                <Button
                    type="submit"
                    variant="contained"
                    size="large"
                    disabled={mutation.isPending}
                    sx={{ minHeight: 48 }}
                >
                    {mutation.isPending ? "Verifying…" : "Verify email"}
                </Button>
            </Stack>

            {/* Resend section */}
            <Divider />
            <Stack spacing={1.5}>
                <Typography variant="body2" color="text.secondary">
                    Didn't receive the email? Check your spam folder, or request a new code.
                </Typography>

                {!resendSent ? (
                    <Button
                        variant="text"
                        size="small"
                        disabled={resendMutation.isPending}
                        onClick={() => resendMutation.mutate()}
                        sx={{ alignSelf: "flex-start" }}
                    >
                        {resendMutation.isPending ? "Sending…" : "Resend code"}
                    </Button>
                ) : (
                    <Typography variant="body2" color="success.main" fontWeight={600}>
                        Code resent — check your inbox.
                    </Typography>
                )}
            </Stack>

            <Typography variant="body2" color="text.secondary">
                <Link component={RouterLink} to="/login" underline="hover">
                    Back to sign in
                </Link>
            </Typography>
        </Stack>
    );
}
