import { Router } from "express"
import * as controlador from "../controllers/cliente.controller.js"
import { getClienteById } from "../../services/cliente.service.js"
import { validarToken } from "../../middlewares/auth.validate.js"
import { validar } from "../../middlewares/validate.js"
import { recibirImagen } from "../../middlewares/imagen.js"
import { validarFicha } from "../../middlewares/ficha.validate.js"
import { clienteSchema } from "../../schemas/cliente.js"
import { idSchema } from "../../schemas/comun.js"
import { z } from "zod"

const router = Router()
router.use(validarToken)
const idValido = validar(idSchema, "params")
router.get("/", validar(z.object({}).strict(), "query"), controlador.listado)
router.get("/:id", idValido, controlador.detalle)
router.post("/", recibirImagen, validarFicha(clienteSchema, "foto"), controlador.crear)
router.put(
    "/:id",
    idValido,
    recibirImagen,
    validarFicha(clienteSchema, "foto", getClienteById),
    controlador.reemplazar,
)
router.delete("/:id", idValido, controlador.eliminar)
export default router
