/**
 * English UI strings.
 * All user-visible copy lives here so switching to react-i18next (Phase 10)
 * is a single-file replacement rather than a codebase search-and-replace.
 *
 * Usage:  import { t } from "@/lib/i18n/en";
 *         <Typography>{t.common.save}</Typography>
 */

export const t = {
    common: {
        save: "Save",
        cancel: "Cancel",
        delete: "Delete",
        edit: "Edit",
        add: "Add",
        create: "Create",
        update: "Update",
        confirm: "Confirm",
        close: "Close",
        search: "Search",
        filter: "Filter",
        clear: "Clear",
        loading: "Loading…",
        saving: "Saving…",
        noResults: "No results found.",
        tryAgain: "Try again",
        back: "Back",
        next: "Next",
        submit: "Submit",
        yes: "Yes",
        no: "No",
        or: "or",
        optional: "optional",
        required: "required",
        viewAll: "View all",
        viewDetails: "View details",
        actions: "Actions",
        status: "Status",
        date: "Date",
        time: "Time",
        name: "Name",
        email: "Email",
        phone: "Phone",
        address: "Address",
        notes: "Notes",
        unknown: "Unknown",
        na: "N/A",
    },

    auth: {
        signIn: "Sign in",
        signOut: "Sign out",
        register: "Create account",
        forgotPassword: "Forgot password?",
        resetPassword: "Reset password",
        changePassword: "Change password",
        verifyPhone: "Verify phone",
        sessionExpired: "Your session has expired. Please sign in again.",
    },

    appointment: {
        title: "Appointment",
        plural: "Appointments",
        bookNew: "Book appointment",
        serialNo: "Serial #",
        chiefComplaint: "Chief complaint",
        status: {
            PENDING: "Pending",
            CONFIRMED: "Confirmed",
            IN_PROGRESS: "In Progress",
            COMPLETED: "Completed",
            CANCELLED: "Cancelled",
        },
        serviceType: {
            IN_PERSON: "In Person",
            VIDEO_CALL: "Video Call",
            AUDIO_CALL: "Audio Call",
            CHAT: "Chat",
            HOME_VISIT: "Home Visit",
            REPORT_REVIEW: "Report Review",
        },
    },

    prescription: {
        title: "Prescription",
        plural: "Prescriptions",
        new: "New prescription",
        finalize: "Finalize",
        print: "Print",
        status: {
            DRAFT: "Draft",
            FINALIZED: "Finalized",
            PRINTED: "Printed",
        },
    },

    payment: {
        status: {
            PENDING: "Pending",
            PAID: "Paid",
            FAILED: "Failed",
            REFUNDED: "Refunded",
        },
        method: {
            CASH: "Cash",
            BKASH: "bKash",
            NAGAD: "Nagad",
            ROCKET: "Rocket",
            CARD: "Card",
        },
    },

    subscription: {
        status: {
            ACTIVE: "Active",
            EXPIRED: "Expired",
            CANCELLED: "Cancelled",
            TRIAL: "Trial",
            PAST_DUE: "Past Due",
        },
        cycle: {
            MONTHLY: "Monthly",
            YEARLY: "Yearly",
        },
        tier: {
            FREE: "Free",
            BASIC: "Basic",
            PROFESSIONAL: "Professional",
            ENTERPRISE: "Enterprise",
        },
    },

    patient: {
        title: "Patient",
        plural: "Patients",
        profile: "Patient profile",
    },

    doctor: {
        title: "Doctor",
        plural: "Doctors",
        profile: "Doctor profile",
        services: "Services & Fees",
        availability: "Availability",
    },

    nav: {
        dashboard: "Dashboard",
        appointments: "Appointments",
        prescriptions: "Prescriptions",
        templates: "Templates",
        schedule: "Schedule",
        patients: "Patients",
        profile: "Profile",
        fees: "Fees & Services",
        assistants: "Assistants",
        staff: "Staff",
        referrals: "Referrals",
        reports: "Reports",
        plans: "SaaS Plans",
        tenants: "Tenants",
        invoices: "Invoices",
        auditLogs: "Audit Logs",
        account: "Account",
    },

    errors: {
        generic: "Something went wrong. Please try again.",
        network: "Network error — check your connection.",
        notFound: "This record no longer exists.",
        forbidden: "You don't have permission to do that.",
    },

    confirmDialog: {
        defaultTitle: "Are you sure?",
        defaultMessage: "This action cannot be undone.",
        confirmLabel: "Confirm",
        cancelLabel: "Cancel",
    },

    table: {
        rowsPerPage: "Rows per page",
        of: "of",
        emptyMessage: "No records to display.",
    },
} as const;
