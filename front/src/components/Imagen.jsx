import { imagenUrl } from "../services/api.service.js"

export default function Imagen({ ruta, alt, ...props }) {
    return (
        <img
            src={imagenUrl(ruta)}
            alt={alt}
            {...props}
            onError={(event) => {
                const respaldo = imagenUrl("/img/sin-poster.svg")
                if (event.currentTarget.src !== respaldo) event.currentTarget.src = respaldo
            }}
        />
    )
}
