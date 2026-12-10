import { useEffect, useRef, useId } from 'react'

// Modal reutilizable del catálogo
export default function ModalCatalogo({
    titulo,
    children,
    onCerrar,
    bloqueado = false
}) {
    const modalRef = useRef(null)
    const tituloId = useId()

    useEffect(() => {
        const modal = modalRef.current

        if (!modal.open) {
            modal.showModal()
        }

        return () => {
            if (modal.open) {
                modal.close()
            }
        }
    }, [])

    function cancelar(evento) {
        evento.preventDefault()

        if (!bloqueado) {
            onCerrar()
        }
    }

    return (
        <dialog
            ref={modalRef}
            className="catalogo-modal"
            aria-labelledby={tituloId}
            onCancel={cancelar}
        >
            <div className="catalogo-modal-encabezado">
                <h2 id={tituloId}>{titulo}</h2>
            </div>

            <div className="catalogo-modal-cuerpo">
                {children}
            </div>
        </dialog>
    )
}