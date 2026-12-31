'use client'

import { useEffect, useState } from 'react'
import { Download } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'

type PromptEvent = Event & { prompt: () => Promise<void>; userChoice: Promise<{ outcome: string }> }

// Se guarda fuera del componente para no perderlo al cambiar de pantalla
let guardado: PromptEvent | null = null
if (typeof window !== 'undefined') {
  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault() // reemplaza el aviso automático del navegador por nuestro botón
    guardado = e as PromptEvent
  })
}

export function InstallAppButton() {
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    const instalada = window.matchMedia('(display-mode: standalone)').matches || (navigator as any).standalone
    setVisible(!instalada)
    const ocultar = () => setVisible(false)
    window.addEventListener('appinstalled', ocultar)
    return () => window.removeEventListener('appinstalled', ocultar)
  }, [])

  if (!visible) return null

  const instalar = async () => {
    if (guardado) {
      const evento = guardado
      guardado = null
      await evento.prompt()
      return
    }
    const ios = /iphone|ipad|ipod/i.test(navigator.userAgent)
    toast.info('Cómo instalar la app', {
      description: ios
        ? 'Tocá Compartir y después “Agregar a inicio”.'
        : 'Abrí el menú del navegador y elegí “Instalar app” o “Agregar a pantalla principal”.',
      duration: 8000,
    })
  }

  return (
    <Button size="sm" variant="outline" onClick={instalar} className="gap-2 rounded-md">
      <Download className="h-4 w-4" />
      Descargar app
    </Button>
  )
}
