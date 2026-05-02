import { Box, CircularProgress } from "@mui/material";

interface Props {
    label?: string;
}

export default function PageLoader({ label }: Props) {
    return (
        <Box
            role="status"
            aria-live="polite"
            aria-label={label ?? "Loading"}
            sx={{
                minHeight: "60vh",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                gap: 2,
                color: "text.secondary",
            }}
        >
            <CircularProgress size={28} thickness={5} />
        </Box>
    );
}
