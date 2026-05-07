/**
 * RoleBadge — coloured Chip for a user Role.
 */

import { Chip, type ChipProps } from "@mui/material";
import type { Role } from "@/types/role";

const ROLE_COLORS: Record<Role, ChipProps["color"]> = {
    PATIENT: "default",
    DOCTOR: "primary",
    DOCTOR_ASSISTANT: "info",
    ADMIN: "secondary",
    SUPER_ADMIN: "error",
};

const ROLE_LABELS: Record<Role, string> = {
    PATIENT: "Patient",
    DOCTOR: "Doctor",
    DOCTOR_ASSISTANT: "Assistant",
    ADMIN: "Admin",
    SUPER_ADMIN: "Super Admin",
};

interface RoleBadgeProps extends Omit<ChipProps, "label" | "color" | "role"> {
    /** The user's Role enum value */
    userRole: Role | null | undefined;
}

export default function RoleBadge({ userRole, size = "small", ...rest }: RoleBadgeProps) {
    const role = userRole;
    if (!role) return null;
    return (
        <Chip
            label={ROLE_LABELS[role]}
            color={ROLE_COLORS[role]}
            size={size}
            variant="outlined"
            sx={{ fontWeight: 600, letterSpacing: "0.02em" }}
            {...rest}
        />
    );
}
