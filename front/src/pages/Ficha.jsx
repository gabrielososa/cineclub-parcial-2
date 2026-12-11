import { useParams } from "react-router"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { peliculaSchema } from "../schemas/pelicula.js"
import { clienteSchema } from "../schemas/cliente.js"
import { recursoFicha, esPropietario } from "../services/fichas.service.js"
import { useSession } from "../context/session.context.jsx"
import useCargarFicha from "../hooks/useCargarFicha.js"
import useImagenFicha from "../hooks/useImagenFicha.js"
import useGuardarFicha from "../hooks/useGuardarFicha.js"
import FormularioFicha from "../components/fichas/FormularioFicha.jsx"
import { Cargando, ErrorVisible } from "../components/Estado.jsx"

export default function Ficha({ tipo }) {
    const { id } = useParams()
    return <EditorFicha key={`${tipo}-${id || "nueva"}`} tipo={tipo} id={id} />
}

function EditorFicha({ tipo, id }) {
    const config = recursoFicha(tipo)
    const { usuario } = useSession()
    const form = useForm({
        resolver: zodResolver(tipo === "peliculas" ? peliculaSchema : clienteSchema),
        defaultValues: {
            [config.campoImagen]: "",
            ...(tipo === "peliculas" ? { genero: "", anio: "" } : {}),
        },
    })
    const carga = useCargarFicha(config, id, form.reset)
    const imagen = useImagenFicha(form, config.campoImagen)
    const { enviar, error } = useGuardarFicha(config, id, imagen, form.setError)
    if (carga.cargando) return <Cargando />
    if (carga.error) return <ErrorVisible error={carga.error} reintentar={carga.reintentar} />
    if (id && !esPropietario(carga.ficha, usuario))
        return (
            <ErrorVisible
                error={{ status: 403, message: "Solo podés modificar las fichas que creaste." }}
            />
        )

    return (
        <section className="formulario separacion">
            <p className="eyebrow">ADMINISTRACIÓN CINECLUB</p>
            <h1>
                {id ? "Editar" : "Agregar"} {config.nombre}
            </h1>
            <p>
                {id
                    ? "Actualizá tu ficha. Podés conservar la imagen actual."
                    : "Completá los datos para sumar una ficha a tu cuenta."}
            </p>
            {error && <ErrorVisible error={error} />}
            <FormularioFicha config={config} id={id} form={form} imagen={imagen} enviar={enviar} />
        </section>
    )
}
