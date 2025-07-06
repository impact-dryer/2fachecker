module.exports = {
    setupFiles: ['src/mock-extension-apis.js'],
    "roots": [
        "src"
    ],
    "transform": {
        "^.+\\.ts$": ["ts-jest", { tsconfig: "tsconfig.test.json" }]
    },
    "testEnvironment": "node",
    "testMatch": [
        "**/__tests__/**/*.test.ts"
    ],
    "moduleFileExtensions": [
        "ts",
        "js",
        "json",
        "node"
    ],
    "globals": {
        "ts-jest": {
            "tsconfig": "tsconfig.test.json"
        }
    }
};
