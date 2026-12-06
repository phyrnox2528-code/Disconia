import { useEffect, useState } from 'react'
import EstadoPeticion from '../components/EstadoPeticion'
import { revisarApi } from '../services/healthService'

// arma la página principal del panel
function Panel() {
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState('')
  const [intento, setIntento] = useState(0)

  useEffect(() => {
    let activo = true

    // pregunta a la API si está funcionando
    async function comprobar() {
      setCargando(true)
      setError('')
      try {
        await revisarApi()
      } catch (err) {
        if (activo) setError(err.message)
      } finally {
        if (activo) setCargando(false)
      }
    }
    comprobar()
    return () => { activo = false }
  }, [intento])

  return (
    <section>
      <h1>Panel de control</h1>
      <EstadoPeticion cargando={cargando} error={error} reintentar={() => setIntento((n) => n + 1)} />
      {!cargando && !error && <p className="mensaje">API conectada correctamente</p>}
      <div className="tarjetas-resumen">
        <article className="tarjeta"><p className="texto-suave">CDs en inventario</p><strong>—</strong></article>
        <article className="tarjeta"><p className="texto-suave">Stock bajo</p><strong>—</strong></article>
        <article className="tarjeta"><p className="texto-suave">Clientes</p><strong>—</strong></article>
        <article className="tarjeta"><p className="texto-suave">Ventas del mes</p><strong>—</strong></article>
      </div>
    </section>
  )
}
export default Panel