import { z } from "zod"

export const texto = (maximo = 200) =>
    z
        .string("Ingresá texto.")
        .trim()
        .min(1, "Este campo es obligatorio.")
        .max(maximo, `Usá hasta ${maximo} caracteres.`)

export function esUrlWeb(valor) {
    try {
        const url = new URL(valor)
        return ["http:", "https:"].includes(url.protocol) && !url.username && !url.password
    } catch {
        return false
    }
}
export const urlWeb = texto(2000).refine(esUrlWeb, "Usá una URL http o https válida.")
export const rutaImagen = texto(2000).refine(
    (valor) => /^\/img\/[a-zA-Z0-9_-]+\.(svg|png|jpg|jpeg|webp)$/.test(valor) || esUrlWeb(valor),
    "Usá una URL http/https o una ruta /img/archivo.jpg válida.",
)
export const idSchema = z
    .object({
        id: z
            .string()
            .regex(/^[a-fA-F0-9]{24}$/, "ID inválido: debe tener 24 caracteres hexadecimales."),
    })
    .strict()
