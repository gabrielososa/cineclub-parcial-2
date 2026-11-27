import { call } from "./api.service.js"

export const registrar = (body) => call("/usuarios", { method: "POST", body })
export const login = (body) => call("/usuarios/login", { method: "POST", body })
