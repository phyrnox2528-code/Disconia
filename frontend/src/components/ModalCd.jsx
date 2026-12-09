import '../catalogo.css'
import { useEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import Cds from '../pages/Cds'

// Modal reutilizable para los CDs
export default function ModalCd({
    titulo,
    children,
    bloqueado = false
}) {
    const modalRef = useRef(null)
    const navigate = useNavigate()

    useEffect(() => {
        const modal = modalRef.current

        if (modal && !modal.open) {
            modal.showModal()
        }

        return () => {
            if (modal?.open) {
                modal.close()
            }
        }
    }, [])

    function cerrar(evento) {
        evento.preventDefault()

        if (!bloqueado) {
            navigate('/cds', { replace: true })
        }
    }

    return (
        <div className="catalogo-vista">

            <Cds />

            <dialog
                ref={modalRef}
                className="catalogo-modal"
                aria-labelledby="titulo-modal-cd"
                onCancel={cerrar}
            >
                <div className="catalogo-modal-encabezado">
                    <h2 id="titulo-modal-cd">{titulo}</h2>
                </div>

                <div className="catalogo-modal-cuerpo">
                    {children}
                </div>
            </dialog>

        </div>
    )
}