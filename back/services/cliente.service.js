import { db } from "./db.js"
import { convertirId, errorHTTP } from "./validacion.js"

const coleccion = db.collection("Clientes")
export const getClientes = () =>
    coleccion
        .find({ eliminado: { $ne: true } })
        .sort({ nombre: 1, _id: 1 })
        .toArray()

export async function getClienteById(id) {
    const cliente = await coleccion.findOne({ _id: convertirId(id), eliminado: { $ne: true } })
    if (!cliente) throw errorHTTP(404, "Cliente no encontrado.")
    return cliente
}

export async function guardarCliente(datos) {
    const cliente = { ...datos, eliminado: false }
    const resultado = await coleccion.insertOne(cliente)
    return { ...cliente, _id: resultado.insertedId }
}

export async function reemplazarCliente(datos, id) {
    const cliente = await coleccion.findOneAndUpdate(
        { _id: convertirId(id), eliminado: { $ne: true } },
        { $set: datos },
        { returnDocument: "after" },
    )
    if (!cliente) throw errorHTTP(404, "Cliente no encontrado.")
    return cliente
}

export async function eliminarCliente(id) {
    const resultado = await coleccion.updateOne(
        { _id: convertirId(id), eliminado: { $ne: true } },
        { $set: { eliminado: true } },
    )
    if (!resultado.matchedCount) throw errorHTTP(404, "Cliente no encontrado.")
}
