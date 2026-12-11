import { useEffect, useState } from "react"

export default function useImagenFicha(form, campo) {
    const [archivo, setArchivo] = useState(null)
    const [modoArchivo, setModoArchivo] = useState(false)
    const [preview, setPreview] = useState("")
    const [errorArchivo, setErrorArchivo] = useState("")
    const ruta = form.watch(campo)

    useEffect(() => {
        if (!archivo) {
            setPreview("")
            return
        }
        const url = URL.createObjectURL(archivo)
        setPreview(url)
        return () => URL.revokeObjectURL(url)
    }, [archivo])

    function cambiarModo(usarArchivo) {
        setModoArchivo(usarArchivo)
        setArchivo(null)
        setErrorArchivo("")
        form.clearErrors(campo)
    }

    function elegirArchivo(event) {
        const elegido = event.target.files?.[0]
        setArchivo(null)
        setErrorArchivo("")
        form.clearErrors(campo)
        if (!elegido) return
        if (
            !elegido.size ||
            elegido.size > 5 * 1024 * 1024 ||
            !["image/jpeg", "image/png", "image/webp"].includes(elegido.type)
        ) {
            const message = "Elegí un único JPG, PNG o WebP de hasta 5 MB."
            setErrorArchivo(message)
            form.setError(campo, { message })
            event.target.value = ""
            return
        }
        setArchivo(elegido)
        form.setValue(campo, ruta || "/img/sin-poster.svg", { shouldValidate: true })
    }

    return { archivo, modoArchivo, preview, ruta, errorArchivo, cambiarModo, elegirArchivo }
}
