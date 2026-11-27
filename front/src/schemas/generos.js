export const generos = [
    { slug: "accion", nombre: "Acción" },
    { slug: "comedia", nombre: "Comedia" },
    { slug: "drama", nombre: "Drama" },
    { slug: "terror", nombre: "Terror" },
    { slug: "animacion", nombre: "Animación" },
]

export function nombreGenero(slug) {
    return generos.find((genero) => genero.slug === slug)?.nombre || slug
}
