import ModalCatalogo from './ModalCatalogo'

export default function ConfirmarEliminacion({
    nombre,
    eliminando,
    error,
    onConfirmar,
    onCancelar
}) {
    return (
        <ModalCatalogo
            titulo="Confirmar eliminación"
            bloqueado={eliminando}
            onCerrar={onCancelar}
        >
            <p>
                ¿Deseas eliminar <strong>{nombre}</strong>?
            </p>

            {error && (
                <p className="mensaje mensaje-error" role="alert">
                    {error}
                </p>
            )}

            <div className="acciones-formulario">
                <button
                    type="button"
                    className="boton-peligro"
                    onClick={onConfirmar}
                    disabled={eliminando}
                >
                    {eliminando ? 'Eliminando...' : 'Eliminar'}
                </button>

                <button
                    type="button"
                    className="boton-secundario"
                    onClick={onCancelar}
                    disabled={eliminando}
                >
                    Cancelar
                </button>
            </div>
        </ModalCatalogo>
    )
}