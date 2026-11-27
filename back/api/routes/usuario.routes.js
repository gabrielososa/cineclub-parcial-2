import { Router } from "express"
import * as controlador from "../controllers/usuario.controller.js"
import { validar } from "../../middlewares/validate.js"
import { usuarioSchema, loginSchema } from "../../schemas/usuario.js"

const router = Router()
router.post("/", validar(usuarioSchema), controlador.registrar)
router.post("/login", validar(loginSchema), controlador.login)
export default router
