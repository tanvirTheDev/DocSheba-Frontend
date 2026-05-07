/**
 * StatCard — KPI tile used on dashboard pages.
 *
 * Usage:
 *   <StatCard
 *     title="Today's Appointments"
 *     value={24}
 *     icon={<CalendarMonthIcon />}
 *     trend={{ value: 12, direction: "up" }}
 *     color="primary"
 *   />
 */

import {
    Box,
    Card,
    CardContent,
    Skeleton,
    Stack,
    Typography,
    type CardProps,
} from "@mui/material";
import TrendingUpIcon from "@mui/icons-material/TrendingUp";
import TrendingDownIcon from "@mui/icons-material/TrendingDown";
import TrendingFlatIcon from "@mui/icons-material/TrendingFlat";
import { palette } from "@/theme/tokens";

type StatColor = "primary" | "success" | "warning" | "error" | "info" | "default";

interface TrendInfo {
    /** Percentage or absolute delta */
    value: number;
    direction: "up" | "down" | "flat";
    /** Label appended after the number, e.g. "vs last week" */
    label?: string;
}

interface StatCardProps extends Omit<CardProps, "color"> {
    title: string;
    value: string | number | null | undefined;
    icon?: React.ReactNode;
    trend?: TrendInfo;
    color?: StatColor;
    loading?: boolean;
    suffix?: string;
}

const COLOR_MAP: Record<StatColor, { bg: string; icon: string }> = {
    primary: { bg: palette.teal[50], icon: palette.teal[600] },
    success: { bg: "#f0fdf4", icon: "#16a34a" },
    warning: { bg: "#fffbeb", icon: "#d97706" },
    error: { bg: "#fef2f2", icon: "#dc2626" },
    info: { bg: "#eff6ff", icon: "#2563eb" },
    default: { bg: palette.grey[100], icon: palette.grey[600] },
};

function TrendChip({ trend }: { trend: TrendInfo }) {
    const positive = trend.direction === "up";
    const neutral = trend.direction === "flat";
    const color = neutral ? "text.secondary" : positive ? "success.main" : "error.main";
    const Icon = neutral ? TrendingFlatIcon : positive ? TrendingUpIcon : TrendingDownIcon;

    return (
        <Stack direction="row" spacing={0.5} alignItems="center">
            <Icon sx={{ fontSize: 16, color }} />
            <Typography variant="caption" color={color} fontWeight={600}>
                {trend.value > 0 ? "+" : ""}
                {trend.value}%{trend.label ? ` ${trend.label}` : ""}
            </Typography>
        </Stack>
    );
}

export default function StatCard({
    title,
    value,
    icon,
    trend,
    color = "default",
    loading = false,
    suffix,
    sx,
    ...rest
}: StatCardProps) {
    const colors = COLOR_MAP[color];

    return (
        <Card
            sx={{
                borderRadius: 2,
                border: "1px solid",
                borderColor: "divider",
                boxShadow: "none",
                ...sx,
            }}
            {...rest}
        >
            <CardContent sx={{ p: 2.5, "&:last-child": { pb: 2.5 } }}>
                <Stack direction="row" spacing={2} alignItems="flex-start">
                    {icon && (
                        <Box
                            sx={{
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "center",
                                width: 44,
                                height: 44,
                                borderRadius: 1.5,
                                bgcolor: colors.bg,
                                color: colors.icon,
                                flexShrink: 0,
                            }}
                        >
                            {icon}
                        </Box>
                    )}
                    <Box sx={{ flex: 1, minWidth: 0 }}>
                        <Typography variant="body2" color="text.secondary" noWrap gutterBottom>
                            {title}
                        </Typography>
                        {loading ? (
                            <>
                                <Skeleton width={80} height={36} />
                                <Skeleton width={100} height={16} />
                            </>
                        ) : (
                            <>
                                <Typography variant="h5" fontWeight={700} lineHeight={1.2}>
                                    {value ?? "—"}
                                    {suffix && (
                                        <Typography
                                            component="span"
                                            variant="body2"
                                            color="text.secondary"
                                            ml={0.5}
                                        >
                                            {suffix}
                                        </Typography>
                                    )}
                                </Typography>
                                {trend && (
                                    <Box mt={0.5}>
                                        <TrendChip trend={trend} />
                                    </Box>
                                )}
                            </>
                        )}
                    </Box>
                </Stack>
            </CardContent>
        </Card>
    );
}
