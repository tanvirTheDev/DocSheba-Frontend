import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { ThemeProvider } from "@mui/material";
import { MemoryRouter } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { SnackbarProvider } from "notistack";
import ChangePasswordPage from "./ChangePasswordPage";
import theme from "@/theme";

// Mock the auth API so tests don't need a real backend
jest.mock("@/api/auth", () => ({
    authApi: {
        changePassword: jest.fn(),
    },
}));

import { authApi } from "@/api/auth";
const mockChangePassword = authApi.changePassword as jest.MockedFunction<
    typeof authApi.changePassword
>;

function renderPage() {
    const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    return render(
        <ThemeProvider theme={theme}>
            <QueryClientProvider client={qc}>
                <SnackbarProvider>
                    <MemoryRouter>
                        <ChangePasswordPage />
                    </MemoryRouter>
                </SnackbarProvider>
            </QueryClientProvider>
        </ThemeProvider>,
    );
}

afterEach(() => jest.clearAllMocks());

describe("ChangePasswordPage", () => {
    it("renders the three password fields and submit button", () => {
        renderPage();
        expect(screen.getByLabelText(/current password/i)).toBeInTheDocument();
        expect(screen.getByLabelText(/^new password$/i)).toBeInTheDocument();
        expect(screen.getByLabelText(/confirm new password/i)).toBeInTheDocument();
        expect(screen.getByRole("button", { name: /change password/i })).toBeInTheDocument();
    });

    it("shows validation error when passwords do not match", async () => {
        renderPage();
        await userEvent.type(screen.getByLabelText(/current password/i), "OldPass1");
        await userEvent.type(screen.getByLabelText(/^new password$/i), "NewPass2");
        await userEvent.type(screen.getByLabelText(/confirm new password/i), "Mismatch2");
        await userEvent.click(screen.getByRole("button", { name: /change password/i }));
        await waitFor(() => {
            expect(screen.getByText(/do not match/i)).toBeInTheDocument();
        });
        expect(mockChangePassword).not.toHaveBeenCalled();
    });

    it("shows validation error when new password equals current", async () => {
        renderPage();
        await userEvent.type(screen.getByLabelText(/current password/i), "SamePass1");
        await userEvent.type(screen.getByLabelText(/^new password$/i), "SamePass1");
        await userEvent.type(screen.getByLabelText(/confirm new password/i), "SamePass1");
        await userEvent.click(screen.getByRole("button", { name: /change password/i }));
        await waitFor(() => {
            expect(screen.getByText(/different from the current/i)).toBeInTheDocument();
        });
        expect(mockChangePassword).not.toHaveBeenCalled();
    });

    it("calls the API with correct payload on valid submit", async () => {
        mockChangePassword.mockResolvedValueOnce({ message: "Password changed successfully." });
        renderPage();
        await userEvent.type(screen.getByLabelText(/current password/i), "OldPass1");
        await userEvent.type(screen.getByLabelText(/^new password$/i), "NewPass2");
        await userEvent.type(screen.getByLabelText(/confirm new password/i), "NewPass2");
        await userEvent.click(screen.getByRole("button", { name: /change password/i }));
        await waitFor(() => {
            expect(mockChangePassword).toHaveBeenCalledWith({
                currentPassword: "OldPass1",
                newPassword: "NewPass2",
            });
        });
    });
});
