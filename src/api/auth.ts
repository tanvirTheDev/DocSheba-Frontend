import { api, unwrap } from "./client";
import type { AuthUser } from "@/types/role";

// ─── Payloads ─────────────────────────────────────────────────────────────────

export interface LoginPayload {
    email: string;
    password: string;
}

export interface LoginResponse {
    user: AuthUser;
    accessToken: string;
    refreshToken: string;
}

export interface RegisterPayload {
    name: string;
    email: string;
    phone?: string;
    password: string;
    role: "PATIENT" | "DOCTOR";
}

export interface VerifyEmailPayload {
    email: string;
    code: string;
}

export interface ForgotPasswordPayload {
    email: string;
}

export interface ResetPasswordPayload {
    email: string;
    code: string;
    newPassword: string;
}

export interface ChangePasswordPayload {
    currentPassword: string;
    newPassword: string;
}

// ─── Endpoint clients ─────────────────────────────────────────────────────────

export const authApi = {
    /** POST /auth/login → { user, accessToken, refreshToken } */
    login: (payload: LoginPayload) =>
        unwrap<LoginResponse>(api.post("/auth/login", payload)),

    /** POST /auth/register → { id, name, email, role } */
    register: (payload: RegisterPayload) =>
        unwrap<{ id: string; name: string; email: string; role: string }>(
            api.post("/auth/register", payload),
        ),

    /** POST /auth/verify-email → { message } */
    verifyEmail: (payload: VerifyEmailPayload) =>
        unwrap<{ message: string }>(api.post("/auth/verify-email", payload)),

    /** POST /auth/forgot-password → { message } */
    forgotPassword: (payload: ForgotPasswordPayload) =>
        unwrap<{ message: string }>(api.post("/auth/forgot-password", payload)),

    /** POST /auth/reset-password → { message } */
    resetPassword: (payload: ResetPasswordPayload) =>
        unwrap<{ message: string }>(api.post("/auth/reset-password", payload)),

    /**
     * POST /auth/change-password (authenticated)
     * Backend invalidates ALL refresh tokens on success → we must log the user out.
     */
    changePassword: (payload: ChangePasswordPayload) =>
        unwrap<{ message: string }>(api.post("/auth/change-password", payload)),

    /** POST /auth/logout — fire-and-forget is fine */
    logout: () => api.post("/auth/logout"),

    /** GET /auth/me → AuthUser */
    me: () => unwrap<AuthUser>(api.get("/auth/me")),
};
