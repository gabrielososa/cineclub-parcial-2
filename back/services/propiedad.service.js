import { convertirId, errorHTTP } from "./validacion.js"

export function propietario(usuarioId) {
    if (!usuarioId) throw errorHTTP(401, "Iniciá sesión para continuar.")
    return convertirId(usuarioId)
}

export function verificarPropiedad(ficha, usuarioId) {
    if (!ficha.propietarioId || String(ficha.propietarioId) !== usuarioId) {
        throw errorHTTP(403, "Solo podés modificar las fichas que creaste.")
    }
    return ficha
}
