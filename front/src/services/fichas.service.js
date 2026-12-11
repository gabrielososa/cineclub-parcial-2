import * as peliculas from "./peliculas.service.js"
import * as clientes from "./clientes.service.js"

const recursos = {
    peliculas: {
        tipo: "peliculas",
        nombre: "película",
        plural: "Mis películas",
        titulo: "titulo",
        campoImagen: "imagen",
        nuevo: "nueva",
        campos: ["titulo", "director", "genero", "anio", "enlace", "descripcion", "imagen"],
        listar: peliculas.getMisPeliculas,
        obtener: peliculas.getPelicula,
        crear: peliculas.crearPelicula,
        editar: peliculas.editarPelicula,
        eliminar: peliculas.eliminarPelicula,
    },
    clientes: {
        tipo: "clientes",
        nombre: "cliente",
        plural: "Mis clientes",
        titulo: "nombre",
        campoImagen: "foto",
        nuevo: "nuevo",
        campos: ["nombre", "descripcion", "foto"],
        listar: clientes.getClientes,
        obtener: clientes.getCliente,
        crear: clientes.crearCliente,
        editar: clientes.editarCliente,
        eliminar: clientes.eliminarCliente,
    },
}

export const recursoFicha = (tipo) => recursos[tipo]
export const esPropietario = (ficha, usuario) =>
    Boolean(ficha?.propietarioId && usuario?._id && ficha.propietarioId === usuario._id)
