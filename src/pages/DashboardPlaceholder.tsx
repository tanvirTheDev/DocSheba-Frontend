import { Box, Card, CardContent, Chip, Stack, Typography } from "@mui/material";
import { useAuthStore } from "@/auth/store";

export default function DashboardPlaceholder() {
    const user = useAuthStore((s) => s.user);

    return (
        <Stack spacing={3}>
            <Stack spacing={1}>
                <Typography variant="overline" color="primary.main">
                    Phase 1 · Foundation
                </Typography>
                <Typography variant="h2" component="h1">
                    Hello, {user?.name?.split(" ")[0] ?? "there"}.
                </Typography>
                <Typography color="text.secondary" maxWidth={560}>
                    You're signed in. The role-specific dashboard ships in later phases —
                    for now this confirms the auth + theme + API layer are working.
                </Typography>
            </Stack>

            <Card>
                <CardContent>
                    <Stack spacing={1.5}>
                        <Stack direction="row" spacing={1} alignItems="center">
                            <Typography variant="subtitle1" fontWeight={700}>
                                Session
                            </Typography>
                            <Chip
                                size="small"
                                color="success"
                                label="Active"
                                sx={{ fontWeight: 600 }}
                            />
                        </Stack>
                        <Box
                            component="dl"
                            sx={{
                                display: "grid",
                                gridTemplateColumns: { xs: "1fr", sm: "180px 1fr" },
                                rowGap: 1,
                                m: 0,
                            }}
                        >
                            <Box component="dt" color="text.secondary">User ID</Box>
                            <Box component="dd" m={0} sx={{ fontFamily: "monospace" }}>{user?.id}</Box>
                            <Box component="dt" color="text.secondary">Email</Box>
                            <Box component="dd" m={0}>{user?.email}</Box>
                            <Box component="dt" color="text.secondary">Role</Box>
                            <Box component="dd" m={0}>{user?.role}</Box>
                            <Box component="dt" color="text.secondary">Status</Box>
                            <Box component="dd" m={0}>{user?.status}</Box>
                        </Box>
                    </Stack>
                </CardContent>
            </Card>
        </Stack>
    );
}
