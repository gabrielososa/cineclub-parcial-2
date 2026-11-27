import jwt from "jsonwebtoken"
import { errorHTTP } from "../services/validacion.js"

export function validarToken(req, res, next) {
    try {
        const match = /^Bearer ([^\s]+)$/.exec(req.headers.authorization || "")
        if (!match || !process.env.JWT_SECRET) throw new Error()
        const payload = jwt.verify(match[1], process.env.JWT_SECRET, { algorithms: ["HS256"] })
        if (typeof payload.sub !== "string" || !/^[a-f0-9]{24}$/i.test(payload.sub))
            throw new Error()
        req.usuario = { id: payload.sub }
        next()
    } catch {
        next(errorHTTP(401, "La sesión no es válida o venció. Iniciá sesión nuevamente."))
    }
}
