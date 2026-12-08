
export default function Paginacion({
    pagina,
    totalPaginas,
    total,
    onCambiarPagina
}) {

    if (totalPaginas === 0) {
        return null
    }

    return (
        <div className="paginacion">

            <span className="paginacion-total">
                Total de registros: {total}
            </span>

            <div className="paginacion-controles">

                <button
                    type="button"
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
                    disabled={pagina >= totalPaginas}
                    onClick={() => onCambiarPagina(pagina + 1)}
                >
                    Siguiente
                </button>

            </div>

        </div>
    )
}
