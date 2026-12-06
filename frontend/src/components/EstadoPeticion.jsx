// muestra si algo está cargando o si hubo un error
function EstadoPeticion({ cargando, error, reintentar }) {
  if (cargando) return <p role="status" className="mensaje">Cargando información...</p>
  if (error) {
    return (
      <div role="alert" className="mensaje mensaje-error">
        <p>{error}</p>
        {reintentar && <button type="button" onClick={reintentar}>Reintentar</button>}
      </div>
    )
  }
  return null
}
export default EstadoPeticion
