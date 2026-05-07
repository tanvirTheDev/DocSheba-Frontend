/* eslint-disable @typescript-eslint/consistent-type-imports */
import { getAccessToken, useAuthStore } from "@/auth/store";
import { apiBaseUrl } from "@/lib/env";
import { ApiError, type ApiFailure } from "@/types/api";
import axios, { AxiosError, type AxiosRequestConfig, type InternalAxiosRequestConfig } from "axios";

/**
 * Single axios instance for the whole app. All endpoint clients import from here.
 * Interceptors:
 *  - Request:  attach Bearer token from auth store
 *  - Response: normalise errors into ApiError; on 401 try one refresh-then-retry
 */

export const api = axios.create({
    baseURL: apiBaseUrl,
    withCredentials: true,
    timeout: 30_000,
    headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
    },
});

api.interceptors.request.use((config: InternalAxiosRequestConfig) => {
    const token = getAccessToken();
    if (token && !config.headers.Authorization) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});

// ──────────────────────────────────────────────────────────────────────────────
// 401 → refresh-then-retry. We coalesce concurrent refreshes into one promise.
// ──────────────────────────────────────────────────────────────────────────────

let refreshInFlight: Promise<string | null> | null = null;

async function refreshAccessToken(): Promise<string | null> {
    if (refreshInFlight) return refreshInFlight;

    const refreshToken = useAuthStore.getState().refreshToken;
    if (!refreshToken) return null;

    refreshInFlight = (async () => {
        try {
            // bare axios — bypasses our interceptors so we don't loop
            const res = await axios.post<{
                success: boolean;
                data: { accessToken: string; refreshToken?: string };
            }>(`${apiBaseUrl}/auth/refresh`, { refreshToken }, { withCredentials: true });
            const accessToken = res.data?.data?.accessToken ?? null;
            const newRefresh = res.data?.data?.refreshToken;
            if (accessToken) {
                useAuthStore.setState((s) => ({
                    accessToken,
                    refreshToken: newRefresh ?? s.refreshToken,
                }));
            }
            return accessToken;
        } catch (err) {
            // Only clear session when refresh token is genuinely rejected (401/403).
            // Network errors or server errors (5xx) should NOT log the user out.
            const status = axios.isAxiosError(err) ? err.response?.status : undefined;
            if (status === 401 || status === 403) {
                useAuthStore.getState().clear();
            }
            return null;
        } finally {
            refreshInFlight = null;
        }
    })();

    return refreshInFlight;
}

api.interceptors.response.use(
    (response) => response,
    async (error: AxiosError<ApiFailure>) => {
        const original = error.config as (AxiosRequestConfig & { _retry?: boolean }) | undefined;

        // ── 401: try refresh + retry once ────────────────────────────────────
        if (error.response?.status === 401 && original && !original._retry) {
            original._retry = true;
            const newToken = await refreshAccessToken();
            if (newToken) {
                original.headers = {
                    ...(original.headers ?? {}),
                    Authorization: `Bearer ${newToken}`,
                };
                return api.request(original);
            }
        }

        // ── Normalise into ApiError ──────────────────────────────────────────
        const status = error.response?.status ?? 0;
        const payload = error.response?.data;
        const message =
            (payload && typeof payload === "object" && "message" in payload
                ? String(payload.message)
                : null) ??
            error.message ??
            "Network error";
        return Promise.reject(new ApiError(message, status, payload?.errors));
    },
);

/**
 * Tiny helper that unwraps the `{ success, data }` envelope. Endpoint clients
 * call `unwrap(api.get(...))` so feature code receives `T` directly.
 */
export async function unwrap<T>(
    p: Promise<{ data: { data: T; success?: boolean; message?: string } }>,
): Promise<T> {
    const res = await p;
    return res.data.data;
}
