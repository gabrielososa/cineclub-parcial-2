import { useState } from "react"
import { useNavigate } from "react-router"

export default function useGuardarFicha(config, id, imagen, setErrorCampo) {
    const [error, setError] = useState(null)
    const navigate = useNavigate()

    async function enviar(datos) {
        setError(null)
        const mensaje =
            imagen.errorArchivo ||
            (imagen.modoArchivo && !imagen.archivo && !id
                ? "Seleccioná una imagen antes de guardar."
                : "")
        if (mensaje) {
            setErrorCampo(config.campoImagen, { message: mensaje })
            return
        }
        let body = datos
        if (imagen.modoArchivo && imagen.archivo) {
            body = new FormData()
            for (const [campo, valor] of Object.entries(datos)) {
                if (campo !== config.campoImagen) body.append(campo, valor)
            }
            body.append("archivoImagen", imagen.archivo)
        }
        try {
            const ficha = await (id ? config.editar(id, body) : config.crear(body))
            navigate(`/admin/${config.tipo}/${ficha._id}`, {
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
                setErrorCampo(campo, { message })
        }
    }

    return { enviar, error }
}
