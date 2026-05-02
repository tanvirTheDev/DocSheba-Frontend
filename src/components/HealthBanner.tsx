import { Alert, Slide } from "@mui/material";
import { useQuery } from "@tanstack/react-query";
import { getHealth } from "@/api/health";
import { env } from "@/lib/env";

/**
 * Dev-only banner that pings the backend `/health` endpoint. Lets us catch
 * "did you start the API?" mistakes without digging through devtools.
 */
export default function HealthBanner() {
    const enabled = env.isDev;
    const { isError } = useQuery({
        queryKey: ["health"],
        queryFn: getHealth,
        enabled,
        retry: 0,
        refetchInterval: 30_000,
        staleTime: 25_000,
    });

    if (!enabled || !isError) return null;

    return (
        <Slide in direction="down">
            <Alert
                severity="warning"
                variant="filled"
                sx={{
                    position: "fixed",
                    bottom: 16,
                    left: 16,
                    right: 16,
                    zIndex: 1500,
                    maxWidth: 480,
                    mx: "auto",
                    boxShadow: 4,
                }}
            >
                Backend not reachable at <strong>{env.apiUrl}</strong> — start the API or
                check VITE_API_URL.
            </Alert>
        </Slide>
    );
}
