import axios from "axios";
import { apiBaseUrl } from "@/lib/env";

export interface HealthResponse {
    status: string;
    timestamp: string;
}

/**
 * Plain axios call (no auth, no envelope) — backend `/api/v1/health` returns
 * `{ status, timestamp }` directly.
 */
export async function getHealth(): Promise<HealthResponse> {
    const res = await axios.get<HealthResponse>(`${apiBaseUrl}/health`, {
        timeout: 5_000,
    });
    return res.data;
}
