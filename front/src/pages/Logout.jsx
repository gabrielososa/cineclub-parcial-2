import { useEffect } from "react"
import { useNavigate } from "react-router"
import { useLogout } from "../context/session.context.jsx"

export default function Logout() {
    const onLogout = useLogout()
    const navigate = useNavigate()
    useEffect(() => {
        onLogout()
        navigate("/login", { replace: true, state: { success: "Cerraste sesión correctamente." } })
    }, [])
    return <p role="status">Cerrando sesión…</p>
}
