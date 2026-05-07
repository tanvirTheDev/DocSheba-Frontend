import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { ThemeProvider } from "@mui/material";
import { MemoryRouter } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { SnackbarProvider } from "notistack";
import RegisterPage from "./RegisterPage";
import theme from "@/theme";

function renderPage() {
    const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    return render(
        <ThemeProvider theme={theme}>
            <QueryClientProvider client={qc}>
                <SnackbarProvider>
                    <MemoryRouter>
                        <RegisterPage />
                    </MemoryRouter>
                </SnackbarProvider>
            </QueryClientProvider>
        </ThemeProvider>,
    );
}

describe("RegisterPage", () => {
    it("renders both role tabs", () => {
        renderPage();
        expect(screen.getByRole("tab", { name: /patient/i })).toBeInTheDocument();
        expect(screen.getByRole("tab", { name: /doctor/i })).toBeInTheDocument();
    });

    it("defaults to Patient tab with correct heading", () => {
        renderPage();
        expect(screen.getByRole("tab", { name: /patient/i })).toHaveAttribute(
            "aria-selected",
            "true",
        );
        expect(
            screen.getByRole("heading", { name: /create a patient account/i }),
        ).toBeInTheDocument();
    });

    it("switching to Doctor tab shows doctor heading and notice", async () => {
        renderPage();
        await userEvent.click(screen.getByRole("tab", { name: /doctor/i }));
        expect(
            screen.getByRole("heading", { name: /create a doctor account/i }),
        ).toBeInTheDocument();
        expect(screen.getByText(/complete your doctor profile/i)).toBeInTheDocument();
    });

    it("renders all form fields", () => {
        renderPage();
        expect(screen.getByLabelText(/full name/i)).toBeInTheDocument();
        expect(screen.getByLabelText(/email/i)).toBeInTheDocument();
        expect(screen.getByLabelText(/phone/i)).toBeInTheDocument();
        expect(screen.getByLabelText(/^password/i)).toBeInTheDocument();
        expect(screen.getByLabelText(/confirm password/i)).toBeInTheDocument();
    });

    it("submit button label reflects active role", async () => {
        renderPage();
        expect(
            screen.getByRole("button", { name: /create patient account/i }),
        ).toBeInTheDocument();

        await userEvent.click(screen.getByRole("tab", { name: /doctor/i }));
        expect(
            screen.getByRole("button", { name: /create doctor account/i }),
        ).toBeInTheDocument();
    });
});
