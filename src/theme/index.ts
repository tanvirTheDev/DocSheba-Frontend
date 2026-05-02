import { createTheme, alpha } from "@mui/material/styles";
import { palette, radius, shadows, typography as tokens } from "./tokens";

declare module "@mui/material/styles" {
    interface Palette {
        brand: Palette["primary"];
    }
    interface PaletteOptions {
        brand?: PaletteOptions["primary"];
    }
}

const theme = createTheme({
    cssVariables: true,
    shape: {
        borderRadius: radius.md,
    },
    palette: {
        mode: "light",
        primary: {
            light: palette.teal[300],
            main: palette.teal[500],
            dark: palette.teal[700],
            contrastText: palette.white,
        },
        secondary: {
            light: palette.grey[300],
            main: palette.grey[700],
            dark: palette.grey[900],
            contrastText: palette.white,
        },
        success: {
            light: palette.success[100],
            main: palette.success[500],
            dark: palette.success[700],
            contrastText: palette.white,
        },
        warning: {
            light: palette.warning[100],
            main: palette.warning[500],
            dark: palette.warning[700],
            contrastText: palette.white,
        },
        error: {
            light: palette.danger[100],
            main: palette.danger[500],
            dark: palette.danger[700],
            contrastText: palette.white,
        },
        info: {
            light: palette.info[100],
            main: palette.info[600],
            dark: palette.info[600],
            contrastText: palette.white,
        },
        text: {
            primary: palette.grey[800],
            secondary: palette.grey[500],
            disabled: palette.grey[400],
        },
        background: {
            default: palette.grey[50],
            paper: palette.white,
        },
        divider: palette.grey[200],
        brand: {
            light: palette.teal[100],
            main: palette.teal[500],
            dark: palette.teal[800],
            contrastText: palette.white,
        },
    },
    typography: {
        fontFamily: tokens.fontSans,
        h1: { fontFamily: tokens.fontDisplay, fontSize: "3rem", lineHeight: 1.1, letterSpacing: "-0.02em" },
        h2: { fontFamily: tokens.fontDisplay, fontSize: "2.25rem", lineHeight: 1.15, letterSpacing: "-0.01em" },
        h3: { fontFamily: tokens.fontDisplay, fontSize: "1.875rem", lineHeight: 1.2 },
        h4: { fontWeight: 700, fontSize: "1.5rem", lineHeight: 1.25 },
        h5: { fontWeight: 700, fontSize: "1.25rem", lineHeight: 1.3 },
        h6: { fontWeight: 600, fontSize: "1.125rem", lineHeight: 1.35 },
        body1: { fontSize: "1rem", lineHeight: 1.6 },
        body2: { fontSize: "0.875rem", lineHeight: 1.55 },
        button: { fontWeight: 600, textTransform: "none", letterSpacing: 0 },
        overline: {
            fontSize: "0.75rem",
            fontWeight: 700,
            letterSpacing: "0.1em",
            textTransform: "uppercase",
        },
    },
    shadows: [
        "none",
        shadows.xs,
        shadows.sm,
        shadows.md,
        shadows.md,
        shadows.lg,
        shadows.lg,
        shadows.lg,
        shadows.xl,
        shadows.xl,
        shadows.xl,
        shadows.xl,
        shadows.xl,
        shadows.xl,
        shadows.xl,
        shadows.xl,
        shadows.xl,
        shadows.xl,
        shadows.xl,
        shadows.xl,
        shadows.xl,
        shadows.xl,
        shadows.xl,
        shadows.xl,
        shadows.xl,
    ],
    components: {
        MuiCssBaseline: {
            styleOverrides: {
                body: {
                    backgroundColor: palette.grey[50],
                    color: palette.grey[800],
                    fontFamily: tokens.fontSans,
                    WebkitFontSmoothing: "antialiased",
                    MozOsxFontSmoothing: "grayscale",
                },
                "*::selection": {
                    backgroundColor: alpha(palette.teal[500], 0.25),
                },
            },
        },
        MuiButton: {
            defaultProps: { disableElevation: true },
            styleOverrides: {
                root: {
                    borderRadius: radius.md,
                    paddingInline: 18,
                    minHeight: 40,
                },
                containedPrimary: {
                    boxShadow: shadows.teal,
                    "&:hover": { boxShadow: shadows.teal },
                },
            },
        },
        MuiTextField: {
            defaultProps: {
                size: "small",
                fullWidth: true,
                variant: "outlined",
            },
        },
        MuiOutlinedInput: {
            styleOverrides: {
                root: {
                    borderRadius: radius.md,
                    backgroundColor: palette.white,
                    "&.Mui-focused .MuiOutlinedInput-notchedOutline": {
                        borderColor: palette.teal[500],
                        borderWidth: 1.5,
                    },
                },
            },
        },
        MuiPaper: {
            defaultProps: { elevation: 0 },
            styleOverrides: {
                root: {
                    borderRadius: radius.lg,
                    border: `1px solid ${palette.grey[200]}`,
                },
            },
        },
        MuiCard: {
            defaultProps: { elevation: 0 },
            styleOverrides: {
                root: {
                    borderRadius: radius.lg,
                    border: `1px solid ${palette.grey[200]}`,
                    boxShadow: shadows.sm,
                },
            },
        },
        MuiChip: {
            styleOverrides: {
                root: { borderRadius: radius.full, fontWeight: 600 },
            },
        },
        MuiAppBar: {
            defaultProps: { elevation: 0, color: "inherit" },
            styleOverrides: {
                root: {
                    backgroundColor: palette.white,
                    borderBottom: `1px solid ${palette.grey[200]}`,
                    boxShadow: shadows.sm,
                },
            },
        },
        MuiDrawer: {
            styleOverrides: {
                paper: {
                    backgroundColor: palette.white,
                    borderRight: `1px solid ${palette.grey[200]}`,
                },
            },
        },
    },
});

export default theme;
