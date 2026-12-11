import { spawnSync } from "node:child_process"

const executable = process.platform === "win32" ? "pnpm.cmd" : "pnpm"
for (const args of [
    ["--dir", "back", "install", "--frozen-lockfile", "--prod=false"],
    ["--dir", "front", "install", "--frozen-lockfile", "--prod=false"],
    ["--dir", "front", "run", "build"],
]) {
    const result = spawnSync(executable, args, {
        stdio: "inherit",
        shell: process.platform === "win32",
        env: { ...process.env, VITE_API_URL: process.env.VITE_API_URL || "/api" },
    })
    if (result.status !== 0) process.exit(result.status || 1)
}
