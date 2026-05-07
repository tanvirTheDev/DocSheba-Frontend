/**
 * EmptyState — centred illustration + message for zero-data states.
 *
 * Usage:
 *   <EmptyState
 *     title="No appointments yet"
 *     description="Book your first appointment to get started."
 *     action={<Button>Book now</Button>}
 *   />
 */

import { Box, Typography, type SxProps, type Theme } from "@mui/material";
import InboxOutlinedIcon from "@mui/icons-material/InboxOutlined";

interface EmptyStateProps {
    title?: string;
    description?: string;
    /** Optional custom icon (defaults to an inbox icon) */
    icon?: React.ReactNode;
    action?: React.ReactNode;
    sx?: SxProps<Theme>;
}

export default function EmptyState({
    title = "No results found.",
    description,
    icon,
    action,
    sx,
}: EmptyStateProps) {
    return (
        <Box
            sx={{
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                textAlign: "center",
                py: 8,
                px: 3,
                gap: 1.5,
                ...sx,
            }}
        >
            <Box
                sx={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    width: 64,
                    height: 64,
                    borderRadius: "50%",
                    bgcolor: "action.hover",
                    color: "text.disabled",
                    mb: 0.5,
                }}
            >
                {icon ?? <InboxOutlinedIcon sx={{ fontSize: 36 }} />}
            </Box>
            <Typography variant="subtitle1" fontWeight={600} color="text.primary">
                {title}
            </Typography>
            {description && (
                <Typography variant="body2" color="text.secondary" maxWidth={360}>
                    {description}
                </Typography>
            )}
            {action && <Box mt={1}>{action}</Box>}
        </Box>
    );
}
