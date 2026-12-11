import * as servicio from "../../services/pelicula.service.js"

export const listado = async (req, res) => res.json(await servicio.getPeliculas(req.query))
export const propias = async (req, res) =>
    res.json(await servicio.getPeliculas(req.query, req.usuario.id))
export const detalle = async (req, res) => res.json(await servicio.getPeliculaById(req.params.id))
export async function crear(req, res) {
    const pelicula = await servicio.guardarPelicula(
        req.validado.body,
        req.usuario.id,
        req.archivoNuevo,
    )
    res.location(`/api/peliculas/${pelicula._id}`).status(201).json(pelicula)
}
export const reemplazar = async (req, res) =>
    res.json(
        await servicio.reemplazarPelicula(
            req.validado.body,
            req.params.id,
            req.usuario.id,
            req.archivoNuevo,
        ),
    )
export const actualizar = async (req, res) =>
    res.json(
        await servicio.actualizarPelicula(
            req.validado.body,
            req.params.id,
            req.usuario.id,
            req.archivoNuevo,
        ),
    )
export async function eliminar(req, res) {
    await servicio.eliminarPelicula(req.params.id, req.usuario.id)
    res.status(204).end()
}
