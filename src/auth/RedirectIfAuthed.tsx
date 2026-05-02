import { Navigate } from "react-router-dom";
import { type ReactNode } from "react";
import { useAuthStore } from "./store";
import { homePathFor } from "./roles";

interface Props {
    children: ReactNode;
}

/** Wrap the public auth pages so authed users go straight to their role home. */
export default function RedirectIfAuthed({ children }: Props) {
    const user = useAuthStore((s) => s.user);
    if (user) return <Navigate to={homePathFor(user.role)} replace />;
    return <>{children}</>;
}
