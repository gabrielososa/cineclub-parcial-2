import { z } from "zod"
import { generos } from "../data/generos.js"
import { texto, urlWeb, rutaImagen } from "./comun.js"

const anio = z
    .union([z.string().regex(/^\d{4}$/, "Ingresá un año de cuatro dígitos."), z.number()])
    .transform(Number)
    .pipe(
        z
            .number()
            .int()
            .min(1888)
            .max(new Date().getFullYear() + 5),
    )
const genero = z.enum(
    generos.map((item) => item.slug),
    "Seleccioná un género válido.",
)

export const peliculaSchema = z
    .object({
        titulo: texto(),
        descripcion: texto(2000),
        genero,
        anio,
        director: texto(),
        enlace: urlWeb,
        imagen: rutaImagen,
    })
    .strict()
export const peliculaParcialSchema = peliculaSchema
    .partial()
    .refine((datos) => Object.keys(datos).length > 0, "Enviá al menos un campo para actualizar.")

const filtroOpcional = (schema) =>
    z.preprocess(
        (valor) => (typeof valor === "string" && !valor.trim() ? undefined : valor),
        schema.optional(),
    )
export const filtrosSchema = z
    .object({
        titulo: filtroOpcional(texto(100)),
        genero: filtroOpcional(genero),
        anio: filtroOpcional(z.string().pipe(anio)),
    })
    .strict()
