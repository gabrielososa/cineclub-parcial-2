import { useState } from "react"
import { useLocation, useNavigate } from "react-router"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { usuarioSchema, loginSchema } from "../schemas/usuario.js"
import { login, registrar } from "../services/auth.service.js"
import { useSession } from "../context/session.context.jsx"

export default function useAutenticacion(registro) {
    const navigate = useNavigate()
    const { state } = useLocation()
    const { onLogin, mensaje } = useSession()
    const [error, setError] = useState(null)
    const form = useForm({ resolver: zodResolver(registro ? usuarioSchema : loginSchema) })

    async function enviar(datos) {
        setError(null)
        try {
            if (registro) {
                await registrar(datos)
                navigate("/login", {
                    replace: true,
                    state: { success: "Tu cuenta está lista. Ya podés ingresar." },
                })
            } else {
                onLogin(await login(datos))
                const destino =
                    typeof state?.from === "string" &&
                    state.from.startsWith("/") &&
                    !state.from.startsWith("//") &&
                    !["/login", "/logout", "/registro"].includes(state.from)
                        ? state.from
                        : "/admin"
                navigate(destino, { replace: true })
            }
        } catch (err) {
            setError(err)
            for (const [campo, message] of Object.entries(err.errors || {}))
                form.setError(campo, { message })
        }
    }

    return { form, enviar, error, mensaje, state }
}
