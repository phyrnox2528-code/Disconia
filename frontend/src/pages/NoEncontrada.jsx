import { Link } from 'react-router-dom'

// avisa cuando una página no existe
function NoEncontrada() {
  return <section><h1>Error 404</h1><p>Esta página no existe.</p><Link to="/">Volver al inicio</Link></section>
}
export default NoEncontrada
