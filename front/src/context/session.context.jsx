import { createContext, useContext, useEffect, useState } from "react"
import {
    leerSesion,
    vencimiento,
    SESSION_KEY,
    SESSION_INVALID,
} from "../services/session.storage.js"
import { usarToken } from "../services/api.service.js"

const contexto = createContext(null)
export const useSession = () => useContext(contexto)
export const useLogin = () => useSession().onLogin
export const useLogout = () => useSession().onLogout
export const useUsuario = () => useSession().usuario

export function SessionProvider({ children }) {
    const [usuario, setUsuario] = useState(() => {
        const guardado = leerSesion()
        usarToken(guardado?.token || null)
        return guardado
    })
    const [mensaje, setMensaje] = useState("")

    function onLogout() {
        try {
            localStorage.removeItem(SESSION_KEY)
        } catch {
        }
        usarToken(null)
        setUsuario(null)
        setMensaje("")
    }

    function onLogin(sesion) {
        try {
            localStorage.setItem(SESSION_KEY, JSON.stringify(sesion))
        } catch {
        }
        usarToken(sesion.token)
        setUsuario(sesion)
        setMensaje("")
    }

    useEffect(() => {
        const invalidar = () => {
            onLogout()
            setMensaje("Tu sesión venció o dejó de ser válida. Volvé a ingresar.")
        }
        window.addEventListener(SESSION_INVALID, invalidar)
        const sincronizar = (event) => {
            if (event.key !== SESSION_KEY) return
            const sesion = leerSesion()
            usarToken(sesion?.token || null)
            setUsuario(sesion)
        }
        window.addEventListener("storage", sincronizar)
        let timer
        if (usuario)
            timer = window.setTimeout(
                invalidar,
                Math.max(0, vencimiento(usuario.token) - Date.now()),
            )
        return () => {
            clearTimeout(timer)
            window.removeEventListener(SESSION_INVALID, invalidar)
            window.removeEventListener("storage", sincronizar)
        }
    }, [usuario])

    return (
        <contexto.Provider value={{ usuario, onLogin, onLogout, mensaje }}>
            {children}
        </contexto.Provider>
    )
}
