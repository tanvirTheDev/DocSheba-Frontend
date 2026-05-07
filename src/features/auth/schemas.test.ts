import {
    loginSchema,
    registerSchema,
    verifyEmailSchema,
    resetPasswordSchema,
    changePasswordSchema,
} from "./schemas";

// ─── loginSchema ──────────────────────────────────────────────────────────────

describe("loginSchema", () => {
    it("accepts valid credentials", () => {
        expect(loginSchema.safeParse({ email: "doc@clinic.com", password: "secret" }).success).toBe(true);
    });
    it("rejects invalid email", () => {
        expect(loginSchema.safeParse({ email: "bad", password: "x" }).success).toBe(false);
    });
    it("rejects empty password", () => {
        expect(loginSchema.safeParse({ email: "doc@clinic.com", password: "" }).success).toBe(false);
    });
});

// ─── registerSchema ───────────────────────────────────────────────────────────

describe("registerSchema — password rules (synced with backend)", () => {
    const base = { name: "Jane Doe", email: "jane@test.com", phone: "" };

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

describe("registerSchema — phone validation", () => {
    const base = { name: "Ali", email: "a@b.com", password: "StrongPass1", confirmPassword: "StrongPass1" };
    it("accepts empty phone", () => {
        expect(registerSchema.safeParse({ ...base, phone: "" }).success).toBe(true);
    });
    it("accepts valid BD phone with country code", () => {
        expect(registerSchema.safeParse({ ...base, phone: "+8801712345678" }).success).toBe(true);
    });
    it("rejects an invalid phone number", () => {
        expect(registerSchema.safeParse({ ...base, phone: "01234" }).success).toBe(false);
    });
});

// ─── verifyEmailSchema ────────────────────────────────────────────────────────

describe("verifyEmailSchema — OTP must be 6 digits", () => {
    it("rejects 4-digit codes (old behaviour)", () => {
        expect(verifyEmailSchema.safeParse({ email: "a@b.com", code: "1234" }).success).toBe(false);
    });
    it("rejects non-numeric codes", () => {
        expect(verifyEmailSchema.safeParse({ email: "a@b.com", code: "12345X" }).success).toBe(false);
    });
    it("accepts 6-digit numeric code", () => {
        expect(verifyEmailSchema.safeParse({ email: "a@b.com", code: "123456" }).success).toBe(true);
    });
});

// ─── resetPasswordSchema ──────────────────────────────────────────────────────

describe("resetPasswordSchema", () => {
    const base = { email: "a@b.com", code: "123456" };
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
