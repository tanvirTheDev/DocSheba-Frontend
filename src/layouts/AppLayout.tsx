/**
 * AppLayout — authenticated app shell.
 *
 * Topology:
 *   ┌─ AppSidebar (240/64 px) ─┬─ AppTopBar (fixed) ──────┐
 *   │  role-filtered nav        │  hamburger · role · user  │
 *   │                           ├──────────────────────────┤
 *   │                           │  <Outlet />               │
 *   └───────────────────────────┴──────────────────────────┘
 *
 * This file owns only state that is shared between TopBar and Sidebar
 * (collapsed flag, mobile-open flag). Everything else lives in its own file.
 */

import { useState, useMemo } from "react";
import { Outlet } from "react-router-dom";
import { Box, CssBaseline } from "@mui/material";

import AppTopBar from "@/layouts/AppTopBar";
import AppSidebar from "@/layouts/AppSidebar";
import { useAuthStore } from "@/auth/store";
import { navItemsForRole } from "@/layouts/nav";
import { TOPBAR_HEIGHT } from "@/layouts/constants";

export default function AppLayout() {
    const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
    const [mobileOpen, setMobileOpen] = useState(false);

    const user = useAuthStore((s) => s.user);
    const navItems = useMemo(
        () => (user?.role ? navItemsForRole(user.role) : []),
        [user?.role],
    );

    return (
        <Box sx={{ display: "flex", minHeight: "100vh" }}>
            <CssBaseline />

            <AppTopBar
                sidebarCollapsed={sidebarCollapsed}
                onMobileMenuOpen={() => setMobileOpen(true)}
            />

            <AppSidebar
                navItems={navItems}
                collapsed={sidebarCollapsed}
                onToggleCollapse={() => setSidebarCollapsed((v) => !v)}
                mobileOpen={mobileOpen}
                onMobileClose={() => setMobileOpen(false)}
            />

            <Box
                component="main"
                sx={{
                    flexGrow: 1,
                    minWidth: 0,
                    mt: `${TOPBAR_HEIGHT}px`,
                    p: { xs: 2, sm: 3 },
                    bgcolor: "background.default",
                    minHeight: `calc(100vh - ${TOPBAR_HEIGHT}px)`,
                    // Smooth push when sidebar expands/collapses
                    transition: (theme) =>
                        theme.transitions.create("margin", {
                            easing: theme.transitions.easing.sharp,
                            duration: sidebarCollapsed
                                ? theme.transitions.duration.leavingScreen
                                : theme.transitions.duration.enteringScreen,
                        }),
                }}
            >
                <Outlet />
            </Box>
        </Box>
    );
}
