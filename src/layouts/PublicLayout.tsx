import { Outlet } from "react-router-dom";
import { Box, Stack } from "@mui/material";
import Logo from "@/components/Logo";
import { palette } from "@/theme/tokens";

export default function PublicLayout() {
    return (
        <Box
            sx={{
                minHeight: "100vh",
                display: "grid",
                gridTemplateColumns: { xs: "1fr", md: "1fr 1fr" },
                background: palette.grey[50],
            }}
        >
            <Stack
                spacing={3}
                sx={{
                    px: { xs: 3, sm: 6 },
                    py: { xs: 4, sm: 6 },
                    maxWidth: 480,
                    width: "100%",
                    mx: "auto",
                    justifyContent: "center",
                }}
            >
                <Logo size="md" />
                <Outlet />
            </Stack>

            <Box
                aria-hidden
                sx={{
                    display: { xs: "none", md: "block" },
                    position: "relative",
                    overflow: "hidden",
                    background: `linear-gradient(135deg, ${palette.teal[950]} 0%, ${palette.teal[800]} 50%, ${palette.teal[700]} 100%)`,
                    color: "white",
                    "&::before": {
                        content: '""',
                        position: "absolute",
                        width: 600,
                        height: 600,
                        borderRadius: "50%",
                        top: -200,
                        right: -100,
                        background:
                            "radial-gradient(circle, rgba(28,159,193,0.18) 0%, transparent 70%)",
                    },
                    "&::after": {
                        content: '""',
                        position: "absolute",
                        width: 320,
                        height: 320,
                        borderRadius: "50%",
                        bottom: -100,
                        left: 80,
                        background:
                            "radial-gradient(circle, rgba(28,159,193,0.12) 0%, transparent 70%)",
                    },
                }}
            >
                <Stack
                    spacing={2}
                    sx={{
                        position: "absolute",
                        top: "50%",
                        left: "50%",
                        transform: "translate(-50%, -50%)",
                        textAlign: "center",
                        px: 6,
                        maxWidth: 520,
                    }}
                >
                    <Box
                        sx={{
                            fontFamily: "'DM Serif Display', serif",
                            fontSize: { md: "3rem", lg: "3.5rem" },
                            lineHeight: 1.05,
                            letterSpacing: "-0.02em",
                        }}
                    >
                        Practice <Box component="em" sx={{ color: palette.teal[300], fontStyle: "italic" }}>medicine</Box>,
                        not paperwork.
                    </Box>
                    <Box sx={{ color: "rgba(255,255,255,0.7)", lineHeight: 1.6 }}>
                        Appointments, prescriptions, payments and reports — built for clinics
                        in Bangladesh.
                    </Box>
                </Stack>
            </Box>
        </Box>
    );
}
