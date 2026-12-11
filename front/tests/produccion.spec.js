import { test, expect } from "@playwright/test"

test("build servido por Express: misma URL, sesión, refresco privado y nueva ficha", async ({
    page,
    request,
}) => {
    const password = "Produccion123!"
    const email = `produccion${Date.now()}@example.com`
    const body = {
        name: "Prueba Producción",
        username: "produccion",
        email,
        password,
        passwordConfirm: password,
    }
    expect(
        (await request.post("http://localhost:3334/api/usuarios", { data: body })).status(),
    ).toBe(201)
    await page.goto("http://localhost:3334/")
    await expect(page.locator("article.tarjeta")).toHaveCount(15)
    await page.goto("http://localhost:3334/login")
    await page.getByLabel("Email", { exact: true }).fill(email)
    await page.getByLabel("Contraseña", { exact: true }).fill(password)
    await page.getByRole("button", { name: "Ingresar", exact: true }).click()
    await expect(page).toHaveURL("http://localhost:3334/admin")
    await expect(page.getByRole("heading", { name: "Panel de administración" })).toBeVisible()
    await page.reload()
    await expect(page.getByRole("heading", { name: "Panel de administración" })).toBeVisible()
    await page.screenshot({ path: "test-results/admin-desktop.png", fullPage: true })
    await page.getByRole("link", { name: "Mis clientes", exact: true }).click()
    await page.getByRole("link", { name: "Agregar cliente", exact: true }).click()
    await page.getByLabel("Nombre", { exact: true }).fill("Cliente en build de producción")
    await page
        .getByLabel("Descripción", { exact: true })
        .fill("Ficha guardada desde el frontend compilado.")
    await page.getByLabel("URL o ruta de la imagen", { exact: true }).fill("/img/cliente.svg")
    await page.getByRole("button", { name: "Guardar ficha" }).click()
    await expect(
        page.getByRole("heading", { name: "Cliente en build de producción" }),
    ).toBeVisible()
    await page.reload()
    await expect(
        page.getByRole("heading", { name: "Cliente en build de producción" }),
    ).toBeVisible()
    await expect(page.locator(".poster-detalle")).toHaveAttribute(
        "src",
        "http://localhost:3334/img/cliente.svg",
    )
    await page.getByRole("link", { name: "Cerrar sesión", exact: true }).click()
    await expect(page).toHaveURL("http://localhost:3334/login")
    await page.goto("http://localhost:3334/admin/clientes")
    await expect(page).toHaveURL("http://localhost:3334/login")
})
