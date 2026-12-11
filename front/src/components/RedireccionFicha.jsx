import { Navigate, useParams } from "react-router"

export default function RedireccionFicha({ tipo, accion }) {
    const { id } = useParams()
    const segmento = id || accion || ""
    return (
        <Navigate
            replace
            to={`/admin/${tipo}${segmento ? `/${segmento}` : ""}${id && accion ? `/${accion}` : ""}`}
        />
    )
}
