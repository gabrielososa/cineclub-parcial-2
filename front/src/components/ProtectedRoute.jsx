import { Navigate, Outlet, useLocation } from "react-router"
import { useSession } from "../context/session.context.jsx"

export default function ProtectedRoute() {
    const { usuario, mensaje } = useSession()
    const location = useLocation()
    return usuario ? (
        <Outlet />
    ) : (
        <Navigate
            to="/login"
            replace
            state={{
                from: location.pathname,
                message: mensaje || "Iniciá sesión para continuar.",
            }}
        />
    )
}
