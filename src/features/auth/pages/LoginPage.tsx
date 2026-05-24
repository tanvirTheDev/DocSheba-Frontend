import { Link as RouterLink, useNavigate, useSearchParams } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import { useSnackbar } from "notistack";
import {
    Alert,
    Button,
    Link,
    Stack,
    TextField,
    Typography,
} from "@mui/material";
import { authApi } from "@/api/auth";
import { loginSchema, type LoginInput } from "../schemas";
import { useAuthStore } from "@/auth/store";
import { homePathFor } from "@/auth/roles";
import { useApiError } from "@/hooks/useApiError";
import { Sentry } from "@/app/sentry";
import { ApiError } from "@/types/api";

export default function LoginPage() {
    const navigate = useNavigate();
    const [params] = useSearchParams();
    const setSession = useAuthStore((s) => s.setSession);
    const { enqueueSnackbar } = useSnackbar();
    const { extract } = useApiError();

    const {
        register,
        handleSubmit,
        formState: { errors },
        setError,
    } = useForm<LoginInput>({
        resolver: zodResolver(loginSchema),
        defaultValues: { identifier: "", password: "" },
    });

    const mutation = useMutation({
        mutationFn: authApi.login,
        onSuccess: (res) => {
            setSession({
                accessToken: res.accessToken,
                refreshToken: res.refreshToken,
                user: res.user,
            });
            Sentry.setUser({ id: res.user.id, role: res.user.role });
            enqueueSnackbar(`Welcome back, ${res.user.name.split(" ")[0]}!`, {
                variant: "success",
            });
            const next = params.get("next");
            navigate(
                next ? decodeURIComponent(next) : homePathFor(res.user.role),
                { replace: true },
            );
        },
        onError: (err: unknown) => {
            const { message, status } = extract(err);
            // 401 → set inline field error; anything else → snackbar
            if (err instanceof ApiError && status === 401) {
                setError("password", { message });
            } else {
                enqueueSnackbar(message, { variant: "error" });
            }
        },
    });

    return (
        <Stack spacing={3} component="form" onSubmit={handleSubmit((d) => mutation.mutate(d))} noValidate>
            <Stack spacing={0.5}>
                <Typography variant="h3" component="h1">
                    Welcome back
                </Typography>
                <Typography color="text.secondary">
                    Sign in to your DocSheba account.
                </Typography>
            </Stack>

            {/* Surface account-level blocking errors as a banner */}
            {mutation.isError && (() => {
                const { message, status } = extract(mutation.error);
                const isAccountBlock =
                    status !== 401 &&
                    (message.includes("suspended") ||
                        message.includes("inactive") ||
                        message.includes("verify"));
                return isAccountBlock ? (
                    <Alert severity="warning" variant="outlined">
                        {message}
                    </Alert>
                ) : null;
            })()}

            <TextField
                label="Phone or email"
                autoComplete="username"
                autoFocus
                placeholder="+8801XXXXXXXXX or you@example.com"
                error={Boolean(errors.identifier)}
                helperText={errors.identifier?.message}
                {...register("identifier")}
            />
            <TextField
                label="Password"
                type="password"
                autoComplete="current-password"
                error={Boolean(errors.password)}
                helperText={errors.password?.message}
                {...register("password")}
            />

            <Stack direction="row" justifyContent="flex-end">
                <Link component={RouterLink} to="/forgot-password" underline="hover" variant="body2">
                    Forgot password?
                </Link>
            </Stack>

            <Button
                type="submit"
                variant="contained"
                size="large"
                disabled={mutation.isPending}
                sx={{ minHeight: 48 }}
            >
                {mutation.isPending ? "Signing in…" : "Sign in"}
            </Button>

            <Typography variant="body2" color="text.secondary">
                New to DocSheba?{" "}
                <Link component={RouterLink} to="/register" underline="hover">
                    Create an account
                </Link>
            </Typography>
        </Stack>
    );
}
