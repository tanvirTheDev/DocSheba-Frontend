import {
    loginSchema,
    registerSchema,
    verifyPhoneSchema,
    forgotPasswordSchema,
    resetPasswordSchema,
    changePasswordSchema,
} from "./schemas";

// ─── loginSchema ──────────────────────────────────────────────────────────────

describe("loginSchema", () => {
    it("accepts a phone identifier", () => {
        expect(loginSchema.safeParse({ identifier: "+8801712345678", password: "secret" }).success).toBe(true);
    });
    it("accepts an email identifier", () => {
        expect(loginSchema.safeParse({ identifier: "doc@clinic.com", password: "secret" }).success).toBe(true);
    });
    it("rejects an identifier that is neither phone nor email", () => {
        expect(loginSchema.safeParse({ identifier: "bad", password: "x" }).success).toBe(false);
    });
    it("rejects empty password", () => {
        expect(loginSchema.safeParse({ identifier: "doc@clinic.com", password: "" }).success).toBe(false);
    });
});

// ─── registerSchema ───────────────────────────────────────────────────────────

describe("registerSchema — password rules (synced with backend)", () => {
    const base = { name: "Jane Doe", phone: "+8801712345678", email: "jane@test.com" };

    it("rejects password shorter than 8 chars", () => {
        expect(
            registerSchema.safeParse({ ...base, password: "Ab1", confirmPassword: "Ab1" }).success,
        ).toBe(false);
    });
    it("rejects password with no uppercase", () => {
        expect(
            registerSchema.safeParse({ ...base, password: "abcdefg1", confirmPassword: "abcdefg1" }).success,
        ).toBe(false);
    });
    it("rejects password with no digit", () => {
        expect(
            registerSchema.safeParse({ ...base, password: "Abcdefgh", confirmPassword: "Abcdefgh" }).success,
        ).toBe(false);
    });
    it("accepts a strong password", () => {
        expect(
            registerSchema.safeParse({ ...base, password: "StrongPass1", confirmPassword: "StrongPass1" }).success,
        ).toBe(true);
    });
    it("rejects mismatched confirmPassword", () => {
        const r = registerSchema.safeParse({
            ...base,
            password: "StrongPass1",
            confirmPassword: "Different1",
        });
        expect(r.success).toBe(false);
        if (!r.success) {
            const paths = r.error.issues.map((i) => i.path[0]);
            expect(paths).toContain("confirmPassword");
        }
    });
});

describe("registerSchema — phone (required) + email (optional)", () => {
    const base = { name: "Ali", password: "StrongPass1", confirmPassword: "StrongPass1" };
    it("accepts a valid BD phone without email", () => {
        expect(registerSchema.safeParse({ ...base, phone: "+8801712345678" }).success).toBe(true);
    });
    it("accepts an empty email string", () => {
        expect(registerSchema.safeParse({ ...base, phone: "+8801712345678", email: "" }).success).toBe(true);
    });
    it("accepts phone without leading plus", () => {
        expect(registerSchema.safeParse({ ...base, phone: "8801712345678" }).success).toBe(true);
    });
    it("rejects a missing phone", () => {
        expect(registerSchema.safeParse({ ...base, email: "a@b.com" }).success).toBe(false);
    });
    it("rejects an invalid phone number", () => {
        expect(registerSchema.safeParse({ ...base, phone: "01234" }).success).toBe(false);
    });
    it("rejects an invalid email when provided", () => {
        expect(registerSchema.safeParse({ ...base, phone: "+8801712345678", email: "bad" }).success).toBe(false);
    });
});

// ─── verifyPhoneSchema ────────────────────────────────────────────────────────

describe("verifyPhoneSchema — OTP must be 6 digits", () => {
    const phone = "+8801712345678";
    it("rejects 4-digit codes", () => {
        expect(verifyPhoneSchema.safeParse({ phone, code: "1234" }).success).toBe(false);
    });
    it("rejects non-numeric codes", () => {
        expect(verifyPhoneSchema.safeParse({ phone, code: "12345X" }).success).toBe(false);
    });
    it("rejects an invalid phone", () => {
        expect(verifyPhoneSchema.safeParse({ phone: "0123", code: "123456" }).success).toBe(false);
    });
    it("accepts valid phone + 6-digit numeric code", () => {
        expect(verifyPhoneSchema.safeParse({ phone, code: "123456" }).success).toBe(true);
    });
});

// ─── forgotPasswordSchema ─────────────────────────────────────────────────────

describe("forgotPasswordSchema", () => {
    it("accepts a phone identifier", () => {
        expect(forgotPasswordSchema.safeParse({ identifier: "+8801712345678" }).success).toBe(true);
    });
    it("accepts an email identifier", () => {
        expect(forgotPasswordSchema.safeParse({ identifier: "a@b.com" }).success).toBe(true);
    });
    it("rejects garbage", () => {
        expect(forgotPasswordSchema.safeParse({ identifier: "nope" }).success).toBe(false);
    });
});

// ─── resetPasswordSchema ──────────────────────────────────────────────────────

describe("resetPasswordSchema", () => {
    const base = { identifier: "a@b.com", code: "123456" };
    it("rejects when passwords do not match", () => {
        const r = resetPasswordSchema.safeParse({
            ...base,
            newPassword: "StrongPass1",
            confirmPassword: "Different1",
        });
        expect(r.success).toBe(false);
    });
    it("accepts valid input", () => {
        expect(
            resetPasswordSchema.safeParse({
                ...base,
                newPassword: "StrongPass1",
                confirmPassword: "StrongPass1",
            }).success,
        ).toBe(true);
    });
});

// ─── changePasswordSchema ─────────────────────────────────────────────────────

describe("changePasswordSchema", () => {
    it("rejects when new password equals current", () => {
        const r = changePasswordSchema.safeParse({
            currentPassword: "OldPass1",
            newPassword: "OldPass1",
            confirmPassword: "OldPass1",
        });
        expect(r.success).toBe(false);
        if (!r.success) {
            const paths = r.error.issues.map((i) => i.path[0]);
            expect(paths).toContain("newPassword");
        }
    });
    it("rejects when confirmPassword does not match", () => {
        const r = changePasswordSchema.safeParse({
            currentPassword: "OldPass1",
            newPassword: "NewPass2",
            confirmPassword: "Mismatch2",
        });
        expect(r.success).toBe(false);
    });
    it("accepts valid change", () => {
        expect(
            changePasswordSchema.safeParse({
                currentPassword: "OldPass1",
                newPassword: "NewPass2",
                confirmPassword: "NewPass2",
            }).success,
        ).toBe(true);
    });
});
