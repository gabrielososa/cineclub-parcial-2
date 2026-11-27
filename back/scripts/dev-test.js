import { MongoMemoryServer } from "mongodb-memory-server"
import { randomBytes } from "node:crypto"

const mongo = await MongoMemoryServer.create()
process.env.MONGO_URI = mongo.getUri()
process.env.MONGO_DB = `cineclub_browser_test_${Date.now()}`
process.env.JWT_SECRET = randomBytes(48).toString("hex")
const { conectarDB, cerrarDB } = await import("../services/db.js")
const { seed } = await import("./seed.js")
const { default: app } = await import("../app.js")
await conectarDB()
await seed()
const port = Number(process.env.PORT || 3333)
const server = app.listen(port, "127.0.0.1", () =>
    console.log(`API de prueba temporal: http://localhost:${port}/api`),
)
for (const signal of ["SIGINT", "SIGTERM"]) {
    process.once(signal, () =>
        server.close(async () => {
            await cerrarDB()
            await mongo.stop()
            process.exit(0)
        }),
    )
}
