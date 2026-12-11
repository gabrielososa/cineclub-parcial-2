import { useEffect, useState } from "react"

export default function useCargarFicha(config, id, reset) {
    const [cargando, setCargando] = useState(Boolean(id))
    const [error, setError] = useState(null)
    const [ficha, setFicha] = useState(null)
    const [intento, setIntento] = useState(0)

    useEffect(() => {
        if (!id) return
        const controller = new AbortController()
        setCargando(true)
        setError(null)
        config
            .obtener(id, controller.signal)
            .then((datos) => {
                if (controller.signal.aborted) return
                setFicha(datos)
                reset(Object.fromEntries(config.campos.map((campo) => [campo, datos[campo]])))
            })
            .catch((err) => {
                if (!controller.signal.aborted) setError(err)
            })
            .finally(() => {
                if (!controller.signal.aborted) setCargando(false)
            })
        return () => controller.abort()
    }, [config, id, reset, intento])

    return { cargando, error, ficha, reintentar: () => setIntento((valor) => valor + 1) }
}
