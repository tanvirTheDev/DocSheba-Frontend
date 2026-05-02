import { z } from "zod";

export const loginSchema = z.object({
    email: z.string().email("Enter a valid email"),
    password: z.string().min(6, "At least 6 characters"),
});
export type LoginInput = z.infer<typeof loginSchema>;

export const registerSchema = z
    .object({
        name: z.string().min(2, "Enter your full name"),
        email: z.string().email("Enter a valid email"),
        phone: z
            .string()
            .trim()
            .min(0)
            .optional()
            .or(z.literal("")),
        password: z.string().min(8, "Use 8+ characters"),
        confirmPassword: z.string(),
    })
    .refine((d) => d.password === d.confirmPassword, {
        message: "Passwords do not match",
        path: ["confirmPassword"],
    });
export type RegisterInput = z.infer<typeof registerSchema>;

export const forgotPasswordSchema = z.object({
    email: z.string().email("Enter a valid email"),
});
export type ForgotPasswordInput = z.infer<typeof forgotPasswordSchema>;

export const resetPasswordSchema = z
    .object({
        email: z.string().email("Enter a valid email"),
        code: z.string().min(4, "Enter the verification code"),
        newPassword: z.string().min(8, "Use 8+ characters"),
        confirmPassword: z.string(),
    })
    .refine((d) => d.newPassword === d.confirmPassword, {
        message: "Passwords do not match",
        path: ["confirmPassword"],
    });
export type ResetPasswordInput = z.infer<typeof resetPasswordSchema>;

export const verifyEmailSchema = z.object({
    email: z.string().email("Enter a valid email"),
    code: z.string().min(4, "Enter the verification code"),
});
export type VerifyEmailInput = z.infer<typeof verifyEmailSchema>;
