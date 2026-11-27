import { useEffect, useState } from "react"
import { Link, useSearchParams } from "react-router"
import { getPeliculas } from "../services/peliculas.service.js"
import { generos } from "../schemas/generos.js"
import { filtrosSchema } from "../schemas/pelicula.js"
import { useSession } from "../context/session.context.jsx"
import { Aviso, Cargando, ErrorVisible } from "../components/Estado.jsx"
import PeliculaCard from "../components/PeliculaCard.jsx"

export default function Catalogo() {
    const [params, setParams] = useSearchParams()
    const [form, setForm] = useState({ titulo: "", genero: "", anio: "" })
    const [datos, setDatos] = useState([])
    const [error, setError] = useState(null)
    const [cargando, setCargando] = useState(true)
    const [intento, setIntento] = useState(0)
    const { usuario } = useSession()
    const query = params.toString()

    useEffect(() => {
        const filtros = Object.fromEntries(new URLSearchParams(query))
        setForm({ titulo: "", genero: "", anio: "", ...filtros })
        const controller = new AbortController()
        setCargando(true)
        setError(null)
        getPeliculas(filtros, controller.signal)
            .then((lista) => {
                if (!controller.signal.aborted) setDatos(lista)
            })
            .catch((err) => {
                if (!controller.signal.aborted) setError(err)
            })
            .finally(() => {
                if (!controller.signal.aborted) setCargando(false)
            })
        return () => controller.abort()
    }, [query, intento])

    function buscar(event) {
        event.preventDefault()
        const resultado = filtrosSchema.safeParse(form)
        if (!resultado.success) {
            setError(new Error(resultado.error.issues.map((issue) => issue.message).join(" ")))
            return
        }
        setParams(Object.fromEntries(Object.entries(form).filter(([, valor]) => valor.trim())))
    }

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
                    <Link className="boton pequeno" to="/peliculas/nueva">
                        + Agregar película
                    </Link>
                )}
            </section>
            <Aviso />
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
            <form className="filtros" onSubmit={buscar}>
                <div className="campo busqueda">
                    <label htmlFor="buscar">Buscar película</label>
                    <input
                        id="buscar"
                        placeholder="Título de la película…"
                        maxLength={100}
                        value={form.titulo}
                        onChange={(event) => setForm({ ...form, titulo: event.target.value })}
                    />
                </div>
                <div className="campo">
                    <label htmlFor="genero">Género</label>
                    <select
                        id="genero"
                        value={form.genero}
                        onChange={(event) => setForm({ ...form, genero: event.target.value })}
                    >
                        <option value="">Todos los géneros</option>
                        {generos.map((genero) => (
                            <option key={genero.slug} value={genero.slug}>
                                {genero.nombre}
                            </option>
                        ))}
                    </select>
                </div>
                <div className="campo">
                    <label htmlFor="anio">Año</label>
                    <input
                        id="anio"
                        placeholder="Ej. 2017"
                        inputMode="numeric"
                        value={form.anio}
                        onChange={(event) => setForm({ ...form, anio: event.target.value })}
                    />
                </div>
                <button className="boton" disabled={cargando}>
                    Buscar
                </button>
                <button type="button" className="limpiar boton-texto" onClick={() => setParams({})}>
                    Limpiar
                </button>
            </form>
            <div className="titulo-listado">
                <h2>Cartelera CineClub</h2>
                <span>{!cargando && `${datos.length} películas`}</span>
            </div>
            {cargando ? (
                <Cargando />
            ) : error ? (
                <ErrorVisible error={error} reintentar={() => setIntento(intento + 1)} />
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
