/**
 * Design tokens — mirror of
 *   ../DocSheba - Doctor Prescription SaaS Platform UI (2)/DocSheba Design Foundation.html
 *
 * Anything visual the app reads should come from here, not hard-coded.
 */

export const palette = {
    teal: {
        950: "#051A1F",
        900: "#0B3340",
        800: "#104D60",
        700: "#146880",
        600: "#1884A1",
        500: "#1C9FC1",
        400: "#3CB8D8",
        300: "#72CEEA",
        200: "#AADFF2",
        100: "#D5F0FA",
        50: "#EBF8FD",
    },
    grey: {
        950: "#0D1117",
        900: "#161C24",
        800: "#212B36",
        700: "#374151",
        600: "#4B5563",
        500: "#6B7280",
        400: "#9CA3AF",
        300: "#D1D5DB",
        200: "#E5E7EB",
        100: "#F3F4F6",
        50: "#F9FAFB",
    },
    success: {
        700: "#15613A",
        600: "#16A34A",
        500: "#22C55E",
        100: "#DCFCE7",
        50: "#F0FDF4",
    },
    warning: {
        700: "#92400E",
        600: "#D97706",
        500: "#F59E0B",
        100: "#FEF3C7",
        50: "#FFFBEB",
    },
    danger: {
        700: "#991B1B",
        600: "#DC2626",
        500: "#EF4444",
        100: "#FEE2E2",
        50: "#FFF5F5",
    },
    info: {
        600: "#2563EB",
        100: "#DBEAFE",
        50: "#EFF6FF",
    },
    white: "#FFFFFF",
} as const;

export const typography = {
    fontDisplay:
        "'DM Serif Display', Georgia, 'Times New Roman', serif",
    fontSans:
        "'Plus Jakarta Sans', system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
} as const;

export const radius = {
    sm: 6,
    md: 8,
    lg: 12,
    xl: 16,
    "2xl": 20,
    full: 9999,
} as const;

export const shadows = {
    xs: "0 1px 2px 0 rgba(13, 17, 23, 0.05)",
    sm: "0 1px 3px 0 rgba(13, 17, 23, 0.08), 0 1px 2px -1px rgba(13, 17, 23, 0.06)",
    md: "0 4px 6px -1px rgba(13, 17, 23, 0.07), 0 2px 4px -2px rgba(13, 17, 23, 0.05)",
    lg: "0 10px 15px -3px rgba(13, 17, 23, 0.08), 0 4px 6px -4px rgba(13, 17, 23, 0.04)",
    xl: "0 20px 25px -5px rgba(13, 17, 23, 0.08), 0 8px 10px -6px rgba(13, 17, 23, 0.04)",
    teal: "0 4px 14px 0 rgba(28, 159, 193, 0.22)",
    focus: "0 0 0 3px rgba(28, 159, 193, 0.25)",
    dangerFocus: "0 0 0 3px rgba(239, 68, 68, 0.25)",
} as const;

export const motion = {
    easeStandard: "cubic-bezier(0.4, 0, 0.2, 1)",
    durationFast: 120,
    durationBase: 200,
    durationSlow: 350,
} as const;
