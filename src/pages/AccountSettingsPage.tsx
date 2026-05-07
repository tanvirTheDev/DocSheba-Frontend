import {
    Avatar,
    Box,
    Card,
    CardContent,
    Chip,
    Divider,
    Stack,
    Typography,
} from "@mui/material";
import ChangePasswordPage from "@/features/auth/pages/ChangePasswordPage";
import { useAuth } from "@/features/auth/hooks/useAuth";
// ─── Status chip colour map ───────────────────────────────────────────────────

const STATUS_COLOR: Record<
    string,
    "success" | "warning" | "error" | "default"
> = {
    ACTIVE: "success",
    PENDING: "warning",
    INACTIVE: "default",
    SUSPENDED: "error",
};

// ─── Role label map ───────────────────────────────────────────────────────────

const ROLE_LABEL: Record<string, string> = {
    PATIENT: "Patient",
    DOCTOR: "Doctor",
    DOCTOR_ASSISTANT: "Doctor Assistant",
    ADMIN: "Admin",
    SUPER_ADMIN: "Super Admin",
};

export default function AccountSettingsPage() {
    const { user } = useAuth();

    const initials = user?.name
        ?.split(" ")
        .map((p) => p[0])
        .filter(Boolean)
        .slice(0, 2)
        .join("")
        .toUpperCase();

    const joinedAt = user?.createdAt
        ? new Date(user.createdAt).toLocaleDateString("en-GB", {
              day: "numeric",
              month: "long",
              year: "numeric",
          })
        : null;

    return (
        <Stack spacing={4} maxWidth={720}>
            {/* ── Page header ─────────────────────────────────────────────── */}
            <Stack spacing={0.5}>
                <Typography variant="overline" color="primary.main">
                    Settings
                </Typography>
                <Typography variant="h2" component="h1">
                    Account
                </Typography>
                <Typography color="text.secondary">
                    Manage your profile information and security settings.
                </Typography>
            </Stack>

            {/* ── Profile info card ────────────────────────────────────────── */}
            <Card>
                <CardContent sx={{ p: 3 }}>
                    <Stack spacing={2.5}>
                        <Typography variant="h6" fontWeight={700}>
                            Profile
                        </Typography>
                        <Divider />

                        <Stack direction={{ xs: "column", sm: "row" }} spacing={3} alignItems={{ sm: "center" }}>
                            <Avatar
                                sx={{
                                    width: 64,
                                    height: 64,
                                    bgcolor: "primary.main",
                                    fontSize: "1.5rem",
                                    fontWeight: 700,
                                    flexShrink: 0,
                                }}
                            >
                                {initials}
                            </Avatar>

                            <Stack spacing={0.5}>
                                <Typography variant="h5" fontWeight={700}>
                                    {user?.name}
                                </Typography>
                                <Typography color="text.secondary" variant="body2">
                                    {user?.email}
                                </Typography>
                                {user?.phone && (
                                    <Typography color="text.secondary" variant="body2">
                                        {user.phone}
                                    </Typography>
                                )}
                            </Stack>

                            <Stack
                                direction="row"
                                spacing={1}
                                sx={{ ml: { sm: "auto" } }}
                                flexWrap="wrap"
                            >
                                <Chip
                                    size="small"
                                    label={ROLE_LABEL[user?.role ?? ""] ?? user?.role}
                                    color="primary"
                                    variant="outlined"
                                    sx={{ fontWeight: 600 }}
                                />
                                <Chip
                                    size="small"
                                    label={user?.status ?? "—"}
                                    color={STATUS_COLOR[user?.status ?? ""] ?? "default"}
                                    variant="filled"
                                    sx={{ fontWeight: 600 }}
                                />
                            </Stack>
                        </Stack>

                        {/* Detail grid */}
                        <Box
                            component="dl"
                            sx={{
                                display: "grid",
                                gridTemplateColumns: { xs: "1fr", sm: "160px 1fr" },
                                rowGap: 1.5,
                                columnGap: 2,
                                m: 0,
                                pt: 1,
                            }}
                        >
                            <Box component="dt" color="text.secondary" typography="body2">
                                User ID
                            </Box>
                            <Box
                                component="dd"
                                m={0}
                                sx={{ fontFamily: "monospace", fontSize: "0.8rem", color: "text.secondary" }}
                            >
                                {user?.id}
                            </Box>

                            <Box component="dt" color="text.secondary" typography="body2">
                                Email verified
                            </Box>
                            <Box component="dd" m={0}>
                                {user?.verified ? (
                                    <Chip
                                        size="small"
                                        label="Verified"
                                        color="success"
                                        variant="outlined"
                                        sx={{ fontWeight: 600, height: 22 }}
                                    />
                                ) : (
                                    <Chip
                                        size="small"
                                        label="Not verified"
                                        color="warning"
                                        variant="outlined"
                                        sx={{ fontWeight: 600, height: 22 }}
                                    />
                                )}
                            </Box>

                            {joinedAt && (
                                <>
                                    <Box component="dt" color="text.secondary" typography="body2">
                                        Member since
                                    </Box>
                                    <Box component="dd" m={0} typography="body2">
                                        {joinedAt}
                                    </Box>
                                </>
                            )}
                        </Box>
                    </Stack>
                </CardContent>
            </Card>

            {/* ── Security card ────────────────────────────────────────────── */}
            <Card>
                <CardContent sx={{ p: 3 }}>
                    <Stack spacing={2.5}>
                        <Stack spacing={0.5}>
                            <Typography variant="h6" fontWeight={700}>
                                Security
                            </Typography>
                            <Typography variant="body2" color="text.secondary">
                                After changing your password, all active sessions will be
                                invalidated.
                            </Typography>
                        </Stack>
                        <Divider />
                        <ChangePasswordPage />
                    </Stack>
                </CardContent>
            </Card>
        </Stack>
    );
}
