import Campo from "../Campo.jsx"
import { imagenUrl } from "../../services/api.service.js"

export default function SelectorImagen({ config, imagen, form, editando }) {
    const errors = form.formState.errors
    return (
        <fieldset className="ancho imagen-campo">
            <legend>{config.tipo === "peliculas" ? "Póster" : "Foto"}</legend>
            <div className="opciones-imagen">
                <label>
                    <input
                        type="radio"
                        name="modoImagen"
                        checked={!imagen.modoArchivo}
                        onChange={() => imagen.cambiarModo(false)}
                    />{" "}
                    URL o ruta local
                </label>
                <label>
                    <input
                        type="radio"
                        name="modoImagen"
                        checked={imagen.modoArchivo}
                        onChange={() => imagen.cambiarModo(true)}
                    />{" "}
                    Archivo de mi dispositivo
                </label>
            </div>
            {imagen.modoArchivo ? (
                <div className="campo">
                    <label htmlFor="archivoImagen">Imagen JPG, PNG o WebP</label>
                    <input
                        id="archivoImagen"
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        onChange={imagen.elegirArchivo}
                        aria-invalid={Boolean(errors[config.campoImagen])}
                    />
                    {errors[config.campoImagen] && (
                        <span className="error-campo">{errors[config.campoImagen].message}</span>
                    )}
                    <small>
                        Hasta 5 MB.{" "}
                        {editando
                            ? "Si no elegís un archivo, se conserva la imagen actual."
                            : "Seleccioná una imagen para la ficha."}
                    </small>
                </div>
            ) : (
                <Campo
                    name={config.campoImagen}
                    label="URL o ruta de la imagen"
                    register={form.register}
                    errors={errors}
                    placeholder="https://… o /img/…"
                />
            )}
            {(imagen.preview || imagen.ruta) && (
                <img
                    className="form-preview"
                    src={imagen.preview || imagenUrl(imagen.ruta)}
                    alt="Vista previa de la imagen"
                />
            )}
        </fieldset>
    )
}
