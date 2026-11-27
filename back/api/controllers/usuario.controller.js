import * as servicio from "../../services/usuario.service.js"

export const registrar = async (req, res) =>
    res.status(201).json(await servicio.registrar(req.validado.body))
export const login = async (req, res) => res.json(await servicio.login(req.validado.body))
