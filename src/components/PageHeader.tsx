/**
 * PageHeader — consistent top-of-page heading with optional breadcrumbs + actions.
 *
 * Usage:
 *   <PageHeader
 *     title="Appointments"
 *     subtitle="Manage your upcoming sessions"
 *     breadcrumbs={[{ label: "Dashboard", to: "/dashboard" }, { label: "Appointments" }]}
 *     actions={<Button>Book new</Button>}
 *   />
 */

import {
    Box,
    Breadcrumbs,
    Link,
    Stack,
    Typography,
    type SxProps,
    type Theme,
} from "@mui/material";
import { Link as RouterLink } from "react-router-dom";
import NavigateNextIcon from "@mui/icons-material/NavigateNext";

export interface Breadcrumb {
    label: string;
    /** When provided, renders as a link. Last item typically omits `to`. */
    to?: string;
}

interface PageHeaderProps {
    title: string;
    subtitle?: string;
    breadcrumbs?: Breadcrumb[];
    actions?: React.ReactNode;
    sx?: SxProps<Theme>;
}

export default function PageHeader({
    title,
    subtitle,
    breadcrumbs,
    actions,
    sx,
}: PageHeaderProps) {
    return (
        <Box sx={{ mb: 3, ...sx }}>
            {breadcrumbs && breadcrumbs.length > 0 && (
                <Breadcrumbs
                    separator={<NavigateNextIcon fontSize="inherit" sx={{ fontSize: 14 }} />}
                    aria-label="breadcrumb"
                    sx={{ mb: 1 }}
                >
                    {breadcrumbs.map((crumb, idx) =>
                        crumb.to ? (
                            <Link
                                key={idx}
                                component={RouterLink}
                                to={crumb.to}
                                underline="hover"
                                color="text.secondary"
                                variant="body2"
                            >
                                {crumb.label}
                            </Link>
                        ) : (
                            <Typography key={idx} variant="body2" color="text.primary" fontWeight={500}>
                                {crumb.label}
                            </Typography>
                        ),
                    )}
                </Breadcrumbs>
            )}

            <Stack
                direction={{ xs: "column", sm: "row" }}
                alignItems={{ sm: "flex-end" }}
                justifyContent="space-between"
                spacing={2}
            >
                <Box>
                    <Typography variant="h5" fontWeight={700} lineHeight={1.2}>
                        {title}
                    </Typography>
                    {subtitle && (
                        <Typography variant="body2" color="text.secondary" mt={0.5}>
                            {subtitle}
                        </Typography>
                    )}
                </Box>
                {actions && <Box sx={{ flexShrink: 0 }}>{actions}</Box>}
            </Stack>
        </Box>
    );
}
