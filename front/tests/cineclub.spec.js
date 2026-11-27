import { test, expect } from "@playwright/test"
import { fileURLToPath } from "node:url"

const poster = fileURLToPath(new URL("../../back/public/img/inception.jpg", import.meta.url))
const sessionKey = "cineclub.session.v2"

test("catálogo real, filtros combinados, imágenes y vista móvil", async ({ page }) => {
    const errores = []
    page.on("pageerror", (error) => errores.push(error.message))
    await page.goto("/")
    await expect(page.locator("article.tarjeta")).toHaveCount(15)
    for (const imagen of await page.locator(".poster img").all()) {
        await imagen.scrollIntoViewIfNeeded()
        await expect(imagen).toHaveJSProperty("complete", true)
        expect(await imagen.evaluate((img) => img.naturalWidth)).toBeGreaterThan(0)
    }
    await page.getByLabel("Buscar película").fill("suenos")
    await page.getByLabel("Género", { exact: true }).selectOption("drama")
    await page.getByLabel("Año", { exact: true }).fill("1994")
    await page.getByRole("button", { name: "Buscar", exact: true }).click()
    await expect(page.locator("article.tarjeta")).toHaveCount(1)
    await expect(page.getByRole("heading", { name: "Sueños de libertad" })).toBeVisible()
    await page.getByRole("button", { name: "Limpiar" }).click()
    await expect(page.locator("article.tarjeta")).toHaveCount(15)
    await page.screenshot({ path: "test-results/catalogo-desktop.png", fullPage: true })
    await page.setViewportSize({ width: 390, height: 844 })
    await page.goto("/")
    await expect(page.locator("article.tarjeta")).toHaveCount(15)
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
    await page.getByRole("button", { name: "Abrir navegación" }).click()
    await expect(page.getByRole("link", { name: "Ingresar", exact: true })).toBeVisible()
    await page.screenshot({ path: "test-results/catalogo-movil.png", fullPage: true })
    await page.goto("/ruta-inexistente")
    await expect(page.getByRole("heading", { name: "Esta escena no existe." })).toBeVisible()
    expect(errores).toEqual([])
})

test("registro, login, CRUD de ambas entidades, sesión y errores", async ({ page }) => {
    test.setTimeout(120000)
    const errores = []
    page.on("pageerror", (error) => errores.push(error.message))
    const email = `navegador${Date.now()}@example.com`
    const password = "Cineclub123!"

    await page.goto("/clientes")
    await expect(page).toHaveURL(/\/login$/)
    await expect(page.getByText("Iniciá sesión para continuar.")).toBeVisible()
    await page.goto("/registro")
    await page.getByRole("button", { name: "Crear cuenta" }).click()
    await expect(page.locator(".error-campo").first()).toBeVisible()
    await page.getByLabel("Nombre", { exact: true }).fill("Prueba Navegador")
    await page.getByLabel("Nombre de usuario", { exact: true }).fill("cineprueba")
    await page.getByLabel("Email", { exact: true }).fill(email)
    await page.getByLabel("Contraseña", { exact: true }).fill(password)
    await page.getByLabel("Confirmá la contraseña", { exact: true }).fill("distinta")
    await page.getByRole("button", { name: "Crear cuenta" }).click()
    await expect(page.getByText("Las contraseñas no coinciden.")).toBeVisible()
    await page.getByLabel("Confirmá la contraseña", { exact: true }).fill(password)
    await page.getByRole("button", { name: "Crear cuenta" }).click()
    await expect(page).toHaveURL(/\/login$/)
    await expect(page.getByText("Tu cuenta está lista. Ya podés ingresar.")).toBeVisible()
    await page.getByLabel("Email", { exact: true }).fill(email)
    await page.getByLabel("Contraseña", { exact: true }).fill("incorrecta")
    await page.getByRole("button", { name: "Ingresar", exact: true }).click()
    await expect(page.getByText("Email o contraseña incorrectos.")).toBeVisible()
    await page.getByLabel("Contraseña", { exact: true }).fill(password)
    await page.getByRole("button", { name: "Ingresar", exact: true }).click()
    await expect(page).toHaveURL("http://localhost:5174/")
    await page.evaluate(() => localStorage.setItem("ajuste-ajeno", "conservar"))

    for (const tipo of ["peliculas", "clientes"]) {
        const pelicula = tipo === "peliculas"
        const label = pelicula ? "película" : "cliente"
        const campo = pelicula ? "Título" : "Nombre"
        await page.goto(pelicula ? "/peliculas/nueva" : "/clientes/nuevo")
        await page.getByRole("button", { name: "Guardar ficha" }).click()
        await expect(page.locator(".error-campo").first()).toBeVisible()
        await page.getByLabel(campo, { exact: true }).fill(`Ficha ${tipo} navegador`)
        if (pelicula) {
            await page.getByLabel("Director", { exact: true }).fill("Dirección de prueba")
            await page.getByLabel("Género", { exact: true }).selectOption("drama")
            await page.getByLabel("Año", { exact: true }).fill("2024")
            await page
                .getByLabel("Enlace al tráiler", { exact: true })
                .fill("https://www.youtube.com/watch?v=Qwe6qXFTdgc")
        }
        await page
            .getByLabel("Descripción", { exact: true })
            .fill("Ficha creada desde React en el navegador real.")
        await page.getByLabel("Archivo de mi dispositivo").check()
        await page.getByLabel("Imagen JPG, PNG o WebP").setInputFiles(poster)
        await page.getByRole("button", { name: "Guardar ficha" }).click()
        await expect(page).toHaveURL(new RegExp(`/${tipo}/[a-f0-9]{24}$`))
        const detalle = page.url()
        await expect(page.getByText("La ficha se creó correctamente.")).toBeVisible()
        const imagen = await page.locator(".poster-detalle").getAttribute("src")
        expect(imagen).toMatch(/localhost:3334\/img\/subida-/)
        await page.getByRole("link", { name: `Editar ${label}`, exact: true }).click()
        await expect(page.getByLabel(campo, { exact: true })).toHaveValue(`Ficha ${tipo} navegador`)
        await page.reload()
        await expect(page.getByRole("heading", { name: `Editar ${label}` })).toBeVisible()
        await page.getByLabel(campo, { exact: true }).fill(`Ficha ${tipo} editada`)
        await page.getByRole("button", { name: "Guardar ficha" }).click()
        await expect(page).toHaveURL(detalle)
        await expect(page.getByRole("heading", { name: `Ficha ${tipo} editada` })).toBeVisible()
        await expect(page.locator(".poster-detalle")).toHaveAttribute("src", imagen)
        await page.goto(pelicula ? "/" : "/clientes")
        await page
            .getByRole("heading", { name: `Ficha ${tipo} editada` })
            .getByRole("link")
            .click()
        await page.getByRole("link", { name: `Eliminar ${label}`, exact: true }).click()
        await page.getByRole("link", { name: "Cancelar", exact: true }).click()
        await expect(page).toHaveURL(detalle)
        await page.getByRole("link", { name: `Eliminar ${label}`, exact: true }).click()
        await page.getByRole("button", { name: "Sí, eliminar" }).click()
        await expect(page.getByText("La ficha se eliminó correctamente.")).toBeVisible()
        await expect(page.getByRole("heading", { name: `Ficha ${tipo} editada` })).toHaveCount(0)
    }

    await page.goto("/logout")
    await expect(page).toHaveURL(/\/login$/)
    expect(await page.evaluate(() => localStorage.getItem("ajuste-ajeno"))).toBe("conservar")
    expect(await page.evaluate((key) => localStorage.getItem(key), sessionKey)).toBeNull()
    await page.goto("/clientes")
    await expect(page).toHaveURL(/\/login$/)

    await page.goto("/registro")
    await page.getByLabel("Nombre", { exact: true }).fill("Prueba Navegador")
    await page.getByLabel("Nombre de usuario", { exact: true }).fill("cineprueba")
    await page.getByLabel("Email", { exact: true }).fill(email)
    await page.getByLabel("Contraseña", { exact: true }).fill(password)
    await page.getByLabel("Confirmá la contraseña", { exact: true }).fill(password)
    await page.getByRole("button", { name: "Crear cuenta" }).click()
    await expect(page.getByText("Ya existe una cuenta con ese email.")).toBeVisible()

    await page.goto("/login")
    await page.getByLabel("Email", { exact: true }).fill(email)
    await page.getByLabel("Contraseña", { exact: true }).fill(password)
    await page.getByRole("button", { name: "Ingresar", exact: true }).click()
    await expect(page).toHaveURL("http://localhost:5174/")
    await page.evaluate((key) => {
        const sesion = JSON.parse(localStorage.getItem(key))
        const partes = sesion.token.split(".")
        partes[2] = `alterada${partes[2]}`
        sesion.token = partes.join(".")
        localStorage.setItem(key, JSON.stringify(sesion))
    }, sessionKey)
    await page.goto("/clientes")
    await expect(page).toHaveURL(/\/login$/)
    await expect(
        page.getByText("Tu sesión venció o dejó de ser válida. Volvé a ingresar."),
    ).toBeVisible()

    await page.evaluate((key) => localStorage.setItem(key, "JSON roto"), sessionKey)
    await page.goto("/clientes")
    await expect(page).toHaveURL(/\/login$/)
    expect(await page.evaluate((key) => localStorage.getItem(key), sessionKey)).toBeNull()

    await page.route("**/api/peliculas?*", (route) => route.abort())
    await page.goto("/")
    await expect(page.getByText(/No se pudo conectar con CineClub/)).toBeVisible()
    await page.unroute("**/api/peliculas?*")
    await page.route("**/api/peliculas?*", (route) =>
        route.fulfill({
            status: 500,
            contentType: "application/json",
            body: JSON.stringify({ message: "Servidor temporalmente no disponible." }),
        }),
    )
    await page.getByRole("button", { name: "Reintentar" }).click()
    await expect(page.getByText("Servidor temporalmente no disponible.")).toBeVisible()
    await page.unroute("**/api/peliculas?*")
    await page.getByRole("button", { name: "Reintentar" }).click()
    await expect(page.locator("article.tarjeta")).toHaveCount(15)
    expect(errores).toEqual([])
})
