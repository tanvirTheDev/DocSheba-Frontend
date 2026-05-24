import { lazy, Suspense } from "react";
import { createBrowserRouter } from "react-router-dom";
import PublicLayout from "@/layouts/PublicLayout";
import AppLayout from "@/layouts/AppLayout";
import LoginPage from "@/features/auth/pages/LoginPage";
import RegisterPage from "@/features/auth/pages/RegisterPage";
import ForgotPasswordPage from "@/features/auth/pages/ForgotPasswordPage";
import ResetPasswordPage from "@/features/auth/pages/ResetPasswordPage";
import VerifyPhonePage from "@/features/auth/pages/VerifyPhonePage";
import AccountSettingsPage from "@/pages/AccountSettingsPage";
import NotFoundPage from "@/pages/NotFoundPage";
import RootRedirect from "@/pages/RootRedirect";
import RequireAuth from "@/auth/RequireAuth";
import RedirectIfAuthed from "@/auth/RedirectIfAuthed";
import PageLoader from "@/components/PageLoader";

// Phase 6 — Prescription builder (lazy-loaded)
const PrescriptionBuilderPage = lazy(() =>
    import("@/features/prescription/pages/PrescriptionBuilderPage"),
);
const DoctorPrescriptionsPage = lazy(() =>
    import("@/features/prescription/pages/DoctorPrescriptionsPage"),
);
const PrescriptionPrintPage = lazy(() =>
    import("@/features/prescription/pages/PrescriptionPrintPage"),
);

// Phase 7 — Templates & Drug Catalogue (lazy-loaded)
const TemplatesPage = lazy(() =>
    import("@/features/templates/pages/TemplatesPage"),
);
const DrugCataloguePage = lazy(() =>
    import("@/features/drug-catalogue/pages/DrugCataloguePage"),
);

// Phase 9 — Super Admin (lazy-loaded)
const AdminDashboard = lazy(() => import("@/features/admin/pages/AdminDashboard"));
const PlansPage = lazy(() => import("@/features/admin/pages/PlansPage"));
const TenantsPage = lazy(() => import("@/features/admin/pages/TenantsPage"));
const InvoicesPage = lazy(() => import("@/features/admin/pages/InvoicesPage"));
const AuditLogsPage = lazy(() => import("@/features/admin/pages/AuditLogsPage"));

// Phase 8 — Clinic Admin (lazy-loaded)
const ClinicDashboard = lazy(() => import("@/features/clinic/pages/ClinicDashboard"));
const StaffPage = lazy(() => import("@/features/clinic/pages/StaffPage"));
const ClinicPatientsPage = lazy(() => import("@/features/clinic/pages/PatientsPage"));
const ClinicAppointmentsPage = lazy(() => import("@/features/clinic/pages/ClinicAppointmentsPage"));
const ReferralAgentsPage = lazy(() => import("@/features/clinic/pages/ReferralAgentsPage"));
const ReferralsLedgerPage = lazy(() => import("@/features/clinic/pages/ReferralsLedgerPage"));
const ClinicReportsPage = lazy(() => import("@/features/clinic/pages/ClinicReportsPage"));

// Phase 5 — Doctor dashboard (lazy-loaded)
const DoctorDashboard = lazy(() => import("@/pages/dashboard/DoctorDashboard"));
const DoctorProfilePage = lazy(() =>
    import("@/features/doctor/pages/DoctorProfilePage"),
);
const DoctorServicesPage = lazy(() =>
    import("@/features/doctor/pages/DoctorServicesPage"),
);
const DoctorAppointmentsPage = lazy(() =>
    import("@/features/doctor/pages/DoctorAppointmentsPage"),
);
const DoctorAppointmentDetailPage = lazy(() =>
    import("@/features/doctor/pages/DoctorAppointmentDetailPage"),
);
const DoctorSchedulePage = lazy(() =>
    import("@/features/doctor/pages/DoctorSchedulePage"),
);

// Phase 4 — Patient portal (lazy-loaded)
const PortalDashboard = lazy(() => import("@/pages/portal/PortalDashboard"));
const AppointmentsPage = lazy(() =>
    import("@/features/appointments/pages/AppointmentsPage"),
);
const AppointmentDetailPage = lazy(() =>
    import("@/features/appointments/pages/AppointmentDetailPage"),
);
const BookAppointmentPage = lazy(() =>
    import("@/features/appointments/pages/BookAppointmentPage"),
);
const PatientProfilePage = lazy(() =>
    import("@/features/patient/pages/PatientProfilePage"),
);
const PatientPrescriptionsPage = lazy(() =>
    import("@/features/patient/pages/PatientPrescriptionsPage"),
);

// Dev-only component catalogue — tree-shaken in production builds
const ComponentsPage = lazy(() =>
    import("@/pages/internal/ComponentsPage"),
);

const loader = <PageLoader />;

export const router = createBrowserRouter([
    { path: "/", element: <RootRedirect /> },

    // ── Public auth pages (redirect away if already signed in) ──────────────
    {
        element: (
            <RedirectIfAuthed>
                <PublicLayout />
            </RedirectIfAuthed>
        ),
        children: [
            { path: "/login", element: <LoginPage /> },
            { path: "/register", element: <RegisterPage /> },
            { path: "/forgot-password", element: <ForgotPasswordPage /> },
            { path: "/reset-password", element: <ResetPasswordPage /> },
            { path: "/verify-phone", element: <VerifyPhonePage /> },
        ],
    },

    // ── Authenticated app shell ──────────────────────────────────────────────
    {
        element: (
            <RequireAuth>
                <AppLayout />
            </RequireAuth>
        ),
        children: [
            // ── Phase 5 — Doctor Dashboard ────────────────────────────────
            {
                element: (
                    <RequireAuth roles={["DOCTOR", "DOCTOR_ASSISTANT"]} />
                ),
                children: [
                    {
                        path: "/dashboard",
                        element: (
                            <Suspense fallback={loader}>
                                <DoctorDashboard />
                            </Suspense>
                        ),
                    },
                    {
                        path: "/dashboard/profile",
                        element: (
                            <Suspense fallback={loader}>
                                <DoctorProfilePage />
                            </Suspense>
                        ),
                    },
                    {
                        path: "/dashboard/services",
                        element: (
                            <Suspense fallback={loader}>
                                <DoctorServicesPage />
                            </Suspense>
                        ),
                    },
                    {
                        path: "/dashboard/appointments",
                        element: (
                            <Suspense fallback={loader}>
                                <DoctorAppointmentsPage />
                            </Suspense>
                        ),
                    },
                    {
                        path: "/dashboard/appointments/:id",
                        element: (
                            <Suspense fallback={loader}>
                                <DoctorAppointmentDetailPage />
                            </Suspense>
                        ),
                    },
                    {
                        path: "/dashboard/schedule",
                        element: (
                            <Suspense fallback={loader}>
                                <DoctorSchedulePage />
                            </Suspense>
                        ),
                    },
                    // Phase 6 — Prescription builder
                    {
                        path: "/dashboard/prescriptions",
                        element: (
                            <Suspense fallback={loader}>
                                <DoctorPrescriptionsPage />
                            </Suspense>
                        ),
                    },
                    {
                        path: "/dashboard/prescriptions/:id",
                        element: (
                            <Suspense fallback={loader}>
                                <PrescriptionBuilderPage />
                            </Suspense>
                        ),
                    },
                    {
                        path: "/dashboard/prescriptions/:id/print",
                        element: (
                            <Suspense fallback={loader}>
                                <PrescriptionPrintPage />
                            </Suspense>
                        ),
                    },
                    // Phase 7 — Templates
                    {
                        path: "/dashboard/templates",
                        element: (
                            <Suspense fallback={loader}>
                                <TemplatesPage />
                            </Suspense>
                        ),
                    },
                ],
            },

            // ── Phase 4 — Patient Portal ──────────────────────────────────
            {
                element: <RequireAuth roles={["PATIENT"]} />,
                children: [
                    {
                        path: "/portal",
                        element: (
                            <Suspense fallback={loader}>
                                <PortalDashboard />
                            </Suspense>
                        ),
                    },
                    {
                        path: "/portal/appointments",
                        element: (
                            <Suspense fallback={loader}>
                                <AppointmentsPage />
                            </Suspense>
                        ),
                    },
                    {
                        path: "/portal/appointments/:id",
                        element: (
                            <Suspense fallback={loader}>
                                <AppointmentDetailPage />
                            </Suspense>
                        ),
                    },
                    {
                        path: "/portal/book",
                        element: (
                            <Suspense fallback={loader}>
                                <BookAppointmentPage />
                            </Suspense>
                        ),
                    },
                    {
                        path: "/portal/profile",
                        element: (
                            <Suspense fallback={loader}>
                                <PatientProfilePage />
                            </Suspense>
                        ),
                    },
                    {
                        path: "/portal/prescriptions",
                        element: (
                            <Suspense fallback={loader}>
                                <PatientPrescriptionsPage />
                            </Suspense>
                        ),
                    },
                ],
            },

            // ── Phase 8 — Clinic Admin ─────────────────────────────────────
            {
                element: <RequireAuth roles={["ADMIN", "SUPER_ADMIN"]} />,
                children: [
                    { path: "/clinic", element: <Suspense fallback={loader}><ClinicDashboard /></Suspense> },
                    { path: "/clinic/staff", element: <Suspense fallback={loader}><StaffPage /></Suspense> },
                    { path: "/clinic/patients", element: <Suspense fallback={loader}><ClinicPatientsPage /></Suspense> },
                    { path: "/clinic/appointments", element: <Suspense fallback={loader}><ClinicAppointmentsPage /></Suspense> },
                    { path: "/clinic/referral-agents", element: <Suspense fallback={loader}><ReferralAgentsPage /></Suspense> },
                    { path: "/clinic/referrals", element: <Suspense fallback={loader}><ReferralsLedgerPage /></Suspense> },
                    { path: "/clinic/reports", element: <Suspense fallback={loader}><ClinicReportsPage /></Suspense> },
                ],
            },

            // ── Phase 7 — Drug Catalogue (ADMIN/SUPER_ADMIN) ───────────────
            {
                element: <RequireAuth roles={["ADMIN", "SUPER_ADMIN"]} />,
                children: [
                    {
                        path: "/admin/drugs",
                        element: (
                            <Suspense fallback={loader}>
                                <DrugCataloguePage />
                            </Suspense>
                        ),
                    },
                    {
                        path: "/clinic/drugs",
                        element: (
                            <Suspense fallback={loader}>
                                <DrugCataloguePage />
                            </Suspense>
                        ),
                    },
                ],
            },

            // ── Phase 9 — Super Admin control plane ────────────────────────
            {
                element: <RequireAuth roles={["SUPER_ADMIN", "ADMIN"]} />,
                children: [
                    {
                        path: "/admin",
                        element: (
                            <Suspense fallback={loader}>
                                <AdminDashboard />
                            </Suspense>
                        ),
                    },
                    {
                        path: "/admin/plans",
                        element: (
                            <Suspense fallback={loader}>
                                <PlansPage />
                            </Suspense>
                        ),
                    },
                    {
                        path: "/admin/tenants",
                        element: (
                            <Suspense fallback={loader}>
                                <TenantsPage />
                            </Suspense>
                        ),
                    },
                    {
                        path: "/admin/invoices",
                        element: (
                            <Suspense fallback={loader}>
                                <InvoicesPage />
                            </Suspense>
                        ),
                    },
                    {
                        path: "/admin/audit-logs",
                        element: (
                            <Suspense fallback={loader}>
                                <AuditLogsPage />
                            </Suspense>
                        ),
                    },
                ],
            },

            // ── Phase 2 — Account settings (all roles) ─────────────────────
            { path: "/account", element: <AccountSettingsPage /> },

            // ── Phase 3 — Dev-only component catalogue ──────────────────────
            ...(import.meta.env.DEV
                ? [
                      {
                          path: "/internal/components",
                          element: (
                              <Suspense fallback={loader}>
                                  <ComponentsPage />
                              </Suspense>
                          ),
                      },
                  ]
                : []),
        ],
    },

    { path: "*", element: <NotFoundPage /> },
]);
