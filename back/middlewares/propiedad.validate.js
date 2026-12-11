import { verificarPropiedad } from "../services/propiedad.service.js"

export const validarPropietario = (cargar) => async (req, res, next) => {
    try {
        req.fichaActual = verificarPropiedad(
            await cargar(req.params.id, req.usuario.id),
            req.usuario.id,
        )
        next()
    } catch (error) {
        next(error)
    }
}
