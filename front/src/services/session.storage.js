export const SESSION_KEY = "cineclub.session.v2"
export const SESSION_INVALID = "cineclub:session-invalid"

export function vencimiento(token) {
    try {
        const payload = JSON.parse(atob(token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/")))
        return typeof payload.exp === "number" ? payload.exp * 1000 : 0
    } catch {
        return 0
    }
}

export function leerSesion() {
    try {
        const sesion = JSON.parse(localStorage.getItem(SESSION_KEY) || "null")
        if (!sesion) return null
        if (
            typeof sesion.token !== "string" ||
            typeof sesion.email !== "string" ||
            typeof sesion.name !== "string" ||
            vencimiento(sesion.token) <= Date.now()
        ) {
            localStorage.removeItem(SESSION_KEY)
            return null
        }
        return sesion
    } catch {
        try {
            localStorage.removeItem(SESSION_KEY)
        } catch {
        }
        return null
    }
}

export function invalidarSesion() {
    try {
        localStorage.removeItem(SESSION_KEY)
    } catch {
    }
    window.dispatchEvent(new Event(SESSION_INVALID))
}
