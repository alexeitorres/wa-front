import './App.css'
import Button from '@mui/material/Button'
import Cards from './cards/Cards.tsx'
import { useEffect, useState } from 'react'
import Swal from 'sweetalert2'

// Inicio de la conexion del Socket -------------------------------------------------
// Realmente la conexion esta en socket.ts pero se ejecuta al importarlo aqui
import socket from './socket.ts'

// Tipados de TS --------------------------------------------------------------------

type SessionStatus = 'creating' | 'waiting_qr' | 'ready' | 'error'

interface Session {
  id: string
  status: SessionStatus
  qr?: string
  phone?: string
}

// APP ------------------------------------------------------------------------------

function App() {

  // Sesiones - Estado en React - Guardado de las sesiones --------------------------

  const [sessions, setSessions] = useState<Session[]>([])
  
  // Carga inicial (traer las sesiones del Backend) ---------------------------------

  useEffect(() => {
    fetch('http://5.78.65.66:3001/sessions')
      .then(res => res.json())
      .then((data: Session[]) => {
        setSessions(data)
      })
      .catch(err => console.error(err))
  },[])

  //////////////////////////////////////// Socket.io START /////////////////////////////////////////

  useEffect(() => {

    ////////////////////////////////////////////////////////////////////////////////////////////////
    /////////////////// Evetos que responden a la emision de la funcion createSession //////////////
    ////////////////////////////////////////////////////////////////////////////////////////////////

    // Se atrapa una emision del backend sobre un QR listo. Se itera las sesiones, 
    // se identifica la sesion y se agrega la imagen del QR mas el nuevo estatus
    socket.on('qr', ({ sessionId, img }) => {
      setSessions(prev =>
        prev.map(s =>
          s.id === sessionId
            ? { ...s, qr: img, status: 'waiting_qr' }
            : s
        )
      )
    })

    // Se atrapa una emision del backend sobre un QR ya escaneado y sesion lista,
    // se identifica la sesion, se cambia el estatus, se quita el QR y se agrega el 
    // numero que lo escaneo
    socket.on('ready', ({ sessionId, phone }) => {
      setSessions(prev =>
        prev.map(s => 
          s.id === sessionId ? { ...s, qr: undefined, status: 'ready', phone } : s
         
        )
      )
    })

    // Se atrapa una emision del backend. 
    // Maximo de sesiones alcanzado, se ejecuta una alerta 
    // (el backend no continua y no crea la sesion nunca)
    socket.on('session-error', data => Swal.fire(data.message))

    ///////////////////////////////////////////////////////////////////////////////////////////////////
    /////////////////// Eventos que responden a la emision de la funcion deleteSession ////////////////
    ///////////////////////////////////////////////////////////////////////////////////////////////////

    // Eliminar la sesion del estado pues ya se ha borrado en el backend
    socket.on('session-deleted', ({ sessionId }) => {
      setSessions(prev => prev.filter(s => s.id !== sessionId))
    })

    ////////////////////////////////////////////////////////////////////////////////////////////////////
    //////////////////// Limpiar los eventos cuando se desmonta el componente //////////////////////////
    ////////////////////////////////////////////////////////////////////////////////////////////////////

    return () => {
      socket.off('qr')
      socket.off('ready')
      socket.off('session-error')
    }

  }, [])

  ////////////////////////////////////////// Socket.io END /////////////////////////////////////////////

  // Funciones --------------------------------------------------------------------- 

  // Funcion para crear la sesion-----------------------------------
  const createSession = () => {
    // Revisar que no se haya alcanzado el limite de sesiones
    if (sessions.length >= 20) return Swal.fire('Se han alcanzado las 20 sesiones');
    // Generar un ID unico
    const id = crypto.randomUUID();
    // Agregar la sesion con estatus de "Creating"
    setSessions(prev => [
      ...prev,
      { id, status: 'creating' }
    ]);
    // Emitir al backend que se genere la sesion...
    socket.emit('create-session', id);
  }

  // Funcion para eliminar una sesion-------------------------------
  const deleteSession = (id: string) => {
    socket.emit('delete-session', id)
    setSessions(prev => prev.filter(s => s.id !== id))
  }

  // JSX ---------------------------------------------------------------------------

  return (
    <div className='flex flex-row flex-wrap justify-center items-start w-full h-full gap-6'>
      <div className='w-[100%] flex flex-column justify-center items-center'>
        <button 
          className="
            font-bold
            text-stone-900
            bg-[#ebebeb]
            rounded-[30px]
            px-8
            py-2
            shadow-[4px_6px_4px_rgba(0,0,0,0.30),_-2px_-2px_8px_rgba(255,255,255,0.90)]
            active:shadow-[inset_4_6px_4px_rgba(0,0,0,0.35),_inset_-2_-2px_8px_rgba(255,255,255,0.90)]
            transition-shadow
            duration-200
            disabled:opacity-50
            disabled:cursor-not-allowed
          "
          disabled={sessions.some(s => s.status === 'creating')}
          onClick={() => createSession()} // Boton para crear sesion. Ejecuta la funcion para crear la sesion
        >
          Crear nueva sesión
        </button>
      </div>
      <Cards sessions={sessions} onDelete={deleteSession} />
    </div>
  )
}

// Export ------------------------------------------------------------------------
export default App
