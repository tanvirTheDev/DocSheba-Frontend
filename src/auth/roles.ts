import type { Role } from "@/types/role";

export const ROLE_HOME: Record<Role, string> = {
    PATIENT: "/portal",
    DOCTOR: "/dashboard",
    DOCTOR_ASSISTANT: "/dashboard",
    ADMIN: "/clinic",
    SUPER_ADMIN: "/admin",
};

export const homePathFor = (role: Role | undefined | null): string =>
    role ? ROLE_HOME[role] : "/login";

export const hasRole = (role: Role | undefined, allowed: readonly Role[]): boolean =>
    Boolean(role && allowed.includes(role));
