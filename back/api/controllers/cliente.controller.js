import * as servicio from "../../services/cliente.service.js"

export const listado = async (req, res) => res.json(await servicio.getClientes(req.usuario.id))
export const detalle = async (req, res) =>
    res.json(await servicio.getClienteById(req.params.id, req.usuario.id))
export async function crear(req, res) {
    const cliente = await servicio.guardarCliente(
        req.validado.body,
        req.usuario.id,
        req.archivoNuevo,
    )
    res.location(`/api/clientes/${cliente._id}`).status(201).json(cliente)
}
export const reemplazar = async (req, res) =>
    res.json(
        await servicio.reemplazarCliente(
            req.validado.body,
            req.params.id,
            req.usuario.id,
            req.archivoNuevo,
        ),
    )
export async function eliminar(req, res) {
    await servicio.eliminarCliente(req.params.id, req.usuario.id)
    res.status(204).end()
}
