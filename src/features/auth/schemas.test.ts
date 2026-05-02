import { loginSchema, registerSchema, resetPasswordSchema } from "./schemas";

describe("auth schemas", () => {
    it("login: rejects bad email and short password", () => {
        const r = loginSchema.safeParse({ email: "bad", password: "123" });
        expect(r.success).toBe(false);
    });

    it("login: accepts valid input", () => {
        const r = loginSchema.safeParse({
            email: "doc@example.com",
            password: "secret123",
        });
        expect(r.success).toBe(true);
    });

    it("register: enforces matching passwords", () => {
        const r = registerSchema.safeParse({
            name: "Jane Doe",
            email: "jane@example.com",
            phone: "",
            password: "12345678",
            confirmPassword: "different",
        });
        expect(r.success).toBe(false);
    });

    it("reset: enforces matching new passwords", () => {
        const r = resetPasswordSchema.safeParse({
            email: "jane@example.com",
            code: "1234",
            newPassword: "12345678",
            confirmPassword: "12345677",
        });
        expect(r.success).toBe(false);
    });
});
