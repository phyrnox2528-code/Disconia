import { useState } from 'react'

// Gestionar la eliminación de registros
export default function useEliminacion(eliminar, alEliminar) {
    const [seleccionado, setSeleccionado] = useState(null)
    const [eliminando, setEliminando] = useState(false)
    const [errorEliminar, setErrorEliminar] = useState('')

    function solicitarEliminacion(registro) {
        setErrorEliminar('')
        setSeleccionado(registro)
    }

    function cancelarEliminacion() {
        if (!eliminando) {
            setSeleccionado(null)
            setErrorEliminar('')
        }
    }

    async function confirmarEliminacion() {
        if (!seleccionado || eliminando) return

        setEliminando(true)
        setErrorEliminar('')

        try {
            await eliminar(seleccionado.id)
            setSeleccionado(null)
            alEliminar()
        } catch (err) {
            setErrorEliminar(err.message)
        } finally {
            setEliminando(false)
        }
    }

    return {
        seleccionado,
        eliminando,
        errorEliminar,
        solicitarEliminacion,
        cancelarEliminacion,
        confirmarEliminacion
    }
}