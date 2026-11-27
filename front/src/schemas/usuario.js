import { z } from "zod"

const email = z.string().trim().toLowerCase().pipe(z.email("Ingresá un email válido.").max(254))
const password = z
    .string()
    .min(8, "Usá al menos 8 caracteres.")
    .refine((valor) => new TextEncoder().encode(valor).length <= 72, "Usá hasta 72 bytes UTF-8.")
    .regex(/[A-Z]/, "Agregá una mayúscula.")
    .regex(/[a-z]/, "Agregá una minúscula.")
    .regex(/[0-9]/, "Agregá un número.")
    .regex(/[@#!~%/()=]/, "Agregá un símbolo @#!~%/()=.")

export const usuarioSchema = z
    .object({
        name: z.string().trim().min(3, "Usá al menos 3 caracteres.").max(100),
        username: z.string().trim().min(3, "Usá al menos 3 caracteres.").max(50),
        email,
        password,
        passwordConfirm: z.string(),
    })
    .strict()
    .refine((datos) => datos.password === datos.passwordConfirm, {
        path: ["passwordConfirm"],
        message: "Las contraseñas no coinciden.",
    })

export const loginSchema = z
    .object({
        email,
        password: z
            .string()
            .min(1, "Ingresá tu contraseña.")
            .refine(
                (valor) => new TextEncoder().encode(valor).length <= 72,
                "Usá hasta 72 bytes UTF-8.",
            ),
    })
    .strict()
