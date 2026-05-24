/**
 * Frontend Zod schemas — kept in sync with the backend counterparts at:
 *   ../DocSheba-backend/src/modules/auth/schema.ts
 *
 * Auth is phone-first (Bangladeshi number is the primary identifier; email optional).
 * Rules that match backend exactly so we catch errors locally before a round-trip:
 *   - password: min 8, at least one uppercase, at least one digit
 *   - OTP code: exactly 6 numeric digits
 *   - phone: Bangladeshi format (+8801[3-9]XXXXXXXX) — required for register/verify
 *   - login/forgot/reset accept a single `identifier` (phone OR email)
 */

import { z } from "zod";

// ─── Reusable field rules ─────────────────────────────────────────────────────

const BD_PHONE_RE = /^\+?8801[3-9]\d{8}$/;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const emailField = z.string().trim().email("Enter a valid email address.");

/**
 * Bangladeshi phone number — required (primary identifier).
 */
const phoneField = z
    .string()
    .trim()
    .regex(BD_PHONE_RE, "Enter a valid Bangladeshi phone number (+8801XXXXXXXXX).");

/**
 * Identifier — phone OR email. Mirrors backend `identifierField`.
 */
const identifierField = z
    .string()
    .trim()
    .min(1, "Phone or email is required.")
    .refine(
        (v) => BD_PHONE_RE.test(v) || EMAIL_RE.test(v),
        "Enter a valid Bangladeshi phone number or email address.",
    );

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

// ─── Login ────────────────────────────────────────────────────────────────────

export const loginSchema = z.object({
    identifier: identifierField,
    password: z.string().min(1, "Password is required."),
});
export type LoginInput = z.infer<typeof loginSchema>;

// ─── Register ─────────────────────────────────────────────────────────────────

export const registerSchema = z
    .object({
        name: z.string().trim().min(2, "Name must be at least 2 characters.").max(100),
        phone: phoneField,
        email: emailField.optional().or(z.literal("")),
        password: passwordField,
        confirmPassword: z.string(),
    })
    .refine((d) => d.password === d.confirmPassword, {
        message: "Passwords do not match.",
        path: ["confirmPassword"],
    });
export type RegisterInput = z.infer<typeof registerSchema>;

// ─── Verify phone ─────────────────────────────────────────────────────────────

export const verifyPhoneSchema = z.object({
    phone: phoneField,
    code: otpField,
});
export type VerifyPhoneInput = z.infer<typeof verifyPhoneSchema>;

// ─── Forgot password ──────────────────────────────────────────────────────────

export const forgotPasswordSchema = z.object({
    identifier: identifierField,
});
export type ForgotPasswordInput = z.infer<typeof forgotPasswordSchema>;

// ─── Reset password ───────────────────────────────────────────────────────────

export const resetPasswordSchema = z
    .object({
        identifier: identifierField,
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
