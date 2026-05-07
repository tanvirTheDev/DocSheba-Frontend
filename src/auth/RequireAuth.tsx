import { Navigate, Outlet, useLocation } from "react-router-dom";
import { type ReactNode } from "react";
import { useAuthStore } from "./store";
import { hasRole, homePathFor } from "./roles";
import type { Role } from "@/types/role";

interface Props {
    /** Restrict access to a subset of roles. Omit to allow any authenticated user. */
    roles?: readonly Role[];
    /**
     * When used as a wrapper component, pass children.
     * When used as a React Router layout route element (no children), renders <Outlet />.
     */
    children?: ReactNode;
}

export default function RequireAuth({ roles, children }: Props) {
    const user = useAuthStore((s) => s.user);
    const accessToken = useAuthStore((s) => s.accessToken);
    const refreshToken = useAuthStore((s) => s.refreshToken);
    const location = useLocation();

    const isAuthed = Boolean(user && (accessToken || refreshToken));

    if (!isAuthed) {
        const next = encodeURIComponent(location.pathname + location.search);
        return <Navigate to={`/login?next=${next}`} replace />;
    }

    if (roles && !hasRole(user?.role, roles)) {
        return <Navigate to={homePathFor(user?.role)} replace />;
    }

    return <>{children ?? <Outlet />}</>;
}
