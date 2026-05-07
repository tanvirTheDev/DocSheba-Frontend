import { useSnackbar } from "notistack";
import { useCallback } from "react";
import { ApiError } from "@/types/api";
import { friendlyAuthError } from "@/lib/authErrors";

/**
 * Centralised API error handler.
 *
 * Usage:
 *   const { notify, extract } = useApiError();
 *   onError: (err) => notify(err)          // show snackbar
 *   onError: (err) => extract(err)         // returns { message, status }
 */
export function useApiError() {
    const { enqueueSnackbar } = useSnackbar();

    /**
     * Extract a friendly message + HTTP status from any thrown value.
     * Applies the auth-error-code → friendly-message mapping automatically.
     */
    const extract = useCallback(
        (error: unknown): { message: string; status: number } => {
            if (error instanceof ApiError) {
                return {
                    message: friendlyAuthError(error.message),
                    status: error.status,
                };
            }
            if (error instanceof Error) {
                return { message: error.message, status: 0 };
            }
            return { message: "An unexpected error occurred.", status: 0 };
        },
        [],
    );

    /**
     * Extract + immediately show a Notistack snackbar.
     * Pass `variant` to override the default "error".
     */
    const notify = useCallback(
        (
            error: unknown,
            options?: { variant?: "error" | "warning" | "info"; fallback?: string },
        ) => {
            const { message } = extract(error);
            enqueueSnackbar(message || options?.fallback || "Something went wrong.", {
                variant: options?.variant ?? "error",
            });
        },
        [extract, enqueueSnackbar],
    );

    return { extract, notify };
}
