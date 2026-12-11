import express from "express"
import cors from "cors"
import { fileURLToPath } from "node:url"
import { existsSync } from "node:fs"
import peliculasApi from "./api/routes/pelicula.routes.js"
import clientesApi from "./api/routes/cliente.routes.js"
import usuariosApi from "./api/routes/usuario.routes.js"
import { buscarImagen } from "./services/archivo.service.js"

const app = express()
app.disable("x-powered-by")
app.use(
    cors({
        origin:
            process.env.FRONTEND_ORIGIN ||
            process.env.RENDER_EXTERNAL_URL ||
            "http://localhost:5173",
    }),
)
app.use(express.json({ limit: "100kb" }))
app.get("/api/health", (req, res) => res.json({ status: "ok" }))
app.get("/img/:nombre", async (req, res, next) => {
    const archivo = await buscarImagen(`/img/${req.params.nombre}`)
    if (!archivo) return next()
    const contenido = Buffer.isBuffer(archivo.contenido)
        ? archivo.contenido
        : Buffer.from(archivo.contenido.buffer)
    res.set("Cache-Control", "public, max-age=3600").type(archivo.tipo).send(contenido)
})
app.use("/img", express.static(fileURLToPath(new URL("./public/img/", import.meta.url))))
app.use("/img", (req, res) => res.status(404).json({ message: "Imagen no encontrada." }))
app.use("/api/peliculas", peliculasApi)
app.use("/api/clientes", clientesApi)
app.use("/api/usuarios", usuariosApi)
app.use("/api", (req, res) => res.status(404).json({ message: "Ruta no encontrada." }))
const frontend = fileURLToPath(new URL("../front/dist/", import.meta.url))
const index = fileURLToPath(new URL("../front/dist/index.html", import.meta.url))
if (existsSync(index)) {
    app.use(express.static(frontend, { index: false }))
    app.get("/{*ruta}", (req, res, next) => {
        if (!req.accepts("html")) return next()
        res.sendFile(index)
    })
}
app.use((req, res) => res.status(404).json({ message: "Ruta no encontrada." }))
app.use((error, req, res, next) => {
    if (res.headersSent) return next(error)
    const status = [400, 401, 403, 404, 409, 413].includes(error.status) ? error.status : 500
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
