import { useEffect, useState } from "react"
import { useSearchParams } from "react-router"
import { getPeliculas } from "../services/peliculas.service.js"
import { filtrosSchema } from "../schemas/pelicula.js"

export default function useCatalogo() {
    const [params, setParams] = useSearchParams()
    const [form, setForm] = useState({ titulo: "", genero: "", anio: "" })
    const [datos, setDatos] = useState([])
    const [error, setError] = useState(null)
    const [cargando, setCargando] = useState(true)
    const [intento, setIntento] = useState(0)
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

    return {
        params,
        form,
        setForm,
        datos,
        error,
        cargando,
        buscar,
        limpiar: () => setParams({}),
        reintentar: () => setIntento((valor) => valor + 1),
    }
}
