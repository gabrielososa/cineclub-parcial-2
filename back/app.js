import express from "express"
import cors from "cors"
import { fileURLToPath } from "node:url"
import peliculasApi from "./api/routes/pelicula.routes.js"
import clientesApi from "./api/routes/cliente.routes.js"
import usuariosApi from "./api/routes/usuario.routes.js"
import { borrarSubida } from "./services/archivo.service.js"

const app = express()
app.disable("x-powered-by")
app.use(cors({ origin: process.env.FRONTEND_ORIGIN || "http://localhost:5173" }))
app.use(express.json({ limit: "100kb" }))
app.use("/img", express.static(fileURLToPath(new URL("./public/img/", import.meta.url))))
app.use("/api/peliculas", peliculasApi)
app.use("/api/clientes", clientesApi)
app.use("/api/usuarios", usuariosApi)
app.use((req, res) => res.status(404).json({ message: "Ruta no encontrada." }))
app.use(async (error, req, res, next) => {
    if (req.rutaNueva) await borrarSubida(req.rutaNueva)
    if (res.headersSent) return next(error)
    const status = [400, 401, 404, 409, 413].includes(error.status) ? error.status : 500
    let message =
        status === 500 ? "No se pudo completar la operación. Intentá nuevamente." : error.message
    if (error.type === "entity.parse.failed") message = "El cuerpo JSON no es válido."
    if (error.type === "entity.too.large") message = "La solicitud supera el tamaño permitido."
    res.status(status).json({
        message,
        ...(error.errors && status === 400 ? { errors: error.errors } : {}),
    })
})
export default app
