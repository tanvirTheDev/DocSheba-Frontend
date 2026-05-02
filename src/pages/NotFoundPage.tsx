import { Link as RouterLink } from "react-router-dom";
import { Box, Button, Stack, Typography } from "@mui/material";

export default function NotFoundPage() {
    return (
        <Box
            sx={{
                minHeight: "70vh",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                px: 3,
            }}
        >
            <Stack spacing={2} alignItems="center" textAlign="center" maxWidth={420}>
                <Typography variant="overline" color="primary.main">
                    404
                </Typography>
                <Typography variant="h2" component="h1">
                    Page not found
                </Typography>
                <Typography color="text.secondary">
                    The page you're looking for has moved or doesn't exist.
                </Typography>
                <Button component={RouterLink} to="/" variant="contained">
                    Go home
                </Button>
            </Stack>
        </Box>
    );
}
