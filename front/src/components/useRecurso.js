import { useEffect, useState } from "react"

export default function useRecurso(cargar, id) {
    const [estado, setEstado] = useState({ datos: null, error: null, cargando: true })
    const [intento, setIntento] = useState(0)
    useEffect(() => {
        const controller = new AbortController()
        setEstado({ datos: null, error: null, cargando: true })
        cargar(id, controller.signal)
            .then((datos) => {
                if (!controller.signal.aborted) setEstado({ datos, error: null, cargando: false })
            })
            .catch((error) => {
                if (!controller.signal.aborted) setEstado({ datos: null, error, cargando: false })
            })
        return () => controller.abort()
    }, [cargar, id, intento])
    return { ...estado, reintentar: () => setIntento((valor) => valor + 1) }
}
