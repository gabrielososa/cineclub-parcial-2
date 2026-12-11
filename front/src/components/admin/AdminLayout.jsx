import { Link, NavLink, Outlet } from "react-router"
import { useSession } from "../../context/session.context.jsx"

export default function AdminLayout() {
    const { usuario } = useSession()
    return (
        <div className="admin-area">
            <div className="admin-cabecera">
                <div>
                    <p className="eyebrow">BACKOFFICE</p>
                    <p className="admin-identidad">Administración · {usuario.name}</p>
                </div>
                <Link className="enlace" to="/">
                    Ver sitio público
                </Link>
            </div>
            <nav className="admin-nav" aria-label="Administración">
                <NavLink to="/admin" end>
                    Resumen
                </NavLink>
                <NavLink to="/admin/peliculas">Mis películas</NavLink>
                <NavLink to="/admin/clientes">Mis clientes</NavLink>
            </nav>
            <Outlet />
        </div>
    )
}
