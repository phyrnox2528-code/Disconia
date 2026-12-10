import '../catalogo.css'
import { useNavigate } from 'react-router-dom'
import Cds from '../pages/Cds'
import ModalCatalogo from './ModalCatalogo'

export default function ModalCd({
    titulo,
    children,
    bloqueado = false
}) {
    const navigate = useNavigate()

    return (
        <div className="catalogo-vista">
            <Cds />

            <ModalCatalogo
                titulo={titulo}
                bloqueado={bloqueado}
                onCerrar={() => navigate('/cds', { replace: true })}
            >
                {children}
            </ModalCatalogo>
        </div>
    )
}