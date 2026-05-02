import { createBrowserRouter } from "react-router-dom";
import PublicLayout from "@/layouts/PublicLayout";
import AppLayout from "@/layouts/AppLayout";
import LoginPage from "@/features/auth/pages/LoginPage";
import RegisterPage from "@/features/auth/pages/RegisterPage";
import ForgotPasswordPage from "@/features/auth/pages/ForgotPasswordPage";
import ResetPasswordPage from "@/features/auth/pages/ResetPasswordPage";
import VerifyEmailPage from "@/features/auth/pages/VerifyEmailPage";
import DashboardPlaceholder from "@/pages/DashboardPlaceholder";
import NotFoundPage from "@/pages/NotFoundPage";
import RootRedirect from "@/pages/RootRedirect";
import RequireAuth from "@/auth/RequireAuth";
import RedirectIfAuthed from "@/auth/RedirectIfAuthed";

export const router = createBrowserRouter([
    { path: "/", element: <RootRedirect /> },

    // ── Public auth pages ────────────────────────────────────────────────────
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
            { path: "/verify-email", element: <VerifyEmailPage /> },
        ],
    },

    // ── Authenticated shell ──────────────────────────────────────────────────
    // Phase 1 stub: every role lands on the same placeholder. Phase 4-9 split
    // into /portal, /dashboard, /clinic, /admin per role.
    {
        element: (
            <RequireAuth>
                <AppLayout />
            </RequireAuth>
        ),
        children: [
            { path: "/portal", element: <DashboardPlaceholder /> },
            { path: "/dashboard", element: <DashboardPlaceholder /> },
            { path: "/clinic", element: <DashboardPlaceholder /> },
            { path: "/admin", element: <DashboardPlaceholder /> },
        ],
    },

    { path: "*", element: <NotFoundPage /> },
]);
