import { parsear } from "../services/validacion.js"

export const validar =
    (schema, origen = "body") =>
    (req, res, next) => {
        try {
            const datos = parsear(schema, req[origen])
            req.validado ??= {}
            req.validado[origen] = datos
            next()
        } catch (error) {
            next(error)
        }
    }
