
import { useCallback } from 'react'
import { Link, useParams } from 'react-router-dom'

import usePeticion from '../hooks/usePeticion'
import EstadoPeticion from '../components/EstadoPeticion'
import { obtenerCd } from '../services/cdsService'

export default function CdDetalle() {

    const { id } = useParams()

    // Consultar el CD seleccionado
    const peticion = useCallback(() => {
        return obtenerCd(id)
    }, [id])

    const { datos: cd, cargando, error, reintentar } = usePeticion(peticion)

    return (
        <section>

            <div className="encabezado-catalogo">
                <h1>Detalle del CD</h1>

                <Link className="boton-secundario" to="/cds">
                    Volver al inventario
                </Link>
            </div>

            <EstadoPeticion
                cargando={cargando}
                error={error}
                reintentar={reintentar}
            />

            {!cargando && !error && cd && (

                <div className="detalle-cd">

                    <div className="portada-cd">

                        {cd.portada ? (
                            <img
                                src={cd.portada}
                                alt={`Portada de ${cd.titulo}`}
                            />
                        ) : (
                            <div className="sin-portada">
                                Sin portada disponible
                            </div>
                        )}

                    </div>

                    <div className="informacion-cd">

                        <h2>{cd.titulo}</h2>

                        <p>
                            <strong>Artista:</strong>
                            {' '}{cd.artista?.nombre || 'Sin artista'}
                        </p>

                        <p>
                            <strong>Género:</strong>
                            {' '}{cd.genero?.nombre || 'Sin género'}
                        </p>

                        <p>
                            <strong>Año de lanzamiento:</strong>
                            {' '}{cd.anio}
                        </p>

                        <p>
                            <strong>Precio:</strong>
                            {' '}${Number(cd.precio).toFixed(2)} MXN
                        </p>

                        <p>
                            <strong>Existencias:</strong>
                            {' '}{cd.stock}
                        </p>

                        <p>
                            <strong>Disponibilidad:</strong>
                            {' '}
                            <span className={cd.stock > 0 ? 'stock-disponible' : 'stock-agotado'}>
                                {cd.stock > 0 ? 'Disponible' : 'Agotado'}
                            </span>
                        </p>

                        <div className="acciones-formulario">

                            <Link
                                className="boton-primario"
                                to={`/cds/${cd.id}/editar`}
                            >
                                Editar CD
                            </Link>

                        </div>

                    </div>

                </div>
            )}

        </section>
    )
}
