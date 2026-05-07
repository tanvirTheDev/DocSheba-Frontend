/**
 * StatusChip — maps every Prisma enum value to a coloured MUI Chip.
 *
 * Supports:
 *   AppointmentStatus | PaymentStatus | PrescriptionStatus
 *   SubscriptionStatus | AccountStatus | ServiceType
 */

import { Chip, type ChipProps } from "@mui/material";
import type { AppointmentStatus, PaymentStatus, PrescriptionStatus, SubscriptionStatus, ServiceType } from "@/types/enums";
import type { AccountStatus } from "@/types/role";

// ─── Colour maps ───────────────────────────────────────────────────────────────

type ChipColor = ChipProps["color"];

const APPOINTMENT_COLORS: Record<AppointmentStatus, ChipColor> = {
    PENDING: "warning",
    CONFIRMED: "info",
    IN_PROGRESS: "primary",
    COMPLETED: "success",
    CANCELLED: "error",
};

const PAYMENT_COLORS: Record<PaymentStatus, ChipColor> = {
    PENDING: "warning",
    PAID: "success",
    FAILED: "error",
    REFUNDED: "default",
};

const PRESCRIPTION_COLORS: Record<PrescriptionStatus, ChipColor> = {
    DRAFT: "warning",
    FINALIZED: "success",
    PRINTED: "default",
};

const SUBSCRIPTION_COLORS: Record<SubscriptionStatus, ChipColor> = {
    ACTIVE: "success",
    TRIAL: "info",
    PAST_DUE: "warning",
    EXPIRED: "error",
    CANCELLED: "default",
};

const ACCOUNT_COLORS: Record<AccountStatus, ChipColor> = {
    PENDING: "warning",
    ACTIVE: "success",
    INACTIVE: "default",
    SUSPENDED: "error",
};

const SERVICE_COLORS: Record<ServiceType, ChipColor> = {
    IN_PERSON: "primary",
    VIDEO_CALL: "info",
    AUDIO_CALL: "info",
    CHAT: "default",
    HOME_VISIT: "secondary",
    REPORT_REVIEW: "secondary",
};

// ─── Label maps ───────────────────────────────────────────────────────────────

const APPOINTMENT_LABELS: Record<AppointmentStatus, string> = {
    PENDING: "Pending",
    CONFIRMED: "Confirmed",
    IN_PROGRESS: "In Progress",
    COMPLETED: "Completed",
    CANCELLED: "Cancelled",
};

const PAYMENT_LABELS: Record<PaymentStatus, string> = {
    PENDING: "Pending",
    PAID: "Paid",
    FAILED: "Failed",
    REFUNDED: "Refunded",
};

const PRESCRIPTION_LABELS: Record<PrescriptionStatus, string> = {
    DRAFT: "Draft",
    FINALIZED: "Finalized",
    PRINTED: "Printed",
};

const SUBSCRIPTION_LABELS: Record<SubscriptionStatus, string> = {
    ACTIVE: "Active",
    TRIAL: "Trial",
    PAST_DUE: "Past Due",
    EXPIRED: "Expired",
    CANCELLED: "Cancelled",
};

const ACCOUNT_LABELS: Record<AccountStatus, string> = {
    PENDING: "Pending",
    ACTIVE: "Active",
    INACTIVE: "Inactive",
    SUSPENDED: "Suspended",
};

const SERVICE_LABELS: Record<ServiceType, string> = {
    IN_PERSON: "In Person",
    VIDEO_CALL: "Video Call",
    AUDIO_CALL: "Audio Call",
    CHAT: "Chat",
    HOME_VISIT: "Home Visit",
    REPORT_REVIEW: "Report Review",
};

// ─── Union type + variant helper ──────────────────────────────────────────────

type AnyStatus =
    | AppointmentStatus
    | PaymentStatus
    | PrescriptionStatus
    | SubscriptionStatus
    | AccountStatus
    | ServiceType;

function resolveColorAndLabel(value: AnyStatus): { color: ChipColor; label: string } {
    // AppointmentStatus
    if (value in APPOINTMENT_COLORS) {
        return {
            color: APPOINTMENT_COLORS[value as AppointmentStatus],
            label: APPOINTMENT_LABELS[value as AppointmentStatus],
        };
    }
    // PaymentStatus
    if (value in PAYMENT_COLORS) {
        return {
            color: PAYMENT_COLORS[value as PaymentStatus],
            label: PAYMENT_LABELS[value as PaymentStatus],
        };
    }
    // PrescriptionStatus
    if (value in PRESCRIPTION_COLORS) {
        return {
            color: PRESCRIPTION_COLORS[value as PrescriptionStatus],
            label: PRESCRIPTION_LABELS[value as PrescriptionStatus],
        };
    }
    // SubscriptionStatus
    if (value in SUBSCRIPTION_COLORS) {
        return {
            color: SUBSCRIPTION_COLORS[value as SubscriptionStatus],
            label: SUBSCRIPTION_LABELS[value as SubscriptionStatus],
        };
    }
    // AccountStatus
    if (value in ACCOUNT_COLORS) {
        return {
            color: ACCOUNT_COLORS[value as AccountStatus],
            label: ACCOUNT_LABELS[value as AccountStatus],
        };
    }
    // ServiceType
    if (value in SERVICE_COLORS) {
        return {
            color: SERVICE_COLORS[value as ServiceType],
            label: SERVICE_LABELS[value as ServiceType],
        };
    }
    return { color: "default", label: value };
}

// ─── Public component ─────────────────────────────────────────────────────────

interface StatusChipProps extends Omit<ChipProps, "color" | "label"> {
    value: AnyStatus | null | undefined;
    /** Override the display label */
    label?: string;
}

export default function StatusChip({ value, label, size = "small", ...rest }: StatusChipProps) {
    if (!value) return null;
    const { color, label: defaultLabel } = resolveColorAndLabel(value);
    return (
        <Chip
            label={label ?? defaultLabel}
            color={color}
            size={size}
            variant="filled"
            {...rest}
        />
    );
}
