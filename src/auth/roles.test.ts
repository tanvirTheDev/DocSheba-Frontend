import { homePathFor, hasRole } from "./roles";

describe("auth/roles", () => {
    it("routes each role to its home", () => {
        expect(homePathFor("PATIENT")).toBe("/portal");
        expect(homePathFor("DOCTOR")).toBe("/dashboard");
        expect(homePathFor("DOCTOR_ASSISTANT")).toBe("/dashboard");
        expect(homePathFor("ADMIN")).toBe("/clinic");
        expect(homePathFor("SUPER_ADMIN")).toBe("/admin");
    });

    it("falls back to /login when role is missing", () => {
        expect(homePathFor(null)).toBe("/login");
        expect(homePathFor(undefined)).toBe("/login");
    });

    it("hasRole returns false for missing role and true for allowed", () => {
        expect(hasRole(undefined, ["DOCTOR"])).toBe(false);
        expect(hasRole("DOCTOR", ["DOCTOR", "ADMIN"])).toBe(true);
        expect(hasRole("PATIENT", ["DOCTOR", "ADMIN"])).toBe(false);
    });
});
