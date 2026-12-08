
import CampoFormulario from './CampoFormulario'

// Formulario reutilizable para el catálogo
export default function FormularioCatalogo({
    campos,
    datos,
    errores = {},
    errorApi,
    enviando,
    onCambiar,
    onEnviar,
    onCancelar
}) {

    return (
        <div className="formulario">
            <form onSubmit={onEnviar} noValidate>

                {campos.map(campo => (
                    <CampoFormulario
                        key={campo.nombre}
                        etiqueta={campo.etiqueta}
                        nombre={campo.nombre}
                        type={campo.tipo || 'text'}
                        value={datos[campo.nombre] ?? ''}
                        onChange={onCambiar}
                        error={errores[campo.nombre]}
                        min={campo.min}
                        max={campo.max}
                        step={campo.step}
                        maxLength={campo.maxLength}
                        disabled={enviando}
                    />
                ))}

                {errorApi && (
                    <p role="alert" className="mensaje mensaje-error">
                        {errorApi}
                    </p>
                )}

                <div className="acciones-formulario">
                    <button type="submit" disabled={enviando}>
                        {enviando ? 'Guardando...' : 'Guardar'}
                    </button>

                    <button
                        type="button"
                        className="boton-secundario"
                        onClick={onCancelar}
                        disabled={enviando}
                    >
                        Cancelar
                    </button>
                </div>

            </form>
        </div>
    )
}
