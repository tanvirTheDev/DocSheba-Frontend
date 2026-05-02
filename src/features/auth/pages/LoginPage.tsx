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
import { ApiError } from "@/types/api";
import { Sentry } from "@/app/sentry";

export default function LoginPage() {
    const navigate = useNavigate();
    const [params] = useSearchParams();
    const setSession = useAuthStore((s) => s.setSession);
    const { enqueueSnackbar } = useSnackbar();

    const {
        register,
        handleSubmit,
        formState: { errors, isSubmitting },
        setError,
    } = useForm<LoginInput>({
        resolver: zodResolver(loginSchema),
        defaultValues: { email: "", password: "" },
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
            enqueueSnackbar(`Welcome back, ${res.user.name.split(" ")[0]}`, {
                variant: "success",
            });
            const next = params.get("next");
            navigate(next ? decodeURIComponent(next) : homePathFor(res.user.role), {
                replace: true,
            });
        },
        onError: (err: ApiError) => {
            if (err.status === 401) {
                setError("password", { message: "Email or password is incorrect" });
            } else {
                enqueueSnackbar(err.message || "Sign-in failed", { variant: "error" });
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
                    Sign in to manage appointments, prescriptions and your clinic.
                </Typography>
            </Stack>

            {mutation.isError && mutation.error.status >= 500 ? (
                <Alert severity="error" variant="outlined">
                    Something went wrong on our end — please try again.
                </Alert>
            ) : null}

            <TextField
                label="Email"
                type="email"
                autoComplete="email"
                autoFocus
                error={Boolean(errors.email)}
                helperText={errors.email?.message}
                {...register("email")}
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
                <Link component={RouterLink} to="/forgot-password" underline="hover">
                    Forgot password?
                </Link>
            </Stack>

            <Button
                type="submit"
                variant="contained"
                size="large"
                disabled={isSubmitting || mutation.isPending}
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
