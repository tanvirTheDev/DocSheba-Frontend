import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";
import path from "node:path";

export default defineConfig(({ mode }) => {
    const env = loadEnv(mode, process.cwd(), "");

    return {
        plugins: [react()],
        resolve: {
            alias: {
                "@": path.resolve(__dirname, "src"),
            },
        },
        server: {
            port: 5173,
            strictPort: false,
            proxy: env.VITE_USE_PROXY === "true"
                ? {
                      "/api": {
                          target: env.VITE_API_URL ?? "http://localhost:3000",
                          changeOrigin: true,
                          secure: false,
                      },
                  }
                : undefined,
        },
        build: {
            sourcemap: true,
            target: "es2022",
        },
    };
});
