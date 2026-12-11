import { Link } from "react-router"
import useCatalogo from "../hooks/useCatalogo.js"
import { useSession } from "../context/session.context.jsx"
import { Aviso, Cargando, ErrorVisible } from "../components/Estado.jsx"
import PeliculaCard from "../components/PeliculaCard.jsx"
import Generos from "../components/catalogo/Generos.jsx"
import Filtros from "../components/catalogo/Filtros.jsx"

export default function Catalogo() {
    const catalogo = useCatalogo()
    const { usuario } = useSession()
    const { datos, cargando, error, reintentar } = catalogo
    return (
        <>
            <section className="hero">
                <p className="eyebrow">PARA LOS QUE VIVEN EL CINE</p>
                <h1>
                    Una historia para
                    <br />
                    <em>cada momento.</em>
                </h1>
                <p>Explorá nuestro catálogo y encontrá tu próxima gran película.</p>
                {usuario && (
                    <Link className="boton pequeno" to="/admin">
                        Ir a mi administración
                    </Link>
                )}
            </section>
            <Aviso />
            <Generos params={catalogo.params} />
            <Filtros {...catalogo} />
            <div className="titulo-listado">
                <h2>Cartelera CineClub</h2>
                <span>{!cargando && `${datos.length} películas`}</span>
            </div>
            {cargando ? (
                <Cargando />
            ) : error ? (
                <ErrorVisible error={error} reintentar={reintentar} />
            ) : datos.length ? (
                <div className="grilla">
                    {datos.map((pelicula) => (
                        <PeliculaCard key={pelicula._id} pelicula={pelicula} />
                    ))}
                </div>
            ) : (
                <div className="vacio">
                    <h2>No encontramos películas</h2>
                    <p>Probá con otro título, género o año.</p>
                </div>
            )}
        </>
    )
}
