import { api, unwrap } from "./client";
import type { AuthUser } from "@/types/role";

// ─── Payloads ─────────────────────────────────────────────────────────────────

export interface LoginPayload {
    /** Phone or email */
    identifier: string;
    password: string;
}

export interface LoginResponse {
    user: AuthUser;
    accessToken: string;
    refreshToken: string;
}

export interface RegisterPayload {
    name: string;
    phone: string; // required — primary identifier
    email?: string; // optional — secondary identifier
    password: string;
    role: "PATIENT" | "DOCTOR";
}

export interface VerifyPhonePayload {
    phone: string;
    code: string;
}

export interface ForgotPasswordPayload {
    /** Phone or email */
    identifier: string;
}

export interface ResetPasswordPayload {
    /** Phone or email */
    identifier: string;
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

    /** POST /auth/register → { id, name, phone, email, role } */
    register: (payload: RegisterPayload) =>
        unwrap<{ id: string; name: string; phone: string; email: string | null; role: string }>(
            api.post("/auth/register", payload),
        ),

    /** POST /auth/verify-phone → { message } */
    verifyPhone: (payload: VerifyPhonePayload) =>
        unwrap<{ message: string }>(api.post("/auth/verify-phone", payload)),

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
