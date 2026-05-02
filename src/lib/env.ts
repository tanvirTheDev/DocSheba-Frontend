/**
 * Centralised env access. All other modules import `env` from here, never
 * `import.meta.env` directly — keeps the keys one place to rename or stub.
 */

interface AppEnv {
    apiUrl: string;
    apiPrefix: string;
    sentryDsn: string | undefined;
    sentryEnvironment: string;
    appVersion: string;
    isDev: boolean;
    isProd: boolean;
}

const raw = import.meta.env;

export const env: AppEnv = {
    apiUrl: (raw.VITE_API_URL ?? "http://localhost:3000").replace(/\/$/, ""),
    apiPrefix: "/api/v1",
    sentryDsn: raw.VITE_SENTRY_DSN || undefined,
    sentryEnvironment: raw.VITE_SENTRY_ENVIRONMENT ?? raw.MODE ?? "development",
    appVersion: raw.VITE_APP_VERSION ?? "0.0.0",
    isDev: raw.DEV,
    isProd: raw.PROD,
};

export const apiBaseUrl = `${env.apiUrl}${env.apiPrefix}`;
