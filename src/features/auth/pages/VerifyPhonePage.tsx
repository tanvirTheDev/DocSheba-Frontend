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
import SmsOutlinedIcon from "@mui/icons-material/SmsOutlined";
import { authApi } from "@/api/auth";
import { verifyPhoneSchema, type VerifyPhoneInput } from "../schemas";
import { useApiError } from "@/hooks/useApiError";
import OtpInput from "@/components/OtpInput";
import { palette } from "@/theme/tokens";

export default function VerifyPhonePage() {
    const [params] = useSearchParams();
    const navigate = useNavigate();
    const { enqueueSnackbar } = useSnackbar();
    const { notify } = useApiError();
    const prefilledPhone = params.get("phone") ?? "";
    const [resendSent, setResendSent] = useState(false);

    const {
        register,
        control,
        handleSubmit,
        getValues,
        formState: { errors },
    } = useForm<VerifyPhoneInput>({
        resolver: zodResolver(verifyPhoneSchema),
        defaultValues: { phone: prefilledPhone, code: "" },
    });

    const mutation = useMutation({
        mutationFn: authApi.verifyPhone,
        onSuccess: () => {
            enqueueSnackbar("Phone verified — please sign in.", { variant: "success" });
            navigate("/login", { replace: true });
        },
        onError: (err) => notify(err),
    });

    // No dedicated resend-activation endpoint on the backend yet.
    // forgot-password re-sends an OTP by SMS as a stop-gap.
    // TODO: add POST /auth/resend-verification on the backend.
    const resendMutation = useMutation({
        mutationFn: () => authApi.forgotPassword({ identifier: getValues("phone") }),
        onSuccess: () => {
            setResendSent(true);
            enqueueSnackbar("A new code has been sent by SMS.", { variant: "success" });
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
                    <SmsOutlinedIcon fontSize="medium" />
                </Box>
                <Stack spacing={0.5}>
                    <Typography variant="h3" component="h1">
                        Verify your phone
                    </Typography>
                    <Typography color="text.secondary">
                        We sent a 6-digit code by SMS to{" "}
                        {prefilledPhone ? (
                            <Box component="strong" sx={{ color: "text.primary" }}>
                                {prefilledPhone}
                            </Box>
                        ) : (
                            "your phone number"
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
                {/* Show phone field only if not pre-filled */}
                {!prefilledPhone && (
                    <TextField
                        label="Phone"
                        type="tel"
                        autoComplete="tel"
                        placeholder="+8801XXXXXXXXX"
                        error={Boolean(errors.phone)}
                        helperText={errors.phone?.message}
                        {...register("phone")}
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
                    {mutation.isPending ? "Verifying…" : "Verify phone"}
                </Button>
            </Stack>

            {/* Resend section */}
            <Divider />
            <Stack spacing={1.5}>
                <Typography variant="body2" color="text.secondary">
                    Didn't get the SMS? Wait a moment, or request a new code.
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
                        Code resent — check your SMS.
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
