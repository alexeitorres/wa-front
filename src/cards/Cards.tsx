import Button from '@mui/material/Button'
import WhatsAppIcon from '@mui/icons-material/WhatsApp'
import { useEffect, useState } from 'react'
import { PacmanLoader } from 'react-spinners';

type SessionStatus = 'creating' | 'waiting_qr' | 'ready' | 'error'

export interface Session {
  id: string
  status: SessionStatus
  qr?: string
  phone?: string
}

export default function Cards({ sessions, onDelete }: { sessions: Session[], onDelete: (id: string) => void }) {
  const [mostrarCopiadoIdTxt, setMostrarCopiadoIdTxt] = useState<string | null>(null);
  const [mostrarCopiadoPhoneTxt, setMostrarCopiadoPhoneTxt] = useState<string | null>(null);

  useEffect(() => {
    if (!mostrarCopiadoIdTxt) return;
    const timer = setTimeout(() => {
      setMostrarCopiadoIdTxt(null);
    }, 1000)
    return () => clearTimeout(timer);
  }, [mostrarCopiadoIdTxt])

  useEffect(() => {
    if (!mostrarCopiadoPhoneTxt) return;
    const timer = setTimeout(() => {
      setMostrarCopiadoPhoneTxt(null);
    }, 1000)
    return () => clearTimeout(timer);
  }, [mostrarCopiadoPhoneTxt])


  return (
    <div className="w-full flex items-center justify-start flex-wrap bg-white rounded text-white shadow-lg">
      {sessions.map(s => (
        <div key={s.id} className="relative w-[100%] md:w-[50%] lg:w-[33.33%] flex flex-row flex-wrap items-center justify-center">
          <div className='absolute z-20 top-5 left-10 w-[50px] h-[50px] bg-[url("/imgs/brand.png")] bg-cover bg-center rounded'>
          </div>
          <div
            className="rounded flex w-full p-2"
          >
            <div className="rounded overflow-hidden relative h-[400px] w-full shadow-lg flex items-center justify-between flex-col py-8">
              
              {/* Fondo nitido */}
              <div className="absolute inset-0 bg-[url('/imgs/cardsbackground3.png')] blur-sm bg-cover bg-center" />

              {/* Fondo borroso (solo abajo) */}
              <div
                className="absolute inset-0 bg-[url('/imgs/cardsbackground3.png')] bg-cover bg-center blur-lg scale-110"
                // CSS en etiqueta Style
                style={{
                  WebkitMaskImage: "linear-gradient(to top, black 50%, transparent 70%)",
                  maskImage: "linear-gradient(to top, black 50%, transparent 70%)",
                }}
              />

              <div className='relative h-full z-10 gap-2 flex flex-row items-center justify-between'>
                {/* */}
                <div>
                  <div className='flex flex-col items-center gap-2'>
                    <p className="font-bold truncate w-[70%]">ID: {s.id}</p>
                    <Button
                      className='w-[100px]'
                      variant="outlined"
                      onClick={() => {
                        navigator.clipboard.writeText(s.id);
                        setMostrarCopiadoIdTxt(s.id);
                      }}
                    >
                      {s.id === mostrarCopiadoIdTxt ? "Copiado" : "Copiar"}
                    </Button>
                  </div>
                  {s.status === 'ready' && s.phone !== null && s.phone !== undefined && (
                    <div className='flex flex-col items-center py-2 gap-2'>
                      <div className='flex gap-2'>
                        <p className="font-bold pt-1">{s.phone}</p>
                        <div className=''>
                          <WhatsAppIcon />
                        </div>
                      </div>
                      <Button
                        className='w-[100px]'
                        variant="outlined" 
                        onClick={() => {
                          navigator.clipboard.writeText(s.phone ? s.phone : "")
                          setMostrarCopiadoPhoneTxt(s.id);
                        }}
                      >
                        {s.id === mostrarCopiadoPhoneTxt ? "Copiado" : "Copiar"}
                      </Button>
                    </div>
                  )}
                </div>
                {/* */}
                <div className='flex flex-col gap-2'>
                  <div className="pb-2 py-4 font-bold flex items-center justify-center">
                    {
                      s.status === "waiting_qr" ? <p>Esperando escaneo</p> : 
                      s.status === "creating" ? <PacmanLoader className="pl-[5px]" size={20} color="white"/> : 
                      s.status === "ready" ? <p>Sesión lista</p> : <p>{s.status}</p>
                    }
                  </div>
                  {s.qr && (
                    <img src={s.qr} alt="QR" className='rounded h-[150px] w-[150px] m-auto'/>
                  )}
                  <Button
                      className='w-[200px] m-auto'
                      sx={{ textTransform: "none" }}
                      variant="contained"
                      onClick={() => onDelete(s.id)}
                    >
                      Eliminar sesión
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </div>
      ))}
    </div>
  )
}