import { call } from "./api.service.js"

export const getPeliculas = (filtros = {}, signal) => {
    const query = new URLSearchParams(Object.entries(filtros).filter(([, valor]) => valor !== ""))
    return call(`/peliculas?${query}`, { signal })
}
export const getPelicula = (id, signal) => call(`/peliculas/${id}`, { signal })
export const getMisPeliculas = (signal) => call("/peliculas/mias", { protegido: true, signal })
export const crearPelicula = (body) => call("/peliculas", { method: "POST", body, protegido: true })
export const editarPelicula = (id, body) =>
    call(`/peliculas/${id}`, { method: "PUT", body, protegido: true })
export const eliminarPelicula = (id) =>
    call(`/peliculas/${id}`, { method: "DELETE", protegido: true })
