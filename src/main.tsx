import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { RouterProvider } from "react-router-dom";
import { initSentry } from "@/app/sentry";
import Providers from "@/app/Providers";
import AppErrorBoundary from "@/app/ErrorBoundary";
import SessionBootstrap from "@/app/SessionBootstrap";
import HealthBanner from "@/components/HealthBanner";
import { router } from "@/routes";
import "@/index.css";

initSentry();

const rootEl = document.getElementById("root");
if (!rootEl) throw new Error("#root element not found in index.html");

createRoot(rootEl).render(
    <StrictMode>
        <AppErrorBoundary>
            <Providers>
                <SessionBootstrap>
                    <RouterProvider router={router} />
                    <HealthBanner />
                </SessionBootstrap>
            </Providers>
        </AppErrorBoundary>
    </StrictMode>,
);
