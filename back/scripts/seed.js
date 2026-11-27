import { conectarDB, cerrarDB, db } from "../services/db.js"
import { validarPelicula, validarCliente } from "../services/validacion.js"
import { comprobarImagen } from "../services/archivo.service.js"
import { peliculas } from "../data/peliculas.js"
import { createHash } from "node:crypto"
import { ObjectId } from "mongodb"

const idInicial = (clave) =>
    new ObjectId(createHash("sha256").update(`cineclub:${clave}`).digest("hex").slice(0, 24))

export async function seed() {
    for (const datos of peliculas) {
        const pelicula = validarPelicula(datos)
        await comprobarImagen(pelicula.imagen)
        const _id = idInicial(`pelicula:${pelicula.titulo}:${pelicula.anio}`)
        await db
            .collection("Peliculas")
            .updateOne(
                { $or: [{ _id }, { titulo: pelicula.titulo, anio: pelicula.anio }] },
                { $setOnInsert: { _id, ...pelicula, eliminado: false } },
                { upsert: true },
            )
    }
    for (const nombre of ["Alex Demo", "Valen Demo"]) {
        const cliente = validarCliente({
            nombre,
            foto: "/img/cliente.svg",
            descripcion: "Integrante de CineClub.",
        })
        const _id = idInicial(`cliente:${nombre}`)
        await db
            .collection("Clientes")
            .updateOne(
                { $or: [{ _id }, { nombre }] },
                { $setOnInsert: { _id, ...cliente, eliminado: false } },
                { upsert: true },
            )
    }
}

if (
    process.argv[1] &&
    import.meta.url === (await import("node:url")).pathToFileURL(process.argv[1]).href
) {
    try {
        await conectarDB()
        await seed()
        console.log(
            `Seed completado en ${db.databaseName}. Se conservaron registros existentes y bajas.`,
        )
    } catch {
        console.error("No se pudo completar el seed. Revisá MongoDB y las variables locales.")
        process.exitCode = 1
    } finally {
        await cerrarDB()
    }
}
