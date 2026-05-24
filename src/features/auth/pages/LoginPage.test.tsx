import { render, screen } from "@testing-library/react";
import { ThemeProvider } from "@mui/material";
import { MemoryRouter } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { SnackbarProvider } from "notistack";
import LoginPage from "./LoginPage";
import theme from "@/theme";

function renderPage() {
    const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    return render(
        <ThemeProvider theme={theme}>
            <QueryClientProvider client={qc}>
                <SnackbarProvider>
                    <MemoryRouter initialEntries={["/login"]}>
                        <LoginPage />
                    </MemoryRouter>
                </SnackbarProvider>
            </QueryClientProvider>
        </ThemeProvider>,
    );
}

describe("LoginPage", () => {
    it("renders heading, fields and submit", () => {
        renderPage();
        expect(screen.getByRole("heading", { name: /welcome back/i })).toBeInTheDocument();
        expect(screen.getByLabelText(/phone or email/i)).toBeInTheDocument();
        expect(screen.getByLabelText(/password/i)).toBeInTheDocument();
        expect(screen.getByRole("button", { name: /sign in/i })).toBeInTheDocument();
    });
});
