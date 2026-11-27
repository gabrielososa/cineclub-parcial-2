import { db } from "./db.js"
import { convertirId, errorHTTP, validarFiltros } from "./validacion.js"

const coleccion = db.collection("Peliculas")

export async function getPeliculas(filtros = {}) {
    const datos = validarFiltros(filtros)
    const filtro = { eliminado: { $ne: true } }
    if (datos.genero) filtro.genero = datos.genero
    if (datos.anio) filtro.anio = datos.anio
    if (datos.titulo) {
        const literal = datos.titulo.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")
        const vocales = {
            a: "[aáàäâ]",
            e: "[eéèëê]",
            i: "[iíìïî]",
            o: "[oóòöô]",
            u: "[uúùüû]",
            n: "[nñ]",
        }
        const patron = literal
            .toLowerCase()
            .normalize("NFD")
            .replace(/[\u0300-\u036f]/g, "")
            .replace(/[aeioun]/g, (vocal) => vocales[vocal])
        filtro.titulo = { $regex: patron, $options: "i" }
    }
    return coleccion.find(filtro).sort({ titulo: 1, _id: 1 }).toArray()
}

export async function getPeliculaById(id) {
    const pelicula = await coleccion.findOne({ _id: convertirId(id), eliminado: { $ne: true } })
    if (!pelicula) throw errorHTTP(404, "Película no encontrada.")
    return pelicula
}

export async function guardarPelicula(datos) {
    const pelicula = { ...datos, eliminado: false }
    const resultado = await coleccion.insertOne(pelicula)
    return { ...pelicula, _id: resultado.insertedId }
}

export async function actualizarPelicula(datos, id) {
    const pelicula = await coleccion.findOneAndUpdate(
        { _id: convertirId(id), eliminado: { $ne: true } },
        { $set: datos },
        { returnDocument: "after" },
    )
    if (!pelicula) throw errorHTTP(404, "Película no encontrada.")
    return pelicula
}

export const reemplazarPelicula = actualizarPelicula

export async function eliminarPelicula(id) {
    const resultado = await coleccion.updateOne(
        { _id: convertirId(id), eliminado: { $ne: true } },
        { $set: { eliminado: true } },
    )
    if (!resultado.matchedCount) throw errorHTTP(404, "Película no encontrada.")
}
