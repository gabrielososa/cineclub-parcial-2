import { prepararImagen } from "../services/archivo.service.js"
import { errorHTTP } from "../services/validacion.js"

export const validarFicha = (schema, campo, cargarAnterior) => async (req, res, next) => {
    try {
        if (req.method === "PATCH" && !req.file && Object.keys(req.body || {}).length === 0) {
            throw errorHTTP(400, "Enviá al menos un campo para actualizar.")
        }
        const anterior =
            req.fichaActual ||
            (cargarAnterior ? await cargarAnterior(req.params.id, req.usuario.id) : null)
        const resultado = await prepararImagen(req.body, req.file, campo, schema, anterior?.[campo])
        req.validado ??= {}
        req.validado.body = resultado.datos
        req.archivoNuevo = resultado.archivoNuevo
        next()
    } catch (error) {
        next(error)
    }
}
