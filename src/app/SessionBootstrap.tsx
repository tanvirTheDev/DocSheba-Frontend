import { useEffect, useRef, type ReactNode } from "react";
import { useAuthStore } from "@/auth/store";
import { authApi } from "@/api/auth";
import { Sentry } from "./sentry";
import PageLoader from "@/components/PageLoader";

interface Props {
    children: ReactNode;
}

/**
 * On first mount we attempt a silent session bootstrap:
 *   - If a refresh token is present, hit /auth/me (axios will refresh on 401).
 *   - On success, hydrate user; on failure, clear store and continue.
 * Render a PageLoader until that completes so route guards don't flash.
 */
export default function SessionBootstrap({ children }: Props) {
    const bootstrapped = useAuthStore((s) => s.bootstrapped);
    const setUser = useAuthStore((s) => s.setUser);
    const setBootstrapped = useAuthStore((s) => s.setBootstrapped);
    const clear = useAuthStore((s) => s.clear);
    const refreshToken = useAuthStore((s) => s.refreshToken);
    const ran = useRef(false);

    useEffect(() => {
        if (ran.current) return;
        ran.current = true;

        if (!refreshToken) {
            setBootstrapped(true);
            return;
        }

        authApi
            .me()
            .then((user) => {
                setUser(user);
                Sentry.setUser({ id: user.id, role: user.role });
            })
            .catch(() => clear())
            .finally(() => setBootstrapped(true));
    }, [refreshToken, setUser, setBootstrapped, clear]);

    if (!bootstrapped) return <PageLoader />;
    return <>{children}</>;
}
