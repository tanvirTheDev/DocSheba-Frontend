import { useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import { useSnackbar } from "notistack";
import {
    Alert,
    Box,
    Button,
    Divider,
    InputAdornment,
    Stack,
    TextField,
    Typography,
} from "@mui/material";
import LockOutlinedIcon from "@mui/icons-material/LockOutlined";
import CheckCircleOutlineIcon from "@mui/icons-material/CheckCircleOutline";
import { authApi } from "@/api/auth";
import { changePasswordSchema, type ChangePasswordInput } from "../schemas";
import { useApiError } from "@/hooks/useApiError";
import { useAuth } from "../hooks/useAuth";
import { ApiError } from "@/types/api";

export default function ChangePasswordPage() {
    const navigate = useNavigate();
    const { enqueueSnackbar } = useSnackbar();
    const { extract } = useApiError();
    const { clear } = useAuth();

    const {
        register,
        handleSubmit,
        reset,
        setError,
        formState: { errors, isSubmitSuccessful },
    } = useForm<ChangePasswordInput>({
        resolver: zodResolver(changePasswordSchema),
        defaultValues: { currentPassword: "", newPassword: "", confirmPassword: "" },
    });

    const mutation = useMutation({
        mutationFn: ({ confirmPassword: _c, ...rest }: ChangePasswordInput) =>
            authApi.changePassword(rest),
        onSuccess: () => {
            enqueueSnackbar(
                "Password changed. Please sign in again with your new password.",
                { variant: "success" },
            );
            reset();
            // Backend invalidates ALL refresh tokens on change — must clear session.
            setTimeout(() => {
                clear();
                navigate("/login", { replace: true });
            }, 1800);
        },
        onError: (err: unknown) => {
            const { message } = extract(err);
            if (err instanceof ApiError && message.includes("current password")) {
                setError("currentPassword", { message });
            } else {
                enqueueSnackbar(message, { variant: "error" });
            }
        },
    });

    return (
        <Stack spacing={3} maxWidth={480}>
            <Stack spacing={0.5}>
                <Stack direction="row" spacing={1.25} alignItems="center">
                    <Box
                        sx={{
                            width: 40,
                            height: 40,
                            borderRadius: 2,
                            bgcolor: "primary.light",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            color: "primary.main",
                        }}
                    >
                        <LockOutlinedIcon fontSize="small" />
                    </Box>
                    <Typography variant="h5" component="h2">
                        Change password
                    </Typography>
                </Stack>
                <Typography variant="body2" color="text.secondary" sx={{ pl: "52px" }}>
                    Use a strong password: at least 8 characters, one uppercase letter, one
                    number.
                </Typography>
            </Stack>

            <Divider />

            {mutation.isSuccess ? (
                <Alert
                    icon={<CheckCircleOutlineIcon fontSize="small" />}
                    severity="success"
                    variant="outlined"
                >
                    Password changed. Redirecting you to sign in…
                </Alert>
            ) : (
                <Stack
                    spacing={2.5}
                    component="form"
                    onSubmit={handleSubmit((d) => mutation.mutate(d))}
                    noValidate
                >
                    <TextField
                        label="Current password"
                        type="password"
                        autoComplete="current-password"
                        error={Boolean(errors.currentPassword)}
                        helperText={errors.currentPassword?.message}
                        {...register("currentPassword")}
                    />

                    <TextField
                        label="New password"
                        type="password"
                        autoComplete="new-password"
                        error={Boolean(errors.newPassword)}
                        helperText={
                            errors.newPassword?.message ??
                            "Min 8 characters · one uppercase · one number."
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

                    <Stack direction="row" spacing={1.5}>
                        <Button
                            type="submit"
                            variant="contained"
                            disabled={mutation.isPending || isSubmitSuccessful}
                            sx={{ minHeight: 44 }}
                        >
                            {mutation.isPending ? "Saving…" : "Change password"}
                        </Button>
                        <Button
                            type="button"
                            variant="outlined"
                            color="inherit"
                            onClick={() => navigate(-1)}
                            disabled={mutation.isPending}
                        >
                            Cancel
                        </Button>
                    </Stack>
                </Stack>
            )}
        </Stack>
    );
}
