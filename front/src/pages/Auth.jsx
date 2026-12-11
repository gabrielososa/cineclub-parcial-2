import useAutenticacion from "../hooks/useAutenticacion.js"
import FormularioAuth from "../components/auth/FormularioAuth.jsx"
import { ErrorVisible } from "../components/Estado.jsx"

export default function Auth({ registro = false }) {
    const { form, enviar, error, mensaje, state } = useAutenticacion(registro)
    return (
        <section className="formulario auth separacion">
            <p className="eyebrow">BIENVENIDO A CINECLUB</p>
            <h1>{registro ? "Creá tu cuenta" : "Volvé a la función"}</h1>
            <p>
                {registro
                    ? "Creá tu cuenta para administrar tus películas y clientes."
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
            <FormularioAuth registro={registro} form={form} enviar={enviar} />
        </section>
    )
}
