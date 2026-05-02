import { Navigate } from "react-router-dom";
import { useAuthStore } from "@/auth/store";
import { homePathFor } from "@/auth/roles";

/**
 * `/` resolves dynamically: signed-in users go to their role home,
 * everyone else lands on /login.
 */
export default function RootRedirect() {
    const user = useAuthStore((s) => s.user);
    return <Navigate to={user ? homePathFor(user.role) : "/login"} replace />;
}
