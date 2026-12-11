import { generos } from "../../schemas/generos.js"

export default function Filtros({ form, setForm, buscar, limpiar, cargando }) {
    const cambiar = (campo) => (event) => setForm({ ...form, [campo]: event.target.value })
    return (
        <form className="filtros" onSubmit={buscar}>
            <div className="campo busqueda">
                <label htmlFor="buscar">Buscar película</label>
                <input
                    id="buscar"
                    placeholder="Título de la película…"
                    maxLength={100}
                    value={form.titulo}
                    onChange={cambiar("titulo")}
                />
            </div>
            <div className="campo">
                <label htmlFor="genero">Género</label>
                <select id="genero" value={form.genero} onChange={cambiar("genero")}>
                    <option value="">Todos los géneros</option>
                    {generos.map((genero) => (
                        <option key={genero.slug} value={genero.slug}>
                            {genero.nombre}
                        </option>
                    ))}
                </select>
            </div>
            <div className="campo">
                <label htmlFor="anio">Año</label>
                <input
                    id="anio"
                    placeholder="Ej. 2017"
                    inputMode="numeric"
                    value={form.anio}
                    onChange={cambiar("anio")}
                />
            </div>
            <button className="boton" disabled={cargando}>
                Buscar
            </button>
            <button type="button" className="limpiar boton-texto" onClick={limpiar}>
                Limpiar
            </button>
        </form>
    )
}
