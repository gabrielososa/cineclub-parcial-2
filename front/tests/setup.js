import { randomBytes } from "node:crypto"
import { once } from "node:events"
import { fileURLToPath } from "node:url"
import { createServer } from "vite"
import { createRequire } from "node:module"

const requireBack = createRequire(new URL("../../back/package.json", import.meta.url))
const { MongoMemoryServer } = requireBack("mongodb-memory-server")

export default async function setup() {
    const mongo = await MongoMemoryServer.create()
    process.env.MONGO_URI = mongo.getUri()
    process.env.MONGO_DB = `cineclub_e2e_${Date.now()}`
    process.env.JWT_SECRET = randomBytes(48).toString("hex")
    process.env.FRONTEND_ORIGIN = "http://localhost:5174"
    process.env.VITE_API_URL = "http://localhost:3334/api"
    const { conectarDB, cerrarDB } = await import("../../back/services/db.js")
    const { seed } = await import("../../back/scripts/seed.js")
    const { default: app } = await import("../../back/app.js")
    let api
    let vite
    try {
        await conectarDB()
        await seed()
        api = app.listen(3334, "127.0.0.1")
        await once(api, "listening")
        vite = await createServer({
            root: fileURLToPath(new URL("../", import.meta.url)),
            configFile: fileURLToPath(new URL("../vite.config.js", import.meta.url)),
            server: { host: "127.0.0.1", port: 5174, strictPort: true },
        })
        await vite.listen()
    } catch (error) {
        await cerrar()
        throw error
    }
    async function cerrar() {
        if (vite) await vite.close()
        if (api) await new Promise((resolve) => api.close(resolve))
        await cerrarDB()
        await mongo.stop()
    }
    return cerrar
}
