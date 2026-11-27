import { Link } from "react-router"
import Imagen from "./Imagen.jsx"
import { nombreGenero } from "../schemas/generos.js"

export default function PeliculaCard({ pelicula }) {
    return (
        <article className="tarjeta">
            <Link
                className="poster"
                to={`/peliculas/${pelicula._id}`}
                aria-label={`Ver ${pelicula.titulo}`}
            >
                <Imagen
                    ruta={pelicula.imagen}
                    alt={`Póster de ${pelicula.titulo}`}
                    loading="lazy"
                />
                <span className="etiqueta">{nombreGenero(pelicula.genero)}</span>
            </Link>
            <div className="tarjeta-cuerpo">
                <p className="dato">
                    {pelicula.anio} <span>·</span> {pelicula.director}
                </p>
                <h3>
                    <Link to={`/peliculas/${pelicula._id}`}>{pelicula.titulo}</Link>
                </h3>
                <p className="sinopsis">{pelicula.descripcion}</p>
                <div className="acciones">
                    <Link className="enlace" to={`/peliculas/${pelicula._id}`}>
                        Ver detalle →
                    </Link>
                    <a
                        className="enlace"
                        href={pelicula.enlace}
                        target="_blank"
                        rel="noopener noreferrer"
                    >
                        Tráiler ↗
                    </a>
                </div>
            </div>
        </article>
    )
}
