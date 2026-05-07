import { useAuthStore } from "@/auth/store";
import { hasRole as checkRole } from "@/auth/roles";
import type { Role } from "@/types/role";

/**
 * Convenience hook — wraps the auth Zustand store with derived helpers.
 * Components should import from here rather than directly from the store
 * so we only need to update one import if the store shape changes.
 */
export function useAuth() {
    const user = useAuthStore((s) => s.user);
    const accessToken = useAuthStore((s) => s.accessToken);
    const refreshToken = useAuthStore((s) => s.refreshToken);
    const setSession = useAuthStore((s) => s.setSession);
    const setUser = useAuthStore((s) => s.setUser);
    const clear = useAuthStore((s) => s.clear);

    const isAuthenticated = Boolean(user && (accessToken || refreshToken));
    const isVerified = Boolean(user?.verified);
    const isActive = user?.status === "ACTIVE";

    /** True if the authed user has at least one of the given roles */
    const hasRole = (...roles: Role[]) => checkRole(user?.role, roles);

    return {
        user,
        isAuthenticated,
        isVerified,
        isActive,
        hasRole,
        setSession,
        setUser,
        clear,
    };
}
