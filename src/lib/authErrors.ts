/**
 * Maps backend auth error codes (thrown as Error messages in service layer,
 * surfaced as ApiError.message from the Express global handler) to
 * human-readable strings for display in the UI.
 *
 * Source: ../DocSheba-backend/src/modules/auth/service.ts
 */

const AUTH_ERROR_MESSAGES: Record<string, string> = {
    EMAIL_TAKEN: "An account with this email already exists.",
    USER_NOT_FOUND: "No account found with this email address.",
    INVALID_CREDENTIALS: "Email or password is incorrect.",
    EMAIL_NOT_VERIFIED:
        "Please verify your email before signing in. Check your inbox for the verification code.",
    ACCOUNT_SUSPENDED:
        "Your account has been suspended. Please contact support.",
    ACCOUNT_INACTIVE:
        "Your account is inactive. Please contact your clinic administrator.",
    ALREADY_VERIFIED: "This email has already been verified. Please sign in.",
    OTP_INVALID_OR_EXPIRED:
        "The code is invalid or has expired. Request a new one and try again.",
    REFRESH_TOKEN_INVALID: "Your session has expired. Please sign in again.",
    CURRENT_PASSWORD_INCORRECT: "The current password you entered is incorrect.",
};

/**
 * Given a raw error message (which may be a backend code or a generic string),
 * returns a user-friendly message.
 */
export function friendlyAuthError(raw: string | undefined): string {
    if (!raw) return "Something went wrong. Please try again.";
    return AUTH_ERROR_MESSAGES[raw.trim()] ?? raw;
}
