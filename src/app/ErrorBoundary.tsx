import { Box, Button, Stack, Typography } from "@mui/material";
import { SentryErrorBoundary } from "./sentry";
import type { ReactNode } from "react";

interface Props {
    children: ReactNode;
}

function FallbackUI({ resetError }: { resetError: () => void }) {
    return (
        <Box
            sx={{
                minHeight: "100vh",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                px: 3,
            }}
        >
            <Stack spacing={2} alignItems="center" maxWidth={420} textAlign="center">
                <Typography variant="h3" color="text.primary">
                    Something went wrong
                </Typography>
                <Typography color="text.secondary">
                    The page hit an unexpected error. The team has been notified — please
                    try again, or reload if the problem persists.
                </Typography>
                <Stack direction="row" spacing={1.5}>
                    <Button variant="outlined" onClick={() => window.location.reload()}>
                        Reload
                    </Button>
                    <Button variant="contained" onClick={resetError}>
                        Try again
                    </Button>
                </Stack>
            </Stack>
        </Box>
    );
}

export default function AppErrorBoundary({ children }: Props) {
    return (
        <SentryErrorBoundary
            fallback={({ resetError }) => <FallbackUI resetError={resetError} />}
        >
            {children}
        </SentryErrorBoundary>
    );
}
