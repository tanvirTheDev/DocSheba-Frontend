import { friendlyAuthError } from "./authErrors";

describe("friendlyAuthError", () => {
    it("maps EMAIL_TAKEN to a readable message", () => {
        expect(friendlyAuthError("EMAIL_TAKEN")).toMatch(/already exists/i);
    });
    it("maps INVALID_CREDENTIALS correctly", () => {
        expect(friendlyAuthError("INVALID_CREDENTIALS")).toMatch(/incorrect/i);
    });
    it("maps EMAIL_NOT_VERIFIED with guidance", () => {
        expect(friendlyAuthError("EMAIL_NOT_VERIFIED")).toMatch(/verify your email/i);
    });
    it("maps ACCOUNT_SUSPENDED", () => {
        expect(friendlyAuthError("ACCOUNT_SUSPENDED")).toMatch(/suspended/i);
    });
    it("maps OTP_INVALID_OR_EXPIRED", () => {
        expect(friendlyAuthError("OTP_INVALID_OR_EXPIRED")).toMatch(/invalid or has expired/i);
    });
    it("maps CURRENT_PASSWORD_INCORRECT", () => {
        expect(friendlyAuthError("CURRENT_PASSWORD_INCORRECT")).toMatch(/current password/i);
    });
    it("passes through unknown messages unchanged", () => {
        expect(friendlyAuthError("Some random server message")).toBe("Some random server message");
    });
    it("returns fallback for undefined input", () => {
        expect(friendlyAuthError(undefined)).toMatch(/try again/i);
    });
});
