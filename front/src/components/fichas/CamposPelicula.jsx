import Campo from "../Campo.jsx"
import { generos } from "../../schemas/generos.js"

export default function CamposPelicula({ register, errors }) {
    return (
        <>
            <Campo
                name="titulo"
                label="Título"
                register={register}
                errors={errors}
                maxLength={200}
            />
            <Campo
                name="director"
                label="Director"
                register={register}
                errors={errors}
                maxLength={200}
            />
            <Campo name="genero" label="Género" register={register} errors={errors}>
                <option value="">Seleccioná un género</option>
                {generos.map((genero) => (
                    <option key={genero.slug} value={genero.slug}>
                        {genero.nombre}
                    </option>
                ))}
            </Campo>
            <Campo
                name="anio"
                label="Año"
                register={register}
                errors={errors}
                inputMode="numeric"
            />
            <div className="ancho">
                <Campo
                    name="enlace"
                    label="Enlace al tráiler"
                    register={register}
                    errors={errors}
                    placeholder="https://www.youtube.com/watch?v=…"
                />
            </div>
        </>
    )
}
