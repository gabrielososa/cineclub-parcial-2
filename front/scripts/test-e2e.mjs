import { spawnSync } from "node:child_process"
import { fileURLToPath } from "node:url"

const root = fileURLToPath(new URL("../", import.meta.url))
const vite = fileURLToPath(new URL("../node_modules/vite/bin/vite.js", import.meta.url))
const playwright = fileURLToPath(new URL("../node_modules/@playwright/test/cli.js", import.meta.url))
const build = spawnSync(process.execPath, [vite, "build"], {
    cwd: root,
    env: { ...process.env, VITE_API_URL: "/api" },
    stdio: "inherit",
})
if (build.status !== 0) process.exit(build.status || 1)
const tests = spawnSync(process.execPath, [playwright, "test", ...process.argv.slice(2)], {
    cwd: root,
    env: process.env,
    stdio: "inherit",
})
process.exit(tests.status ?? 1)
