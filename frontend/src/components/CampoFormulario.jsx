// muestra una etiqueta, un campo y su mensaje de error
function CampoFormulario({ etiqueta, nombre, error, ...propiedades }) {
  return (
    <label className={`campo-formulario ${error ? 'campo-con-error' : ''}`}>
      {etiqueta}
      <input name={nombre} aria-invalid={Boolean(error)} {...propiedades} />
      {error && <span className="error-campo" role="alert">{error}</span>}
    </label>
  )
}

export default CampoFormulario
