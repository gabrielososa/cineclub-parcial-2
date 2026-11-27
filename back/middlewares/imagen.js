import multer from "multer"
import { limiteImagen } from "../services/archivo.service.js"
import { errorHTTP } from "../services/validacion.js"

const recibir = multer({
    storage: multer.memoryStorage(),
    limits: { fileSize: limiteImagen, files: 1, fields: 8, fieldSize: 10000, parts: 10 },
    fileFilter(req, file, callback) {
        const valido = ["image/jpeg", "image/png", "image/webp"].includes(file.mimetype)
        callback(valido ? null : errorHTTP(400, "Elegí una imagen JPG, PNG o WebP."), valido)
    },
}).single("archivoImagen")

export function recibirImagen(req, res, next) {
    recibir(req, res, (error) => {
        if (!error) return next()
        if (error instanceof multer.MulterError) {
            return next(
                errorHTTP(
                    error.code === "LIMIT_FILE_SIZE" ? 413 : 400,
                    error.code === "LIMIT_FILE_SIZE"
                        ? "La imagen supera los 5 MB."
                        : "Enviá un solo archivo JPG, PNG o WebP y campos válidos.",
                ),
            )
        }
        next(error)
    })
}
