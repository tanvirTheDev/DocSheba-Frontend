import { Box, Stack, Typography } from "@mui/material";
import { palette, shadows } from "@/theme/tokens";

interface Props {
    size?: "sm" | "md" | "lg";
    showWordmark?: boolean;
}

const SIZE: Record<NonNullable<Props["size"]>, number> = {
    sm: 28,
    md: 36,
    lg: 48,
};

export default function Logo({ size = "md", showWordmark = true }: Props) {
    const px = SIZE[size];
    return (
        <Stack direction="row" spacing={1.25} alignItems="center">
            <Box
                aria-hidden
                sx={{
                    width: px,
                    height: px,
                    borderRadius: 2,
                    background: `linear-gradient(135deg, ${palette.teal[500]}, ${palette.teal[700]})`,
                    boxShadow: shadows.teal,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    color: "white",
                    flexShrink: 0,
                }}
            >
                <svg
                    width={px * 0.55}
                    height={px * 0.55}
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.4"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                >
                    <path d="M12 2v6" />
                    <path d="M12 22v-6" />
                    <path d="m17 5-3 3" />
                    <path d="m7 19 3-3" />
                    <path d="M2 12h6" />
                    <path d="M22 12h-6" />
                    <path d="m5 7 3 3" />
                    <path d="m19 17-3-3" />
                </svg>
            </Box>
            {showWordmark && (
                <Typography
                    component="span"
                    sx={{
                        fontWeight: 700,
                        fontSize: size === "lg" ? "1.5rem" : "1.125rem",
                        letterSpacing: "-0.02em",
                        color: "text.primary",
                    }}
                >
                    Doc<Box component="span" sx={{ color: "primary.main" }}>Sheba</Box>
                </Typography>
            )}
        </Stack>
    );
}
