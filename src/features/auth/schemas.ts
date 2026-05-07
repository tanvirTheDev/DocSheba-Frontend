/**
 * Frontend Zod schemas — kept in sync with the backend counterparts at:
 *   ../DocSheba-backend/src/modules/auth/schema.ts
 *
 * Rules that match backend exactly so we catch errors locally before a round-trip:
 *   - password: min 8, at least one uppercase, at least one digit
 *   - OTP code: exactly 6 numeric digits
 *   - phone: Bangladeshi format (+8801[3-9]XXXXXXXX) — optional / empty allowed
 */

import { z } from "zod";

// ─── Reusable field rules ─────────────────────────────────────────────────────

const emailField = z.string().trim().email("Enter a valid email address.");

/**
 * Matches the backend password rule exactly.
 * min 8 + at least one uppercase + at least one digit.
 */
const passwordField = z
    .string()
    .min(8, "Password must be at least 8 characters.")
    .regex(/[A-Z]/, "Must contain at least one uppercase letter.")
    .regex(/[0-9]/, "Must contain at least one number.");

/**
 * OTP is exactly 6 numeric digits as issued by the backend.
 */
const otpField = z
    .string()
    .trim()
    .length(6, "Code must be exactly 6 digits.")
    .regex(/^\d{6}$/, "Code must contain digits only.");

/**
 * Bangladeshi phone number — optional on the frontend (same as backend).
 * Accepts empty string or a valid BD number (+8801X-XXXXXXXX).
 * We keep this looser than the backend to avoid frustrating UX (backend
 * re-validates on submit).
 */
const phoneField = z
    .string()
    .trim()
    .refine(
        (v) => !v || /^\+?8801[3-9]\d{8}$/.test(v),
        "Enter a valid Bangladeshi phone number (+8801XXXXXXXXX) or leave blank.",
    )
    .optional();

// ─── Login ────────────────────────────────────────────────────────────────────

export const loginSchema = z.object({
    email: emailField,
    password: z.string().min(1, "Password is required."),
});
export type LoginInput = z.infer<typeof loginSchema>;

// ─── Register ─────────────────────────────────────────────────────────────────

export const registerSchema = z
    .object({
        name: z.string().trim().min(2, "Name must be at least 2 characters.").max(100),
        email: emailField,
        phone: phoneField,
        password: passwordField,
        confirmPassword: z.string(),
    })
    .refine((d) => d.password === d.confirmPassword, {
        message: "Passwords do not match.",
        path: ["confirmPassword"],
    });
export type RegisterInput = z.infer<typeof registerSchema>;

// ─── Verify email ─────────────────────────────────────────────────────────────

export const verifyEmailSchema = z.object({
    email: emailField,
    code: otpField,
});
export type VerifyEmailInput = z.infer<typeof verifyEmailSchema>;

// ─── Forgot password ──────────────────────────────────────────────────────────

export const forgotPasswordSchema = z.object({
    email: emailField,
});
export type ForgotPasswordInput = z.infer<typeof forgotPasswordSchema>;

// ─── Reset password ───────────────────────────────────────────────────────────

export const resetPasswordSchema = z
    .object({
        email: emailField,
        code: otpField,
        newPassword: passwordField,
        confirmPassword: z.string(),
    })
    .refine((d) => d.newPassword === d.confirmPassword, {
        message: "Passwords do not match.",
        path: ["confirmPassword"],
    });
export type ResetPasswordInput = z.infer<typeof resetPasswordSchema>;

// ─── Change password (authenticated) ─────────────────────────────────────────

export const changePasswordSchema = z
    .object({
        currentPassword: z.string().min(1, "Current password is required."),
        newPassword: passwordField,
        confirmPassword: z.string(),
    })
    .refine((d) => d.currentPassword !== d.newPassword, {
        message: "New password must be different from the current one.",
        path: ["newPassword"],
    })
    .refine((d) => d.newPassword === d.confirmPassword, {
        message: "Passwords do not match.",
        path: ["confirmPassword"],
    });
export type ChangePasswordInput = z.infer<typeof changePasswordSchema>;
