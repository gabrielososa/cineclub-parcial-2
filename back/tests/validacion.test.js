import test from "node:test"
import assert from "node:assert/strict"
import {
    validarPelicula,
    validarCliente,
    validarFiltros,
    convertirId,
} from "../services/validacion.js"
import { peliculas } from "../data/peliculas.js"
const ejemplo = peliculas[0]
test("Los ejemplos cubren cinco géneros y pasan la validación", () => {
    assert.equal(peliculas.length, 15)
    assert.equal(new Set(peliculas.map((p) => p.genero)).size, 5)
    peliculas.forEach((p) => assert.deepEqual(validarPelicula(p), p))
})
test("Convierte el año de formulario a número", () => {
    assert.equal(validarPelicula({ ...ejemplo, anio: "2024" }).anio, 2024)
})
test("Rechaza cuerpos, campos y tipos incorrectos", () => {
    for (const datos of [
        {},
        null,
        [],
        { ...ejemplo, anio: "2024x" },
        { ...ejemplo, genero: "otro" },
        { ...ejemplo, titulo: {} },
        { ...ejemplo, eliminado: true },
        { ...ejemplo, _id: "123" },
    ]) {
        assert.throws(() => validarPelicula(datos), { status: 400 })
    }
})
test("PATCH admite cambios parciales pero no un objeto vacío", () => {
    assert.deepEqual(validarPelicula({ titulo: "Otro título" }, true), {
        titulo: "Otro título",
    })
    assert.throws(() => validarPelicula({}, true), { status: 400 })
})
test("Rechaza URLs ejecutables y rutas de imagen no permitidas", () => {
    for (const enlace of ["javascript:alert(1)", "data:text/html,demo", "no-es-url"]) {
        assert.throws(() => validarPelicula({ ...ejemplo, enlace }), {
            status: 400,
        })
    }
    for (const imagen of ["//example.com/foto.jpg", "/img/../archivo.svg"]) {
        assert.throws(() => validarPelicula({ ...ejemplo, imagen }), {
            status: 400,
        })
    }
})
test("Combina filtros y rechaza valores repetidos u objetos", () => {
    assert.deepEqual(validarFiltros({ genero: "drama", anio: "2024" }), {
        genero: "drama",
        anio: 2024,
    })
    for (const filtro of [
        { genero: ["drama", "terror"] },
        { anio: { $ne: 0 } },
        { desconocido: "dato" },
    ]) {
        assert.throws(() => validarFiltros(filtro), { status: 400 })
    }
})
test("Valida ObjectId y clientes", () => {
    assert.equal(convertirId("0123456789abcdef01234567").toHexString(), "0123456789abcdef01234567")
    assert.throws(() => convertirId("incorrecto"), { status: 400 })
    assert.throws(() => validarCliente({ nombre: "Alex" }), { status: 400 })
    assert.equal(
        validarCliente({
            nombre: " Alex ",
            foto: "/img/cliente.svg",
            descripcion: "Demo",
        }).nombre,
        "Alex",
    )
})
