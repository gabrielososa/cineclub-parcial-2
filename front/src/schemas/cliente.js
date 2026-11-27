import { z } from "zod"
import { texto, rutaImagen } from "./comun.js"

export const clienteSchema = z
    .object({
        nombre: texto(),
        foto: rutaImagen,
        descripcion: texto(1000),
    })
    .strict()
