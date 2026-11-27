import { ObjectId } from "mongodb"
import { peliculaSchema, peliculaParcialSchema, filtrosSchema } from "../schemas/pelicula.js"
import { clienteSchema } from "../schemas/cliente.js"

export function errorHTTP(status, message) {
    return Object.assign(new Error(message), { status })
}

export function parsear(schema, datos) {
    const resultado = schema.safeParse(datos)
    if (resultado.success) return resultado.data
    const error = errorHTTP(400, "Revisá los datos enviados.")
    error.errors = {}
    for (const issue of resultado.error.issues) {
        const campo = issue.path.join(".") || "form"
        error.errors[campo] ??= issue.message
    }
    throw error
}

export function convertirId(id) {
    if (typeof id !== "string" || !/^[a-fA-F0-9]{24}$/.test(id)) {
        throw errorHTTP(400, "El ID debe tener 24 caracteres hexadecimales.")
    }
    return new ObjectId(id)
}

export const validarPelicula = (datos, parcial = false) =>
    parsear(parcial ? peliculaParcialSchema : peliculaSchema, datos)
export const validarCliente = (datos) => parsear(clienteSchema, datos)
export const validarFiltros = (datos = {}) => parsear(filtrosSchema, datos)
