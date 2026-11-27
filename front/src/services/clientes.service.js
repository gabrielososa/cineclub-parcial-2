import { call } from "./api.service.js"

export const getClientes = (signal) => call("/clientes", { protegido: true, signal })
export const getCliente = (id, signal) => call(`/clientes/${id}`, { protegido: true, signal })
export const crearCliente = (body) => call("/clientes", { method: "POST", body, protegido: true })
export const editarCliente = (id, body) =>
    call(`/clientes/${id}`, { method: "PUT", body, protegido: true })
export const eliminarCliente = (id) =>
    call(`/clientes/${id}`, { method: "DELETE", protegido: true })
