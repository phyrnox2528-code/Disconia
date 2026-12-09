
import { useEffect, useState } from 'react'

// Gestionar las peticiones a la API
export default function usePeticion(peticion) {

    const [datos, setDatos] = useState(null)
    const [cargando, setCargando] = useState(true)
    const [error, setError] = useState('')
    const [intento, setIntento] = useState(0)

    useEffect(() => {
        let activo = true

        // Ejecutar la petición
        async function cargar() {
            setCargando(true)
            setError('')

            try {
                const respuesta = await peticion()

                if (activo) {
                    setDatos(respuesta)
                }

            } catch (err) {
                if (activo) {
                    setError(err.message)
                }

            } finally {
                if (activo) {
                    setCargando(false)
                }
            }
        }

        cargar()

        return () => {
            activo = false
        }

    }, [peticion, intento])

    // Volver a ejecutar la petición
    function reintentar() {
        setIntento(n => n + 1)
    }

    return {
        datos,
        cargando,
        error,
        reintentar
    }
}
