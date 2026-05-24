/**
 * Role-filtered navigation configuration.
 * Each item maps to a route + MUI icon name.
 * The sidebar reads this list and filters by the current user's role.
 */

import type { Role } from "@/types/role";

export interface NavItem {
    /** Route path */
    path: string;
    /** Display label (matches t.nav keys) */
    label: string;
    /** MUI icon component name — imported lazily by the sidebar */
    icon: string;
    /** Which roles can see this item. Empty = all authenticated roles. */
    roles: Role[];
    /** Optional nested children (max 1 level deep) */
    children?: Omit<NavItem, "children" | "roles">[];
}

export const NAV_ITEMS: NavItem[] = [
    // ── Patient Portal ──────────────────────────────────────────────────────
    {
        path: "/portal",
        label: "Dashboard",
        icon: "Dashboard",
        roles: ["PATIENT"],
    },
    {
        path: "/portal/appointments",
        label: "Appointments",
        icon: "CalendarMonth",
        roles: ["PATIENT"],
    },
    {
        path: "/portal/prescriptions",
        label: "Prescriptions",
        icon: "Description",
        roles: ["PATIENT"],
    },
    {
        path: "/portal/profile",
        label: "Profile",
        icon: "AccountCircle",
        roles: ["PATIENT"],
    },

    // ── Doctor / Assistant ───────────────────────────────────────────────────
    {
        path: "/dashboard",
        label: "Dashboard",
        icon: "Dashboard",
        roles: ["DOCTOR", "DOCTOR_ASSISTANT"],
    },
    {
        path: "/dashboard/appointments",
        label: "Appointments",
        icon: "CalendarMonth",
        roles: ["DOCTOR", "DOCTOR_ASSISTANT"],
    },
    {
        path: "/dashboard/prescriptions",
        label: "Prescriptions",
        icon: "Description",
        roles: ["DOCTOR", "DOCTOR_ASSISTANT"],
    },
    {
        path: "/dashboard/templates",
        label: "Templates",
        icon: "LibraryBooks",
        roles: ["DOCTOR", "DOCTOR_ASSISTANT"],
    },
    {
        path: "/dashboard/schedule",
        label: "Schedule",
        icon: "EventNote",
        roles: ["DOCTOR"],
    },
    {
        path: "/dashboard/patients",
        label: "Patients",
        icon: "People",
        roles: ["DOCTOR", "DOCTOR_ASSISTANT"],
    },
    {
        path: "/dashboard/profile",
        label: "Profile",
        icon: "MedicalInformation",
        roles: ["DOCTOR"],
    },
    {
        path: "/dashboard/services",
        label: "Fees & Services",
        icon: "Payments",
        roles: ["DOCTOR"],
    },

    // ── Clinic Admin ─────────────────────────────────────────────────────────
    {
        path: "/clinic",
        label: "Dashboard",
        icon: "Dashboard",
        roles: ["ADMIN"],
    },
    {
        path: "/clinic/appointments",
        label: "Appointments",
        icon: "CalendarMonth",
        roles: ["ADMIN"],
    },
    {
        path: "/clinic/staff",
        label: "Staff",
        icon: "Badge",
        roles: ["ADMIN"],
    },
    {
        path: "/clinic/patients",
        label: "Patients",
        icon: "People",
        roles: ["ADMIN"],
    },
    {
        path: "/clinic/referral-agents",
        label: "Referral Agents",
        icon: "Badge",
        roles: ["ADMIN"],
    },
    {
        path: "/clinic/referrals",
        label: "Referrals",
        icon: "Share",
        roles: ["ADMIN"],
    },
    {
        path: "/clinic/drugs",
        label: "Drug Catalogue",
        icon: "Medication",
        roles: ["ADMIN"],
    },
    {
        path: "/clinic/reports",
        label: "Reports",
        icon: "BarChart",
        roles: ["ADMIN"],
    },

    // ── Super Admin ───────────────────────────────────────────────────────────
    {
        path: "/admin",
        label: "Dashboard",
        icon: "Dashboard",
        roles: ["SUPER_ADMIN"],
    },
    {
        path: "/admin/plans",
        label: "SaaS Plans",
        icon: "Layers",
        roles: ["SUPER_ADMIN"],
    },
    {
        path: "/admin/tenants",
        label: "Tenants",
        icon: "Business",
        roles: ["SUPER_ADMIN"],
    },
    {
        path: "/admin/invoices",
        label: "Invoices",
        icon: "Receipt",
        roles: ["SUPER_ADMIN"],
    },
    {
        path: "/admin/drugs",
        label: "Drug Catalogue",
        icon: "Medication",
        roles: ["SUPER_ADMIN"],
    },
    {
        path: "/admin/audit-logs",
        label: "Audit Logs",
        icon: "ManageSearch",
        roles: ["SUPER_ADMIN"],
    },
];

/** Return only items visible to the given role. */
export function navItemsForRole(role: Role): NavItem[] {
    return NAV_ITEMS.filter((item) => item.roles.includes(role));
}
