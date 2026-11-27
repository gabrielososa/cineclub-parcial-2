import test from "node:test"
import assert from "node:assert/strict"
import { randomBytes } from "node:crypto"
import { once } from "node:events"
import { readFile, readdir } from "node:fs/promises"
import { MongoMemoryServer } from "mongodb-memory-server"
import bcrypt from "bcrypt"
import jwt from "jsonwebtoken"

test("API real contra MongoDB temporal independiente", { timeout: 240000 }, async (t) => {
    const mongo = await MongoMemoryServer.create()
    process.env.MONGO_URI = mongo.getUri()
    process.env.MONGO_DB = `cineclub_test_${Date.now()}`
    process.env.JWT_SECRET = randomBytes(48).toString("hex")
    const { conectarDB, cerrarDB, db } = await import("../../services/db.js")
    const { seed } = await import("../../scripts/seed.js")
    const { peliculas } = await import("../../data/peliculas.js")
    let server
    t.after(async () => {
        if (server) await new Promise((resolve) => server.close(resolve))
        await cerrarDB()
        await mongo.stop()
    })
    await conectarDB()
    const { default: app } = await import("../../app.js")
    server = app.listen(0, "127.0.0.1")
    await once(server, "listening")
    const base = `http://127.0.0.1:${server.address().port}`
    let token
    let usuario
    const cuenta = {
        name: "Prueba CineClub",
        username: "prueba",
        email: "  PRUEBA@EXAMPLE.COM ",
        password: "Prueba123!",
        passwordConfirm: "Prueba123!",
    }

    async function call(path, { method = "GET", body, auth = token } = {}) {
        const headers = {}
        if (auth) headers.Authorization = `Bearer ${auth}`
        if (body !== undefined && !(body instanceof FormData))
            headers["Content-Type"] = "application/json"
        const res = await fetch(`${base}${path}`, {
            method,
            headers,
            body:
                body === undefined
                    ? undefined
                    : body instanceof FormData
                      ? body
                      : JSON.stringify(body),
        })
        return { status: res.status, data: res.status === 204 ? null : await res.json() }
    }

    await t.test(
        "registro, normalización, índice único, reglas y hash sin exposición",
        async () => {
            const registro = await call("/api/usuarios", { method: "POST", body: cuenta })
            assert.equal(registro.status, 201)
            usuario = registro.data
            assert.equal(usuario.email, "prueba@example.com")
            assert.equal(usuario.password, undefined)
            const guardado = await db.collection("Usuarios").findOne({ email: usuario.email })
            assert.notEqual(guardado.password, cuenta.password)
            assert.equal(await bcrypt.compare(cuenta.password, guardado.password), true)
            assert.equal(guardado.passwordConfirm, undefined)
            assert.equal(
                (await call("/api/usuarios", { method: "POST", body: cuenta })).status,
                409,
            )
            for (const cambios of [
                { passwordConfirm: "otra" },
                { password: "corta" },
                { rol: "admin" },
                { password: `Aa1!${"é".repeat(35)}` },
            ]) {
                assert.equal(
                    (
                        await call("/api/usuarios", {
                            method: "POST",
                            body: { ...cuenta, ...cambios },
                        })
                    ).status,
                    400,
                )
            }
        },
    )

    await t.test("login válido/incorrecto y token inválido, ausente o vencido", async () => {
        const credenciales = { email: cuenta.email, password: cuenta.password }
        const valido = await call("/api/usuarios/login", { method: "POST", body: credenciales })
        assert.equal(valido.status, 200)
        assert.equal(valido.data.password, undefined)
        token = valido.data.token
        assert.equal(jwt.verify(token, process.env.JWT_SECRET).sub, usuario._id)
        for (const email of [cuenta.email, "ausente@example.com"]) {
            const res = await call("/api/usuarios/login", {
                method: "POST",
                body: { email, password: "incorrecta" },
            })
            assert.equal(res.status, 401)
            assert.equal(res.data.message, "Email o contraseña incorrectos.")
        }
        const vencido = jwt.sign({}, process.env.JWT_SECRET, {
            subject: usuario._id,
            expiresIn: -1,
        })
        const firmaAjena = jwt.sign({}, "otro-secreto", { subject: usuario._id, expiresIn: "2h" })
        for (const auth of [null, "incorrecto", vencido, firmaAjena]) {
            for (const [path, method] of [
                ["/api/clientes", "GET"],
                ["/api/peliculas", "POST"],
            ]) {
                assert.equal((await call(path, { method, auth })).status, 401)
            }
        }
        assert.equal((await call("/api/clientes")).status, 200)
    })

    await t.test(
        "seed repetible: 15 películas, cinco géneros, enlaces y pósters originales",
        async () => {
            await seed()
            const primera = await call("/api/peliculas", { auth: null })
            assert.equal(primera.status, 200)
            assert.equal(primera.data.length, 15)
            assert.equal(new Set(primera.data.map((p) => p.genero)).size, 5)
            await seed()
            assert.equal(await db.collection("Peliculas").countDocuments(), 15)
            assert.equal(await db.collection("Clientes").countDocuments(), 2)
            for (const original of peliculas) {
                const actual = primera.data.find((p) => p.titulo === original.titulo)
                for (const [campo, valor] of Object.entries(original))
                    assert.deepEqual(actual[campo], valor)
                const res = await fetch(`${base}${actual.imagen}`)
                assert.equal(res.status, 200)
                assert.ok((await res.arrayBuffer()).byteLength > 0)
            }
            const filtro = await call("/api/peliculas?genero=drama&anio=1994&titulo=suenos", {
                auth: null,
            })
            assert.equal(filtro.data.length, 1)
            assert.equal(filtro.data[0].titulo, "Sueños de libertad")
            for (const query of ["anio=2024x", "genero=otro", "titulo=a&titulo=b", "extra=1"]) {
                assert.equal((await call(`/api/peliculas?${query}`)).status, 400)
            }
        },
    )

    await t.test("CRUD completo JSON, IDs, campos prohibidos y bajas lógicas", async () => {
        for (const [recurso, datos, titulo] of [
            ["peliculas", { ...peliculas[0], titulo: "Película de prueba" }, "titulo"],
            [
                "clientes",
                { nombre: "Cliente de prueba", foto: "/img/cliente.svg", descripcion: "Ficha" },
                "nombre",
            ],
        ]) {
            const uri = `/api/${recurso}`
            assert.equal((await call(`${uri}/no-id`)).status, 400)
            assert.equal((await call(`${uri}/0123456789abcdef01234567`)).status, 404)
            for (const body of [
                { ...datos, eliminado: true },
                { ...datos, _id: "0123456789abcdef01234567" },
                { ...datos, [titulo]: "" },
            ]) {
                assert.equal((await call(uri, { method: "POST", body })).status, 400)
            }
            const nueva = await call(uri, { method: "POST", body: datos })
            assert.equal(nueva.status, 201)
            const path = `${uri}/${nueva.data._id}`
            assert.equal((await call(path)).status, 200)
            assert.ok((await call(uri)).data.some((p) => p._id === nueva.data._id))
            const campoImagen = recurso === "peliculas" ? "imagen" : "foto"
            const { [campoImagen]: omitida, ...sinImagen } = datos
            const editada = await call(path, {
                method: "PUT",
                body: { ...sinImagen, [titulo]: "Ficha editada" },
            })
            assert.equal(editada.status, 200)
            assert.equal(editada.data[campoImagen], omitida)
            if (recurso === "peliculas") {
                assert.equal((await call(path, { method: "PATCH", body: {} })).status, 400)
                assert.equal(
                    (await call(path, { method: "PATCH", body: { titulo: "Cambio parcial" } })).data
                        .titulo,
                    "Cambio parcial",
                )
            }
            assert.equal((await call(path, { method: "DELETE" })).status, 204)
            assert.equal((await call(path)).status, 404)
            assert.equal((await call(path, { method: "PUT", body: datos })).status, 404)
            assert.equal(
                (await call(uri)).data.some((p) => p._id === nueva.data._id),
                false,
            )
            const almacenada = await db
                .collection(recurso === "peliculas" ? "Peliculas" : "Clientes")
                .findOne({ [titulo]: recurso === "peliculas" ? "Cambio parcial" : "Ficha editada" })
            assert.equal(almacenada.eliminado, true)
        }
        await db
            .collection("Clientes")
            .insertOne({
                nombre: "Cliente anterior sin flag",
                foto: "/img/cliente.svg",
                descripcion: "Legado",
            })
        assert.ok(
            (await call("/api/clientes")).data.some(
                (p) => p.nombre === "Cliente anterior sin flag",
            ),
        )
    })

    await t.test(
        "Multer: archivo real, edición sin archivo, límite y limpieza de escrituras fallidas",
        async () => {
            const bytes = await readFile(new URL("../../public/img/inception.jpg", import.meta.url))
            const carpeta = new URL("../../public/img/", import.meta.url)
            const antes = (await readdir(carpeta)).sort()
            const nuevas = []
            t.after(async () => {
                const { borrarSubida } = await import("../../services/archivo.service.js")
                for (const ruta of nuevas) await borrarSubida(ruta)
            })
            function multipart(datos, archivo = bytes, type = "image/jpeg") {
                const form = new FormData()
                for (const [campo, valor] of Object.entries(datos)) form.append(campo, valor)
                form.append("archivoImagen", new Blob([archivo], { type }), "imagen.jpg")
                return form
            }
            assert.equal(
                (
                    await call("/api/peliculas", {
                        method: "POST",
                        body: multipart({ titulo: "Incompleta" }),
                    })
                ).status,
                400,
            )
            assert.deepEqual((await readdir(carpeta)).sort(), antes)
            for (const [recurso, datos, campo] of [
                ["peliculas", { ...peliculas[0], titulo: "Carga de archivo" }, "imagen"],
                [
                    "clientes",
                    {
                        nombre: "Carga de foto",
                        descripcion: "Imagen local",
                        foto: "/img/cliente.svg",
                    },
                    "foto",
                ],
            ]) {
                const { [campo]: omitida, ...sinImagen } = datos
                const alta = await call(`/api/${recurso}`, {
                    method: "POST",
                    body: multipart(sinImagen),
                })
                assert.equal(alta.status, 201)
                nuevas.push(alta.data[campo])
                assert.match(alta.data[campo], /^\/img\/subida-/)
                assert.equal((await fetch(`${base}${alta.data[campo]}`)).status, 200)
                const path = `/api/${recurso}/${alta.data._id}`
                const editada = await call(path, { method: "PUT", body: sinImagen })
                assert.equal(editada.data[campo], alta.data[campo])
                const grande = multipart(sinImagen, Buffer.alloc(5 * 1024 * 1024 + 1))
                assert.equal((await call(path, { method: "PUT", body: grande })).status, 413)
                assert.equal(
                    (
                        await call(path, {
                            method: "PUT",
                            body: multipart(sinImagen, Buffer.from("no imagen")),
                        })
                    ).status,
                    400,
                )
            }
            const { imagen, ...sinImagen } = peliculas[0]
            await db.command({
                collMod: "Peliculas",
                validator: { titulo: { $ne: "Falla controlada" } },
                validationLevel: "strict",
            })
            const antesFallo = (await readdir(carpeta)).sort()
            const fallida = await call("/api/peliculas", {
                method: "POST",
                body: multipart({ ...sinImagen, titulo: "Falla controlada" }),
            })
            assert.equal(fallida.status, 500)
            assert.deepEqual((await readdir(carpeta)).sort(), antesFallo)
            await db.command({ collMod: "Peliculas", validator: {} })
        },
    )

    await t.test(
        "seed conserva registros dados de baja y no expone formularios antiguos",
        async () => {
            const pelicula = await db
                .collection("Peliculas")
                .findOne({ titulo: peliculas[0].titulo })
            const cliente = await db.collection("Clientes").findOne({ nombre: "Alex Demo" })
            await call(`/api/peliculas/${pelicula._id}`, {
                method: "PATCH",
                body: { titulo: "Título inicial editado" },
            })
            await call(`/api/clientes/${cliente._id}`, {
                method: "PUT",
                body: { nombre: "Nombre inicial editado", descripcion: "Editado" },
            })
            await call(`/api/peliculas/${pelicula._id}`, { method: "DELETE" })
            await call(`/api/clientes/${cliente._id}`, { method: "DELETE" })
            const cantidades = await Promise.all(
                ["Peliculas", "Clientes"].map((coleccion) =>
                    db.collection(coleccion).countDocuments(),
                ),
            )
            await seed()
            assert.deepEqual(
                await Promise.all(
                    ["Peliculas", "Clientes"].map((coleccion) =>
                        db.collection(coleccion).countDocuments(),
                    ),
                ),
                cantidades,
            )
            assert.equal((await call(`/api/peliculas/${pelicula._id}`)).status, 404)
            assert.equal((await call(`/api/clientes/${cliente._id}`)).status, 404)
            assert.equal((await call("/peliculas/nueva")).status, 404)
            assert.equal((await call("/clientes/nuevo")).status, 404)
        },
    )
})
