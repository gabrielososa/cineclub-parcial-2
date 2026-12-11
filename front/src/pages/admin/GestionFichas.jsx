import { Link } from "react-router"
import { recursoFicha } from "../../services/fichas.service.js"
import useRecurso from "../../components/useRecurso.js"
import FilaGestion from "../../components/admin/FilaGestion.jsx"
import { Aviso, Cargando, ErrorVisible } from "../../components/Estado.jsx"

const cargarPeliculas = (_, signal) => recursoFicha("peliculas").listar(signal)
const cargarClientes = (_, signal) => recursoFicha("clientes").listar(signal)

export default function GestionFichas({ tipo }) {
    const config = recursoFicha(tipo)
    const { datos, error, cargando, reintentar } = useRecurso(
        tipo === "peliculas" ? cargarPeliculas : cargarClientes,
    )
    return (
        <>
            <section className="gestion-encabezado">
                <div>
                    <h1>{config.plural}</h1>
                    <p>Gestioná las fichas creadas por tu cuenta.</p>
                </div>
                <Link className="boton" to={`/admin/${tipo}/${config.nuevo}`}>
                    Agregar {config.nombre}
                </Link>
            </section>
            <Aviso />
            {cargando ? (
                <Cargando />
            ) : error ? (
                <ErrorVisible error={error} reintentar={reintentar} />
            ) : datos.length ? (
                <div className="tabla-contenedor">
                    <table className="tabla-gestion">
                        <caption>{datos.length} fichas de tu cuenta</caption>
                        <thead>
                            <tr>
                                <th>{tipo === "peliculas" ? "Película" : "Cliente"}</th>
                                <th>{tipo === "peliculas" ? "Año" : "Descripción"}</th>
                                <th>Acciones</th>
                            </tr>
                        </thead>
                        <tbody>
                            {datos.map((ficha) => (
                                <FilaGestion key={ficha._id} ficha={ficha} config={config} />
                            ))}
                        </tbody>
                    </table>
                </div>
            ) : (
                <div className="vacio">
                    <h2>Todavía no creaste {tipo}</h2>
                    <p>Agregá tu primera ficha para comenzar.</p>
                </div>
            )}
        </>
    )
}
