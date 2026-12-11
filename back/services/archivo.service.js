import { access } from "node:fs/promises"
import { randomUUID } from "node:crypto"
import { errorHTTP, parsear } from "./validacion.js"
import { db } from "./db.js"

const directorio = new URL("../public/img/", import.meta.url)
export const limiteImagen = 5 * 1024 * 1024

export function extensionImagen(archivo) {
    const b = archivo.buffer
    if (!b?.length) throw errorHTTP(400, "La imagen está vacía.")
    if (b.length > limiteImagen) throw errorHTTP(413, "La imagen supera los 5 MB.")
    if (b.length > 12 && b.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10])))
        return "png"
    if (b.length > 4 && b[0] === 255 && b[1] === 216 && b[2] === 255) return "jpg"
    if (
        b.length > 12 &&
        b.toString("ascii", 0, 4) === "RIFF" &&
        b.toString("ascii", 8, 12) === "WEBP"
    )
        return "webp"
    throw errorHTTP(400, "El archivo no es una imagen JPG, PNG o WebP válida.")
}

export async function comprobarImagen(ruta) {
    if (!ruta?.startsWith("/img/")) return
    if (await buscarImagen(ruta)) return
    try {
        await access(new URL(ruta.slice(5), directorio))
    } catch {
        throw errorHTTP(400, "La imagen local indicada no existe.")
    }
}

export async function prepararImagen(datos, archivo, campo, schema, imagenAnterior) {
    let rutaNueva
    const ficha = { ...datos }
    if (archivo) {
        if (Object.hasOwn(ficha, campo))
            throw errorHTTP(400, "Enviá una imagen por archivo o por URL, una a la vez.")
        rutaNueva = `/img/subida-${randomUUID()}.${extensionImagen(archivo)}`
        ficha[campo] = rutaNueva
    } else if (!Object.hasOwn(ficha, campo) && imagenAnterior) {
        ficha[campo] = imagenAnterior
    }
    const validados = parsear(schema, ficha)
    if (!rutaNueva) await comprobarImagen(validados[campo])
    const tipos = { jpg: "image/jpeg", png: "image/png", webp: "image/webp" }
    const archivoNuevo = rutaNueva
        ? {
              ruta: rutaNueva,
              contenido: archivo.buffer,
              tipo: tipos[rutaNueva.split(".").at(-1)],
          }
        : null
    return { datos: validados, archivoNuevo }
}

export async function buscarImagen(ruta) {
    if (!/^\/img\/subida-[a-f0-9-]+\.(jpg|png|webp)$/.test(ruta || "")) return null
    for (const nombre of ["Peliculas", "Clientes"]) {
        const ficha = await db
            .collection(nombre)
            .findOne({ "_archivoImagen.ruta": ruta }, { projection: { _archivoImagen: 1 } })
        if (ficha?._archivoImagen) return ficha._archivoImagen
    }
    return null
}
