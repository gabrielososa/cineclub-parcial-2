import { useState } from "react"
import { Link, useNavigate, useParams } from "react-router"
import { getPelicula, eliminarPelicula } from "../services/peliculas.service.js"
import { getCliente, eliminarCliente } from "../services/clientes.service.js"
import useRecurso from "../components/useRecurso.js"
import { Cargando, ErrorVisible } from "../components/Estado.jsx"
import { useSession } from "../context/session.context.jsx"
import { esPropietario } from "../services/fichas.service.js"

export default function Eliminar({ tipo }) {
    const esPelicula = tipo === "peliculas"
    const { id } = useParams()
    const navigate = useNavigate()
    const { usuario } = useSession()
    const { datos, cargando, error, reintentar } = useRecurso(
        esPelicula ? getPelicula : getCliente,
        id,
    )
    const [enviando, setEnviando] = useState(false)
    const [fallo, setFallo] = useState(null)
    if (cargando) return <Cargando />
    if (error) return <ErrorVisible error={error} reintentar={reintentar} />
    if (!esPropietario(datos, usuario))
        return (
            <ErrorVisible
                error={{ status: 403, message: "Solo podés modificar las fichas que creaste." }}
            />
        )

    async function confirmar() {
        if (enviando) return
        setEnviando(true)
        setFallo(null)
        try {
            await (esPelicula ? eliminarPelicula : eliminarCliente)(id)
            navigate(`/admin/${tipo}`, {
                replace: true,
                state: { success: "La ficha se eliminó correctamente." },
            })
        } catch (err) {
            setFallo(err)
        } finally {
            setEnviando(false)
        }
    }

    return (
        <section className="formulario separacion">
            <p className="eyebrow">CONFIRMAR BAJA</p>
            <h1>Eliminar {esPelicula ? "película" : "cliente"}</h1>
            <p>
                ¿Querés eliminar «{datos.titulo || datos.nombre}»? La ficha dejará de estar
                disponible.
            </p>
            {fallo && <ErrorVisible error={fallo} />}
            <div className="botones">
                <button className="boton peligro" disabled={enviando} onClick={confirmar}>
                    {enviando ? "Eliminando…" : "Sí, eliminar"}
                </button>
                <Link to={`/admin/${tipo}/${id}`}>Cancelar</Link>
            </div>
        </section>
    )
}
