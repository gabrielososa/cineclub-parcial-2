import { defineConfig } from "@playwright/test"

export default defineConfig({
    testDir: "./tests",
    timeout: 60000,
    workers: 1,
    reporter: "list",
    globalSetup: "./tests/setup.js",
    use: {
        baseURL: "http://localhost:5174",
        headless: true,
        channel: process.platform === "win32" ? "msedge" : undefined,
        viewport: { width: 1440, height: 1000 },
        screenshot: "only-on-failure",
    },
})
