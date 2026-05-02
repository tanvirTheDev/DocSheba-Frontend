import { Outlet, useNavigate } from "react-router-dom";
import {
    AppBar,
    Avatar,
    Box,
    Chip,
    IconButton,
    Stack,
    Toolbar,
    Tooltip,
    Typography,
} from "@mui/material";
import LogoutIcon from "@mui/icons-material/Logout";
import Logo from "@/components/Logo";
import { useAuthStore } from "@/auth/store";
import { authApi } from "@/api/auth";

/**
 * Phase-1 placeholder shell — real sidebar / nav arrives in Phase 3.
 * For now: top bar with brand, role chip, user avatar, logout.
 */
export default function AppLayout() {
    const user = useAuthStore((s) => s.user);
    const clear = useAuthStore((s) => s.clear);
    const navigate = useNavigate();

    const onLogout = async () => {
        try {
            await authApi.logout();
        } catch {
            /* even if backend rejects, clear local */
        }
        clear();
        navigate("/login", { replace: true });
    };

    const initials = user?.name
        ?.split(" ")
        .map((p) => p[0])
        .filter(Boolean)
        .slice(0, 2)
        .join("")
        .toUpperCase();

    return (
        <Box sx={{ minHeight: "100vh", background: "background.default" }}>
            <AppBar position="sticky">
                <Toolbar sx={{ maxWidth: 1280, width: "100%", mx: "auto", gap: 2 }}>
                    <Logo size="sm" />
                    <Box sx={{ flex: 1 }} />
                    {user?.role && (
                        <Chip
                            label={user.role.replace("_", " ")}
                            size="small"
                            color="primary"
                            variant="outlined"
                            sx={{ fontWeight: 600, letterSpacing: "0.02em" }}
                        />
                    )}
                    <Stack direction="row" spacing={1.25} alignItems="center">
                        <Avatar sx={{ width: 32, height: 32, bgcolor: "primary.main", fontSize: 14 }}>
                            {initials || "?"}
                        </Avatar>
                        <Typography variant="body2" sx={{ display: { xs: "none", sm: "block" } }}>
                            {user?.name}
                        </Typography>
                        <Tooltip title="Sign out">
                            <IconButton size="small" onClick={onLogout} aria-label="Sign out">
                                <LogoutIcon fontSize="small" />
                            </IconButton>
                        </Tooltip>
                    </Stack>
                </Toolbar>
            </AppBar>
            <Box component="main" sx={{ maxWidth: 1280, mx: "auto", px: { xs: 2, sm: 4 }, py: 4 }}>
                <Outlet />
            </Box>
        </Box>
    );
}
