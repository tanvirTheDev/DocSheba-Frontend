/** @type {import("jest").Config} */
module.exports = {
    preset: "ts-jest",
    testEnvironment: "jsdom",
    setupFilesAfterEnv: ["<rootDir>/src/test/setup.ts"],
    moduleNameMapper: {
        // Stub out Vite-only env module so api/client.ts can be imported in Jest
        "^@/lib/env$": "<rootDir>/src/test/mocks/env.ts",
        "^@/(.*)$": "<rootDir>/src/$1",
        "\\.(css|less|scss|sass)$": "<rootDir>/src/test/styleMock.cjs",
    },
    transform: {
        "^.+\\.(ts|tsx)$": [
            "ts-jest",
            {
                tsconfig: {
                    jsx: "react-jsx",
                    esModuleInterop: true,
                    module: "commonjs",
                    target: "ES2022",
                    moduleResolution: "node",
                    paths: { "@/*": ["src/*"] },
                    baseUrl: ".",
                    strict: false,
                },
            },
        ],
    },
    testMatch: ["<rootDir>/src/**/*.test.{ts,tsx}"],
    moduleFileExtensions: ["ts", "tsx", "js", "jsx", "json"],
};
