import { Link } from "react-router"

export default function NoEncontrada() {
    return (
        <section className="vacio separacion">
            <p className="eyebrow">ERROR 404</p>
            <h1>Esta escena no existe.</h1>
            <p>La página que buscás no está disponible.</p>
            <Link className="boton" to="/">
                Volver al catálogo
            </Link>
        </section>
    )
}
