import { conectarDB, cerrarDB } from "../services/db.js"
import { seed } from "./seed.js"

try {
    await conectarDB()
    await seed()
} catch {
    console.error("No se pudo preparar la base de CineClub. Revisá la configuración de MongoDB.")
    await cerrarDB()
    process.exit(1)
}
await import("../main.js")
