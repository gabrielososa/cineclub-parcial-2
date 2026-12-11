import { Link } from "react-router"
import Campo from "../Campo.jsx"

export default function FormularioAuth({ registro, form, enviar }) {
    const {
        register,
        handleSubmit,
        formState: { errors, isSubmitting },
    } = form
    return (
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
    )
}
