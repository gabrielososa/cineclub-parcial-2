import { Link } from "react-router"
import { getMisPeliculas } from "../../services/peliculas.service.js"
import { getClientes } from "../../services/clientes.service.js"
import useRecurso from "../../components/useRecurso.js"
import { Cargando, ErrorVisible } from "../../components/Estado.jsx"

const cargar = async (_, signal) => {
    const [peliculas, clientes] = await Promise.all([getMisPeliculas(signal), getClientes(signal)])
    return { peliculas: peliculas.length, clientes: clientes.length }
}

export default function Inicio() {
    const { datos, cargando, error, reintentar } = useRecurso(cargar)
    return (
        <>
            <section className="encabezado">
                <p className="eyebrow">TU ESPACIO</p>
                <h1>Panel de administración</h1>
                <p>Publicá películas y administrá tus fichas desde un solo lugar.</p>
            </section>
            {cargando ? (
                <Cargando />
            ) : error ? (
                <ErrorVisible error={error} reintentar={reintentar} />
            ) : (
                <div className="panel-resumen">
                    <Link className="resumen-tarjeta" to="/admin/peliculas">
                        <span>Mis películas</span>
                        <strong>{datos.peliculas}</strong>
                        <span>Administrar películas</span>
                    </Link>
                    <Link className="resumen-tarjeta" to="/admin/clientes">
                        <span>Mis clientes</span>
                        <strong>{datos.clientes}</strong>
                        <span>Administrar clientes</span>
                    </Link>
                </div>
            )}
            <p className="nota-panel">
                Las fichas iniciales del catálogo son de consulta. Cada cuenta puede editar y
                eliminar únicamente sus propias fichas.
            </p>
        </>
    )
}
