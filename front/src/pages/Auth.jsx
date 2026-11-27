import { useState } from "react"
import { Link, useLocation, useNavigate } from "react-router"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { usuarioSchema, loginSchema } from "../schemas/usuario.js"
import { login, registrar } from "../services/auth.service.js"
import { useSession } from "../context/session.context.jsx"
import Campo from "../components/Campo.jsx"
import { ErrorVisible } from "../components/Estado.jsx"

export default function Auth({ registro = false }) {
    const navigate = useNavigate()
    const { state } = useLocation()
    const { onLogin, mensaje } = useSession()
    const [error, setError] = useState(null)
    const {
        register,
        handleSubmit,
        setError: setFieldError,
        formState: { errors, isSubmitting },
    } = useForm({
        resolver: zodResolver(registro ? usuarioSchema : loginSchema),
    })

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
                        : "/"
                navigate(destino, { replace: true })
            }
        } catch (err) {
            setError(err)
            for (const [campo, message] of Object.entries(err.errors || {}))
                setFieldError(campo, { message })
        }
    }

    return (
        <section className="formulario auth separacion">
            <p className="eyebrow">BIENVENIDO A CINECLUB</p>
            <h1>{registro ? "Creá tu cuenta" : "Volvé a la función"}</h1>
            <p>
                {registro
                    ? "Sumate para gestionar películas y nuestra comunidad."
                    : "Ingresá para continuar con tu CineClub."}
            </p>
            {!registro && (mensaje || state?.message) && (
                <p role="status" className="alerta">
                    {mensaje || state.message}
                </p>
            )}
            {state?.success && (
                <p role="status" className="exito">
                    {state.success}
                </p>
            )}
            {error && <ErrorVisible error={error} />}
            <form noValidate onSubmit={handleSubmit(enviar)} className="form-grid">
                {registro && (
                    <>
                        <Campo
                            name="name"
                            label="Nombre"
                            register={register}
                            errors={errors}
                            autoComplete="name"
                        />
                        <Campo
                            name="username"
                            label="Nombre de usuario"
                            register={register}
                            errors={errors}
                            autoComplete="username"
                        />
                    </>
                )}
                <div className="ancho">
                    <Campo
                        name="email"
                        label="Email"
                        type="email"
                        register={register}
                        errors={errors}
                        autoComplete="email"
                    />
                </div>
                <div className="ancho">
                    <Campo
                        name="password"
                        label="Contraseña"
                        type="password"
                        register={register}
                        errors={errors}
                        autoComplete={registro ? "new-password" : "current-password"}
                    />
                    {registro && (
                        <small>
                            Al menos 8 caracteres, mayúscula, minúscula, número y símbolo @#!~%/()=.
                            Máximo 72 bytes UTF-8.
                        </small>
                    )}
                </div>
                {registro && (
                    <div className="ancho">
                        <Campo
                            name="passwordConfirm"
                            label="Confirmá la contraseña"
                            type="password"
                            register={register}
                            errors={errors}
                            autoComplete="new-password"
                        />
                    </div>
                )}
                <div className="botones ancho">
                    <button className="boton" disabled={isSubmitting}>
                        {isSubmitting ? "Enviando…" : registro ? "Crear cuenta" : "Ingresar"}
                    </button>
                    <Link to={registro ? "/login" : "/registro"}>
                        {registro ? "Ya tengo cuenta" : "Crear una cuenta"}
                    </Link>
                </div>
            </form>
        </section>
    )
}
