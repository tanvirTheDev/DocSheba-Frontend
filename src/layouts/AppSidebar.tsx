/**
 * AppSidebar — persistent (desktop) + temporary (mobile) navigation drawer.
 *
 * Desktop: 240 px expanded / 64 px icon-only, animated transition.
 * Mobile: full-width temporary drawer opened by the TopBar hamburger.
 */

import { useLocation, NavLink } from "react-router-dom";
import {
    Box,
    Divider,
    Drawer,
    IconButton,
    List,
    ListItem,
    ListItemButton,
    ListItemIcon,
    ListItemText,
    Toolbar,
    Tooltip,
    useTheme,
} from "@mui/material";
import ChevronLeftIcon from "@mui/icons-material/ChevronLeft";
import KeyboardArrowRightIcon from "@mui/icons-material/KeyboardArrowRight";
import * as MuiIcons from "@mui/icons-material";

import Logo from "@/components/Logo";
import { type NavItem } from "@/layouts/nav";
import { palette } from "@/theme/tokens";
import { SIDEBAR_COLLAPSED, SIDEBAR_EXPANDED, TOPBAR_HEIGHT } from "@/layouts/constants";

// ─── Dynamic icon resolver ────────────────────────────────────────────────────

function NavIcon({ name }: { name: string }) {
    const IconComp = (MuiIcons as Record<string, React.ElementType>)[name];
    if (!IconComp) return <MuiIcons.Circle fontSize="small" />;
    return <IconComp fontSize="small" />;
}

// ─── Single nav item ──────────────────────────────────────────────────────────

interface NavItemRowProps {
    item: NavItem;
    collapsed: boolean;
}

function NavItemRow({ item, collapsed }: NavItemRowProps) {
    const location = useLocation();
    const isActive =
        location.pathname === item.path ||
        (item.path !== "/" && location.pathname.startsWith(item.path + "/"));

    return (
        <Tooltip title={collapsed ? item.label : ""} placement="right" arrow>
            <ListItem disablePadding sx={{ display: "block" }}>
                <ListItemButton
                    component={NavLink}
                    to={item.path}
                    selected={isActive}
                    sx={{
                        minHeight: 44,
                        px: collapsed ? 0 : 2,
                        justifyContent: collapsed ? "center" : "flex-start",
                        borderRadius: 1.5,
                        mx: 1,
                        mb: 0.25,
                        "&.Mui-selected": {
                            bgcolor: palette.teal[50],
                            color: "primary.main",
                            fontWeight: 700,
                            "& .MuiListItemIcon-root": { color: "primary.main" },
                            "&:hover": { bgcolor: palette.teal[100] },
                        },
                    }}
                >
                    <ListItemIcon
                        sx={{
                            minWidth: 0,
                            mr: collapsed ? 0 : 1.5,
                            justifyContent: "center",
                            color: isActive ? "primary.main" : "text.secondary",
                        }}
                    >
                        <NavIcon name={item.icon} />
                    </ListItemIcon>
                    {!collapsed && (
                        <ListItemText
                            primary={item.label}
                            slotProps={{
                                primary: {
                                    variant: "body2",
                                    fontWeight: isActive ? 700 : 500,
                                    noWrap: true,
                                },
                            }}
                        />
                    )}
                </ListItemButton>
            </ListItem>
        </Tooltip>
    );
}

// ─── Drawer inner content ─────────────────────────────────────────────────────

interface DrawerContentProps {
    navItems: NavItem[];
    collapsed: boolean;
    onToggleCollapse?: () => void;
    onClose?: () => void;
}

function DrawerContent({ navItems, collapsed, onToggleCollapse, onClose }: DrawerContentProps) {
    return (
        <Box sx={{ display: "flex", flexDirection: "column", height: "100%", overflow: "hidden" }}>
            {/* Brand / collapse toggle */}
            <Toolbar
                sx={{
                    height: TOPBAR_HEIGHT,
                    minHeight: `${TOPBAR_HEIGHT}px !important`,
                    px: collapsed ? 1 : 2,
                    justifyContent: collapsed ? "center" : "space-between",
                    borderBottom: "1px solid",
                    borderColor: "divider",
                    flexShrink: 0,
                }}
            >
                {!collapsed && <Logo size="sm" />}

                {onToggleCollapse && (
                    <Tooltip
                        title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
                        placement="right"
                    >
                        <IconButton
                            size="small"
                            onClick={onToggleCollapse}
                            aria-label="toggle sidebar"
                        >
                            {collapsed ? (
                                <KeyboardArrowRightIcon fontSize="small" />
                            ) : (
                                <ChevronLeftIcon fontSize="small" />
                            )}
                        </IconButton>
                    </Tooltip>
                )}

                {onClose && (
                    <IconButton size="small" onClick={onClose} aria-label="close navigation">
                        <ChevronLeftIcon fontSize="small" />
                    </IconButton>
                )}
            </Toolbar>

            {/* Nav list */}
            <Box sx={{ flex: 1, overflowY: "auto", overflowX: "hidden", py: 1 }}>
                <List dense disablePadding>
                    {navItems.map((item) => (
                        <NavItemRow key={item.path} item={item} collapsed={collapsed} />
                    ))}
                </List>
            </Box>

            {/* Bottom: account shortcut */}
            <Divider />
            <Box sx={{ py: 1 }}>
                <NavItemRow
                    item={{ path: "/account", label: "Account", icon: "ManageAccounts", roles: [] }}
                    collapsed={collapsed}
                />
            </Box>
        </Box>
    );
}

// ─── Public component ─────────────────────────────────────────────────────────

export interface AppSidebarProps {
    navItems: NavItem[];
    /** Desktop: is the sidebar collapsed to icon-only mode? */
    collapsed: boolean;
    onToggleCollapse: () => void;
    /** Mobile: is the temporary drawer open? */
    mobileOpen: boolean;
    onMobileClose: () => void;
}

export default function AppSidebar({
    navItems,
    collapsed,
    onToggleCollapse,
    mobileOpen,
    onMobileClose,
}: AppSidebarProps) {
    const theme = useTheme();
    const sidebarWidth = collapsed ? SIDEBAR_COLLAPSED : SIDEBAR_EXPANDED;

    const drawerPaperSx = {
        width: sidebarWidth,
        boxSizing: "border-box" as const,
        overflowX: "hidden",
        transition: theme.transitions.create("width", {
            easing: theme.transitions.easing.sharp,
            duration: collapsed
                ? theme.transitions.duration.leavingScreen
                : theme.transitions.duration.enteringScreen,
        }),
        bgcolor: "background.paper",
        borderRight: `1px solid ${theme.palette.divider}`,
    };

    return (
        <>
            {/* Mobile: temporary drawer */}
            <Drawer
                variant="temporary"
                open={mobileOpen}
                onClose={onMobileClose}
                ModalProps={{ keepMounted: true }}
                sx={{
                    display: { xs: "block", lg: "none" },
                    "& .MuiDrawer-paper": { ...drawerPaperSx, width: SIDEBAR_EXPANDED },
                }}
            >
                <DrawerContent
                    navItems={navItems}
                    collapsed={false}
                    onClose={onMobileClose}
                />
            </Drawer>

            {/* Desktop: permanent drawer */}
            <Drawer
                variant="permanent"
                open
                sx={{
                    display: { xs: "none", lg: "block" },
                    width: sidebarWidth,
                    flexShrink: 0,
                    "& .MuiDrawer-paper": drawerPaperSx,
                }}
            >
                <DrawerContent
                    navItems={navItems}
                    collapsed={collapsed}
                    onToggleCollapse={onToggleCollapse}
                />
            </Drawer>
        </>
    );
}
