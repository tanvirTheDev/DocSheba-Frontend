import { type ReactNode } from "react";
import { ThemeProvider, CssBaseline } from "@mui/material";
import { QueryClientProvider } from "@tanstack/react-query";
import { ReactQueryDevtools } from "@tanstack/react-query-devtools";
import { SnackbarProvider } from "notistack";
import theme from "@/theme";
import { queryClient } from "./queryClient";
import { env } from "@/lib/env";

interface Props {
    children: ReactNode;
}

export default function Providers({ children }: Props) {
    return (
        <ThemeProvider theme={theme}>
            <CssBaseline />
            <QueryClientProvider client={queryClient}>
                <SnackbarProvider
                    maxSnack={3}
                    autoHideDuration={4000}
                    anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
                    preventDuplicate
                >
                    {children}
                </SnackbarProvider>
                {env.isDev ? <ReactQueryDevtools initialIsOpen={false} /> : null}
            </QueryClientProvider>
        </ThemeProvider>
    );
}
