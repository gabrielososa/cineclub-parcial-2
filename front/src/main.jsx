import { StrictMode } from "react"
import { createRoot } from "react-dom/client"
import { createBrowserRouter } from "react-router"
import { RouterProvider } from "react-router/dom"
import { SessionProvider } from "./context/session.context.jsx"
import Layout from "./components/Layout.jsx"
import ProtectedRoute from "./components/ProtectedRoute.jsx"
import Catalogo from "./pages/Catalogo.jsx"
import Clientes from "./pages/Clientes.jsx"
import Detalle from "./pages/Detalle.jsx"
import Ficha from "./pages/Ficha.jsx"
import Eliminar from "./pages/Eliminar.jsx"
import Auth from "./pages/Auth.jsx"
import Logout from "./pages/Logout.jsx"
import NoEncontrada from "./pages/NoEncontrada.jsx"
import "./style.css"

const router = createBrowserRouter([
    {
        element: <Layout />,
        children: [
            { path: "/", element: <Catalogo /> },
            { path: "/peliculas", element: <Catalogo /> },
            { path: "/peliculas/:id", element: <Detalle tipo="peliculas" /> },
            { path: "/login", element: <Auth key="login" /> },
            { path: "/registro", element: <Auth key="registro" registro /> },
            { path: "/logout", element: <Logout /> },
            {
                element: <ProtectedRoute />,
                children: [
                    { path: "/peliculas/nueva", element: <Ficha tipo="peliculas" /> },
                    { path: "/peliculas/:id/editar", element: <Ficha tipo="peliculas" /> },
                    { path: "/peliculas/:id/eliminar", element: <Eliminar tipo="peliculas" /> },
                    { path: "/clientes", element: <Clientes /> },
                    { path: "/clientes/nuevo", element: <Ficha tipo="clientes" /> },
                    { path: "/clientes/:id", element: <Detalle tipo="clientes" /> },
                    { path: "/clientes/:id/editar", element: <Ficha tipo="clientes" /> },
                    { path: "/clientes/:id/eliminar", element: <Eliminar tipo="clientes" /> },
                ],
            },
            { path: "*", element: <NoEncontrada /> },
        ],
    },
])

createRoot(document.getElementById("root")).render(
    <StrictMode>
        <SessionProvider>
            <RouterProvider router={router} />
        </SessionProvider>
    </StrictMode>,
)
