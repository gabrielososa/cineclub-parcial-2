import { useEffect, useState } from "react"
import { Link, NavLink, Outlet, useLocation, useNavigate } from "react-router"
import { useSession } from "../context/session.context.jsx"

export default function Layout() {
    const [abierto, setAbierto] = useState(false)
    const { usuario, mensaje } = useSession()
    const location = useLocation()
    const navigate = useNavigate()

    useEffect(() => {
        setAbierto(false)
    }, [location.pathname])
    useEffect(() => {
        if (mensaje && location.pathname !== "/login") {
            navigate("/login", {
                replace: true,
                state: { message: mensaje, from: location.pathname },
            })
        }
    }, [mensaje, location.pathname, navigate])

    return (
        <>
            <a href="#contenido" className="saltar">
                Saltar al contenido
            </a>
            <header className="cabecera">
                <div className="contenedor barra">
                    <Link className="marca" to="/">
                        CINECLUB<span className="marca-punto">●</span>
                    </Link>
                    <button
                        className="menu-toggle"
                        aria-label="Abrir navegación"
                        aria-expanded={abierto}
                        aria-controls="navegacion"
                        onClick={() => setAbierto(!abierto)}
                    >
                        <span />
                        <span />
                        <span />
                    </button>
                    <nav id="navegacion" aria-label="Principal">
                        <NavLink to="/" end>
                            Películas
                        </NavLink>
                        {usuario ? (
                            <>
                                <NavLink to="/admin">Administración</NavLink>
                                <span className="sesion-nombre">Hola, {usuario.name}</span>
                                <NavLink to="/logout">Cerrar sesión</NavLink>
                            </>
                        ) : (
                            <>
                                <NavLink to="/login">Ingresar</NavLink>
                                <NavLink className="boton pequeno" to="/registro">
                                    Crear cuenta
                                </NavLink>
                            </>
                        )}
                    </nav>
                </div>
            </header>
            <main id="contenido" className="contenedor">
                <Outlet />
            </main>
            <footer className="contenedor pie">
                <span>
                    <strong>CINECLUB</strong> · Historias que nos encuentran.
                </span>
                <span>Aplicaciones Híbridas · Examen final</span>
            </footer>
        </>
    )
}
