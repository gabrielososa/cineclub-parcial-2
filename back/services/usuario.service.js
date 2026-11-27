import bcrypt from "bcrypt"
import jwt from "jsonwebtoken"
import { db } from "./db.js"
import { errorHTTP } from "./validacion.js"

const coleccion = db.collection("Usuarios")
const publico = ({ _id, name, username, email }) => ({ _id, name, username, email })

export async function registrar({ name, username, email, password }) {
    const usuario = { name, username, email, password: await bcrypt.hash(password, 12) }
    try {
        const resultado = await coleccion.insertOne(usuario)
        return publico({ ...usuario, _id: resultado.insertedId })
    } catch (error) {
        if (error.code === 11000) throw errorHTTP(409, "Ya existe una cuenta con ese email.")
        throw error
    }
}

export async function login({ email, password }) {
    const usuario = await coleccion.findOne({ email })
    if (!usuario || !(await bcrypt.compare(password, usuario.password))) {
        throw errorHTTP(401, "Email o contraseña incorrectos.")
    }
    const token = jwt.sign({}, process.env.JWT_SECRET, {
        subject: usuario._id.toHexString(),
        algorithm: "HS256",
        expiresIn: "2h",
    })
    return { ...publico(usuario), token }
}
