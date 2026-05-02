/**
 * Mirrors `enum Role` in the Prisma schema. Keep in sync if backend evolves.
 * Source: ../DocSheba-backend/prisma/schema.prisma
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

export interface AuthUser {
    id: string;
    name: string;
    email: string;
    phone: string | null;
    role: Role;
    verified: boolean;
    status: AccountStatus;
    assistantId: string | null;
}
