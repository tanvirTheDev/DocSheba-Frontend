/** @type {import("jest").Config} */
module.exports = {
    preset: "ts-jest",
    testEnvironment: "jsdom",
    setupFilesAfterEach: ["<rootDir>/src/test/setup.ts"],
    moduleNameMapper: {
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
                },
            },
        ],
    },
    testMatch: ["<rootDir>/src/**/*.test.{ts,tsx}"],
    moduleFileExtensions: ["ts", "tsx", "js", "jsx", "json"],
};
