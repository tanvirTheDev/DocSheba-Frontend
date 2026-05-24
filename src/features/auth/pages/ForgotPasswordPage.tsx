import { Link as RouterLink, useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import { useSnackbar } from "notistack";
import { Box, Button, Link, Stack, TextField, Typography } from "@mui/material";
import LockOutlinedIcon from "@mui/icons-material/LockOutlined";
import { authApi } from "@/api/auth";
import { forgotPasswordSchema, type ForgotPasswordInput } from "../schemas";
import { useApiError } from "@/hooks/useApiError";
import { palette } from "@/theme/tokens";

export default function ForgotPasswordPage() {
    const navigate = useNavigate();
    const { enqueueSnackbar } = useSnackbar();
    const { notify } = useApiError();

    const {
        register,
        handleSubmit,
        getValues,
        formState: { errors },
    } = useForm<ForgotPasswordInput>({
        resolver: zodResolver(forgotPasswordSchema),
        defaultValues: { identifier: "" },
    });

    const mutation = useMutation({
        mutationFn: authApi.forgotPassword,
        onSuccess: () => {
            enqueueSnackbar(
                "If an account exists, a reset code has been sent.",
                { variant: "success" },
            );
            navigate(
                `/reset-password?identifier=${encodeURIComponent(getValues("identifier"))}`,
            );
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
                    <LockOutlinedIcon fontSize="medium" />
                </Box>
                <Stack spacing={0.5}>
                    <Typography variant="h3" component="h1">
                        Forgot your password?
                    </Typography>
                    <Typography color="text.secondary">
                        Enter your phone or email and we'll send a 6-digit reset code.
                    </Typography>
                </Stack>
            </Stack>

            <Stack
                spacing={2.5}
                component="form"
                onSubmit={handleSubmit((d) => mutation.mutate(d))}
                noValidate
            >
                <TextField
                    label="Phone or email"
                    autoComplete="username"
                    autoFocus
                    placeholder="+8801XXXXXXXXX or you@example.com"
                    error={Boolean(errors.identifier)}
                    helperText={errors.identifier?.message}
                    {...register("identifier")}
                />

                <Button
                    type="submit"
                    variant="contained"
                    size="large"
                    disabled={mutation.isPending}
                    sx={{ minHeight: 48 }}
                >
                    {mutation.isPending ? "Sending…" : "Send reset code"}
                </Button>
            </Stack>

            <Typography variant="body2" color="text.secondary">
                Remembered it?{" "}
                <Link component={RouterLink} to="/login" underline="hover">
                    Back to sign in
                </Link>
            </Typography>
        </Stack>
    );
}
