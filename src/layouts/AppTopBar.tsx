/**
 * AppTopBar — fixed application bar.
 *
 * Contains: hamburger (mobile), spacer, role chip, avatar + account dropdown.
 * Width/margin animates alongside the sidebar on desktop.
 */

import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
    AppBar,
    Avatar,
    Box,
    Chip,
    Divider,
    IconButton,
    ListItemIcon,
    ListItemText,
    Menu,
    MenuItem,
    Stack,
    Toolbar,
    Tooltip,
    Typography,
    useTheme,
} from "@mui/material";
import MenuIcon from "@mui/icons-material/Menu";
import LogoutIcon from "@mui/icons-material/Logout";
import ManageAccountsOutlinedIcon from "@mui/icons-material/ManageAccountsOutlined";

import { useAuthStore } from "@/auth/store";
import { authApi } from "@/api/auth";
import { SIDEBAR_COLLAPSED, SIDEBAR_EXPANDED, TOPBAR_HEIGHT } from "@/layouts/constants";

// ─── Props ────────────────────────────────────────────────────────────────────

interface AppTopBarProps {
    sidebarCollapsed: boolean;
    onMobileMenuOpen: () => void;
}

// ─── Component ────────────────────────────────────────────────────────────────

export default function AppTopBar({ sidebarCollapsed, onMobileMenuOpen }: AppTopBarProps) {
    const theme = useTheme();
    const navigate = useNavigate();
    const [menuAnchor, setMenuAnchor] = useState<HTMLElement | null>(null);

    const user = useAuthStore((s) => s.user);
    const clear = useAuthStore((s) => s.clear);

    const sidebarWidth = sidebarCollapsed ? SIDEBAR_COLLAPSED : SIDEBAR_EXPANDED;

    const initials = user?.name
        ?.split(" ")
        .map((p) => p[0])
        .filter(Boolean)
        .slice(0, 2)
        .join("")
        .toUpperCase();

    const handleLogout = async () => {
        setMenuAnchor(null);
        try {
            await authApi.logout();
        } catch {
            /* clear locally even if backend call fails */
        }
        clear();
        navigate("/login", { replace: true });
    };

    const handleCloseMenu = () => setMenuAnchor(null);

    return (
        <AppBar
            position="fixed"
            elevation={0}
            sx={{
                width: { lg: `calc(100% - ${sidebarWidth}px)` },
                ml: { lg: `${sidebarWidth}px` },
                transition: theme.transitions.create(["width", "margin"], {
                    easing: theme.transitions.easing.sharp,
                    duration: sidebarCollapsed
                        ? theme.transitions.duration.leavingScreen
                        : theme.transitions.duration.enteringScreen,
                }),
                zIndex: theme.zIndex.drawer + 1,
            }}
        >
            <Toolbar sx={{ height: TOPBAR_HEIGHT, gap: 1 }}>
                {/* Hamburger — mobile only */}
                <IconButton
                    color="inherit"
                    aria-label="open navigation"
                    edge="start"
                    onClick={onMobileMenuOpen}
                    sx={{ display: { lg: "none" }, mr: 1 }}
                >
                    <MenuIcon />
                </IconButton>

                <Box sx={{ flex: 1 }} />

                {/* Role chip */}
                {user?.role && (
                    <Chip
                        label={user.role.replace(/_/g, " ")}
                        size="small"
                        color="primary"
                        variant="outlined"
                        sx={{
                            fontWeight: 600,
                            letterSpacing: "0.02em",
                            display: { xs: "none", sm: "flex" },
                        }}
                    />
                )}

                {/* Avatar trigger */}
                <Tooltip title="Account menu">
                    <IconButton
                        size="small"
                        onClick={(e) => setMenuAnchor(e.currentTarget)}
                        aria-label="Open account menu"
                        aria-haspopup="true"
                        aria-expanded={menuAnchor ? "true" : undefined}
                        sx={{ p: 0.25 }}
                    >
                        <Stack direction="row" spacing={1} alignItems="center">
                            <Avatar
                                sx={{
                                    width: 32,
                                    height: 32,
                                    bgcolor: "primary.main",
                                    fontSize: 13,
                                    fontWeight: 700,
                                }}
                            >
                                {initials || "?"}
                            </Avatar>
                            <Typography
                                variant="body2"
                                sx={{ display: { xs: "none", md: "block" }, fontWeight: 500 }}
                            >
                                {user?.name}
                            </Typography>
                        </Stack>
                    </IconButton>
                </Tooltip>

                {/* Account dropdown */}
                <Menu
                    anchorEl={menuAnchor}
                    open={Boolean(menuAnchor)}
                    onClose={handleCloseMenu}
                    transformOrigin={{ horizontal: "right", vertical: "top" }}
                    anchorOrigin={{ horizontal: "right", vertical: "bottom" }}
                    slotProps={{ paper: { sx: { mt: 1, minWidth: 200 } } }}
                >
                    {/* User identity header */}
                    <Box sx={{ px: 2, py: 1.5 }}>
                        <Typography variant="subtitle2" fontWeight={700} noWrap>
                            {user?.name}
                        </Typography>
                        <Typography variant="caption" color="text.secondary" noWrap>
                            {user?.email}
                        </Typography>
                    </Box>
                    <Divider />

                    <MenuItem
                        onClick={() => {
                            handleCloseMenu();
                            navigate("/account");
                        }}
                    >
                        <ListItemIcon>
                            <ManageAccountsOutlinedIcon fontSize="small" />
                        </ListItemIcon>
                        <ListItemText>Account settings</ListItemText>
                    </MenuItem>

                    <Divider />

                    <MenuItem onClick={handleLogout} sx={{ color: "error.main" }}>
                        <ListItemIcon sx={{ color: "error.main" }}>
                            <LogoutIcon fontSize="small" />
                        </ListItemIcon>
                        <ListItemText>Sign out</ListItemText>
                    </MenuItem>
                </Menu>
            </Toolbar>
        </AppBar>
    );
}
