// Controlar las páginas del listado
export default function Paginacion({
    pagina,
    totalPaginas,
    total,
    onCambiarPagina
}) {
    if (totalPaginas <= 0) return null

    return (
        <nav className="paginacion" aria-label="Paginación">

            <span className="paginacion-total">
                Total: {total} registros
            </span>

            <div className="paginacion-controles">

                <button
                    type="button"
                    className="boton-secundario"
                    disabled={pagina <= 1}
                    onClick={() => onCambiarPagina(pagina - 1)}
                >
                    Anterior
                </button>

                <span>
                    Página {pagina} de {totalPaginas}
                </span>

                <button
                    type="button"
                    className="boton-secundario"
                    disabled={pagina >= totalPaginas}
                    onClick={() => onCambiarPagina(pagina + 1)}
                >
                    Siguiente
                </button>

            </div>

        </nav>
    )
}