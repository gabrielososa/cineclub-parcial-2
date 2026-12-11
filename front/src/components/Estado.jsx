import { Link, useLocation } from "react-router"

export function Cargando() {
    return (
        <p className="vacio" role="status">
            Cargando CineClub…
        </p>
    )
}

export function ErrorVisible({ error, reintentar }) {
    return (
        <div className="alerta" role="alert">
            <p>{error.message || error}</p>
            {reintentar && (
                <button className="quitar-imagen" onClick={reintentar}>
                    Reintentar
                </button>
            )}
            {error.status === 404 && <Link to="/">Volver al catálogo</Link>}
            {error.status === 403 && <Link to="/admin">Volver a mi administración</Link>}
        </div>
    )
}

export function Aviso() {
    const { state } = useLocation()
    return state?.success ? (
        <p className="exito" role="status">
            {state.success}
        </p>
    ) : null
}
