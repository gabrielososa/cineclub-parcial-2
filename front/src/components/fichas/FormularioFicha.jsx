import { Link } from "react-router"
import Campo from "../Campo.jsx"
import CamposPelicula from "./CamposPelicula.jsx"
import SelectorImagen from "./SelectorImagen.jsx"

export default function FormularioFicha({ config, id, form, imagen, enviar }) {
    const {
        register,
        handleSubmit,
        formState: { errors, isSubmitting },
    } = form
    return (
        <form noValidate className="form-grid" onSubmit={handleSubmit(enviar)}>
            {config.tipo === "peliculas" ? (
                <CamposPelicula register={register} errors={errors} />
            ) : (
                <div className="ancho">
                    <Campo
                        name="nombre"
                        label="Nombre"
                        register={register}
                        errors={errors}
                        maxLength={200}
                    />
                </div>
            )}
            <Campo
                name="descripcion"
                label="Descripción"
                register={register}
                errors={errors}
                multiline
                rows={4}
                maxLength={config.tipo === "peliculas" ? 2000 : 1000}
            />
            <SelectorImagen config={config} imagen={imagen} form={form} editando={Boolean(id)} />
            <div className="botones ancho">
                <button className="boton" disabled={isSubmitting}>
                    {isSubmitting ? "Guardando…" : "Guardar ficha"}
                </button>
                <Link to={id ? `/admin/${config.tipo}/${id}` : `/admin/${config.tipo}`}>
                    Cancelar
                </Link>
            </div>
        </form>
    )
}
