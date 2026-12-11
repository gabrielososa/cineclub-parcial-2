import { invalidarSesion } from "./session.storage.js"

const API_URL = new URL(
    import.meta.env.VITE_API_URL || "http://localhost:3333/api",
    window.location.origin,
).href.replace(/\/+$/, "")
const BACKEND_ORIGIN = new URL(API_URL).origin
let tokenActual = null
export const usarToken = (token) => {
    tokenActual = token
}

export function imagenUrl(ruta) {
    return ruta?.startsWith("/img/") ? `${BACKEND_ORIGIN}${ruta}` : ruta
}

export async function call(uri, { method = "GET", body, protegido = false, signal } = {}) {
    const headers = {}
    if (body !== undefined && !(body instanceof FormData))
        headers["Content-Type"] = "application/json"
    if (protegido && tokenActual) headers.Authorization = `Bearer ${tokenActual}`
    let respuesta
    try {
        respuesta = await fetch(`${API_URL}${uri}`, {
            method,
            headers,
            signal,
            body:
                body === undefined
                    ? undefined
                    : body instanceof FormData
                      ? body
                      : JSON.stringify(body),
        })
    } catch (error) {
        if (error.name === "AbortError") throw error
        throw new Error(
            "No se pudo conectar con CineClub. Revisá tu conexión y que el servidor esté activo.",
        )
    }
    if (respuesta.status === 204) return null
    const datos = await respuesta.json().catch(() => null)
    if (!respuesta.ok) {
        if (respuesta.status === 401 && protegido) invalidarSesion()
        throw Object.assign(new Error(datos?.message || "No se pudo completar la solicitud."), {
            status: respuesta.status,
            errors: datos?.errors,
        })
    }
    return datos
}
