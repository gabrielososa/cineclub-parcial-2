import { Link } from "react-router"
import Imagen from "../Imagen.jsx"

export default function FilaGestion({ ficha, config }) {
    const ruta = `/admin/${config.tipo}/${ficha._id}`
    return (
        <tr>
            <td>
                <div className="gestion-identidad">
                    <Imagen ruta={ficha[config.campoImagen]} alt="" />
                    <Link to={ruta}>{ficha[config.titulo]}</Link>
                </div>
            </td>
            <td>{config.tipo === "peliculas" ? ficha.anio : ficha.descripcion}</td>
            <td>
                <div className="gestion-acciones">
                    <Link to={ruta}>Ver ficha</Link>
                    <Link to={`${ruta}/editar`}>Editar</Link>
                    <Link className="peligro-texto" to={`${ruta}/eliminar`}>
                        Eliminar
                    </Link>
                </div>
            </td>
        </tr>
    )
}
