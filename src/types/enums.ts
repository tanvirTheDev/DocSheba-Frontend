/**
 * Frontend mirrors of every Prisma enum used in status/badge UI.
 * Source: ../DocSheba-backend/prisma/schema.prisma
 * Keep in sync when the backend adds new enum values.
 */

export const AppointmentStatus = [
    "PENDING",
    "CONFIRMED",
    "IN_PROGRESS",
    "COMPLETED",
    "CANCELLED",
] as const;
export type AppointmentStatus = (typeof AppointmentStatus)[number];

export const PaymentStatus = [
    "PENDING",
    "PAID",
    "FAILED",
    "REFUNDED",
] as const;
export type PaymentStatus = (typeof PaymentStatus)[number];

export const PaymentMethod = [
    "CASH",
    "BKASH",
    "NAGAD",
    "ROCKET",
    "CARD",
] as const;
export type PaymentMethod = (typeof PaymentMethod)[number];

export const PrescriptionStatus = ["DRAFT", "FINALIZED", "PRINTED"] as const;
export type PrescriptionStatus = (typeof PrescriptionStatus)[number];

export const DurationUnit = ["DAYS", "WEEKS", "MONTHS", "YEARS"] as const;
export type DurationUnit = (typeof DurationUnit)[number];

export const SubscriptionStatus = [
    "ACTIVE",
    "EXPIRED",
    "CANCELLED",
    "TRIAL",
    "PAST_DUE",
] as const;
export type SubscriptionStatus = (typeof SubscriptionStatus)[number];

export const ServiceType = [
    "IN_PERSON",
    "VIDEO_CALL",
    "AUDIO_CALL",
    "CHAT",
    "HOME_VISIT",
    "REPORT_REVIEW",
] as const;
export type ServiceType = (typeof ServiceType)[number];

export const DrugForm = [
    "TABLET",
    "CAPSULE",
    "SYRUP",
    "INJECTION",
    "INHALER",
    "DROP",
    "CREAM",
    "SUPPOSITORY",
    "PATCH",
    "OTHER",
] as const;
export type DrugForm = (typeof DrugForm)[number];

export const PlanTier = [
    "FREE",
    "BASIC",
    "PROFESSIONAL",
    "ENTERPRISE",
] as const;
export type PlanTier = (typeof PlanTier)[number];

export const BillingCycle = ["MONTHLY", "YEARLY"] as const;
export type BillingCycle = (typeof BillingCycle)[number];

export const ReferralAgentType = [
    "MARKETING_OFFICER",
    "CLINIC_MANAGER",
    "EXTERNAL_AGENT",
    "DOCTOR",
    "OTHER",
] as const;
export type ReferralAgentType = (typeof ReferralAgentType)[number];

export const CommissionType = ["FLAT", "PERCENTAGE", "NONE"] as const;
export type CommissionType = (typeof CommissionType)[number];

export const AuditAction = ["CREATE", "UPDATE", "DELETE", "LOGIN", "PRINT"] as const;
export type AuditAction = (typeof AuditAction)[number];
