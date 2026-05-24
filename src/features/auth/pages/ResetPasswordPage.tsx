import { Link as RouterLink, useNavigate, useSearchParams } from "react-router-dom";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import { useSnackbar } from "notistack";
import { Box, Button, InputAdornment, Link, Stack, TextField, Typography } from "@mui/material";
import LockResetOutlinedIcon from "@mui/icons-material/LockResetOutlined";
import { authApi } from "@/api/auth";
import { resetPasswordSchema, type ResetPasswordInput } from "../schemas";
import { useApiError } from "@/hooks/useApiError";
import OtpInput from "@/components/OtpInput";
import { palette } from "@/theme/tokens";

export default function ResetPasswordPage() {
    const [params] = useSearchParams();
    const navigate = useNavigate();
    const { enqueueSnackbar } = useSnackbar();
    const { notify } = useApiError();

    const {
        register,
        control,
        handleSubmit,
        formState: { errors },
    } = useForm<ResetPasswordInput>({
        resolver: zodResolver(resetPasswordSchema),
        defaultValues: {
            identifier: params.get("identifier") ?? "",
            code: "",
            newPassword: "",
            confirmPassword: "",
        },
    });

    const mutation = useMutation({
        // Strip confirmPassword before sending to the API
        mutationFn: ({ confirmPassword: _c, ...rest }: ResetPasswordInput) =>
            authApi.resetPassword(rest),
        onSuccess: () => {
            enqueueSnackbar("Password reset successfully — please sign in.", {
                variant: "success",
            });
            navigate("/login", { replace: true });
        },
        onError: (err) => notify(err),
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
                    <LockResetOutlinedIcon fontSize="medium" />
                </Box>
                <Stack spacing={0.5}>
                    <Typography variant="h3" component="h1">
                        Reset your password
                    </Typography>
                    <Typography color="text.secondary">
                        Enter the 6-digit code we sent to{" "}
                        {params.get("identifier") ? (
                            <Box component="strong" sx={{ color: "text.primary" }}>
                                {params.get("identifier")}
                            </Box>
                        ) : (
                            "your phone or email"
                        )}{" "}
                        and choose a new password.
                    </Typography>
                </Stack>
            </Stack>

            <Stack
                spacing={2.5}
                component="form"
                onSubmit={handleSubmit((d) => mutation.mutate(d))}
                noValidate
            >
                {/* Only show identifier field if not pre-filled from URL */}
                {!params.get("identifier") && (
                    <TextField
                        label="Phone or email"
                        autoComplete="username"
                        placeholder="+8801XXXXXXXXX or you@example.com"
                        error={Boolean(errors.identifier)}
                        helperText={errors.identifier?.message}
                        {...register("identifier")}
                    />
                )}

                <Controller
                    name="code"
                    control={control}
                    render={({ field }) => (
                        <OtpInput
                            label="6-digit reset code"
                            value={field.value}
                            onChange={field.onChange}
                            error={Boolean(errors.code)}
                            helperText={errors.code?.message}
                            disabled={mutation.isPending}
                            id="reset-otp"
                        />
                    )}
                />

                <TextField
                    label="New password"
                    type="password"
                    autoComplete="new-password"
                    error={Boolean(errors.newPassword)}
                    helperText={
                        errors.newPassword?.message ??
                        "Min 8 characters, one uppercase, one number."
                    }
                    InputProps={{
                        endAdornment: (
                            <InputAdornment position="end">
                                <Box
                                    component="span"
                                    sx={{ fontSize: "0.7rem", color: "text.disabled" }}
                                >
                                    8+
                                </Box>
                            </InputAdornment>
                        ),
                    }}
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
                    disabled={mutation.isPending}
                    sx={{ minHeight: 48, mt: 0.5 }}
                >
                    {mutation.isPending ? "Resetting…" : "Set new password"}
                </Button>
            </Stack>

            <Typography variant="body2" color="text.secondary">
                <Link component={RouterLink} to="/login" underline="hover">
                    Back to sign in
                </Link>
                {" · "}
                <Link component={RouterLink} to="/forgot-password" underline="hover">
                    Resend code
                </Link>
            </Typography>
        </Stack>
    );
}
