import { render, screen } from "@testing-library/react";
import { MemoryRouter, Routes, Route } from "react-router-dom";
import { ThemeProvider } from "@mui/material";
import { SnackbarProvider } from "notistack";
import RequireAuth from "./RequireAuth";
import { useAuthStore } from "./store";
import type { AuthUser } from "@/types/role";
import theme from "@/theme";

// ─── Helpers ──────────────────────────────────────────────────────────────────

const MOCK_USER: AuthUser = {
    id: "u1",
    name: "Dr. Test",
    phone: "+8801712345678",
    email: "doc@test.com",
    role: "DOCTOR",
    verified: true,
    status: "ACTIVE",
    assistantId: null,
};

function renderWithAuth(
    user: AuthUser | null,
    roles?: readonly import("@/types/role").Role[],
) {
    if (user) {
        useAuthStore.setState({
            user,
            accessToken: "tok",
            refreshToken: "rtok",
            bootstrapped: true,
        });
    } else {
        useAuthStore.setState({
            user: null,
            accessToken: null,
            refreshToken: null,
            bootstrapped: true,
        });
    }

    return render(
        <ThemeProvider theme={theme}>
            <SnackbarProvider>
                <MemoryRouter initialEntries={["/protected"]}>
                    <Routes>
                        <Route
                            path="/protected"
                            element={
                                <RequireAuth roles={roles}>
                                    <div>protected content</div>
                                </RequireAuth>
                            }
                        />
                        <Route path="/login" element={<div>login page</div>} />
                        <Route path="/dashboard" element={<div>doctor home</div>} />
                        <Route path="/clinic" element={<div>clinic home</div>} />
                    </Routes>
                </MemoryRouter>
            </SnackbarProvider>
        </ThemeProvider>,
    );
}

afterEach(() => {
    useAuthStore.setState({
        user: null,
        accessToken: null,
        refreshToken: null,
        bootstrapped: false,
    });
});

// ─── Tests ────────────────────────────────────────────────────────────────────

describe("RequireAuth", () => {
    it("renders children for an authenticated user with no role restriction", () => {
        renderWithAuth(MOCK_USER);
        expect(screen.getByText("protected content")).toBeInTheDocument();
    });

    it("redirects to /login when not authenticated", () => {
        renderWithAuth(null);
        expect(screen.getByText("login page")).toBeInTheDocument();
    });

    it("renders children when user has an allowed role", () => {
        renderWithAuth(MOCK_USER, ["DOCTOR", "ADMIN"]);
        expect(screen.getByText("protected content")).toBeInTheDocument();
    });

    it("redirects to role home when user does NOT have the required role", () => {
        // DOCTOR trying to access an ADMIN-only route → redirect to /dashboard
        renderWithAuth(MOCK_USER, ["ADMIN", "SUPER_ADMIN"]);
        expect(screen.getByText("doctor home")).toBeInTheDocument();
    });

    it("redirects ADMIN to /clinic when denied", () => {
        renderWithAuth(
            { ...MOCK_USER, role: "ADMIN" },
            ["SUPER_ADMIN"],
        );
        expect(screen.getByText("clinic home")).toBeInTheDocument();
    });
});
