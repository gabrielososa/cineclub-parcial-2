import { test, expect } from "@playwright/test"

test("dos cuentas: administración propia, controles ocultos y enlaces ajenos bloqueados", async ({
    browser,
    request,
}) => {
    const numero = Date.now()
    const password = "Cuenta123!"
    const cuentas = []
    for (const nombre of ["Autora Uno", "Autora Dos"]) {
        const email = `${nombre.replaceAll(" ", "").toLowerCase()}${numero}@example.com`
        const body = {
            name: nombre,
            username: nombre.replaceAll(" ", ""),
            email,
            password,
            passwordConfirm: password,
        }
        expect(
            (await request.post("http://localhost:3334/api/usuarios", { data: body })).status(),
        ).toBe(201)
        const sesion = await request.post("http://localhost:3334/api/usuarios/login", {
            data: { email, password },
        })
        cuentas.push(await sesion.json())
    }
    const [autora, otra] = cuentas
    const pelicula = {
        titulo: "Publicación de Autora Uno",
        director: "Dirección",
        genero: "drama",
        anio: 2024,
        descripcion: "Ficha para comprobar permisos entre cuentas.",
        imagen: "/img/inception.jpg",
        enlace: "https://www.youtube.com/watch?v=Qwe6qXFTdgc",
    }
    const creada = await request.post("http://localhost:3334/api/peliculas", {
        headers: { Authorization: `Bearer ${autora.token}` },
        data: pelicula,
    })
    expect(creada.status()).toBe(201)
    const ficha = await creada.json()
    const contexto = await browser.newContext()
    const page = await contexto.newPage()
    try {
        await page.goto("http://localhost:5174/login")
        await page.getByLabel("Email", { exact: true }).fill(otra.email)
        await page.getByLabel("Contraseña", { exact: true }).fill(password)
        await page.getByRole("button", { name: "Ingresar", exact: true }).click()
        await expect(page).toHaveURL(/\/admin$/)
        await page.goto(`http://localhost:5174/peliculas/${ficha._id}`)
        await expect(page.getByRole("heading", { name: pelicula.titulo })).toBeVisible()
        await expect(page.getByRole("link", { name: "Editar película", exact: true })).toHaveCount(
            0,
        )
        await expect(
            page.getByRole("link", { name: "Eliminar película", exact: true }),
        ).toHaveCount(0)
        await page.goto(`http://localhost:5174/admin/peliculas/${ficha._id}/editar`)
        await expect(page.getByText("Solo podés modificar las fichas que creaste.")).toBeVisible()
        await expect(page.getByRole("button", { name: "Guardar ficha" })).toHaveCount(0)
        await page.goto(`http://localhost:5174/admin/peliculas/${ficha._id}/eliminar`)
        await expect(page.getByRole("button", { name: "Sí, eliminar" })).toHaveCount(0)
        await page.goto("http://localhost:5174/admin/peliculas")
        await expect(page.getByRole("link", { name: pelicula.titulo, exact: true })).toHaveCount(0)
        await page.setViewportSize({ width: 390, height: 844 })
        expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(
            true,
        )
        await page.screenshot({ path: "test-results/admin-movil.png", fullPage: true })
        const intento = await request.put(`http://localhost:3334/api/peliculas/${ficha._id}`, {
            headers: { Authorization: `Bearer ${otra.token}` },
            data: { ...pelicula, titulo: "Intento ajeno" },
        })
        expect(intento.status()).toBe(403)
        expect(
            (await (await request.get(`http://localhost:3334/api/peliculas/${ficha._id}`)).json())
                .titulo,
        ).toBe(pelicula.titulo)
    } finally {
        await contexto.close()
        await request.delete(`http://localhost:3334/api/peliculas/${ficha._id}`, {
            headers: { Authorization: `Bearer ${autora.token}` },
        })
    }
})
