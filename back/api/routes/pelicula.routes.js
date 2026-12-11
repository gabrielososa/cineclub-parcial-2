import { Router } from "express"
import * as controlador from "../controllers/pelicula.controller.js"
import { getPeliculaById } from "../../services/pelicula.service.js"
import { validarToken } from "../../middlewares/auth.validate.js"
import { validar } from "../../middlewares/validate.js"
import { recibirImagen } from "../../middlewares/imagen.js"
import { validarFicha } from "../../middlewares/ficha.validate.js"
import { peliculaSchema, peliculaParcialSchema, filtrosSchema } from "../../schemas/pelicula.js"
import { idSchema } from "../../schemas/comun.js"
import { validarPropietario } from "../../middlewares/propiedad.validate.js"

const router = Router()
const idValido = validar(idSchema, "params")
const esPropietario = validarPropietario(getPeliculaById)
router.get("/", validar(filtrosSchema, "query"), controlador.listado)
router.get("/mias", validarToken, validar(filtrosSchema, "query"), controlador.propias)
router.get("/:id", idValido, controlador.detalle)
router.post(
    "/",
    validarToken,
    recibirImagen,
    validarFicha(peliculaSchema, "imagen"),
    controlador.crear,
)
router.put(
    "/:id",
    validarToken,
    idValido,
    esPropietario,
    recibirImagen,
    validarFicha(peliculaSchema, "imagen", getPeliculaById),
    controlador.reemplazar,
)
router.patch(
    "/:id",
    validarToken,
    idValido,
    esPropietario,
    recibirImagen,
    validarFicha(peliculaParcialSchema, "imagen", getPeliculaById),
    controlador.actualizar,
)
router.delete("/:id", validarToken, idValido, esPropietario, controlador.eliminar)
export default router
