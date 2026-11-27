import app from "./app.js"
import { conectarDB, cerrarDB } from "./services/db.js"

const port = Number(process.env.PORT || 3333)
try {
    if (
        !process.env.JWT_SECRET ||
        process.env.JWT_SECRET.length < 32 ||
        process.env.JWT_SECRET.startsWith("COMPLETAR")
    ) {
        throw new Error("CONFIG")
    }
    if (!Number.isInteger(port) || port < 1 || port > 65535) throw new Error("CONFIG")
    await conectarDB()
    const server = app.listen(port, () => console.log(`CineClub API: http://localhost:${port}`))
    server.on("error", async () => {
        console.error("No se pudo escuchar: comprobá PORT y si está ocupado.")
        await cerrarDB()
        process.exitCode = 1
    })
    for (const señal of ["SIGINT", "SIGTERM"]) {
        process.once(señal, () =>
            server.close(async () => {
                await cerrarDB()
                process.exit(0)
            }),
        )
    }
} catch (error) {
    console.error(
        error.message === "CONFIG"
            ? "Completá JWT_SECRET con un secreto propio de al menos 32 caracteres y revisá PORT."
            : "No se pudo conectar a MongoDB. Revisá MONGO_URI, MONGO_DB y la disponibilidad del servidor.",
    )
    await cerrarDB()
    process.exitCode = 1
}
