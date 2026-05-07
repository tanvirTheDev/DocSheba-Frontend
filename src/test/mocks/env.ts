/**
 * Jest stub for @/lib/env.
 * Replaces `import.meta.env` (Vite-only) so unit tests can import modules
 * that depend on the env layer (api/client, authApi, etc.) without errors.
 */

export const env = {
    apiUrl: "http://localhost:3000",
    apiPrefix: "/api/v1",
    sentryDsn: undefined,
    sentryEnvironment: "test",
    appVersion: "0.0.0",
    isDev: true,
    isProd: false,
};

export const apiBaseUrl = `${env.apiUrl}${env.apiPrefix}`;
