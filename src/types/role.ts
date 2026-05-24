/**
 * Mirrors `enum Role` + `enum AccountStatus` in the Prisma schema.
 * Also matches the shape returned by GET /auth/me.
 * Source: ../DocSheba-backend/prisma/schema.prisma
 *         ../DocSheba-backend/src/modules/auth/service.ts (getMeService)
 */

export const ROLES = [
    "PATIENT",
    "DOCTOR",
    "DOCTOR_ASSISTANT",
    "ADMIN",
    "SUPER_ADMIN",
] as const;

export type Role = (typeof ROLES)[number];

export const ACCOUNT_STATUSES = [
    "PENDING",
    "ACTIVE",
    "INACTIVE",
    "SUSPENDED",
] as const;

export type AccountStatus = (typeof ACCOUNT_STATUSES)[number];

/** Shape returned by GET /auth/me and embedded in login response */
export interface AuthUser {
    id: string;
    name: string;
    phone: string; // primary identifier — always present
    email: string | null; // optional secondary identifier
    role: Role;
    verified: boolean;
    status: AccountStatus;
    assistantId?: string | null;
    createdAt?: string; // ISO string — present in /me, optional elsewhere
}
