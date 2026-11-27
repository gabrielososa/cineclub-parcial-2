import { Link } from "react-router"
import { getClientes } from "../services/clientes.service.js"
import useRecurso from "../components/useRecurso.js"
import { Aviso, Cargando, ErrorVisible } from "../components/Estado.jsx"
import Imagen from "../components/Imagen.jsx"

const cargar = (_, signal) => getClientes(signal)
export default function Clientes() {
    const { datos, cargando, error, reintentar } = useRecurso(cargar)
    return (
        <>
            <section className="encabezado">
                <p className="eyebrow">NUESTRA COMUNIDAD</p>
                <h1>Clientes de CineClub</h1>
                <p>Las personas que comparten nuestra pasión por las historias.</p>
                <Link className="boton" to="/clientes/nuevo">
                    + Agregar cliente
                </Link>
            </section>
            <Aviso />
            {cargando ? (
                <Cargando />
            ) : error ? (
                <ErrorVisible error={error} reintentar={reintentar} />
            ) : datos.length ? (
                <div className="clientes">
                    {datos.map((cliente) => (
                        <article className="cliente" key={cliente._id}>
                            <Imagen ruta={cliente.foto} alt={`Foto de ${cliente.nombre}`} />
                            <div>
                                <h2>
                                    <Link to={`/clientes/${cliente._id}`}>{cliente.nombre}</Link>
                                </h2>
                                <p>{cliente.descripcion}</p>
                                <Link className="enlace" to={`/clientes/${cliente._id}`}>
                                    Ver ficha →
                                </Link>
                            </div>
                        </article>
                    ))}
                </div>
            ) : (
                <div className="vacio">
                    <h2>Todavía no hay clientes</h2>
                    <p>Agregá la primera ficha para comenzar.</p>
                </div>
            )}
        </>
    )
}
