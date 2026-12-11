import { Link } from "react-router"
import { generos } from "../../schemas/generos.js"

export default function Generos({ params }) {
    return (
        <nav className="generos" aria-label="Filtrar por género">
            {[{ slug: "", nombre: "Todas" }, ...generos].map((genero) => {
                const siguiente = new URLSearchParams(params)
                if (genero.slug) siguiente.set("genero", genero.slug)
                else siguiente.delete("genero")
                return (
                    <Link
                        key={genero.slug}
                        to={`/?${siguiente}`}
                        aria-current={
                            (params.get("genero") || "") === genero.slug ? "true" : undefined
                        }
                    >
                        {genero.nombre}
                    </Link>
                )
            })}
        </nav>
    )
}
