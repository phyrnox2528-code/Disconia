
export default function TablaDatos({ columnas, datos }) {

    return (
        <div className="tabla-contenedor">
            <table className="tabla-datos">

                <thead>
                    <tr>
                        {columnas.map(columna => (
                            <th key={columna.clave}>
                                {columna.titulo}
                            </th>
                        ))}
                    </tr>
                </thead>

                <tbody>
                    {datos.map(fila => (
                        <tr key={fila.id}>
                            {columnas.map(columna => (
                                <td key={columna.clave}>
                                    {columna.render
                                        ? columna.render(fila)
                                        : fila[columna.clave]}
                                </td>
                            ))}
                        </tr>
                    ))}
                </tbody>

            </table>
        </div>
    )
}
