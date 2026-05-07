/**
 * SectionCard — a bordered content card with an optional title + actions header.
 *
 * Usage:
 *   <SectionCard title="Personal Info" actions={<Button>Edit</Button>}>
 *     …
 *   </SectionCard>
 */

import {
    Box,
    Card,
    CardContent,
    Divider,
    Stack,
    Typography,
    type CardProps,
    type SxProps,
    type Theme,
} from "@mui/material";

interface SectionCardProps extends Omit<CardProps, "title"> {
    title?: React.ReactNode;
    subtitle?: string;
    actions?: React.ReactNode;
    /** Override inner CardContent padding */
    contentSx?: SxProps<Theme>;
    children?: React.ReactNode;
    /** When true, renders no inner CardContent wrapper (for tables that need edge-to-edge layout) */
    noPadding?: boolean;
}

export default function SectionCard({
    title,
    subtitle,
    actions,
    contentSx,
    children,
    noPadding = false,
    sx,
    ...rest
}: SectionCardProps) {
    const hasHeader = Boolean(title || subtitle || actions);

    return (
        <Card
            variant="outlined"
            sx={{
                borderRadius: 2,
                boxShadow: "none",
                ...sx,
            }}
            {...rest}
        >
            {hasHeader && (
                <>
                    <Stack
                        direction="row"
                        alignItems="center"
                        justifyContent="space-between"
                        spacing={2}
                        sx={{ px: 2.5, py: 1.75 }}
                    >
                        <Box>
                            {title && (
                                <Typography variant="subtitle1" fontWeight={700}>
                                    {title}
                                </Typography>
                            )}
                            {subtitle && (
                                <Typography variant="body2" color="text.secondary">
                                    {subtitle}
                                </Typography>
                            )}
                        </Box>
                        {actions && <Box sx={{ flexShrink: 0 }}>{actions}</Box>}
                    </Stack>
                    <Divider />
                </>
            )}

            {noPadding ? (
                <Box>{children}</Box>
            ) : (
                <CardContent sx={{ p: 2.5, "&:last-child": { pb: 2.5 }, ...contentSx }}>
                    {children}
                </CardContent>
            )}
        </Card>
    );
}
