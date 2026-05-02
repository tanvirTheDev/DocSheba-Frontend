import { api, unwrap } from "./client";
import type { AuthUser } from "@/types/role";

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
    role?: "PATIENT" | "DOCTOR";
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

export const authApi = {
    login: (payload: LoginPayload) =>
        unwrap<LoginResponse>(api.post("/auth/login", payload)),
    register: (payload: RegisterPayload) =>
        unwrap<{ id: string; email: string }>(api.post("/auth/register", payload)),
    verifyEmail: (payload: VerifyEmailPayload) =>
        unwrap<{ verified: boolean }>(api.post("/auth/verify-email", payload)),
    forgotPassword: (payload: ForgotPasswordPayload) =>
        unwrap<{ sent: boolean }>(api.post("/auth/forgot-password", payload)),
    resetPassword: (payload: ResetPasswordPayload) =>
        unwrap<{ ok: boolean }>(api.post("/auth/reset-password", payload)),
    logout: () => api.post("/auth/logout"),
    me: () => unwrap<AuthUser>(api.get("/auth/me")),
};
