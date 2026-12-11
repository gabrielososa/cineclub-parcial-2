import { Link, useParams } from "react-router"
import { getPelicula } from "../services/peliculas.service.js"
import { getCliente } from "../services/clientes.service.js"
import { useSession } from "../context/session.context.jsx"
import { nombreGenero } from "../schemas/generos.js"
import useRecurso from "../components/useRecurso.js"
import { Aviso, Cargando, ErrorVisible } from "../components/Estado.jsx"
import Imagen from "../components/Imagen.jsx"
import { esPropietario } from "../services/fichas.service.js"

export default function Detalle({ tipo, administracion = false }) {
    const esPelicula = tipo === "peliculas"
    const { id } = useParams()
    const { usuario } = useSession()
    const { datos, cargando, error, reintentar } = useRecurso(
        esPelicula ? getPelicula : getCliente,
        id,
    )
    const volver = administracion ? `/admin/${tipo}` : "/"
    if (cargando) return <Cargando />
    if (error) return <ErrorVisible error={error} reintentar={reintentar} />
    const propia = esPropietario(datos, usuario)
    if (administracion && !propia)
        return (
            <ErrorVisible
                error={{ status: 403, message: "Esta ficha no pertenece a tu cuenta." }}
            />
        )
    return (
        <>
            <Link className="volver" to={volver}>
                ← Volver a {esPelicula ? "películas" : "clientes"}
            </Link>
            <Aviso />
            <article className="detalle">
                <Imagen
                    className={`poster-detalle ${esPelicula ? "" : "foto-detalle"}`}
                    ruta={datos.imagen || datos.foto}
                    alt={datos.titulo || datos.nombre}
                />
                <div>
                    <p className="eyebrow">
                        {esPelicula ? nombreGenero(datos.genero) : "COMUNIDAD CINECLUB"}
                    </p>
                    <h1>{datos.titulo || datos.nombre}</h1>
                    <p className="descripcion">{datos.descripcion}</p>
                    {esPelicula && (
                        <>
                            <dl>
                                <div>
                                    <dt>Año</dt>
                                    <dd>{datos.anio}</dd>
                                </div>
                                <div>
                                    <dt>Director</dt>
                                    <dd>{datos.director}</dd>
                                </div>
                            </dl>
                            <a
                                className="boton"
                                href={datos.enlace}
                                target="_blank"
                                rel="noopener noreferrer"
                            >
                                Ver tráiler en YouTube ↗
                            </a>
                        </>
                    )}
                    {propia && (
                        <div className="gestion">
                            <Link to={`/admin/${tipo}/${id}/editar`}>
                                Editar {esPelicula ? "película" : "cliente"}
                            </Link>
                            <Link className="peligro-texto" to={`/admin/${tipo}/${id}/eliminar`}>
                                Eliminar {esPelicula ? "película" : "cliente"}
                            </Link>
                        </div>
                    )}
                </div>
            </article>
        </>
    )
}
