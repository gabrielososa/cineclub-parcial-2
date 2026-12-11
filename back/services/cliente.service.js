import { db } from "./db.js"
import { convertirId, errorHTTP } from "./validacion.js"
import { propietario, verificarPropiedad } from "./propiedad.service.js"

const coleccion = db.collection("Clientes")
export const getClientes = (usuarioId) =>
    coleccion
        .find(
            { propietarioId: propietario(usuarioId), eliminado: { $ne: true } },
            { projection: { _archivoImagen: 0 } },
        )
        .sort({ nombre: 1, _id: 1 })
        .toArray()

export async function getClienteById(id, usuarioId) {
    const cliente = await coleccion.findOne(
        { _id: convertirId(id), eliminado: { $ne: true } },
        { projection: { _archivoImagen: 0 } },
    )
    if (!cliente) throw errorHTTP(404, "Cliente no encontrado.")
    return verificarPropiedad(cliente, usuarioId)
}

export async function guardarCliente(datos, usuarioId, archivoNuevo) {
    const cliente = { ...datos, propietarioId: propietario(usuarioId), eliminado: false }
    if (archivoNuevo) cliente._archivoImagen = archivoNuevo
    const resultado = await coleccion.insertOne(cliente)
    return getClienteById(resultado.insertedId.toHexString(), usuarioId)
}

export async function reemplazarCliente(datos, id, usuarioId, archivoNuevo) {
    await getClienteById(id, usuarioId)
    const cambios = { $set: { ...datos } }
    if (archivoNuevo) cambios.$set._archivoImagen = archivoNuevo
    else {
        const actual = await coleccion.findOne(
            { _id: convertirId(id) },
            { projection: { "_archivoImagen.ruta": 1 } },
        )
        if (actual?._archivoImagen?.ruta !== datos.foto) cambios.$unset = { _archivoImagen: "" }
    }
    const cliente = await coleccion.findOneAndUpdate(
        { _id: convertirId(id), propietarioId: propietario(usuarioId), eliminado: { $ne: true } },
        cambios,
        { returnDocument: "after", projection: { _archivoImagen: 0 } },
    )
    if (!cliente) throw errorHTTP(404, "Cliente no encontrado.")
    return cliente
}

export async function eliminarCliente(id, usuarioId) {
    await getClienteById(id, usuarioId)
    const resultado = await coleccion.updateOne(
        { _id: convertirId(id), propietarioId: propietario(usuarioId), eliminado: { $ne: true } },
        { $set: { eliminado: true } },
    )
    if (!resultado.matchedCount) throw errorHTTP(404, "Cliente no encontrado.")
}
