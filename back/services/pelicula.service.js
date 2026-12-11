import { db } from "./db.js"
import { convertirId, errorHTTP, validarFiltros } from "./validacion.js"
import { propietario, verificarPropiedad } from "./propiedad.service.js"

const coleccion = db.collection("Peliculas")

export async function getPeliculas(filtros = {}, usuarioId) {
    const datos = validarFiltros(filtros)
    const filtro = { eliminado: { $ne: true } }
    if (usuarioId) filtro.propietarioId = propietario(usuarioId)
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
    return coleccion
        .find(filtro, { projection: { _archivoImagen: 0 } })
        .sort({ titulo: 1, _id: 1 })
        .toArray()
}

export async function getPeliculaById(id) {
    const pelicula = await coleccion.findOne(
        { _id: convertirId(id), eliminado: { $ne: true } },
        { projection: { _archivoImagen: 0 } },
    )
    if (!pelicula) throw errorHTTP(404, "Película no encontrada.")
    return pelicula
}

export async function guardarPelicula(datos, usuarioId, archivoNuevo) {
    const pelicula = { ...datos, propietarioId: propietario(usuarioId), eliminado: false }
    if (archivoNuevo) pelicula._archivoImagen = archivoNuevo
    const resultado = await coleccion.insertOne(pelicula)
    return getPeliculaById(resultado.insertedId.toHexString())
}

export async function actualizarPelicula(datos, id, usuarioId, archivoNuevo) {
    verificarPropiedad(await getPeliculaById(id), usuarioId)
    const cambios = { $set: { ...datos } }
    if (archivoNuevo) cambios.$set._archivoImagen = archivoNuevo
    else if (datos.imagen) cambios.$unset = { _archivoImagen: "" }
    if (!archivoNuevo && datos.imagen) {
        const actual = await coleccion.findOne(
            { _id: convertirId(id) },
            { projection: { "_archivoImagen.ruta": 1 } },
        )
        if (actual?._archivoImagen?.ruta === datos.imagen) delete cambios.$unset
    }
    const pelicula = await coleccion.findOneAndUpdate(
        { _id: convertirId(id), propietarioId: propietario(usuarioId), eliminado: { $ne: true } },
        cambios,
        { returnDocument: "after", projection: { _archivoImagen: 0 } },
    )
    if (!pelicula) throw errorHTTP(404, "Película no encontrada.")
    return pelicula
}

export const reemplazarPelicula = actualizarPelicula

export async function eliminarPelicula(id, usuarioId) {
    verificarPropiedad(await getPeliculaById(id), usuarioId)
    const resultado = await coleccion.updateOne(
        { _id: convertirId(id), propietarioId: propietario(usuarioId), eliminado: { $ne: true } },
        { $set: { eliminado: true } },
    )
    if (!resultado.matchedCount) throw errorHTTP(404, "Película no encontrada.")
}
