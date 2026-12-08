
// Confirmar antes de eliminar un registro
export default function ConfirmarEliminacion({
    nombre,
    eliminando,
    error,
    onConfirmar,
    onCancelar
}) {

    return (
        <div className="modal-fondo">
            <section
                className="modal-contenido"
                role="dialog"
                aria-modal="true"
                aria-labelledby="titulo-eliminacion"
            >

                <h2 id="titulo-eliminacion">
                    Confirmar eliminación
                </h2>

                <p>
                    ¿Estás seguro de que deseas eliminar
                    {' '}<strong>{nombre}</strong>?
                </p>

                <p className="texto-suave">
                    Esta acción no se puede deshacer.
                </p>

                {error && (
                    <p role="alert" className="mensaje mensaje-error">
                        {error}
                    </p>
                )}

                <div className="acciones-formulario">

                    <button
                        type="button"
                        className="boton-secundario"
                        onClick={onCancelar}
                        disabled={eliminando}
                    >
                        Cancelar
                    </button>

                    <button
                        type="button"
                        className="boton-peligro"
                        onClick={onConfirmar}
                        disabled={eliminando}
                    >
                        {eliminando ? 'Eliminando...' : 'Eliminar'}
                    </button>

                </div>

            </section>
        </div>
    )
}
