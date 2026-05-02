import * as Sentry from "@sentry/react";
import { env } from "@/lib/env";

export function initSentry(): void {
    if (!env.sentryDsn) return;

    Sentry.init({
        dsn: env.sentryDsn,
        environment: env.sentryEnvironment,
        release: env.appVersion,
        integrations: [
            Sentry.browserTracingIntegration(),
            Sentry.replayIntegration({
                maskAllText: true,
                blockAllMedia: true,
            }),
        ],
        tracesSampleRate: env.isProd ? 0.2 : 1.0,
        replaysSessionSampleRate: 0.0,
        replaysOnErrorSampleRate: 1.0,
    });
}

export const SentryErrorBoundary = Sentry.ErrorBoundary;
export { Sentry };
