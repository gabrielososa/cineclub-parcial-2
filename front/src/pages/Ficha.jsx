import { useEffect, useState } from "react"
import { Link, useNavigate, useParams } from "react-router"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { peliculaSchema } from "../schemas/pelicula.js"
import { clienteSchema } from "../schemas/cliente.js"
import { generos } from "../schemas/generos.js"
import * as peliculas from "../services/peliculas.service.js"
import * as clientes from "../services/clientes.service.js"
import { imagenUrl } from "../services/api.service.js"
import Campo from "../components/Campo.jsx"
import { Cargando, ErrorVisible } from "../components/Estado.jsx"

export default function Ficha({ tipo }) {
    const { id } = useParams()
    return <FormularioFicha key={`${tipo}-${id || "nueva"}`} tipo={tipo} id={id} />
}

function FormularioFicha({ tipo, id }) {
    const esPelicula = tipo === "peliculas"
    const campoImagen = esPelicula ? "imagen" : "foto"
    const nombre = esPelicula ? "película" : "cliente"
    const schema = esPelicula ? peliculaSchema : clienteSchema
    const navigate = useNavigate()
    const [cargando, setCargando] = useState(Boolean(id))
    const [errorCarga, setErrorCarga] = useState(null)
    const [error, setError] = useState(null)
    const [archivo, setArchivo] = useState(null)
    const [preview, setPreview] = useState("")
    const [modoArchivo, setModoArchivo] = useState(false)
    const [intento, setIntento] = useState(0)
    const {
        register,
        handleSubmit,
        reset,
        setValue,
        setError: errorCampo,
        clearErrors,
        watch,
        formState: { errors, isSubmitting },
    } = useForm({
        resolver: zodResolver(schema),
        defaultValues: {
            [campoImagen]: "",
            ...(esPelicula ? { genero: "", anio: "" } : {}),
        },
    })
    const ruta = watch(campoImagen)

    useEffect(() => {
        if (!id) return
        const controller = new AbortController()
        setCargando(true)
        setErrorCarga(null)
        const cargar = esPelicula ? peliculas.getPelicula : clientes.getCliente
        cargar(id, controller.signal)
            .then((ficha) => {
                if (controller.signal.aborted) return
                const campos = esPelicula
                    ? ["titulo", "descripcion", "genero", "anio", "director", "enlace", "imagen"]
                    : ["nombre", "descripcion", "foto"]
                reset(Object.fromEntries(campos.map((campo) => [campo, ficha[campo]])))
            })
            .catch((err) => {
                if (!controller.signal.aborted) setErrorCarga(err)
            })
            .finally(() => {
                if (!controller.signal.aborted) setCargando(false)
            })
        return () => controller.abort()
    }, [id, esPelicula, reset, intento])

    useEffect(() => {
        if (!archivo) {
            setPreview("")
            return
        }
        const url = URL.createObjectURL(archivo)
        setPreview(url)
        return () => URL.revokeObjectURL(url)
    }, [archivo])

    function elegirArchivo(event) {
        const elegido = event.target.files?.[0]
        clearErrors(campoImagen)
        if (!elegido) {
            setArchivo(null)
            return
        }
        if (
            !elegido.size ||
            elegido.size > 5 * 1024 * 1024 ||
            !["image/jpeg", "image/png", "image/webp"].includes(elegido.type)
        ) {
            errorCampo(campoImagen, { message: "Elegí un único JPG, PNG o WebP de hasta 5 MB." })
            setArchivo(null)
            event.target.value = ""
            return
        }
        setArchivo(elegido)
        setValue(campoImagen, ruta || "/img/sin-poster.svg", { shouldValidate: true })
    }

    async function enviar(datos) {
        setError(null)
        if (modoArchivo && !archivo && !id) {
            errorCampo(campoImagen, { message: "Seleccioná una imagen antes de guardar." })
            return
        }
        let body = datos
        if (archivo && modoArchivo) {
            body = new FormData()
            for (const [campo, valor] of Object.entries(datos)) {
                if (campo !== campoImagen) body.append(campo, valor)
            }
            body.append("archivoImagen", archivo)
        }
        try {
            const ficha = esPelicula
                ? await (id ? peliculas.editarPelicula(id, body) : peliculas.crearPelicula(body))
                : await (id ? clientes.editarCliente(id, body) : clientes.crearCliente(body))
            navigate(`/${tipo}/${ficha._id}`, {
                replace: true,
                state: {
                    success: id
                        ? "Los cambios se guardaron correctamente."
                        : "La ficha se creó correctamente.",
                },
            })
        } catch (err) {
            setError(err)
            for (const [campo, message] of Object.entries(err.errors || {}))
                errorCampo(campo, { message })
        }
    }

    if (cargando) return <Cargando />
    if (errorCarga)
        return <ErrorVisible error={errorCarga} reintentar={() => setIntento(intento + 1)} />
    return (
        <section className="formulario separacion">
            <p className="eyebrow">CATÁLOGO CINECLUB</p>
            <h1>
                {id ? "Editar" : "Agregar"} {nombre}
            </h1>
            <p>
                {id
                    ? "Actualizá la ficha. Podés conservar la imagen actual."
                    : "Completá los datos para sumar una nueva ficha."}
            </p>
            {error && <ErrorVisible error={error} />}
            <form noValidate className="form-grid" onSubmit={handleSubmit(enviar)}>
                {esPelicula ? (
                    <>
                        <Campo
                            name="titulo"
                            label="Título"
                            register={register}
                            errors={errors}
                            maxLength={200}
                        />
                        <Campo
                            name="director"
                            label="Director"
                            register={register}
                            errors={errors}
                            maxLength={200}
                        />
                        <Campo name="genero" label="Género" register={register} errors={errors}>
                            <option value="">Seleccioná un género</option>
                            {generos.map((genero) => (
                                <option key={genero.slug} value={genero.slug}>
                                    {genero.nombre}
                                </option>
                            ))}
                        </Campo>
                        <Campo
                            name="anio"
                            label="Año"
                            register={register}
                            errors={errors}
                            inputMode="numeric"
                        />
                        <div className="ancho">
                            <Campo
                                name="enlace"
                                label="Enlace al tráiler"
                                register={register}
                                errors={errors}
                                placeholder="https://www.youtube.com/watch?v=…"
                            />
                        </div>
                    </>
                ) : (
                    <div className="ancho">
                        <Campo
                            name="nombre"
                            label="Nombre"
                            register={register}
                            errors={errors}
                            maxLength={200}
                        />
                    </div>
                )}
                <Campo
                    name="descripcion"
                    label="Descripción"
                    register={register}
                    errors={errors}
                    multiline
                    rows={4}
                    maxLength={esPelicula ? 2000 : 1000}
                />
                <fieldset className="ancho imagen-campo">
                    <legend>{esPelicula ? "Póster" : "Foto"}</legend>
                    <div className="opciones-imagen">
                        <label>
                            <input
                                type="radio"
                                name="modoImagen"
                                checked={!modoArchivo}
                                onChange={() => {
                                    setModoArchivo(false)
                                    setArchivo(null)
                                }}
                            />{" "}
                            URL o ruta local
                        </label>
                        <label>
                            <input
                                type="radio"
                                name="modoImagen"
                                checked={modoArchivo}
                                onChange={() => setModoArchivo(true)}
                            />{" "}
                            Archivo de mi dispositivo
                        </label>
                    </div>
                    {!modoArchivo && (
                        <Campo
                            name={campoImagen}
                            label="URL o ruta de la imagen"
                            register={register}
                            errors={errors}
                            placeholder="https://… o /img/…"
                        />
                    )}
                    {modoArchivo && (
                        <div className="campo">
                            <label htmlFor="archivoImagen">Imagen JPG, PNG o WebP</label>
                            <input
                                id="archivoImagen"
                                type="file"
                                accept="image/jpeg,image/png,image/webp"
                                onChange={elegirArchivo}
                            />
                            {errors[campoImagen] && (
                                <span className="error-campo">{errors[campoImagen].message}</span>
                            )}
                            <small>
                                Hasta 5 MB.{" "}
                                {id
                                    ? "Si no elegís un archivo, se conserva la imagen actual."
                                    : "Seleccioná una imagen para la ficha."}
                            </small>
                        </div>
                    )}
                    {(preview || ruta) && (
                        <img
                            className="form-preview"
                            src={preview || imagenUrl(ruta)}
                            alt="Vista previa de la imagen"
                        />
                    )}
                </fieldset>
                <div className="botones ancho">
                    <button className="boton" disabled={isSubmitting}>
                        {isSubmitting ? "Guardando…" : "Guardar ficha"}
                    </button>
                    <Link to={id ? `/${tipo}/${id}` : esPelicula ? "/" : "/clientes"}>
                        Cancelar
                    </Link>
                </div>
            </form>
        </section>
    )
}
