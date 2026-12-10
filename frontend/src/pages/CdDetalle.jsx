import '../catalogo.css'
import { useCallback } from 'react'
import { Link, useParams } from 'react-router-dom'
import usePeticion from '../hooks/usePeticion'
import EstadoPeticion from '../components/EstadoPeticion'
import { obtenerCd } from '../services/cdsService'

export default function CdDetalle() {
    const { id } = useParams()

    // Consultar el CD por su identificador
    const peticion = useCallback(
        () => obtenerCd(id),
        [id]
    )

    const {
        datos: cd,
        cargando,
        error,
        reintentar
    } = usePeticion(peticion)

    return (
        <section className="catalogo-vista">

            <div className="encabezado-catalogo">
                <h1>Detalle del CD</h1>

                <Link className="boton-primario" to="/cds">
                    Regresar
                </Link>
            </div>

            <EstadoPeticion
                cargando={cargando}
                error={error}
                reintentar={reintentar}
            />

            {!cargando && !error && cd && (
                <div className="tarjeta-catalogo">

                    <div className="catalogo-modal-cuerpo">

                        <h2>{cd.titulo}</h2>

                        <p>Artista: {cd.artista?.nombre}</p>

                        <p>Género: {cd.genero?.nombre}</p>

                        <p>Año: {cd.anio}</p>

                        <p>Precio: ${Number(cd.precio).toFixed(2)}</p>

                        <p>Existencias: {cd.stock}</p>

                        {cd.portada && (
                            <img
                                src={cd.portada}
                                alt={cd.titulo}
                                width="150"
                            />
                        )}

                    </div>

                </div>
            )}

        </section>
    )
}